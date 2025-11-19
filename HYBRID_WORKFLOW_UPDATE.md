# 📱 FE Nasabah - Hybrid Workflow Update

## ✅ Perubahan yang Dilakukan

### 1️⃣ api-service.ts

#### Update Interface PinjamanRequest
```typescript
interface PinjamanRequest {
  jumlah_pinjaman: number;
  gaji_bersih: number;
  keperluan: string;
  nama_penjamin: string;
  no_wa: string;                    // BARU
  no_rekening_debitur: string;      // BARU
}
```

#### RegisterRequest Deprecated
```typescript
// RegisterRequest DEPRECATED - Use admin/create-nasabah endpoint on backend instead
// interface RegisterRequest {
//   nama: string;
//   email: string;
//   password: string;
// }
```

**Alasan:** Registrasi nasabah sekarang hanya bisa dilakukan oleh admin melalui endpoint `/api/admin/create-nasabah` di backend.

---

### 2️⃣ app/pinjaman/page.tsx

#### Interface LoanFormData Diupdate
```typescript
interface LoanFormData {
  jumlah_pinjaman: string;
  gaji_bersih: string;
  keperluan: string;
  nama_penjamin: string;
  no_wa: string;                    // BARU
  no_rekening_debitur: string;      // BARU
  id?: string;
}
```

#### Form State Diupdate
```typescript
const [formData, setFormData] = useState<LoanFormData>({
  jumlah_pinjaman: '',
  gaji_bersih: '',
  keperluan: '',
  nama_penjamin: '',
  no_wa: '',                        // BARU - default empty
  no_rekening_debitur: '',          // BARU - default empty
});
```

#### Input Field Baru Ditambahkan

**Nomor WhatsApp:**
```tsx
<div className="space-y-2">
  <label className="text-sm font-medium text-foreground">Nomor WhatsApp</label>
  <Input
    type="tel"
    placeholder="08123456789"
    value={formData.no_wa}
    onChange={(e) => handleFormChange('no_wa', e.target.value)}
  />
</div>
```

**Nomor Rekening Debitur:**
```tsx
<div className="space-y-2">
  <label className="text-sm font-medium text-foreground">Nomor Rekening Debitur</label>
  <Input
    type="text"
    placeholder="Masukkan nomor rekening"
    value={formData.no_rekening_debitur}
    onChange={(e) => handleFormChange('no_rekening_debitur', e.target.value)}
  />
</div>
```

#### Validasi Form Diupdate
```typescript
const handleSubmitForm = async () => {
  // Sekarang harus include 2 field baru
  if (!formData.jumlah_pinjaman || !formData.gaji_bersih || !formData.keperluan || 
      !formData.nama_penjamin || !formData.no_wa || !formData.no_rekening_debitur) {
    setError('Semua field harus diisi');
    return;
  }
  // ...
}
```

#### Data Pinjaman Dikirim dengan Field Baru
```typescript
const response = await apiService.createPinjaman({
  jumlah_pinjaman: parseFloat(formData.jumlah_pinjaman),
  gaji_bersih: parseFloat(formData.gaji_bersih),
  keperluan: formData.keperluan,
  nama_penjamin: formData.nama_penjamin,
  no_wa: formData.no_wa,                    // BARU
  no_rekening_debitur: formData.no_rekening_debitur,  // BARU
});
```

#### Confirmation Screen Diupdate
Menampilkan field baru di bagian review:

```tsx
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
```

#### Reset Form Diupdate
```typescript
setFormData({
  jumlah_pinjaman: '',
  gaji_bersih: '',
  keperluan: '',
  nama_penjamin: '',
  no_wa: '',              // BARU - reset ke empty
  no_rekening_debitur: '', // BARU - reset ke empty
});
```

---

### 3️⃣ lib/auth-context.tsx

#### RegisterRequest Dihapus dari Interface
```typescript
interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  // register: DEPRECATED - Use admin/create-nasabah endpoint on backend
  logout: () => void;
}
```

#### Register Function Masih Ada (Backup)
Fungsi `register()` masih ada di context untuk backward compatibility, tapi:
- **Tidak di-export** melalui context provider
- Akan error dari backend dengan message: "Registrasi publik sudah ditutup"

#### Provider Value Diupdate
```typescript
<AuthContext.Provider value={{ user, token, loading, login, logout }}>
  {children}
</AuthContext.Provider>
```

---

## 📋 Checklist Update FE

- ✅ `api-service.ts` - Interface PinjamanRequest + 2 field baru
- ✅ `api-service.ts` - RegisterRequest deprecated
- ✅ `pinjaman/page.tsx` - LoanFormData interface + 2 field baru
- ✅ `pinjaman/page.tsx` - Form input field untuk no_wa & no_rekening_debitur
- ✅ `pinjaman/page.tsx` - Validasi + submit dengan field baru
- ✅ `pinjaman/page.tsx` - Confirmation screen menampilkan field baru
- ✅ `auth-context.tsx` - Remove register dari context exports
- ✅ `auth-context.tsx` - RegisterRequest deprecated

---

## 🚀 Testing FE Nasabah

### 1. Ajukan Pinjaman Baru
- [ ] Klik tombol "+ Baru" di halaman Pinjaman
- [ ] Isi semua field:
  - Jumlah Pinjaman
  - Gaji Bersih
  - Keperluan Pinjaman
  - Nama Penjamin
  - **Nomor WhatsApp** (baru)
  - **Nomor Rekening Debitur** (baru)
- [ ] Klik "Lanjut ke Konfirmasi"

### 2. Review Confirmation Screen
- [ ] Pastikan semua 6 field tampil di confirmation
- [ ] Terutama lihat bagian "Data Kontak & Rekening"
- [ ] Klik "Konfirmasi"

### 3. Verifikasi di Backend/Database
```sql
SELECT * FROM pinjaman WHERE user_id = ? ORDER BY created_at DESC LIMIT 1;
```
Pastikan kolom `no_wa` dan `no_rekening_debitur` terisi dengan benar

### 4. Register Disabled
- [ ] Coba akses halaman `/register` (jika masih ada)
- [ ] Atau coba submit form register
- [ ] Seharusnya error: "Registrasi publik sudah ditutup"

---

## ⚠️ Breaking Changes (untuk upgrade existing)

### Sebelumnya:
```typescript
// Form bisa disubmit dengan 4 field
const response = await apiService.createPinjaman({
  jumlah_pinjaman: 5000000,
  gaji_bersih: 3000000,
  keperluan: "Modal",
  nama_penjamin: "Budi"
});
```

### Sekarang:
```typescript
// Harus include 2 field tambahan
const response = await apiService.createPinjaman({
  jumlah_pinjaman: 5000000,
  gaji_bersih: 3000000,
  keperluan: "Modal",
  nama_penjamin: "Budi",
  no_wa: "08987654321",              // REQUIRED
  no_rekening_debitur: "1234567890"  // REQUIRED
});
```

**Jika field `no_wa` atau `no_rekening_debitur` tidak diisi**, form akan menampilkan error:
```
"Semua field harus diisi"
```

---

## 🔄 Flow Pinjaman (Hybrid)

```
1. Nasabah Login
   ↓
2. Nasabah ke Halaman Pinjaman → Click "+ Baru"
   ↓
3. Nasabah Isi Form (6 field):
   - Jumlah Pinjaman
   - Gaji Bersih
   - Keperluan
   - Nama Penjamin
   - No. WhatsApp (BARU)
   - No. Rekening Debitur (BARU)
   ↓
4. Submit → Confirmation Screen
   ↓
5. Review + Konfirmasi
   ↓
6. Pinjaman Tersimpan di Database
   ↓
7. Admin Review Pinjaman (di FE Admin / Dashboard)
   ↓
8. Jika Disetujui:
   - Status = "disetujui"
   - Nasabah bisa upload dokumen perjanjian yang sudah diisi manual
   ↓
9. Nasabah Upload Dokumen PDF yang sudah ditandatangani
   ↓
10. Admin Verifikasi Dokumen + Aktivasi Pinjaman
    - Status = "aktif"
```

---

## 📝 Notes

### API Response Hybrid
Backend sekarang mengembalikan format:
```json
{
  "message": "Pengajuan pinjaman berhasil dibuat",
  "pinjaman": {
    "id": 1,
    "jumlah_pinjaman": 5000000,
    "gaji_bersih": 3000000,
    "keperluan": "Modal usaha",
    "nama_penjamin": "Budi Santoso",
    "no_wa": "08987654321",
    "no_rekening_debitur": "1234567890",
    "status": "pending"
  }
}
```

Frontend sudah diupdate untuk handle ini.

### Registrasi Nasabah
Jika ada halaman register di FE Nasabah (misalnya `/register`), sekarang akan error karena:
- Endpoint `POST /api/auth/register` sudah ditutup
- Nasabah hanya bisa dibuat oleh admin melalui FE Admin

---

## 🛠️ Build & Deploy

### Restart FE Nasabah
```bash
cd "fe ksp"
npm run dev
# atau untuk production
npm run build
npm start
```

### Tidak ada database changes yang diperlukan di FE
- Semua changes hanya di code FE
- Database changes ada di API KSP (sudah dilakukan)

---

## ✨ Fitur yang Ditambah

✅ **Kontak WhatsApp Integration:**
- Nasabah bisa langsung dihubungi via WhatsApp
- Admin punya nomor kontak langsung

✅ **Nomor Rekening Debitur:**
- Dana pinjaman bisa langsung ditransfer ke rekening nasabah
- Tidak perlu follow-up untuk konfirmasi nomor rekening

✅ **Workflow Lebih Effisien:**
- Semua data online sekaligus (no_wa + no_rekening_debitur)
- Admin tinggal review + approve
- Nasabah download PDF kosong + isi manual + upload scan
- No need for backend PDF generation = lebih simple

---

## ❓ FAQ

**Q: Bisa tidak pakai no_wa?**
A: Tidak. Field ini wajib untuk submit pinjaman.

**Q: Format nomor rekening apa?**
A: Bisa angka biasa, tidak ada format khusus. Sesuaikan dengan bank.

**Q: Bisa edit pinjaman yang sudah pending?**
A: Belum ada feature edit. User bisa delete dan buat baru jika pending.

**Q: Register page masih ada?**
A: Bisa dihapus karena sudah deprecated. Atau tampilkan message "Hubungi admin untuk membuat akun".
