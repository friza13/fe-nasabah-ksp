'use client';

import { ProtectedRoute } from '@/components/protected-route';
import { Header } from '@/components/header';
import { BottomNav } from '@/components/bottom-nav';
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, CheckCircle, Upload } from 'lucide-react';
import { apiService } from '@/lib/api-service';

type Step = 'list' | 'form' | 'upload' | 'confirmation';

// Data bank dengan nomor rekening
const BANK_DATA = {
  BNI: { nama: 'BNI', no_rek: '9876543210' },
  BJB: { nama: 'BJB', no_rek: '1234567890' },
};

interface SimpananFormData {
  nama_ibu_kandung: string;
  no_hp: string;
  rekening_tujuan: string;
  id?: string;
}

interface SimpananItem {
  id: string;
  nama_ibu_kandung: string;
  no_hp: string;
  rekening_tujuan: string;
  status: string;
  created_at: string;
}

export default function SimpananPage() {
  const [step, setStep] = useState<Step>('list');
  const [formData, setFormData] = useState<SimpananFormData>({
    nama_ibu_kandung: '',
    no_hp: '',
    rekening_tujuan: '',
  });
  const [uploadFiles, setUploadFiles] = useState<{
    foto_ktp?: File;
    foto_kk?: File;
    bukti_tf?: File;
  }>({});
  const [simpananList, setSimpananList] = useState<SimpananItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSimpananList();
  }, []);

  const fetchSimpananList = async () => {
    setListLoading(true);
    try {
      const response = await apiService.getSimpananList();
      console.log('Fetch Simpanan Response:', response);
      
      let dataList = [];
      if (response.success && response.data) {
        dataList = response.data;
      } else if (response.simpanan && Array.isArray(response.simpanan)) {
        dataList = response.simpanan;
      }
      
      console.log('Simpanan List:', dataList);
      setSimpananList(dataList);
    } catch (err) {
      console.error('Error fetching simpanan list:', err);
      setError('Gagal mengambil data simpanan');
    } finally {
      setListLoading(false);
    }
  };

  const handleFormChange = (field: keyof SimpananFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (field: string, file: File | null) => {
    setUploadFiles((prev) => ({
      ...prev,
      [field]: file || undefined,
    }));
  };

  const handleSubmitForm = async () => {
    if (!formData.nama_ibu_kandung || !formData.no_hp || !formData.rekening_tujuan) {
      setError('Semua field harus diisi');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await apiService.createSimpanan({
        nama_ibu_kandung: formData.nama_ibu_kandung,
        no_hp: formData.no_hp,
        rekening_tujuan: formData.rekening_tujuan,
      });

      console.log('Create Simpanan Response:', response);

      // Handle both response formats:
      // Format 1: { success: true, data: {...} }
      // Format 2: { message: '...', simpanan: {...} }
      let simpananData = null;
      
      if (response.success && response.data) {
        simpananData = response.data;
      } else if (response.simpanan) {
        simpananData = response.simpanan;
      }

      if (simpananData && simpananData.id) {
        console.log('Simpanan ID:', simpananData.id);
        setFormData(prev => ({ ...prev, id: String(simpananData.id) }));
        
        setTimeout(() => {
          setStep('upload');
        }, 100);
      } else {
        setError(response.error || response.message || 'Gagal mengirim formulir');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadFiles = async () => {
    if (!formData.id) {
      setError('ID simpanan tidak ditemukan');
      return;
    }

    if (!uploadFiles.foto_ktp || !uploadFiles.foto_kk || !uploadFiles.bukti_tf) {
      setError('Semua dokumen harus diunggah');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      if (uploadFiles.foto_ktp) formDataToSend.append('foto_ktp', uploadFiles.foto_ktp);
      if (uploadFiles.foto_kk) formDataToSend.append('foto_kk', uploadFiles.foto_kk);
      if (uploadFiles.bukti_tf) formDataToSend.append('bukti_tf', uploadFiles.bukti_tf);

      const response = await apiService.uploadSimpananFiles(formData.id, formDataToSend);

      console.log('Upload Response:', response);

      // Handle both response formats
      if (response.success || response.message) {
        setStep('confirmation');
      } else {
        setError(response.error || 'Gagal mengunggah dokumen');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Terjadi kesalahan saat upload. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError('');

    setTimeout(async () => {
      await fetchSimpananList();
      setStep('list');
      setFormData({
        nama_ibu_kandung: '',
        no_hp: '',
        rekening_tujuan: '',
      });
      setUploadFiles({});
    }, 1500);
    setLoading(false);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background pb-28">
        <Header />

        <main className="max-w-2xl mx-auto px-4 py-6">
          {/* Form Step */}
          {step === 'form' && (
            <div className="space-y-4">
              <button
                onClick={() => setStep('list')}
                className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-4"
              >
                <ArrowLeft size={20} />
                <span>Kembali</span>
              </button>

              <Card className="p-6">
                <h1 className="text-2xl font-bold text-foreground mb-6">Buat Simpanan Baru</h1>

                {error && (
                  <div className="bg-destructive/15 border border-destructive/30 rounded-lg p-3 mb-4">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); }}>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Nama Ibu Kandung</label>
                    <Input
                      type="text"
                      placeholder="Masukkan nama ibu kandung"
                      value={formData.nama_ibu_kandung}
                      onChange={(e) => handleFormChange('nama_ibu_kandung', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">No. HP</label>
                    <Input
                      type="tel"
                      placeholder="08123456789"
                      value={formData.no_hp}
                      onChange={(e) => handleFormChange('no_hp', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Rekening Tujuan</label>
                    <select
                      value={formData.rekening_tujuan}
                      onChange={(e) => handleFormChange('rekening_tujuan', e.target.value)}
                      className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                    >
                      <option value="">Pilih Bank</option>
                      <option value="BNI">BNI</option>
                      <option value="BJB">BJB</option>
                    </select>
                    
                    {/* Tampilkan nomor rekening jika bank dipilih */}
                    {formData.rekening_tujuan && BANK_DATA[formData.rekening_tujuan as keyof typeof BANK_DATA] && (
                      <div className="mt-3 p-3 bg-secondary/50 border border-secondary rounded-md">
                        <p className="text-xs text-muted-foreground mb-1">No. Rekening Tujuan:</p>
                        <p className="text-lg font-semibold text-foreground">
                          {BANK_DATA[formData.rekening_tujuan as keyof typeof BANK_DATA].no_rek}
                        </p>
                      </div>
                    )}
                  </div>

                  <Button
                    type="button"
                    onClick={handleSubmitForm}
                    disabled={loading}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-6"
                  >
                    {loading ? 'Sedang Memproses...' : 'Lanjut ke Konfirmasi'}
                  </Button>
                </form>
              </Card>
            </div>
          )}

          {/* Upload Step */}
          {step === 'upload' && (
            <div className="space-y-4">
              <button
                onClick={() => setStep('form')}
                className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-4"
              >
                <ArrowLeft size={20} />
                <span>Kembali</span>
              </button>

              <Card className="p-6">
                <h1 className="text-2xl font-bold text-foreground mb-6">Upload Dokumen</h1>

                {error && (
                  <div className="bg-destructive/15 border border-destructive/30 rounded-lg p-3 mb-4">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                <div className="space-y-6">
                  {/* Foto KTP */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Foto KTP</label>
                    <div className="relative border-2 border-dashed border-input rounded-lg p-6 hover:border-primary/50 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange('foto_ktp', e.target.files?.[0] || null)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Upload size={24} className="text-muted-foreground" />
                        <div className="text-center">
                          <p className="text-sm font-medium text-foreground">
                            {uploadFiles.foto_ktp ? uploadFiles.foto_ktp.name : 'Klik atau drag file di sini'}
                          </p>
                          <p className="text-xs text-muted-foreground">JPG, PNG (Max 5MB)</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Foto KK */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Foto Kartu Keluarga</label>
                    <div className="relative border-2 border-dashed border-input rounded-lg p-6 hover:border-primary/50 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange('foto_kk', e.target.files?.[0] || null)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Upload size={24} className="text-muted-foreground" />
                        <div className="text-center">
                          <p className="text-sm font-medium text-foreground">
                            {uploadFiles.foto_kk ? uploadFiles.foto_kk.name : 'Klik atau drag file di sini'}
                          </p>
                          <p className="text-xs text-muted-foreground">JPG, PNG (Max 5MB)</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bukti Transfer */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Bukti Transfer</label>
                    <div className="relative border-2 border-dashed border-input rounded-lg p-6 hover:border-primary/50 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange('bukti_tf', e.target.files?.[0] || null)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Upload size={24} className="text-muted-foreground" />
                        <div className="text-center">
                          <p className="text-sm font-medium text-foreground">
                            {uploadFiles.bukti_tf ? uploadFiles.bukti_tf.name : 'Klik atau drag file di sini'}
                          </p>
                          <p className="text-xs text-muted-foreground">JPG, PNG (Max 5MB)</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleUploadFiles}
                    disabled={loading}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-6"
                  >
                    {loading ? 'Sedang Mengunggah...' : 'Kirim'}
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {/* Confirmation Step */}
          {step === 'confirmation' && (
            <div className="space-y-4">
              <Card className="p-6">
                <div className="text-center space-y-4">
                  <div className="flex justify-center mb-4">
                    <CheckCircle size={48} className="text-green-600" />
                  </div>

                  <h1 className="text-2xl font-bold text-foreground">Simpanan Berhasil Dibuat</h1>
                  <p className="text-muted-foreground">Dokumen Anda sedang kami proses. Silakan tunggu konfirmasi dari kami.</p>

                  <Button
                    onClick={handleConfirm}
                    disabled={loading}
                    className="w-full bg-green-600 text-white hover:bg-green-700"
                  >
                    {loading ? 'Sedang Menutup...' : 'Kembali ke Daftar'}
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {/* List Step */}
          {step === 'list' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-foreground">Simpanan</h1>
                <Button
                  onClick={() => setStep('form')}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  + Baru
                </Button>
              </div>

              {/* Riwayat Simpanan Section */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-foreground">Riwayat Simpanan Saya</h2>

                {listLoading ? (
                  <Card className="p-6">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 bg-primary rounded-full animate-spin" />
                      <p className="text-muted-foreground">Memuat data simpanan...</p>
                    </div>
                  </Card>
                ) : simpananList.length === 0 ? (
                  <Card className="p-6">
                    <p className="text-center text-muted-foreground">Belum ada simpanan. Mulai dengan klik tombol "Baru"</p>
                  </Card>
                ) : (
                  <div className="grid gap-3">
                    {simpananList.map((item) => (
                      <Card key={item.id} className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-semibold text-foreground">{item.rekening_tujuan}</p>
                            <p className="text-sm text-muted-foreground">{item.nama_ibu_kandung}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(item.created_at).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                              item.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              item.status === 'divalidasi' ? 'bg-blue-100 text-blue-800' :
                              item.status === 'disetujui' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {item.status}
                            </span>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        <BottomNav />
      </div>
    </ProtectedRoute>
  );
}
