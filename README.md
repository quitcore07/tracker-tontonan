# 🎬 Tracker Tontonan

**Semua tontonanmu, satu tempat.**

Tracker Tontonan adalah aplikasi web watchlist pribadi untuk mencatat, mengelola, dan memantau riwayat tontonan. Mulai dari film, series, drama Korea, anime, animasi, hingga donghua — semuanya bisa disimpan dalam satu tempat.

Tidak perlu lagi mencatat judul di notes ponsel atau mencari tangkapan layar lama. Dengan Tracker Tontonan, kamu bisa menyusun daftar tontonan, memantau progres episode, mencatat tanggal selesai menonton, hingga melihat statistik tontonan pribadi.

---

## ✨ Fitur Utama

### 1. Watchlist Terstruktur

- Mengelompokkan tontonan berdasarkan status:
  - Mau ditonton
  - Sedang ditonton
  - Selesai
- Filter berdasarkan kategori tontonan.
- Menampilkan informasi dan poster tontonan.

### 2. Pencarian Judul dengan TMDB

- Mencari film dan serial melalui database TMDB.
- Menampilkan pilihan judul beserta poster.
- Mengambil informasi kategori dan format berdasarkan data judul yang dipilih.
- Membantu mengurangi kesalahan saat memasukkan informasi tontonan.

### 3. Pelacak Progres Tontonan

- Mencatat jumlah episode yang sudah ditonton.
- Menambah atau mengurangi progres episode.
- Membatasi jumlah episode berdasarkan informasi dari TMDB apabila tersedia.
- Menandai tontonan sebagai selesai setelah memenuhi validasi progres.

### 4. Riwayat Tontonan dan Tonton Ulang

- Menyimpan tanggal pertama kali tontonan dicatat.
- Mencatat tanggal selesai menonton secara terpisah.
- Mengedit tanggal selesai menonton.
- Menambahkan riwayat tonton ulang tanpa membuat judul duplikat.
- Menampilkan jumlah berapa kali sebuah judul telah ditonton.
- Mengedit atau menghapus tanggal riwayat tontonan, dengan minimal satu riwayat tetap tersimpan.

### 5. Rating Pribadi

- Memberikan rating bintang 1 sampai 5.
- Menyimpan penilaian pribadi terhadap tontonan yang sudah selesai.
- Memudahkan pengguna mengingat tontonan yang disukai.

### 6. Rekomendasi Tontonan

- Menampilkan rekomendasi berdasarkan kategori.
- Menggunakan data dari TMDB dan Jikan.
- Menyediakan pilihan negara untuk kategori Asia.

### 7. Statistik Saya

- Melihat jumlah keseluruhan tontonan.
- Melihat jumlah tontonan berdasarkan status.
- Melihat ringkasan tontonan berdasarkan kategori.

### 8. Antarmuka Responsif

- Desain bertema merah dan hitam.
- Tampilan menyesuaikan perangkat desktop maupun mobile.
- Navigasi yang dirancang agar mudah digunakan.
- Komponen dengan desain rounded dan tampilan minimalis.

---

## 🧭 Daftar Menu

| Menu | Fungsi |
|---|---|
| **Beranda** | Menampilkan sorotan tontonan dan ringkasan aktivitas. |
| **Rekomendasi** | Menampilkan pilihan tontonan berdasarkan kategori. |
| **+ Catat Tontonan** | Menambahkan film atau serial ke daftar pribadi. |
| **Watchlist** | Mengelola tontonan berdasarkan status. |
| **Progres Tontonan** | Memantau dan memperbarui progres episode. |
| **Sudah Ditonton** | Menampilkan tontonan selesai, rating, tanggal, dan riwayat tonton ulang. |
| **Statistik Saya** | Menampilkan ringkasan statistik tontonan. |
| **Cara Pakai** | Memberikan panduan penggunaan aplikasi. |

---

## 📖 Cara Menggunakan

### 1. Menambahkan Tontonan

1. Buka menu **+ Catat Tontonan**.
2. Cari judul film atau serial melalui kolom pencarian.
3. Pilih judul yang sesuai dari hasil pencarian.
4. Informasi seperti poster, format, dan kategori akan diisi berdasarkan data TMDB.
5. Tentukan status tontonan.
6. Tambahkan catatan jika diperlukan.
7. Tekan **Simpan Tontonan**.

### 2. Memantau Progres

1. Buka menu **Progres Tontonan**.
2. Pilih tontonan yang sedang diikuti.
3. Perbarui jumlah episode sesuai progres terbaru.
4. Setelah selesai, tandai tontonan sebagai **Selesai**.

### 3. Mengelola Riwayat Tontonan

1. Buka menu **Sudah Ditonton**.
2. Lihat daftar tontonan yang sudah selesai.
3. Periksa tanggal pencatatan dan tanggal selesai menonton.
4. Edit tanggal jika informasi sebelumnya kurang tepat.
5. Berikan rating sesuai penilaian pribadi.

### 4. Menambahkan Tonton Ulang

1. Buka menu **+ Catat Tontonan**.
2. Cari kembali judul yang sudah pernah ditonton.
3. Aplikasi akan mengenali judul yang sudah memiliki riwayat selesai.
4. Tentukan tanggal tonton ulang.
5. Tekan **Tambah Tonton Ulang**.

Riwayat baru akan ditambahkan ke judul yang sudah ada, sehingga tidak membuat data judul menjadi duplikat.

---

## 🛠️ Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| React | Membangun antarmuka aplikasi. |
| Vite | Menjalankan development server dan proses build. |
| Tailwind CSS | Mengatur tampilan dan styling. |
| React Router | Mengatur navigasi antarhalaman. |
| Sonner | Menampilkan notifikasi aplikasi. |
| TMDB API | Mengambil informasi film, serial, dan poster. |
| Jikan API | Mengambil data rekomendasi anime. |
| JavaScript | Bahasa pemrograman utama. |
| PostgreSQL | Database relasional. |
| Express.js | Framework backend. |

---

## 🔐 Keamanan Konfigurasi

Aplikasi menggunakan konfigurasi environment untuk mengelola kebutuhan API.

- API key tidak disimpan langsung di source code publik.
- File `.env` tidak boleh dimasukkan ke repository GitHub.
- Informasi rahasia dan token akses tidak dicantumkan dalam dokumentasi.

**Jangan pernah membagikan API key pribadi melalui README, screenshot, atau commit GitHub.**

---

## 🎓 Tentang Project

Tracker Tontonan merupakan project mata kuliah **Web Application Development (WAD)** yang dikembangkan dengan menerapkan materi perkuliahan, mulai dari HTML dan CSS, Tailwind CSS, React, hingga pengelolaan navigasi dan pengembangan aplikasi web.

---

## 🚀 Pengembang

**Ubay Abdillah**

Project: Tracker Tontonan  
Mata Kuliah: Web Application Development (WAD)  
Tahun: 2026

---

**Tracker Tontonan — Semua tontonanmu, satu tempat.**
