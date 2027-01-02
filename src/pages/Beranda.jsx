
import { useState, useEffect } from "react";
import { Link } from "react-router";
import { daftarStatus } from "../data/tontonan";

const KEY = import.meta.env.VITE_TMDB_KEY;

const URL_BACKDROP = "https://image.tmdb.org/t/p/w1280";
const URL_POSTER = "https://image.tmdb.org/t/p/w500";

// Mengambil gambar dan tahun rilis dari TMDB.
async function cariGambar(t) {
  if (!KEY) return null;

  const jenis = t.format === "Film" ? "movie" : "tv";

  try {
    let data = null;

    if (t.tmdbId) {
      const response = await fetch(
        `https://api.themoviedb.org/3/${jenis}/${t.tmdbId}?api_key=${KEY}`
      );

      if (response.ok) data = await response.json();
    } else {
      const response = await fetch(
        `https://api.themoviedb.org/3/search/${jenis}?api_key=${KEY}&query=${encodeURIComponent(
          t.judul
        )}`
      );

      if (response.ok) {
        const json = await response.json();
        data = (json.results || [])[0];
      }
    }

    if (!data) return null;

    const tanggal = data.release_date || data.first_air_date || "";

    return {
      backdrop: data.backdrop_path
        ? URL_BACKDROP + data.backdrop_path
        : "",
      poster: data.poster_path
        ? URL_POSTER + data.poster_path
        : "",
      tahun: tanggal ? tanggal.substring(0, 4) : "",
    };
  } catch {
    return null;
  }
}

// ANIMASI BACKGROUND POSTER
const gaya = `
  .beranda-latar {
    animation:
      beranda-pudar 0.9s ease-out both,
      beranda-zoom 14s ease-out both;
  }

  @keyframes beranda-pudar {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes beranda-zoom {
    from { transform: scale(1.05); }
    to { transform: scale(1.18); }
  }

  @media (prefers-reduced-motion: reduce) {
    .beranda-latar { animation: none; }
  }
`;

// DAFTAR MENU BERANDA
const menuBeranda = [
  {
    nomor: "01",
    judul: "Rekomendasi & Pencarian",
    isi: "Lihat rekomendasi sekaligus cari film dan serial melalui TMDB.",
    tujuan: "/rekomendasi",
  },
  {
    nomor: "02",
    judul: "Login & Register",
    isi: "Masuk atau buat akun untuk mengelola tontonan.",
    tujuan: "/login",
  },
  {
    nomor: "03",
    judul: "Tambah Judul",
    isi: "Catat judul baru ke daftar tontonanmu.",
    tujuan: "/tambah",
  },
  {
    nomor: "04",
    judul: "Watchlist",
    isi: "Lihat daftar tontonan yang ingin kamu ikuti.",
    tujuan: "/daftar",
  },
  {
    nomor: "05",
    judul: "Progres Tontonan",
    isi: "Pantau dan perbarui perkembangan tontonanmu.",
    tujuan: "/progres",
  },
  {
    nomor: "06",
    judul: "Sudah Ditonton",
    isi: "Lihat tontonan yang sudah selesai dan riwayat menonton.",
    tujuan: "/riwayat",
  },
  {
    nomor: "07",
    judul: "Statistik Saya",
    isi: "Lihat rangkuman aktivitas menontonmu.",
    tujuan: "/statistik",
  },
  {
    nomor: "08",
    judul: "Cara Pakai",
    isi: "Pelajari panduan penggunaan aplikasi.",
    tujuan: "/tentang",
  },
];

export default function Beranda({ tontonan }) {
  const [indeks, setIndeks] = useState(0);
  const [gambar, setGambar] = useState({});

  const jumlah = tontonan.length;
  const pilihan = jumlah > 0 ? tontonan[indeks % jumlah] : null;

  // Pindah ke tontonan berikutnya tiap 5 detik.
  useEffect(() => {
    if (jumlah < 2) return;

    const waktu = setTimeout(() => {
      setIndeks((sebelumnya) => (sebelumnya + 1) % jumlah);
    }, 5000);

    return () => clearTimeout(waktu);
  }, [indeks, jumlah]);

  // Mengambil informasi tontonan dari TMDB.
  useEffect(() => {
    if (!pilihan || gambar[pilihan.id]) return;

    let aktif = true;

    cariGambar(pilihan).then((hasil) => {
      if (aktif && hasil) {
        setGambar((lama) => ({
          ...lama,
          [pilihan.id]: hasil,
        }));
      }
    });

    return () => {
      aktif = false;
    };
  }, [pilihan]);

  const dataGambar = pilihan ? gambar[pilihan.id] : null;

  const urlLatar = dataGambar?.backdrop || "";
  const urlPoster = pilihan
    ? pilihan.poster || dataGambar?.poster || ""
    : "";

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <style>{gaya}</style>

      {/* HERO */}
      <section className="mb-8 text-center">
        <h2 className="judul-banner text-3xl font-black text-white sm:text-5xl">
          Semua tontonanmu,{" "}
          <span className="text-red-500">satu tempat.</span>
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm text-neutral-300 sm:text-base">
          Simpan film, serial, dan anime yang ingin, sedang, atau sudah kamu
          tonton.
        </p>
      </section>

      {/* POSTER PILIHAN */}
      {pilihan ? (
        <section className="mx-auto max-w-[850px]">
          <article className="relative overflow-hidden rounded-2xl border border-red-600/40 bg-neutral-950 shadow-xl shadow-red-950/20">
            {urlLatar ? (
              <img
                key={`latar-${urlLatar}`}
                src={urlLatar}
                alt=""
                aria-hidden="true"
                className="beranda-latar absolute inset-0 h-full w-full object-cover brightness-[0.85] saturate-[0.85]"
              />
            ) : (
              urlPoster && (
                <img
                  key={`cadangan-${urlPoster}`}
                  src={urlPoster}
                  alt=""
                  aria-hidden="true"
                  className="beranda-latar absolute inset-0 h-full w-full scale-125 object-cover brightness-[0.85] saturate-[0.85] opacity-40 blur-sm"
                />
              )
            )}

            {/* OVERLAY BACKGROUND */}
            <div className="absolute inset-0 bg-black/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/35 to-black/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_0%,rgba(220,38,38,0.12),transparent_45%)]" />

            <div
              key={pilihan.id}
              className="relative flex min-h-[250px] items-center justify-between gap-4 p-4 sm:min-h-[310px] sm:gap-6 sm:p-7"
            >
              {/* INFORMASI TONTONAN */}
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-red-300 sm:text-xs">
                  Pilihan dari watchlist kamu
                </p>

                <h3 className="mt-2 break-words text-xl font-black leading-tight text-white sm:text-3xl">
                  {pilihan.judul}
                </h3>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-neutral-300 sm:text-sm">
                  {dataGambar?.tahun && (
                    <span>{dataGambar.tahun}</span>
                  )}

                  {dataGambar?.tahun && <span>•</span>}

                  <span>{pilihan.format}</span>

                  <span>•</span>

                  <span>{pilihan.kategori}</span>
                </div>

                <div className="mt-4">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold sm:text-xs ${
                      pilihan.status === "Selesai"
                        ? "bg-green-500/15 text-green-400"
                        : pilihan.status === "Sedang ditonton"
                          ? "bg-red-500/15 text-red-400"
                          : "bg-neutral-700/70 text-neutral-200"
                    }`}
                  >
                    {pilihan.status}
                  </span>
                </div>

                {pilihan.format !== "Film" && (
                  <p className="mt-3 text-xs text-neutral-300">
                    Episode {pilihan.episode || 0}
                    {pilihan.totalEpisode
                      ? ` / ${pilihan.totalEpisode}`
                      : ""}
                  </p>
                )}
              </div>

              {/* POSTER DAN INDIKATOR */}
              <div className="flex shrink-0 flex-col items-center gap-3">
                {urlPoster ? (
                  <img
                    key={urlPoster}
                    src={urlPoster}
                    alt={`Poster ${pilihan.judul}`}
                    loading="eager"
                    decoding="async"
                    className="beranda-latar aspect-[2/3] w-28 rounded-lg object-cover shadow-xl shadow-black/70 ring-1 ring-white/15 sm:w-48"
                    style={{
                      animation: "beranda-pudar 0.6s ease-out both",
                    }}
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-28 flex-col items-center justify-center gap-2 rounded-lg bg-neutral-900 text-center ring-1 ring-white/10 sm:w-48">
                    <span className="text-3xl">🎬</span>
                    <p className="px-2 text-[10px] text-neutral-500">
                      Memuat poster...
                    </p>
                  </div>
                )}

                {/* INDIKATOR POSTER */}
                <div className="flex items-center justify-center gap-1.5">
                  {tontonan.map((t, nomor) => {
                    const aktif = t.id === pilihan.id;

                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setIndeks(nomor)}
                        aria-label={"Tampilkan " + t.judul}
                        aria-current={aktif ? "true" : undefined}
                        style={{
                          width: aktif ? 22 : 5,
                          height: 5,
                          minWidth: 0,
                          minHeight: 0,
                          padding: 0,
                          border: 0,
                          borderRadius: 999,
                          flexShrink: 0,
                        }}
                        className={`appearance-none transition-all duration-300 ${
                          aktif
                            ? "bg-red-500"
                            : "bg-neutral-500 hover:bg-neutral-300"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </article>
        </section>
      ) : (
        <section className="mx-auto max-w-[850px] rounded-2xl border border-neutral-800 bg-neutral-900 p-7 text-center">
          <div className="mb-2 text-4xl">🎬</div>

          <h3 className="text-base font-bold text-white">
            Belum ada tontonan
          </h3>

          <p className="mt-2 text-xs text-neutral-400">
            Mulai buat koleksi film, serial, dan anime favoritmu.
          </p>

          <Link
            to="/tambah"
            className="mt-4 inline-block rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700"
          >
            + Catat Tontonan Pertama
          </Link>
        </section>
      )}

      {/* STATISTIK */}
      <section className="mx-auto mt-6 grid max-w-[850px] grid-cols-3 gap-2.5 sm:gap-4">
        {daftarStatus.map((status) => {
          const jumlahStatus = tontonan.filter(
            (t) => t.status === status
          ).length;

          return (
            <div
              key={status}
              className="rounded-xl border border-neutral-800 bg-neutral-900/80 px-2 py-3 text-center sm:py-4"
            >
              <p className="text-2xl font-black text-red-500 sm:text-3xl">
                {jumlahStatus}
              </p>

              <p className="mt-1 text-[10px] text-neutral-400 sm:text-xs">
                {status}
              </p>
            </div>
          );
        })}
      </section>

      {/* JELAJAHI MENU */}
      <section className="mx-auto mt-12 max-w-[850px]">
        <div className="mb-5">
          <p className="text-[10px] font-bold uppercase tracking-[2px] text-red-500">
            Jelajahi
          </p>

          <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">
            Semua Menu
          </h3>

          <p className="mt-1 text-xs text-neutral-400">
            Akses fitur Tracker Tontonan langsung dari sini.
          </p>
        </div>

        {/* DAFTAR MENU DENGAN DESAIN MINIMALIS */}
        <div className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
          {menuBeranda.map((item) => (
            <Link
              key={item.nomor}
              to={item.tujuan}
              className="group flex items-center gap-4 border-b border-neutral-800/80 py-4 transition-colors duration-200 hover:border-red-500/60"
            >
              {/* NOMOR MENU */}
              <span className="text-xs font-medium tabular-nums text-neutral-600 transition-colors group-hover:text-red-500">
                {item.nomor}
              </span>

              {/* INFORMASI MENU */}
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-semibold text-neutral-200 transition-colors group-hover:text-red-400">
                  {item.judul}
                </h4>

                <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                  {item.isi}
                </p>
              </div>

              {/* PANAH NAVIGASI */}
              <span className="shrink-0 text-sm text-neutral-600 transition-all duration-200 group-hover:translate-x-1 group-hover:text-red-500">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
