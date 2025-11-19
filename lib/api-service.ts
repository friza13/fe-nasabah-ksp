const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.1.55:5000/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: string;
    nama: string;
    email: string;
  };
}

// RegisterRequest DEPRECATED - Use admin/create-nasabah endpoint on backend instead
// interface RegisterRequest {
//   nama: string;
//   email: string;
//   password: string;
// }

interface SimpananRequest {
  nama_ibu_kandung: string;
  no_hp: string;
  rekening_tujuan: string;
}

interface PinjamanRequest {
  jumlah_pinjaman: number;
  gaji_bersih: number;
  keperluan: string;
  nama_penjamin: string;
  no_wa: string;
  no_rekening_debitur: string;
}

class APIService {
  private getHeaders(includeContentType: boolean = true) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
    const headers: Record<string, string> = {};
    
    if (includeContentType) {
      headers['Content-Type'] = 'application/json';
    }
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  async post<T>(endpoint: string, data: any, isFormData: boolean = false): Promise<ApiResponse<T>> {
    try {
      const headers = this.getHeaders(!isFormData);
      const options: RequestInit = {
        method: 'POST',
        headers,
      };

      if (isFormData && data instanceof FormData) {
        options.body = data;
        // Remove Content-Type for FormData to let browser set it with boundary
        delete options.headers['Content-Type'];
      } else {
        options.body = JSON.stringify(data);
      }

      console.log('POST Request:', {
        endpoint,
        isFormData,
        headers: options.headers,
      });

      const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
      const result = await response.json();
      
      console.log('POST Response:', {
        status: response.status,
        result,
      });

      return result;
    } catch (error) {
      console.error('POST Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  }

  async patch<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'PATCH',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  }

  // Auth Endpoints
  // register() is DEPRECATED - Use admin/create-nasabah endpoint on backend
  // Kept for backward compatibility but will return error from backend
  async register(data: any): Promise<ApiResponse<LoginResponse>> {
    return this.post('/auth/register', data);
  }

  async login(data: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    return this.post('/auth/login', data);
  }

  async getCurrentUser(): Promise<ApiResponse<any>> {
    return this.get('/auth/me');
  }

  // Simpanan Endpoints
  async createSimpanan(data: SimpananRequest): Promise<ApiResponse<any>> {
    return this.post('/simpanan', data);
  }

  async getSimpananList(): Promise<ApiResponse<any[]>> {
    return this.get('/simpanan');
  }

  async getSimpananById(id: string): Promise<ApiResponse<any>> {
    return this.get(`/simpanan/${id}`);
  }

  async uploadSimpananFiles(id: string, files: FormData): Promise<ApiResponse<any>> {
    return this.post(`/simpanan/${id}/upload`, files, true);
  }

  async deleteSimpanan(id: string): Promise<ApiResponse<any>> {
    return this.delete(`/simpanan/${id}`);
  }

  // Pinjaman Endpoints
  async createPinjaman(data: PinjamanRequest): Promise<ApiResponse<any>> {
    return this.post('/pinjaman', data);
  }

  async getPinjamanList(): Promise<ApiResponse<any[]>> {
    return this.get('/pinjaman');
  }

  async getPinjamanById(id: string): Promise<ApiResponse<any>> {
    return this.get(`/pinjaman/${id}`);
  }

  async uploadPinjamanDokumen(id: string, file: FormData): Promise<ApiResponse<any>> {
    return this.post(`/pinjaman/${id}/upload-dokumen`, file, true);
  }

  async updatePinjamanStatus(id: string, status: string): Promise<ApiResponse<any>> {
    return this.patch(`/pinjaman/${id}/status`, { status });
  }

  async deletePinjaman(id: string): Promise<ApiResponse<any>> {
    return this.delete(`/pinjaman/${id}`);
  }

  // Logout
  async logout(): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
    }
  }
}

export const apiService = new APIService();
