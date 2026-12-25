# Rencana FixFind

## Fitur versi pertama

| Peran | Bisa melakukan |
|---|---|
| Mahasiswa | Login, buat laporan dengan foto, lihat laporan sendiri dan statusnya |
| Admin | Lihat semua laporan, verifikasi atau tolak, tugaskan teknisi |
| Teknisi | Lihat tugas, ubah status, unggah foto bukti |

## Daftar halaman

| Alamat | Isi | Untuk |
|---|---|---|
| /login | Masuk | Semua |
| /laporan | Laporan saya | Mahasiswa |
| /laporan/baru | Form laporan | Mahasiswa |
| /laporan/[id] | Detail dan riwayat | Semua, sesuai hak akses |
| /admin | Semua laporan | Admin |
| /teknisi | Daftar tugas | Teknisi |



# Rancangan Database FixFind

## Alur status

Dilaporkan → Diverifikasi → Dikerjakan → Selesai
Dilaporkan → Ditolak

| Perubahan | Siapa | Syarat |
|---|---|---|
| (baru) → Dilaporkan | Mahasiswa | Form lengkap |
| Dilaporkan → Diverifikasi | Admin | Memilih teknisi |
| Dilaporkan → Ditolak | Admin | Mengisi alasan |
| Diverifikasi → Dikerjakan | Teknisi | Tugas miliknya |
| Dikerjakan → Selesai | Teknisi | Mengunggah foto bukti |

## Tabel

| Tabel | Kolom |
|---|---|
| users | id, nama, email, password_hash, peran |
| locations | id, gedung, lantai, ruangan |
| reports | id, pelapor_id, teknisi_id, location_id, kategori, deskripsi, foto, foto_bukti, status, dibuat_pada |
| report_status_history | id, report_id, status, diubah_oleh, catatan, waktu |

## Relasi

- reports.pelapor_id → users.id 
- reports.teknisi_id → users.id (kosong sampai admin menugaskan)
- reports.location_id → locations.id 
- report_status_history.report_id → reports.id
- report_status_history.diubah_oleh → users.id

## Catatan

Alasan penolakan disimpan di tabel `report_status_history`, kolom `catatan`,
pada baris yang statusnya Ditolak.