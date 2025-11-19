'use client';

import { ProtectedRoute } from '@/components/protected-route';
import { Header } from '@/components/header';
import { BottomNav } from '@/components/bottom-nav';
import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, CheckCircle, Upload, Download } from 'lucide-react';
import { apiService } from '@/lib/api-service';

type Step = 'list' | 'form' | 'confirmation' | 'upload-dokumen' | 'detail';

interface LoanFormData {
  jumlah_pinjaman: string;
  gaji_bersih: string;
  keperluan: string;
  nama_penjamin: string;
  no_wa: string;
  no_rekening_debitur: string;
  id?: string;
}

interface PinjamanItem {
  id: string;
  jumlah_pinjaman: number;
  gaji_bersih: number;
  keperluan: string;
  nama_penjamin: string;
  status: string;
  created_at: string;
  sisa_pinjaman?: number;
}

export default function PinjamanPage() {
  const [step, setStep] = useState<Step>('list');
  const [formData, setFormData] = useState<LoanFormData>({
    jumlah_pinjaman: '',
    gaji_bersih: '',
    keperluan: '',
    nama_penjamin: '',
    no_wa: '',
    no_rekening_debitur: '',
  });
  const [pinjamanList, setPinjamanList] = useState<PinjamanItem[]>([]);
  const [selectedPinjaman, setSelectedPinjaman] = useState<PinjamanItem | null>(null);
  const [dokumenFile, setDokumenFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchPinjamanList();
  }, []);

  const fetchPinjamanList = async () => {
    setListLoading(true);
    try {
      const response = await apiService.getPinjamanList();
      console.log('Fetch Pinjaman Response:', response);
      
      let dataList = [];
      if (response.success && response.data) {
        dataList = response.data;
      } else if ((response as any).pinjaman && Array.isArray((response as any).pinjaman)) {
        dataList = (response as any).pinjaman;
      }
      
      console.log('Pinjaman List:', dataList);
      setPinjamanList(dataList);
    } catch (err) {
      console.error('Error fetching pinjaman list:', err);
    } finally {
      setListLoading(false);
    }
  };

  const handleFormChange = (field: keyof LoanFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmitForm = async () => {
    if (!formData.jumlah_pinjaman || !formData.gaji_bersih || !formData.keperluan || !formData.nama_penjamin || !formData.no_wa || !formData.no_rekening_debitur) {
      setError('Semua field harus diisi');
      return;
    }

    setLoading(true);
    setError('');

    const response = await apiService.createPinjaman({
      jumlah_pinjaman: parseFloat(formData.jumlah_pinjaman),
      gaji_bersih: parseFloat(formData.gaji_bersih),
      keperluan: formData.keperluan,
      nama_penjamin: formData.nama_penjamin,
      no_wa: formData.no_wa,
      no_rekening_debitur: formData.no_rekening_debitur,
    });

    if (response.success && response.data) {
      setFormData({ ...formData, id: response.data.id });
      setStep('confirmation');
    } else {
      setError(response.error || response.message || 'Gagal mengirim formulir');
    }
    setLoading(false);
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError('');

    setTimeout(async () => {
      await fetchPinjamanList();
      setStep('list');
      setFormData({
        jumlah_pinjaman: '',
        gaji_bersih: '',
        keperluan: '',
        nama_penjamin: '',
        no_wa: '',
        no_rekening_debitur: '',
      });
    }, 1500);
    setLoading(false);
  };

  const handleUploadDokumen = async () => {
    // Get current expanded item as selectedPinjaman
    const currentItem = pinjamanList.find(item => item.id === expandedItem);
    
    if (!currentItem) {
      setError('Tidak ada pinjaman yang dipilih');
      return;
    }

    if (!dokumenFile) {
      setError('Pilih file dokumen terlebih dahulu');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('dokumen_perjanjian', dokumenFile);

      console.log('Uploading dokumen for pinjaman ID:', currentItem.id);
      console.log('File:', dokumenFile.name);

      const response = await apiService.uploadPinjamanDokumen(currentItem.id, formDataToSend);
      
      console.log('Upload Dokumen Response:', response);

      // Handle both response formats from backend
      if (response && (response.success === true || response.message)) {
        console.log('Upload successful');
        setDokumenFile(null);
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        // Refresh list after upload - don't collapse immediately
        await fetchPinjamanList();
        // After list refreshed, then collapse
        setExpandedItem(null);
      } else {
        const errorMsg = response?.error || response?.message || 'Gagal mengunggah dokumen';
        console.error('Upload error:', errorMsg);
        setError(errorMsg);
      }
    } catch (err: any) {
      console.error('Error uploading dokumen:', err);
      setError(err?.message || 'Terjadi kesalahan saat upload dokumen');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadDokumen = (type: 'kosong' | 'contoh') => {
    const link = document.createElement('a');
    if (type === 'kosong') {
      link.href = '/dokumen/Permohonan_Pinjaman_Kosong.html';
      link.download = 'Permohonan_Pinjaman_Kosong.html';
    } else {
      link.href = '/dokumen/Permohonan_Pinjaman_Contoh.html';
      link.download = 'Permohonan_Pinjaman_Contoh.html';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
                <h1 className="text-2xl font-bold text-foreground mb-6">Ajukan Pinjaman</h1>

                {error && (
                  <div className="bg-destructive/15 border border-destructive/30 rounded-lg p-3 mb-4">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                <form className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Jumlah Pinjaman (Rp)</label>
                    <Input
                      type="number"
                      placeholder="Masukkan jumlah"
                      value={formData.jumlah_pinjaman}
                      onChange={(e) => handleFormChange('jumlah_pinjaman', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Gaji Bersih (Rp)</label>
                    <Input
                      type="number"
                      placeholder="Masukkan gaji bersih"
                      value={formData.gaji_bersih}
                      onChange={(e) => handleFormChange('gaji_bersih', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Keperluan Pinjaman</label>
                    <textarea
                      placeholder="Jelaskan keperluan pinjaman Anda"
                      value={formData.keperluan}
                      onChange={(e) => handleFormChange('keperluan', e.target.value)}
                      className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground resize-none"
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Nama Penjamin</label>
                    <Input
                      type="text"
                      placeholder="Masukkan nama penjamin"
                      value={formData.nama_penjamin}
                      onChange={(e) => handleFormChange('nama_penjamin', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Nomor WhatsApp</label>
                    <Input
                      type="tel"
                      placeholder="08123456789"
                      value={formData.no_wa}
                      onChange={(e) => handleFormChange('no_wa', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Nomor Rekening Debitur</label>
                    <Input
                      type="text"
                      placeholder="Masukkan nomor rekening"
                      value={formData.no_rekening_debitur}
                      onChange={(e) => handleFormChange('no_rekening_debitur', e.target.value)}
                    />
                  </div>

                  <Button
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

          {/* Confirmation Step */}
          {step === 'confirmation' && (
            <div className="space-y-4">
              <Card className="p-6">
                <div className="text-center space-y-4">
                  <div className="flex justify-center mb-4">
                    <CheckCircle size={48} className="text-green-600" />
                  </div>

                  <h1 className="text-2xl font-bold text-foreground">Konfirmasi Pinjaman</h1>
                  <p className="text-muted-foreground">Mohon periksa kembali data Anda sebelum mengkonfirmasi</p>

                  <div className="bg-secondary/50 rounded-lg p-4 mt-6 space-y-3 text-left">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Jumlah Pinjaman:</span>
                      <span className="font-semibold text-foreground">Rp {parseInt(formData.jumlah_pinjaman).toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Gaji Bersih:</span>
                      <span className="font-semibold text-foreground">Rp {parseInt(formData.gaji_bersih).toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Keperluan:</span>
                      <span className="font-semibold text-foreground">{formData.keperluan}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Nama Penjamin:</span>
                      <span className="font-semibold text-foreground">{formData.nama_penjamin}</span>
                    </div>
                    <div className="border-t border-secondary pt-3 mt-3">
                      <p className="text-xs font-medium text-foreground mb-2">Data Kontak & Rekening:</p>
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-muted-foreground">No. WhatsApp:</span>
                        <span className="text-xs font-semibold text-foreground">{formData.no_wa}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-muted-foreground">No. Rekening:</span>
                        <span className="text-xs font-semibold text-foreground">{formData.no_rekening_debitur}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button
                      onClick={() => setStep('form')}
                      variant="outline"
                      className="flex-1"
                    >
                      Kembali Edit
                    </Button>
                    <Button
                      onClick={handleConfirm}
                      disabled={loading}
                      className="flex-1 bg-green-600 text-white hover:bg-green-700"
                    >
                      {loading ? 'Sedang Konfirmasi...' : 'Konfirmasi'}
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Upload Dokumen Step */}
          {step === 'upload-dokumen' && selectedPinjaman && (
            <div className="space-y-4">
              <button
                onClick={() => setStep('list')}
                className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-4"
              >
                <ArrowLeft size={20} />
                <span>Kembali</span>
              </button>

              <Card className="p-6">
                <h1 className="text-2xl font-bold text-foreground mb-2">Upload Dokumen Perjanjian</h1>
                <p className="text-muted-foreground mb-6">Pinjaman Anda telah disetujui. Silakan upload dokumen perjanjian.</p>

                {error && (
                  <div className="bg-destructive/15 border border-destructive/30 rounded-lg p-3 mb-4">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="relative border-2 border-dashed border-input rounded-lg p-6 hover:border-primary/50 transition-colors">
                    <input
                      type="file"
                      onChange={(e) => setDokumenFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Upload size={24} className="text-muted-foreground" />
                      <div className="text-center">
                        <p className="text-sm font-medium text-foreground">
                          {dokumenFile ? dokumenFile.name : 'Klik atau drag file di sini'}
                        </p>
                        <p className="text-xs text-muted-foreground">PDF, JPG, PNG (Max 10MB)</p>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleUploadDokumen}
                    disabled={loading || !dokumenFile}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    {loading ? 'Sedang Mengunggah...' : 'Upload'}
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {/* List Step */}
          {step === 'list' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-foreground">Pinjaman</h1>
                <Button
                  onClick={() => setStep('form')}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  + Baru
                </Button>
              </div>

              {listLoading ? (
                <Card className="p-6">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 bg-primary rounded-full animate-spin" />
                    <p className="text-muted-foreground">Memuat data pinjaman...</p>
                  </div>
                </Card>
              ) : pinjamanList.length === 0 ? (
                <Card className="p-6">
                  <p className="text-center text-muted-foreground">Belum ada pinjaman. Mulai dengan klik tombol "Baru"</p>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {pinjamanList.map((item) => (
                    <Card key={item.id} className="p-4">
                      {/* Pending Status */}
                      {item.status === 'pending' && (
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-foreground">Pinjaman Anda</p>
                              <p className="text-sm text-muted-foreground">Rp {item.jumlah_pinjaman.toLocaleString('id-ID')}</p>
                            </div>
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              Pending
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Pengajuan: {new Date(item.created_at).toLocaleDateString('id-ID')}
                          </p>
                          
                          {/* Download Dokumen Section */}
                          {expandedItem === item.id && (
                            <div className="space-y-2 pt-3 border-t">
                              <p className="text-xs font-semibold text-foreground">Unduh Dokumen Permohonan:</p>
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => handleDownloadDokumen('kosong')}
                                  variant="outline"
                                  className="flex-1 text-xs"
                                >
                                  <Download size={14} className="mr-1" />
                                  Template Kosong
                                </Button>
                                <Button
                                  onClick={() => handleDownloadDokumen('contoh')}
                                  variant="outline"
                                  className="flex-1 text-xs"
                                >
                                  <Download size={14} className="mr-1" />
                                  Contoh Pengisian
                                </Button>
                              </div>
                              
                              <p className="text-xs font-semibold text-foreground mt-3">Atau Upload Dokumen yang Sudah Diisi:</p>
                              <div className="relative border-2 border-dashed border-input rounded p-3">
                                <input
                                  ref={fileInputRef}
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg,.png"
                                  onChange={(e) => setDokumenFile(e.target.files?.[0] || null)}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center gap-1">
                                  <Upload size={16} className="text-muted-foreground" />
                                  <p className="text-xs text-center text-foreground">
                                    {dokumenFile ? dokumenFile.name : 'Klik atau drag file'}
                                  </p>
                                  <p className="text-xs text-muted-foreground">PDF, JPG, PNG (Max 10MB)</p>
                                </div>
                              </div>
                              
                              {dokumenFile && (
                                <Button
                                  onClick={handleUploadDokumen}
                                  disabled={loading}
                                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-xs"
                                >
                                  {loading ? 'Sedang Upload...' : 'Upload Dokumen'}
                                </Button>
                              )}
                              
                              {error && (
                                <div className="bg-destructive/15 border border-destructive/30 rounded-lg p-2">
                                  <p className="text-xs text-destructive">{error}</p>
                                </div>
                              )}
                            </div>
                          )}
                          
                          <Button
                            onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                            className="w-full bg-green-600 text-white hover:bg-green-700 text-xs"
                          >
                            {expandedItem === item.id ? 'Sembunyikan Dokumen' : 'Lihat Dokumen'}
                          </Button>
                        </div>
                      )}

                      {/* Dokumen Uploaded Status */}
                      {item.status === 'dokumen_diupload' && (
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-foreground">Dokumen Sudah Diupload</p>
                              <p className="text-sm text-muted-foreground">Rp {item.jumlah_pinjaman.toLocaleString('id-ID')}</p>
                            </div>
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Dokumen Terupload
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Tanggal Upload: {new Date(item.created_at).toLocaleDateString('id-ID')}
                          </p>
                          <p className="text-xs text-muted-foreground text-center bg-blue-50 p-2 rounded">
                            Dokumen sedang diproses oleh admin. Terima kasih telah menunggu.
                          </p>
                        </div>
                      )}

                      {/* Approved Status */}
                      {item.status === 'disetujui' && (
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-foreground">Pinjaman Disetujui!</p>
                              <p className="text-sm text-muted-foreground">Rp {item.jumlah_pinjaman.toLocaleString('id-ID')}</p>
                            </div>
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Disetujui
                            </span>
                          </div>

                          {/* View Dokumen Section */}
                          {expandedItem === item.id && (
                            <div className="space-y-2 pt-3 border-t">
                              <p className="text-xs font-semibold text-foreground">Dokumen Pinjaman Anda:</p>
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => handleDownloadDokumen('kosong')}
                                  variant="outline"
                                  className="flex-1 text-xs"
                                >
                                  <Download size={14} className="mr-1" />
                                  Permohonan Kosong
                                </Button>
                                <Button
                                  onClick={() => handleDownloadDokumen('contoh')}
                                  variant="outline"
                                  className="flex-1 text-xs"
                                >
                                  <Download size={14} className="mr-1" />
                                  Contoh Permohonan
                                </Button>
                              </div>
                              
                              <p className="text-xs text-muted-foreground text-center bg-green-50 p-2 rounded">
                                Pinjaman Anda sudah disetujui. Silakan download dokumen permohonan untuk referensi Anda.
                              </p>
                            </div>
                          )}
                          
                          <Button
                            onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                            variant="outline"
                            className="w-full text-xs"
                          >
                            {expandedItem === item.id ? 'Sembunyikan Dokumen' : 'Lihat Dokumen'}
                          </Button>
                        </div>
                      )}

                      {/* Rejected Status */}
                      {item.status === 'ditolak' && (
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-foreground">Pinjaman Ditolak</p>
                              <p className="text-sm text-muted-foreground">Rp {item.jumlah_pinjaman.toLocaleString('id-ID')}</p>
                            </div>
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Ditolak
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground text-center bg-red-50 p-3 rounded">
                            Maaf, pengajuan pinjaman Anda telah ditolak. Silakan hubungi admin untuk informasi lebih lanjut.
                          </p>
                          {expandedItem === item.id && (
                            <div className="space-y-2 pt-3 border-t">
                              <p className="text-xs font-semibold text-foreground">Dokumen Pinjaman Anda:</p>
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => handleDownloadDokumen('kosong')}
                                  variant="outline"
                                  className="flex-1 text-xs"
                                >
                                  <Download size={14} className="mr-1" />
                                  Permohonan Kosong
                                </Button>
                                <Button
                                  onClick={() => handleDownloadDokumen('contoh')}
                                  variant="outline"
                                  className="flex-1 text-xs"
                                >
                                  <Download size={14} className="mr-1" />
                                  Contoh Permohonan
                                </Button>
                              </div>
                            </div>
                          )}
                          <Button
                            onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                            variant="outline"
                            className="w-full text-xs"
                          >
                            {expandedItem === item.id ? 'Sembunyikan Dokumen' : 'Lihat Dokumen'}
                          </Button>
                        </div>
                      )}

                      {/* Active Status - Hidden */}
                      {item.status === 'aktif' && (
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-foreground">Pinjaman Aktif</p>
                              <p className="text-sm text-muted-foreground">Rp {item.jumlah_pinjaman.toLocaleString('id-ID')}</p>
                            </div>
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Aktif
                            </span>
                          </div>
                          <div className="bg-secondary/50 rounded p-3 space-y-2">
                            <p className="text-xs text-muted-foreground">Sisa Pinjaman Anda</p>
                            <p className="text-lg font-semibold text-foreground">
                              Rp {(item.sisa_pinjaman || 0).toLocaleString('id-ID')}
                            </p>
                          </div>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        <BottomNav />
      </div>
    </ProtectedRoute>
  );
}
