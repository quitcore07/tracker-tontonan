import { useState } from "react";
import { daftarKategori } from "../data/tontonan";

export default function SudahDitonton({ tontonan, setTontonan }) {
  const [idKonfirmasi, setIdKonfirmasi] = useState(null);
  const [konfirmasiSemua, setKonfirmasiSemua] = useState(false);
  const [ketikan, setKetikan] = useState("");
  const [filter, setFilter] = useState("Semua");

  // Mengambil semua tontonan yang sudah selesai.
  const riwayat = tontonan.filter(
    (t) => t.status === "Selesai"
  );

  // Filter kategori yang memiliki riwayat.
  const kategoriTampil = daftarKategori.filter(
    (k) =>
      (filter === "Semua" || filter === k) &&
      riwayat.some((t) => t.kategori === k)
  );

  // Mengubah status menjadi sedang ditonton.
  function tontonLagi(id) {
    setTontonan(
      tontonan.map((t) =>
        t.id === id
          ? { ...t, status: "Sedang ditonton" }
          : t
      )
    );

    setIdKonfirmasi(null);
  }

  // Memberikan rating.
  function beriRating(id, nilai) {
    setTontonan(
      tontonan.map((t) =>
        t.id === id
          ? { ...t, rating: nilai }
          : t
      )
    );
  }

  // Menghapus satu judul.
  function hapus(id) {
    setTontonan(
      tontonan.filter((t) => t.id !== id)
    );

    setIdKonfirmasi(null);
  }

  // Menghapus seluruh riwayat selesai.
  function hapusSemua() {
    setTontonan(
      tontonan.filter((t) => t.status !== "Selesai")
    );

    setKonfirmasiSemua(false);
    setKetikan("");
  }

  // Membatalkan penghapusan semua riwayat.
  function batalHapusSemua() {
    setKonfirmasiSemua(false);
    setKetikan("");
  }

  const tombolMerah =
    "rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700 active:scale-95";

  const tombolAbu =
    "rounded-full bg-neutral-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-700 active:scale-95";

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">

      {/* Header */}
      <div className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-red-500">
          Watch History
        </p>

        <h2 className="text-3xl font-black text-white sm:text-4xl">
          Sudah Ditonton
        </h2>

        <p className="mt-2 text-sm text-neutral-400">
          Daftar film dan serial yang sudah selesai kamu tonton.
        </p>

        {riwayat.length > 0 && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900 px-4 py-2">
            <span className="text-lg">🎬</span>

            <span className="text-sm font-semibold text-white">
              {riwayat.length} judul selesai ditonton
            </span>
          </div>
        )}
      </div>

      {/* Kondisi riwayat kosong */}
      {riwayat.length === 0 && (
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-10 text-center">
          <div className="mb-4 text-5xl">
            🍿
          </div>

          <h3 className="text-lg font-bold text-white">
            Belum ada riwayat tontonan
          </h3>

          <p className="mt-2 text-sm text-neutral-400">
            Film atau serial yang sudah selesai akan muncul di sini.
          </p>
        </div>
      )}

      {/* Filter kategori */}
      {riwayat.length > 0 && (
        <div className="mb-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-500">
            Filter kategori
          </p>

          <div className="flex flex-wrap gap-2">
            {["Semua", ...daftarKategori].map((k) => {
              const jumlah =
                k === "Semua"
                  ? riwayat.length
                  : riwayat.filter(
                      (t) => t.kategori === k
                    ).length;

              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilter(k)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition active:scale-95 ${
                    filter === k
                      ? "border-red-600 bg-red-600 text-white"
                      : "border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-red-500 hover:text-white"
                  }`}
                >
                  {k} ({jumlah})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Daftar riwayat */}
      {riwayat.length > 0 && kategoriTampil.length === 0 && (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-8 text-center">
          <p className="text-sm text-neutral-400">
            Belum ada judul di kategori ini.
          </p>
        </div>
      )}

      {kategoriTampil.map((k) => {
        const daftarJudul = riwayat.filter(
          (t) => t.kategori === k
        );

        return (
          <section key={k} className="mb-10">

            {/* Judul kategori */}
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-black text-white">
                {k}
              </h3>

              <span className="rounded-full bg-neutral-800 px-3 py-1 text-xs font-semibold text-neutral-400">
                {daftarJudul.length} judul
              </span>
            </div>

            {/* Kartu tontonan */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {daftarJudul.map((t, nomor) => (
                <article
                  key={t.id}
                  className="group overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900 transition duration-300 hover:border-red-600/50 hover:shadow-xl hover:shadow-red-950/10"
                >
                  <div className="flex gap-4 p-4">

                    {/* Poster */}
                    <div className="relative aspect-[2/3] w-28 shrink-0 overflow-hidden rounded-2xl bg-neutral-800 sm:w-32">

                      {t.poster ? (
                        <img
                          src={t.poster}
                          alt={`Poster ${t.judul}`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-2 px-2 text-center">
                          <span className="text-3xl">
                            🎬
                          </span>

                          <p className="text-[10px] text-neutral-500">
                            Poster belum tersedia
                          </p>
                        </div>
                      )}

                      <span className="absolute left-1.5 top-1.5 rounded-full bg-black/80 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">
                        {t.format || "Tontonan"}
                      </span>
                    </div>

                    {/* Informasi */}
                    <div className="flex min-w-0 flex-1 flex-col">

                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-green-500/10 px-2.5 py-1 text-[10px] font-bold text-green-400">
                          Selesai
                        </span>

                        <span className="text-xs text-neutral-500">
                          #{nomor + 1}
                        </span>
                      </div>

                      <h4 className="break-words text-base font-black text-white sm:text-lg">
                        {t.judul}
                      </h4>

                      <p className="mt-1 text-xs text-neutral-400">
                        {t.format === "Film"
                          ? "Film"
                          : `Serial • Episode ${t.episode || 0}`}
                      </p>

                      {/* Rating */}
                      <div className="mt-3">
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                          Rating kamu
                        </p>

                        <div className="flex flex-wrap items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() =>
                                beriRating(t.id, n)
                              }
                              aria-label={`Beri rating ${n}`}
                              className={`text-xl leading-none transition hover:scale-110 ${
                                n <= (Number(t.rating) || 0)
                                  ? "text-yellow-400"
                                  : "text-neutral-700 hover:text-yellow-400"
                              }`}
                            >
                              ★
                            </button>
                          ))}

                          <span className="ml-1 text-xs text-neutral-400">
                            {t.rating > 0
                              ? `${t.rating}/5`
                              : "Belum dinilai"}
                          </span>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Tombol aksi */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-neutral-800 px-4 py-3">

                    {idKonfirmasi === t.id ? (
                      <>
                        <span className="mr-auto text-xs font-semibold text-neutral-300">
                          Yakin hapus?
                        </span>

                        <button
                          type="button"
                          onClick={() => hapus(t.id)}
                          className={tombolMerah}
                        >
                          Ya, hapus
                        </button>

                        <button
                          type="button"
                          onClick={() => setIdKonfirmasi(null)}
                          className={tombolAbu}
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => tontonLagi(t.id)}
                          className={tombolMerah}
                        >
                          Tonton Lagi
                        </button>

                        <button
                          type="button"
                          onClick={() => setIdKonfirmasi(t.id)}
                          className="rounded-full border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-600 hover:text-white active:scale-95"
                        >
                          Hapus
                        </button>
                      </>
                    )}

                  </div>
                </article>
              ))}

            </div>
          </section>
        );
      })}

      {/* Hapus seluruh riwayat */}
      {riwayat.length > 0 && (
        <div className="mt-12 border-t border-neutral-800 pt-6">

          {konfirmasiSemua ? (
            <div className="rounded-3xl border border-red-500/40 bg-neutral-900 p-5 sm:p-6">

              <div className="mb-4">
                <p className="font-black text-red-500">
                  Peringatan Penghapusan
                </p>

                <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                  Sebanyak {riwayat.length} judul akan dihapus
                  permanen dari daftar tontonan kamu dan tidak
                  bisa dibatalkan.
                </p>

                <p className="mt-2 text-sm text-neutral-400">
                  Ketik{" "}
                  <span className="font-black text-white">
                    HAPUS
                  </span>{" "}
                  untuk melanjutkan.
                </p>
              </div>

              <input
                type="text"
                value={ketikan}
                onChange={(e) => setKetikan(e.target.value)}
                placeholder="Ketik HAPUS"
                className="mb-4 w-full rounded-full border border-neutral-700 bg-neutral-950 px-5 py-3 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-red-500"
              />

              <div className="flex flex-wrap gap-2">

                <button
                  type="button"
                  onClick={hapusSemua}
                  disabled={ketikan !== "HAPUS"}
                  className={`rounded-full px-5 py-2.5 text-sm font-bold transition active:scale-95 ${
                    ketikan === "HAPUS"
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "cursor-not-allowed bg-neutral-800 text-neutral-500"
                  }`}
                >
                  Hapus semua riwayat
                </button>

                <button
                  type="button"
                  onClick={batalHapusSemua}
                  className={tombolAbu}
                >
                  Batal
                </button>

              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setKonfirmasiSemua(true)}
              className="rounded-full border border-neutral-800 px-5 py-2.5 text-xs font-semibold text-neutral-500 transition hover:border-red-500/50 hover:text-red-400"
            >
              Hapus semua riwayat
            </button>
          )}

        </div>
      )}

    </main>
  );
}