# 📊 Comparison: Old vs New Hybrid Workflow

## Form Pinjaman - Side by Side Comparison

### ❌ SEBELUM (Old Workflow)
```typescript
interface LoanFormData {
  jumlah_pinjaman: string;
  gaji_bersih: string;
  keperluan: string;
  nama_penjamin: string;
}

// Form Fields:
- Jumlah Pinjaman ✓
- Gaji Bersih ✓
- Keperluan ✓
- Nama Penjamin ✓

// Submit Data:
await apiService.createPinjaman({
  jumlah_pinjaman: 5000000,
  gaji_bersih: 3000000,
  keperluan: "Modal",
  nama_penjamin: "Budi"
  // ❌ no_wa - tidak ada
  // ❌ no_rekening_debitur - tidak ada
});

// PDF Generation:
// - Backend generate PDF otomatis ✓
// - Nasabah download PDF ✓
// - Nasabah isi PDF offline ✓
// - Nasabah scan + upload ✗ (flow tidak clear)
```

---

### ✅ SESUDAH (New Hybrid Workflow)
```typescript
interface LoanFormData {
  jumlah_pinjaman: string;
  gaji_bersih: string;
  keperluan: string;
  nama_penjamin: string;
  no_wa: string;                    // ✨ BARU
  no_rekening_debitur: string;      // ✨ BARU
}

// Form Fields:
- Jumlah Pinjaman ✓
- Gaji Bersih ✓
- Keperluan ✓
- Nama Penjamin ✓
- Nomor WhatsApp ✨ BARU
- Nomor Rekening Debitur ✨ BARU

// Submit Data:
await apiService.createPinjaman({
  jumlah_pinjaman: 5000000,
  gaji_bersih: 3000000,
  keperluan: "Modal",
  nama_penjamin: "Budi",
  no_wa: "08987654321",             // ✨ BARU - WAJIB
  no_rekening_debitur: "1234567890" // ✨ BARU - WAJIB
});

// PDF Workflow:
// - Backend tidak generate PDF lagi ✗
// - Nasabah download template PDF kosong ✓
// - Nasabah isi PDF manual (handwritten) ✓
// - Nasabah scan PDF yang sudah diisi ✓
// - Nasabah upload scan di POST /pinjaman/:id/upload-dokumen ✓
```

---

## API Request Body Comparison

### ❌ OLD API
```json
POST /api/pinjaman
{
  "jumlah_pinjaman": 5000000,
  "gaji_bersih": 3000000,
  "keperluan": "Modal usaha",
  "nama_penjamin": "Budi Santoso"
}
```

### ✅ NEW API
```json
POST /api/pinjaman
{
  "jumlah_pinjaman": 5000000,
  "gaji_bersih": 3000000,
  "keperluan": "Modal usaha",
  "nama_penjamin": "Budi Santoso",
  "no_wa": "08987654321",
  "no_rekening_debitur": "1234567890"
}
```

---

## Database Changes

### ❌ OLD pinjaman Table
```sql
CREATE TABLE pinjaman (
  id INT PRIMARY KEY,
  user_id INT,
  status ENUM(...),
  jumlah_pinjaman DECIMAL,
  gaji_bersih DECIMAL,
  keperluan VARCHAR,
  nama_penjamin VARCHAR,
  dokumen_perjanjian_path VARCHAR,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### ✅ NEW pinjaman Table
```sql
ALTER TABLE pinjaman ADD COLUMN no_wa VARCHAR(20);
ALTER TABLE pinjaman ADD COLUMN no_rekening_debitur VARCHAR(50);

CREATE TABLE pinjaman (
  id INT PRIMARY KEY,
  user_id INT,
  status ENUM(...),
  jumlah_pinjaman DECIMAL,
  gaji_bersih DECIMAL,
  keperluan VARCHAR,
  nama_penjamin VARCHAR,
  no_wa VARCHAR(20),                 -- ✨ BARU
  no_rekening_debitur VARCHAR(50),  -- ✨ BARU
  dokumen_perjanjian_path VARCHAR,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

---

## Registration Flow

### ❌ OLD Flow
```
Nasabah
  ↓
POST /api/auth/register
(nama, email, password)
  ↓
Akun Nasabah Dibuat ✓
(hanya data dasar: nama, email, role)
  ↓
Nasabah login
```

### ✅ NEW Flow
```
Admin di FE Admin
  ↓
POST /api/admin/create-nasabah
(nama, email, password, alamat, pekerjaan, umur, no_hp)
  ↓
Akun Nasabah Dibuat dengan Profil Lengkap ✓
(data lengkap dari formulir fisik)
  ↓
Admin bagikan credentials ke nasabah
  ↓
Nasabah login dengan email + password yang dibuat admin
```

**Catatan:** POST /api/auth/register sekarang return 403 error

---

## Authorization Changes

### ❌ OLD
```javascript
router.post('/auth/register', [
  body('nama').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 })
], async (req, res) => {
  // Bisa dipanggil siapa saja (PUBLIC)
});
```

### ✅ NEW
```javascript
// POST /auth/register - DISABLED
router.post('/register', (...) => {
  return res.status(403).json({ 
    success: false, 
    message: 'Registrasi publik sudah ditutup' 
  });
});

// POST /admin/create-nasabah - NEW ENDPOINT
router.post('/admin/create-nasabah', 
  verifyToken,      // Harus punya token
  isAdmin,          // Harus role 'admin'
  [validation],
  async (req, res) => {
    // Hanya admin yang bisa panggil
  }
);
```

---

## Frontend Changes Impact

| File | Old | New | Status |
|------|-----|-----|--------|
| `api-service.ts` | 4 fields | 6 fields | Updated ✅ |
| `pinjaman/page.tsx` | 4 inputs | 6 inputs | Updated ✅ |
| `pinjaman/page.tsx` | Form validation 4 field | Form validation 6 field | Updated ✅ |
| `pinjaman/page.tsx` | Confirmation 4 items | Confirmation 6 items | Updated ✅ |
| `auth-context.tsx` | register export | remove register | Updated ✅ |
| `register/page.tsx` | Public register | Should show "disabled" | ⚠️ Todo |

---

## Data Flow Diagram

### ❌ OLD Workflow
```
Nasabah Input Form (4 field)
         ↓
     Submit
         ↓
Backend Create Pinjaman (4 field)
         ↓
Backend Generate PDF (HTML → PDF)
         ↓
Return pinjaman object
         ↓
Nasabah Download PDF
         ↓
Nasabah Isi & Scan Offline
         ↓
Upload Dokumen Scan
         ↓
Admin Review (2 file: generated PDF + scan PDF)
         ↓
Approve → Aktif
```

### ✅ NEW Workflow
```
Nasabah Input Form (6 field):
- Jumlah Pinjaman
- Gaji Bersih
- Keperluan
- Nama Penjamin
- No. WhatsApp ✨
- No. Rekening ✨
         ↓
     Submit
         ↓
Backend Create Pinjaman (6 field)
(no PDF generation)
         ↓
Return pinjaman object
         ↓
Nasabah Download Template PDF Kosong
(dari external link / storage)
         ↓
Nasabah Isi Manually & Scan
         ↓
Upload Dokumen Scan (1 file only)
         ↓
Admin Review (pinjaman data + 1 scan dokumen)
         ↓
Approve → Aktif
```

---

## Benefits of New Hybrid Workflow

### ✅ Advantages
1. **Simpler Backend Logic**
   - No PDF generation needed
   - No HTML-to-PDF library dependency
   - Faster API response

2. **Better Data Capture**
   - Nasabah langsung kasih no. WhatsApp
   - Nasabah langsung kasih no. Rekening
   - Admin punya data kontak langsung

3. **Flexibility**
   - Nasabah bisa isi PDF dengan handwriting
   - Bisa attach tanda tangan asli
   - Lebih natural than generated PDF

4. **Clear Responsibility**
   - Admin create nasabah account
   - Nasabah fill & sign document
   - Admin verify & approve

5. **Efficient Workflow**
   - One-step submission (6 fields + 1 document)
   - No need for multiple API calls
   - Admin dapat semua info yang perlu

### ⚠️ Considerations
1. **Template Management**
   - Need to provide PDF template
   - Template harus accessible to nasabah
   - Perlu document version control

2. **Manual Data Entry**
   - Nasabah harus fill PDF manually
   - Lebih error-prone (salah tulis, dll)
   - Tapi lebih authentic (tanda tangan asli)

3. **Scanning Requirement**
   - Nasabah perlu scanner / smartphone camera
   - File size harus reasonable untuk upload

---

## Migration Checklist

- ✅ Backend: Add SQL columns
- ✅ Backend: Create POST /admin/create-nasabah endpoint
- ✅ Backend: Disable POST /auth/register
- ✅ Backend: Update POST /pinjaman validation
- ✅ Frontend: Update api-service.ts
- ✅ Frontend: Update pinjaman/page.tsx form
- ✅ Frontend: Update pinjaman/page.tsx confirmation
- ⚠️ Frontend: Update register/page.tsx (show disabled message)
- ⚠️ FE Admin: Create POST /admin/create-nasabah form
- ⚠️ FE Admin: Display pinjaman with new fields
- ⚠️ Testing: All workflows end-to-end
- ⚠️ Documentation: User guides updated

---

## Testing Scenarios

### Scenario 1: Ajukan Pinjaman Baru
✅ **Expected Flow:**
1. Login as nasabah
2. Go to Pinjaman page
3. Click "+ Baru"
4. Fill 6 fields (4 old + 2 new)
5. Click "Lanjut ke Konfirmasi"
6. See confirmation with all 6 fields ✨
7. Click "Konfirmasi"
8. Should see pinjaman in list with status "pending"

### Scenario 2: Form Validation
✅ **Test:** Leave `no_wa` or `no_rekening_debitur` empty
- Should show error: "Semua field harus diisi"

### Scenario 3: Registration Disabled
✅ **Test:** Try to access `/register` or submit register form
- Should show error: "Registrasi publik sudah ditutup"
- (Or redirect to login if configured)

### Scenario 4: Database Verify
✅ **Test:** Query database after submission
```sql
SELECT id, no_wa, no_rekening_debitur FROM pinjaman 
WHERE id = ? LIMIT 1;
```
- Should show 2 new fields with data

---

## Rollback Plan (if needed)

### To go back to OLD workflow:

**Backend:**
```javascript
// Revert POST /api/auth/register
router.post('/register', [...], async (req, res) => {
  // Original register logic
});

// Remove POST /api/admin/create-nasabah
// Remove (no_wa, no_rekening_debitur) from pinjaman insert
```

**Frontend:**
```typescript
// Revert LoanFormData to 4 fields
// Remove no_wa & no_rekening_debitur inputs
// Update api-service.ts back
```

**Database:**
```sql
-- These columns won't be deleted (for data integrity)
-- But they won't be used anymore
ALTER TABLE pinjaman DROP COLUMN no_wa;
ALTER TABLE pinjaman DROP COLUMN no_rekening_debitur;
```

---

## Version Notes

- **Hybrid Workflow V1.0**
- Effective: November 18, 2025
- Changes: 2 new fields + 1 new endpoint + 1 endpoint disabled
- Breaking: Yes (register disabled, 2 required fields added)
- Migration: Required (SQL + API + FE updates)
