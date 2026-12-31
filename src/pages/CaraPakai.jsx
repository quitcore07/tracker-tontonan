import { Link } from "react-router";

const menu = [
  {
    nomor: "01",
    judul: "Beranda",
    isi: "Halaman utama untuk mengenal Tracker Tontonan dan mengakses berbagai fitur.",
    tujuan: "/",
    tombol: "Buka Beranda",
  },
  {
    nomor: "02",
    judul: "Rekomendasi",
    isi: "Temukan rekomendasi film, serial, anime, dan animasi berdasarkan kategori. Klik poster untuk membaca sinopsis.",
    tujuan: "/rekomendasi",
    tombol: "Lihat Rekomendasi",
  },
  {
    nomor: "03",
    judul: "Login & Register",
    isi: "Buat akun atau masuk untuk menyimpan dan mengelola daftar tontonan pribadi.",
    tujuan: "/login",
    tombol: "Masuk / Daftar",
  },
  {
    nomor: "04",
    judul: "Cari Tontonan",
    isi: "Cari judul film atau serial melalui TMDB dan lihat informasi tontonan.",
    tujuan: "/cari",
    tombol: "Cari Sekarang",
  },
  {
    nomor: "05",
    judul: "Tambah Judul",
    isi: "Catat tontonan baru dengan memilih kategori, format, dan status tontonan.",
    tujuan: "/tambah",
    tombol: "Catat Tontonan",
  },
  {
    nomor: "06",
    judul: "Watchlist",
    isi: "Kelola daftar film dan serial yang ingin ditonton atau sedang diikuti.",
    tujuan: "/daftar",
    tombol: "Buka Watchlist",
  },
  {
    nomor: "07",
    judul: "Progres Tontonan",
    isi: "Perbarui episode dan pantau perkembangan tontonan yang sedang berlangsung.",
    tujuan: "/progres",
    tombol: "Lihat Progres",
  },
  {
    nomor: "08",
    judul: "Sudah Ditonton",
    isi: "Lihat tontonan yang telah selesai, rating, serta riwayat tontonan ulang.",
    tujuan: "/riwayat",
    tombol: "Lihat Riwayat",
  },
  {
    nomor: "09",
    judul: "Statistik Saya",
    isi: "Lihat rangkuman aktivitas dan statistik tontonan pribadi.",
    tujuan: "/statistik",
    tombol: "Lihat Statistik",
  },
  {
    nomor: "10",
    judul: "Cara Pakai",
    isi: "Panduan singkat untuk memahami fitur dan penggunaan aplikasi.",
    tujuan: "/tentang",
    tombol: "Buka Panduan",
  },
];

const alurStatus = [
  {
    status: "Mau ditonton",
    tujuan: "Watchlist",
    rute: "/daftar",
    gaya: "bg-neutral-800 text-neutral-300",
  },
  {
    status: "Sedang ditonton",
    tujuan: "Progres Tontonan",
    rute: "/progres",
    gaya: "bg-red-500/10 text-red-400",
  },
  {
    status: "Selesai",
    tujuan: "Sudah Ditonton",
    rute: "/riwayat",
    gaya: "bg-green-500/10 text-green-400",
  },
];

const tips = [
  {
    judul: "Batas episode otomatis",
    isi: "Jumlah episode serial tidak bisa melebihi total episode dari TMDB.",
  },
  {
    judul: "Ketik langsung",
    isi: "Jumlah episode bisa diketik langsung tanpa menekan tombol tambah berkali-kali.",
  },
  {
    judul: "Data tersimpan aman",
    isi: "Data disimpan di PostgreSQL dan terhubung dengan akun masing-masing.",
  },
];

const teknologi = [
  "React",
  "Vite",
  "Tailwind CSS",
  "React Router",
  "Node.js",
  "Express.js",
  "PostgreSQL",
  "JWT Authentication",
  "TMDB API",
];

export default function Tentang() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Header */}
      <div className="mb-12">
        <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-red-500">
          Panduan
        </p>

        <h2 className="text-3xl font-black text-white sm:text-4xl">
          Cara Pakai
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
          Tracker Tontonan adalah website watchlist pribadi untuk
          mencatat dan mengelola film, serial, anime, serta animasi
          yang ingin, sedang, atau sudah kamu tonton.
        </p>
      </div>

      {/* Daftar Menu */}
      <section className="mb-14">
        <h3 className="mb-2 text-xl font-black text-white">
          Kenali Setiap Menu
        </h3>

        <p className="mb-6 text-sm text-neutral-400">
          Pilih menu untuk mengetahui fungsinya atau langsung membukanya.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {menu.map((item) => (
            <div
              key={item.nomor}
              className="group rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5 transition duration-300 hover:border-red-600/50 hover:shadow-xl hover:shadow-red-950/10"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600/15 text-xs font-black text-red-400">
                  {item.nomor}
                </span>

                <h4 className="text-base font-black text-white">
                  {item.judul}
                </h4>
              </div>

              <p className="mt-3 min-h-10 text-sm leading-relaxed text-neutral-400">
                {item.isi}
              </p>

              <Link
                to={item.tujuan}
                className="mt-4 inline-block rounded-full border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-600 hover:text-white active:scale-95"
              >
                {item.tombol} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Alur Status */}
      <section className="mb-14">
        <h3 className="text-xl font-black text-white">
          Alur Status Tontonan
        </h3>

        <p className="mb-5 mt-1 text-sm text-neutral-400">
          Status menentukan di mana tontonan kamu ditampilkan.
        </p>

        <div className="grid gap-4 sm:grid-cols-3">
          {alurStatus.map((item) => (
            <Link
              key={item.status}
              to={item.rute}
              className="group rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5 transition duration-300 hover:-translate-y-1 hover:border-red-600/50"
            >
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${item.gaya}`}
              >
                {item.status}
              </span>

              <p className="mt-4 text-xs text-neutral-500">
                Masuk ke
              </p>

              <p className="mt-1 flex items-center justify-between text-lg font-black text-white">
                {item.tujuan}
                <span className="text-red-500 transition group-hover:translate-x-1">
                  →
                </span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Tips */}
      <section className="mb-14">
        <h3 className="mb-5 text-xl font-black text-white">
          Tips Singkat
        </h3>

        <div className="grid gap-4 sm:grid-cols-3">
          {tips.map((item) => (
            <div
              key={item.judul}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5"
            >
              <p className="text-sm font-bold text-red-400">
                {item.judul}
              </p>

              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                {item.isi}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Dibuat Oleh */}
      <section className="relative overflow-hidden rounded-3xl border border-red-600/40 bg-neutral-950 p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,rgba(220,38,38,0.25),transparent_50%)]" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-red-600 text-xl font-black text-white">
            U
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[3px] text-red-500">
              Dibuat oleh
            </p>

            <p className="mt-1 text-xl font-black text-white">
              Ubay Abdillah
            </p>

            <p className="mt-1 text-sm text-neutral-400">
              Untuk mata kuliah Web Application Development.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {teknologi.map((nama) => (
                <span
                  key={nama}
                  className="rounded-full border border-neutral-700 bg-neutral-900 px-3 py-1 text-xs font-medium text-neutral-300"
                >
                  {nama}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}