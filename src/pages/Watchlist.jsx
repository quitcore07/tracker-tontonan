
import { useState } from "react";
import { daftarKategori, daftarStatus } from "../data/tontonan";

export default function Watchlist({ tontonan, setTontonan }) {
  const [kategori, setKategori] = useState("Semua");
  const [idKonfirmasi, setIdKonfirmasi] = useState(null);

  const tampil =
    kategori === "Semua"
      ? tontonan
      : tontonan.filter((t) => t.kategori === kategori);

  function hapus(id) {
    setTontonan(tontonan.filter((t) => t.id !== id));
    setIdKonfirmasi(null);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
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

      {/* Filter kategori */}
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

      {tontonan.length === 0 && (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-10 text-center">
          <p className="text-lg font-bold text-white">
            Watchlist masih kosong
          </p>

          <p className="mt-2 text-sm text-neutral-400">
            Tambahkan film atau serial melalui menu Tambah Judul.
          </p>
        </div>
      )}

      {/* Daftar berdasarkan status */}
      {daftarStatus.map((status) => {
        const isi = tampil.filter((t) => t.status === status);

        if (isi.length === 0) return null;

        return (
          <section key={status} className="mb-12">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">
                {status}
              </h3>

              <span className="rounded-full bg-neutral-800 px-3 py-1 text-xs text-neutral-400">
                {isi.length} judul
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {isi.map((t) => (
                <article
                  key={t.id}
                  className="group overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 transition duration-300 hover:-translate-y-1 hover:border-red-600/60 hover:shadow-xl hover:shadow-red-950/20"
                >
                  {/* Poster */}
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

                    <span className="absolute left-2 top-2 rounded-full bg-black/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      {t.format || "Tontonan"}
                    </span>
                  </div>

                  {/* Informasi tontonan */}
                  <div className="p-3">
                    <h4 className="line-clamp-2 min-h-10 text-sm font-bold text-white">
                      {t.judul}
                    </h4>

                    <p className="mt-1 text-xs text-neutral-500">
                      {t.kategori}
                    </p>

                    {t.episode > 0 && t.status !== "Selesai" && (
                      <p className="mt-2 text-xs text-neutral-300">
                        Episode {t.episode}
                      </p>
                    )}

                    {t.rating > 0 && (
                      <p className="mt-2 text-xs text-yellow-400">
                        ★ {t.rating}/5
                      </p>
                    )}

                    {t.catatan && (
                      <p className="mt-2 line-clamp-2 text-xs text-neutral-400">
                        {t.catatan}
                      </p>
                    )}

                    {/* Konfirmasi hapus */}
                    {idKonfirmasi === t.id ? (
                      <div className="mt-4">
                        <p className="mb-2 text-xs text-neutral-300">
                          Hapus judul ini?
                        </p>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => hapus(t.id)}
                            className="flex-1 rounded-full bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700"
                          >
                            Ya, hapus
                          </button>

                          <button
                            type="button"
                            onClick={() => setIdKonfirmasi(null)}
                            className="flex-1 rounded-full bg-neutral-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-neutral-600"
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
        );
      })}

      {tontonan.length > 0 && tampil.length === 0 && (
        <p className="rounded-2xl border border-neutral-800 bg-neutral-900 p-8 text-center text-sm text-neutral-400">
          Belum ada tontonan dalam kategori {kategori}.
        </p>
      )}
    </main>
  );
}
