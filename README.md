# JahitKu — Dashboard Jasa Jahit

Aplikasi pengelolaan pesanan jasa jahit dengan Next.js, JavaScript, CSS, dan Supabase. Data pesanan disimpan di PostgreSQL milik project Supabase dan dilindungi Row Level Security (RLS).

## Persyaratan

- Node.js versi 20.9 atau lebih baru
- npm
- Akun Supabase

## 1. Buat project Supabase

1. Masuk atau daftar di [supabase.com](https://supabase.com/).
2. Buat organisasi jika diminta, lalu pilih **New project**.
3. Isi nama project, kata sandi database, dan region. Simpan kata sandi database di tempat aman; aplikasi ini memakai Project URL dan publishable key, bukan kata sandi tersebut.
4. Tunggu sampai project selesai dibuat.

## 2. Buat tabel dan aktifkan keamanan

1. Buka project, pilih **SQL Editor**, lalu **New query**.
2. Buka file [supabase/schema.sql](./supabase/schema.sql), salin seluruh isinya ke SQL Editor, lalu pilih **Run**.
3. Pastikan tabel `profiles`, `orders`, dan `sewing_types` muncul di **Table Editor**.

SQL tersebut membuat profil akun, tabel pesanan dan katalog jahitan, serta kebijakan RLS. Admin mengelola pesanan miliknya; pelanggan hanya dapat membaca pesanan yang ditautkan ke akunnya. Kebijakan lama pada tabel pesanan juga diganti agar tidak ada aturan akses lama yang lebih longgar. Jika project sudah pernah disiapkan sebelumnya, jalankan seluruh isi `schema.sql` terbaru lagi; perintahnya aman dijalankan ulang.

## 3. Atur kunci koneksi aplikasi

1. Di dashboard Supabase, buka **Connect** untuk menyalin **Project URL** dan **Publishable key**. Keduanya juga tersedia di pengaturan API project.
2. Di terminal PowerShell pada folder proyek, salin contoh konfigurasi:

   ```powershell
   if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
   notepad .env.local
   ```

3. Ganti nilai contoh di `.env.local` dengan URL dan publishable key dari project:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://id-project-anda.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_kunci-project-anda
   ```

   Jangan menambahkan tanda kutip. Jangan pernah memakai atau membagikan `service_role`/secret key di aplikasi browser. File `.env.local` sudah dikecualikan dari Git.

## 4. Atur autentikasi username

1. Di Supabase, buka **Authentication → Sign In / Providers → Email**.
2. Nonaktifkan **Confirm email**. Aplikasi memakai username tanpa alamat email/telepon, sehingga tidak dapat menerima tautan konfirmasi.
3. Biarkan pendaftaran akun aktif selama pelanggan perlu membuat akun. Akun baru otomatis menjadi pelanggan; hanya admin yang dapat menautkan pesanan ke akun tersebut.

Supabase Auth tetap memakai alamat internal yang dibuat otomatis dari username (`username@akun.jahitku.invalid`). Alamat ini bukan email pengguna dan tidak ditampilkan di formulir. Username harus 3–32 karakter, diawali huruf/angka, dan hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.

Jalankan perintah berikut dari folder yang berisi `package.json`:

```powershell
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000), pilih **Daftar pelanggan**, lalu buat akun dengan username dan kata sandi. Setelah berhasil, masuk dengan username yang sama untuk melihat kode pesanan, jenis jahitan, tanggal, dan status pesanan yang ditautkan admin.

Jika project ini baru dibuat dan belum memiliki akun, akun pertama yang didaftarkan juga otomatis menjadi pelanggan. Untuk menjadikannya admin, setelah pendaftaran jalankan perintah berikut di SQL Editor Supabase dengan mengganti username:

```sql
update public.profiles
set account_role = 'admin'
where username = 'username_admin_anda';
```

Jalankan sekali untuk akun admin tepercaya. Pada project yang sudah memiliki akun sebelum pembaruan skema, akun lama otomatis dipertahankan sebagai admin; akun yang mendaftar setelah skema terbaru diterapkan menjadi pelanggan.
Setelah menaikkan peran akun, keluar lalu masuk kembali agar tampilan admin dimuat.

Tidak ada pemulihan kata sandi melalui email/telepon. Jika kata sandi lupa, admin project harus mengatur ulang akun melalui dashboard Supabase. Akun yang sebelumnya didaftarkan menggunakan email tidak otomatis berubah menjadi akun username; akun tersebut perlu dibuat ulang atau dimigrasikan oleh admin.

## 5. Lihat data dan laporan

- Di Supabase, pilih **Table Editor → orders** untuk melihat baris pesanan.
- Saat admin menambahkan pesanan, isi **Username akun pelanggan** agar pelanggan dapat melihatnya. Untuk pesanan lama, buka rincian pesanan lalu gunakan bagian **Akun pelanggan** untuk menautkannya. Minta pelanggan memberikan username yang dipakai saat mendaftar.
- Pelanggan masuk dengan username dan kata sandinya, lalu melihat hanya kode pesanan, jenis jahitan, tanggal, dan status pesanan yang sudah ditautkan. Harga dan data pelanggan lain tidak ditampilkan di portal.
- Menu **Pelanggan** menampilkan nama unik, jumlah pesanan, pesanan selesai, pendapatan terealisasi, dan pesanan terakhir. Daftar ini dirangkum dari pesanan, tidak memerlukan tabel pelanggan terpisah. Gunakan ikon tempat sampah untuk menghapus pelanggan beserta seluruh pesanan terkait. Penghapusan perlu dikonfirmasi dan bersifat permanen; pesanan, statusnya, dan nilai laporan/CSV ikut dihapus.
- Untuk memverifikasi pesanan, buka **Data Pesanan**, pilih ikon lihat pada pesanan, lalu ubah **Verifikasi status pesanan** dan pilih **Simpan Perubahan Status**. Saat menandai **Selesai**, konfirmasi bahwa hasil jahitan telah diperiksa. Status pada daftar dan rekap akan ikut diperbarui.
- Menu **Jenis Jahitan** menampilkan katalog layanan berdasarkan kategori serta jumlah pesanan dan pendapatan selesai tiap jenis. Gunakan **Tambah Jenis Jahitan** untuk menyimpan jenis baru. Jenis tambahan bisa dihapus memakai ikon tempat sampah; penghapusan perlu dikonfirmasi dan tidak menghapus riwayat pesanan. Jenis bawaan tidak dapat dihapus.
- Pada formulir pesanan, pilih jenis dari katalog atau **Isi jenis jahitan secara manual**. Jenis yang diketik manual tersimpan pada pesanan tersebut; tambahkan ke katalog terlebih dahulu jika ingin menggunakannya kembali sebagai pilihan.
- Di aplikasi, menu **Laporan** menampilkan rekap berdasarkan bulan dan tahun yang dipilih, termasuk jumlah pesanan, status, pendapatan dari pesanan selesai, dan jenis jahitan.
- Tombol **Unduh CSV** mengunduh rincian pesanan pada periode terpilih.

Supabase menggunakan PostgreSQL, bukan SQLite. Karena itu file Supabase tidak dapat dibuka langsung dengan DB Browser for SQLite; gunakan **Table Editor** di dashboard Supabase.

## Keamanan akun

RLS membatasi admin ke pesanan milik akun admin dan pelanggan ke pesanan yang secara eksplisit ditautkan ke akun pelanggan yang sedang masuk. Query portal pelanggan juga difilter berdasarkan ID akun aktif. Peran admin disimpan di tabel `profiles` dan tidak dapat diubah dari browser; gunakan SQL Editor Supabase hanya untuk menetapkan akun admin tepercaya.

## Menjalankan versi produksi

```powershell
npm run build
npm run start
```

Pastikan `.env.local` sudah diisi sebelum build. Buka [http://localhost:3000](http://localhost:3000) setelah server berjalan.
