import { useState, useEffect } from "react";
import { Link } from "react-router";
import { daftarStatus } from "../data/tontonan";

const KEY = import.meta.env.VITE_TMDB_KEY;

const URL_BACKDROP = "https://image.tmdb.org/t/p/w1280";
const URL_POSTER = "https://image.tmdb.org/t/p/w500";

// Mengambil backdrop dan poster dari TMDB untuk satu judul.
async function cariGambar(t) {
  if (!KEY) return null;

  const jenis = t.format === "Film" ? "movie" : "tv";

  try {
    let data = null;

    // Jika punya ID TMDB, ambil langsung. Jika tidak, cari lewat judul.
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

    return {
      backdrop: data.backdrop_path ? URL_BACKDROP + data.backdrop_path : "",
      poster: data.poster_path ? URL_POSTER + data.poster_path : "",
    };
  } catch {
    return null;
  }
}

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

export default function Beranda({ tontonan }) {
  const [indeks, setIndeks] = useState(0);
  const [gambar, setGambar] = useState({}); // gambar per id tontonan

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

  // Mengambil gambar dari TMDB untuk judul yang sedang tampil.
  useEffect(() => {
    if (!pilihan || gambar[pilihan.id]) return;

    let aktif = true;

    cariGambar(pilihan).then((hasil) => {
      if (aktif && hasil) {
        setGambar((lama) => ({ ...lama, [pilihan.id]: hasil }));
      }
    });

    return () => {
      aktif = false;
    };
  }, [pilihan]);

  const dataGambar = pilihan ? gambar[pilihan.id] : null;

  const urlLatar = dataGambar?.backdrop || "";
  const urlPoster = pilihan ? pilihan.poster || dataGambar?.poster || "" : "";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <style>{gaya}</style>

      {/* HERO */}
      <section className="mb-10 text-center">
        <h2 className="judul-banner text-3xl font-black text-white sm:text-5xl">
          Semua tontonanmu,{" "}
          <span className="text-red-500">satu tempat.</span>
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm text-neutral-300 sm:text-base">
          Simpan film, series, dan anime yang ingin, sedang, atau sudah kamu
          tonton.
        </p>
      </section>

      {/* KARTU PILIHAN */}
      {pilihan ? (
        <section className="mx-auto max-w-[960px]">
          <article className="relative overflow-hidden rounded-3xl border border-red-600/50 bg-neutral-950 shadow-2xl shadow-red-950/30">
            {/* Gambar latar: backdrop dari TMDB, cadangan poster yang di-zoom */}
            {urlLatar ? (
              <img
                key={`latar-${urlLatar}`}
                src={urlLatar}
                alt=""
                aria-hidden="true"
                className="beranda-latar absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              urlPoster && (
                <img
                  key={`cadangan-${urlPoster}`}
                  src={urlPoster}
                  alt=""
                  aria-hidden="true"
                  className="beranda-latar absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-sm"
                />
              )
            )}

            {/* Gelap di kiri supaya teks terbaca, gambar tetap terlihat di kanan */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/70 to-black/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            {/* Semburat merah di pojok kanan atas */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_0%,rgba(220,38,38,0.35),transparent_45%)]" />

            <div
              key={pilihan.id}
              className="pudar relative flex min-h-[320px] items-center justify-between gap-4 p-5 sm:min-h-[415px] sm:gap-8 sm:p-10"
            >
              {/* Teks */}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-red-300 sm:text-sm">
                  Pilihan dari watchlist kamu
                </p>

                <h3 className="mt-2 break-words text-2xl font-black leading-tight text-white sm:text-4xl">
                  {pilihan.judul}
                </h3>

                <p className="mt-2 text-xs text-neutral-200 sm:text-base">
                  {pilihan.kategori}
                  {" • "}
                  {pilihan.status}
                  {pilihan.format !== "Film" &&
                    ` • Ep ${pilihan.episode || 0}`}
                </p>

                <div className="mt-5 flex flex-wrap gap-2 sm:mt-7">
                  <Link
                    to="/progres"
                    className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-red-700 active:scale-95 sm:px-6 sm:py-3.5 sm:text-sm"
                  >
                    ▶ Lihat Progres
                  </Link>

                  <Link
                    to="/daftar"
                    className="rounded-lg bg-white/15 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/25 active:scale-95 sm:px-6 sm:py-3.5 sm:text-sm"
                  >
                    Lihat Watchlist
                  </Link>
                </div>

                {/* Indikator (ukuran dikunci inline supaya tidak tertimpa CSS global) */}
                <div className="mt-6 flex flex-wrap items-center gap-1.5 sm:mt-8">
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
                          width: aktif ? 28 : 6,
                          height: 6,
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

              {/* Poster */}
              <div className="w-28 shrink-0 sm:w-52">
                {urlPoster ? (
                  <img
                    key={urlPoster}
                    src={urlPoster}
                    alt={`Poster ${pilihan.judul}`}
                    loading="eager"
                    decoding="async"
                    className="beranda-latar aspect-[2/3] w-full rounded-xl object-cover shadow-2xl shadow-black/70 ring-1 ring-white/15"
                    style={{ animation: "beranda-pudar 0.6s ease-out both" }}
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-full flex-col items-center justify-center gap-2 rounded-xl bg-neutral-900 text-center ring-1 ring-white/10">
                    <span className="text-4xl">🎬</span>
                    <p className="px-2 text-[10px] text-neutral-500 sm:text-xs">
                      Memuat poster...
                    </p>
                  </div>
                )}
              </div>
            </div>
          </article>
        </section>
      ) : (
        <section className="mx-auto max-w-[960px] rounded-3xl border border-neutral-800 bg-neutral-900 p-10 text-center">
          <div className="mb-3 text-5xl">🎬</div>

          <h3 className="text-lg font-bold text-white">
            Belum ada tontonan
          </h3>

          <p className="mt-2 text-sm text-neutral-400">
            Mulai buat koleksi film, series, dan anime favoritmu.
          </p>

          <Link
            to="/tambah"
            className="mt-5 inline-block rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
          >
            + Catat Tontonan Pertama
          </Link>
        </section>
      )}

      {/* STATISTIK */}
      <section className="mx-auto mt-8 grid max-w-[960px] grid-cols-3 gap-3 sm:gap-5">
        {daftarStatus.map((status) => {
          const jumlahStatus = tontonan.filter(
            (t) => t.status === status
          ).length;

          return (
            <div
              key={status}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/80 px-2 py-5 text-center sm:py-7"
            >
              <p className="text-3xl font-black text-red-500 sm:text-4xl">
                {jumlahStatus}
              </p>

              <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
                {status}
              </p>
            </div>
          );
        })}
      </section>
    </main>
  );
}