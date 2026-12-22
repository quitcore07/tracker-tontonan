import { Link } from "react-router";

const langkah = [
  {
    nomor: "01",
    judul: "Cari ide tontonan",
    isi: "Lihat rekomendasi film, serial, anime, dan animasi dari berbagai negara lewat menu Rekomendasi.",
    tujuan: "/rekomendasi",
    tombol: "Buka Rekomendasi",
  },
  {
    nomor: "02",
    judul: "Catat judulnya",
    isi: "Cari judul lewat menu Catat Tontonan, pilih statusnya, lalu simpan. Poster dan kategori terisi otomatis dari TMDB.",
    tujuan: "/tambah",
    tombol: "Catat Tontonan",
  },
  {
    nomor: "03",
    judul: "Pantau progresnya",
    isi: "Lihat daftarmu di Watchlist, lalu catat posisi terakhir tontonanmu di Progres Tontonan.",
    tujuan: "/progres",
    tombol: "Buka Progres",
  },
  {
    nomor: "04",
    judul: "Lihat ringkasannya",
    isi: "Statistik Saya merangkum jumlah tontonanmu berdasarkan status dan kategori.",
    tujuan: "/statistik",
    tombol: "Buka Statistik",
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
    isi: "Untuk serial yang dipilih dari TMDB, jumlah episode tidak bisa melebihi total episode aslinya.",
  },
  {
    judul: "Ketik langsung",
    isi: "Di halaman Catat Tontonan, jumlah episode bisa diketik langsung tanpa klik tombol + berkali-kali.",
  },
  {
    judul: "Tersimpan otomatis",
    isi: "Datamu disimpan di browser ini, jadi tidak hilang saat halaman ditutup.",
  },
];

const teknologi = ["React", "Vite", "Tailwind CSS", "React Router", "TMDB API"];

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
          Tracker Tontonan adalah website watchlist pribadi untuk mencatat
          film, series, anime, dan animasi yang ingin, sedang, atau sudah
          kamu tonton.
        </p>
      </div>

      {/* Langkah-langkah */}
      <section className="mb-14">
        <h3 className="mb-6 text-xl font-black text-white">
          Mulai dalam 4 langkah
        </h3>

        <ol>
          {langkah.map((item, nomor) => {
            const terakhir = nomor === langkah.length - 1;

            return (
              <li key={item.nomor} className="relative pb-6 pl-16 last:pb-0">
                {/* Garis penghubung */}
                {!terakhir && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-[21px] top-11 w-px bg-neutral-800"
                  />
                )}

                {/* Nomor */}
                <span className="absolute left-0 top-0 flex h-11 w-11 items-center justify-center rounded-full bg-red-600 text-sm font-black text-white shadow-lg shadow-red-950/40">
                  {item.nomor}
                </span>

                <div className="group rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5 transition duration-300 hover:border-red-600/50 hover:shadow-xl hover:shadow-red-950/10">
                  <h4 className="text-lg font-black text-white">
                    {item.judul}
                  </h4>

                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
                    {item.isi}
                  </p>

                  <Link
                    to={item.tujuan}
                    className="mt-4 inline-block rounded-full border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-600 hover:text-white active:scale-95"
                  >
                    {item.tombol} →
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Alur status */}
      <section className="mb-14">
        <h3 className="text-xl font-black text-white">Alur status</h3>

        <p className="mb-5 mt-1 text-sm text-neutral-400">
          Status yang kamu pilih saat mencatat menentukan di mana judulnya
          muncul.
        </p>

        <div className="grid gap-4 sm:grid-cols-3">
          {alurStatus.map((item) => (
            <Link
              key={item.status}
              to={item.rute}
              className="group rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5 transition duration-300 hover:-translate-y-1 hover:border-red-600/50 hover:shadow-xl hover:shadow-red-950/20"
            >
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${item.gaya}`}
              >
                {item.status}
              </span>

              <p className="mt-4 text-xs text-neutral-500">Masuk ke</p>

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
        <h3 className="mb-5 text-xl font-black text-white">Tips singkat</h3>

        <div className="grid gap-4 sm:grid-cols-3">
          {tips.map((item) => (
            <div
              key={item.judul}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5"
            >
              <p className="text-sm font-bold text-red-400">{item.judul}</p>

              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                {item.isi}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Dibuat oleh */}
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