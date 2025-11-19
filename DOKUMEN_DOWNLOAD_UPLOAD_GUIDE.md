# 📄 Fitur Download/Upload Dokumen - Pinjaman

## ✅ Yang Sudah Ditambahkan

### 1. Dokumen Template
- ✅ `public/dokumen/Permohonan_Pinjaman_Kosong.html` - Template kosong untuk diisi
- ✅ `public/dokumen/Permohonan_Pinjaman_Contoh.html` - Contoh pengisian

### 2. Fitur di Halaman Pinjaman
- ✅ Tombol "Lihat Dokumen" / "Sembunyikan Dokumen" untuk setiap pinjaman
- ✅ Download template kosong (HTML)
- ✅ Download contoh pengisian (HTML)
- ✅ Upload dokumen yang sudah diisi (PDF/JPG/PNG)
- ✅ Fitur expand/collapse - tidak ada halaman terpisah

### 3. Status yang Ditampilkan
- ✅ **Pending (Kuning)** - Bisa download template + upload dokumen
- ✅ **Disetujui (Biru)** - Bisa download template + upload dokumen
- ✓ Aktif dan status lain tidak ditampilkan di list

---

## 🎯 Flow Penggunaan

### Untuk Pinjaman Status "Pending" (Kuning):

1. **Lihat Dokumen**
   - Click tombol "Lihat Dokumen"
   - Section dokumen muncul dengan 2 tombol download

2. **Download Template Kosong**
   - Click "Template Kosong"
   - File `Permohonan_Pinjaman_Kosong.html` di-download
   - Nasabah bisa buka di browser, print, dan isi manual

3. **Download Contoh**
   - Click "Contoh Pengisian"
   - File `Permohonan_Pinjaman_Contoh.html` di-download
   - Nasabah bisa lihat contoh cara pengisian

4. **Upload Dokumen**
   - Isi dokumen manual (handwritten/printed form)
   - Scan atau foto dokumen yang sudah diisi
   - Drag/drop atau click area upload
   - Click "Upload Dokumen"

### Untuk Pinjaman Status "Disetujui" (Biru):

- **Tombol berubah warna hijau**: "Upload Dokumen Perjanjian"
- **Proses sama**: Download template → Isi & scan → Upload

---

## 📁 File Structure

```
fe ksp/
├── app/
│   └── pinjaman/
│       └── page.tsx (UPDATED)
│           - Tambah import Download icon
│           - Tambah state expandedItem
│           - Tambah handleDownloadDokumen()
│           - Update card display dengan collapse/expand
│
└── public/
    └── dokumen/
        ├── Permohonan_Pinjaman_Kosong.html (NEW)
        └── Permohonan_Pinjaman_Contoh.html (NEW)
```

---

## 💾 API Integration

### Upload Endpoint
- **Existing**: `POST /api/pinjaman/:id/upload-dokumen`
- **Method**: Already in `apiService.uploadPinjamanDokumen()`
- **File field**: `dokumen_perjanjian` (from FormData)

```typescript
const formDataToSend = new FormData();
formDataToSend.append('dokumen_perjanjian', dokumenFile);
const response = await apiService.uploadPinjamanDokumen(item.id, formDataToSend);
```

---

## 🎨 UI/UX Details

### Collapse/Expand Button
- **Pending**: Gray/outline button "Lihat Dokumen"
- **Disetujui**: Green button "Upload Dokumen Perjanjian"
- **Toggle text**: "Sembunyikan Dokumen" saat expanded

### Download Buttons
- Ikon: Download icon + text
- Layout: 2 tombol side-by-side
- Size: Kecil (text-xs)

### Upload Area
- **Type**: Drag-and-drop + click
- **Accept**: .pdf, .jpg, .jpeg, .png
- **Max size**: 10MB
- **Dashed border**: Untuk visual indicator

### File Naming
- Template kosong: `Permohonan_Pinjaman_Kosong.html`
- Contoh: `Permohonan_Pinjaman_Contoh.html`
- Uploaded: Sesuai nama file yang dipilih user

---

## 📝 Dokumen HTML

### Template Kosong (Permohonan_Pinjaman_Kosong.html)
- ✓ Watermark "TEMPLATE KOSONG" di background
- ✓ Field kosong untuk diisi manual
- ✓ 3 signature boxes (Pemohon, Penjamin, Admin)
- ✓ Print-ready styling

### Contoh (Permohonan_Pinjaman_Contoh.html)
- ✓ Badge "CONTOH PENGISIAN" di atas
- ✓ Filled dengan data sample (Budi Santoso)
- ✓ Same structure untuk referensi

---

## 🔄 State Management

```typescript
// New state untuk expand/collapse
const [expandedItem, setExpandedItem] = useState<string | null>(null);

// Toggle expand
onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}

// Check if expanded
{expandedItem === item.id && (
  // Tampilkan dokumen section
)}
```

---

## 🧪 Testing Checklist

- [ ] Buka halaman Pinjaman
- [ ] Klik tombol "Lihat Dokumen" di pinjaman pending
- [ ] Section dokumen muncul
- [ ] Klik "Template Kosong" - file download
- [ ] Klik "Contoh Pengisian" - file download
- [ ] Buka file HTML di browser - tampil rapi
- [ ] Drag file ke upload area
- [ ] Klik "Upload Dokumen" - berhasil upload
- [ ] List di-refresh dan expanded section close
- [ ] Test status "Disetujui" (biru) - tombol warna hijau
- [ ] Hanya status pending & disetujui yang tampil

---

## ⚙️ Technical Details

### Download Mechanism
```typescript
const link = document.createElement('a');
link.href = '/dokumen/Permohonan_Pinjaman_Kosong.html';
link.download = 'Permohonan_Pinjaman_Kosong.html';
document.body.appendChild(link);
link.click();
document.body.removeChild(link);
```

### Upload Handling
```typescript
const handleUploadDokumen = async () => {
  const formDataToSend = new FormData();
  formDataToSend.append('dokumen_perjanjian', dokumenFile);
  const response = await apiService.uploadPinjamanDokumen(item.id, formDataToSend);
  if (response.success) {
    await fetchPinjamanList();
    setExpandedItem(null);
  }
}
```

---

## 🚀 Deployment

1. **Build FE Nasabah**
   ```bash
   cd "fe ksp"
   npm run build
   ```

2. **Check public/dokumen folder** - Files harus ada:
   - ✓ Permohonan_Pinjaman_Kosong.html
   - ✓ Permohonan_Pinjaman_Contoh.html

3. **Test API endpoint** - Pastikan backend support file upload:
   - ✓ POST /api/pinjaman/:id/upload-dokumen

4. **Restart frontend**
   ```bash
   npm start
   ```

---

## 📋 Fitur Checklist

- ✅ Download template kosong
- ✅ Download contoh pengisian
- ✅ Expand/collapse dokumen section
- ✅ Upload dokumen scan/PDF
- ✅ Status pending (yellow) - bisa download & upload
- ✅ Status disetujui (blue) - bisa download & upload
- ✅ No additional pages - inline expansion
- ✅ API integration untuk upload
- ✅ Error handling
- ✅ Loading states

---

## 📱 Responsive

- ✓ Mobile-friendly button sizes (text-xs)
- ✓ Flex layout untuk buttons
- ✓ Full-width upload area
- ✓ Collapse/expand optimized untuk small screens
