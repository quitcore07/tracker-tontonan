
import { useState, useEffect } from "react";
import { daftarKategori } from "../data/tontonan";

const KEY = import.meta.env.VITE_TMDB_KEY;

export default function Watchlist({ tontonan, setTontonan }) {
  // =====================================
  // STATE
  // =====================================

  const [kategori, setKategori] = useState("Semua");
  const [idKonfirmasi, setIdKonfirmasi] = useState(null);
  const [menghapus, setMenghapus] = useState(false);
  const [tahunRilis, setTahunRilis] = useState({});

  // =====================================
  // FILTER WATCHLIST
  // =====================================

  // Watchlist hanya menampilkan tontonan berstatus Mau ditonton.
  const daftarWatchlist = tontonan.filter(
    (t) => t.status === "Mau ditonton"
  );

  // Filter kategori tetap berlaku pada daftar Watchlist.
  const tampil =
    kategori === "Semua"
      ? daftarWatchlist
      : daftarWatchlist.filter((t) => t.kategori === kategori);

  // =====================================
  // MENGAMBIL TAHUN RILIS DARI TMDB
  // =====================================

  // Penanda agar request TMDB tidak diulang setiap render.
  const daftarKey = daftarWatchlist
    .filter((t) => t.tmdbId)
    .map((t) => `${t.tmdbId}-${t.format}`)
    .join("|");

  // Mengambil tahun rilis langsung dari TMDB.
  useEffect(() => {
    let aktif = true;

    async function ambilTahunRilis() {
      if (!KEY || !daftarKey) return;

      // Menghindari request berulang untuk judul yang sama.
      const daftarUnik = [
        ...new Map(
          daftarWatchlist
            .filter((t) => t.tmdbId)
            .map((t) => [`${t.tmdbId}-${t.format}`, t])
        ).values(),
      ];

      const hasil = {};

      // Mengambil detail film atau serial dari TMDB.
      await Promise.all(
        daftarUnik.map(async (t) => {
          try {
            const jenis = t.format === "Film" ? "movie" : "tv";

            const response = await fetch(
              `https://api.themoviedb.org/3/${jenis}/${t.tmdbId}?api_key=${KEY}&language=id-ID`
            );

            if (!response.ok) return;

            const data = await response.json();

            const tanggal =
              jenis === "movie"
                ? data.release_date
                : data.first_air_date;

            if (tanggal) {
              hasil[`${t.tmdbId}-${t.format}`] =
                tanggal.slice(0, 4);
            }
          } catch (error) {
            console.error(
              `Gagal mengambil tahun rilis ${t.judul}:`,
              error
            );
          }
        })
      );

      // Memperbarui tahun rilis jika komponen masih aktif.
      if (aktif) {
        setTahunRilis((sebelumnya) => ({
          ...sebelumnya,
          ...hasil,
        }));
      }
    }

    ambilTahunRilis();

    return () => {
      aktif = false;
    };
  }, [daftarKey]);

  // =====================================
  // HAPUS TONTONAN
  // =====================================

  // Menghapus tontonan dari database.
  async function hapus(id) {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Silakan login terlebih dahulu.");
      return;
    }

    setMenghapus(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/tontonan/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const hasil = await response.json();

      if (!response.ok || !hasil.success) {
        throw new Error(
          hasil.message || "Gagal menghapus tontonan."
        );
      }

      // Memperbarui daftar setelah data berhasil dihapus.
      setTontonan((sebelumnya) =>
        sebelumnya.filter((t) => t.id !== id)
      );

      setIdKonfirmasi(null);
    } catch (error) {
      console.error("Gagal menghapus tontonan:", error);
      alert("Gagal menghapus tontonan. Coba lagi.");
    } finally {
      setMenghapus(false);
    }
  }

  // =====================================
  // TAMPILAN
  // =====================================

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">

      {/* HEADER HALAMAN */}
      <div className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-red-500">
          My Collection
        </p>

        <h2 className="text-3xl font-black text-white sm:text-4xl">
          Watchlist
        </h2>

        <p className="mt-2 text-sm text-neutral-400">
          Semua film dan serial yang ingin kamu tonton.
        </p>
      </div>

      {/* FILTER KATEGORI */}
      <div className="mb-10 flex flex-wrap gap-2">
        {["Semua", ...daftarKategori].map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKategori(k)}
            className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${
              kategori === k
                ? "border-red-600 bg-red-600 text-white"
                : "border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-red-500 hover:text-white"
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {/* TAMPILAN JIKA WATCHLIST KOSONG */}
      {daftarWatchlist.length === 0 && (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-10 text-center">
          <div className="mb-3 text-4xl">🎬</div>

          <p className="text-lg font-bold text-white">
            Watchlist masih kosong
          </p>

          <p className="mt-2 text-sm text-neutral-400">
            Tambahkan film atau serial dengan status Mau ditonton.
          </p>
        </div>
      )}

      {/* DAFTAR WATCHLIST */}
      {tampil.length > 0 && (
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">
              Mau ditonton
            </h3>

            <span className="rounded-full bg-neutral-800 px-3 py-1 text-xs text-neutral-400">
              {tampil.length} judul
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {tampil.map((t) => (
              <article
                key={t.id}
                className="group overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 transition duration-300 hover:-translate-y-1 hover:border-red-600/60 hover:shadow-xl hover:shadow-red-950/20"
              >

                {/* POSTER TONTONAN */}
                <div className="relative aspect-[2/3] overflow-hidden bg-neutral-800">
                  {t.poster ? (
                    <img
                      src={t.poster}
                      alt={`Poster ${t.judul}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center">
                      <span className="text-4xl">🎬</span>

                      <p className="text-xs text-neutral-500">
                        Poster belum tersedia
                      </p>
                    </div>
                  )}

                  {/* LABEL FORMAT */}
                  <span className="absolute left-2 top-2 rounded-full bg-black/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    {t.format || "Tontonan"}
                  </span>
                </div>

                {/* INFORMASI TONTONAN */}
                <div className="p-3">
                  <h4 className="line-clamp-2 min-h-10 text-sm font-bold text-white">
                    {t.judul}
                  </h4>

                  {/* KATEGORI DAN TAHUN RILIS */}
                  <p className="mt-1 text-xs text-neutral-500">
                    {t.kategori}
                    {tahunRilis[`${t.tmdbId}-${t.format}`]
                      ? ` • ${tahunRilis[`${t.tmdbId}-${t.format}`]}`
                      : ""}
                  </p>

                  {/* INFORMASI EPISODE UNTUK SERIAL */}
                  {t.format === "Serial" ? (
                    <p className="mt-2 text-xs font-medium text-neutral-400">
                      Mulai dari episode:{" "}
                      <span className="font-bold text-red-400">
                        {Number(t.episode) || 0}
                      </span>
                    </p>
                  ) : (
                    // Ruang kosong agar posisi tombol Film sejajar dengan Serial.
                    <div className="mt-2 h-4" />
                  )}

                  {/* CATATAN TONTONAN */}
                  {t.catatan && (
                    <p className="mt-2 line-clamp-2 text-xs text-neutral-400">
                      {t.catatan}
                    </p>
                  )}

                  {/* KONFIRMASI HAPUS */}
                  {idKonfirmasi === t.id ? (
                    <div className="mt-4">
                      <p className="mb-2 text-xs text-neutral-300">
                        Hapus judul ini?
                      </p>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => hapus(t.id)}
                          disabled={menghapus}
                          className="flex-1 rounded-full bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {menghapus ? "Menghapus..." : "Ya, hapus"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setIdKonfirmasi(null)}
                          disabled={menghapus}
                          className="flex-1 rounded-full bg-neutral-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-neutral-600 disabled:opacity-50"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIdKonfirmasi(t.id)}
                      className="mt-4 w-full rounded-full border border-red-500/50 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-600 hover:text-white"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* PESAN JIKA KATEGORI YANG DIPILIH KOSONG */}
      {daftarWatchlist.length > 0 && tampil.length === 0 && (
        <p className="rounded-2xl border border-neutral-800 bg-neutral-900 p-8 text-center text-sm text-neutral-400">
          Belum ada tontonan dalam kategori {kategori}.
        </p>
      )}
    </main>
  );
}
