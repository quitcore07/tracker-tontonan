import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

// Menghasilkan tanggal hari ini.
function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
}

export default function ProgresEpisode({ tontonan, setTontonan }) {
  function ubah(id, dataBaru) {
    setTontonan(
      tontonan.map((t) => {
        if (t.id !== id) return t;

        // Membersihkan data Season dan Part lama.
        const {
          season,
          part,
          ...dataLama
        } = t;

        // Jika status berubah menjadi selesai,
        // tambahkan tanggal hari ini ke riwayat.
        if (dataBaru.status === "Selesai") {
          const riwayatLama = Array.isArray(dataLama.riwayatTonton)
            ? dataLama.riwayatTonton
            : [];

          return {
            ...dataLama,
            ...dataBaru,
            tanggalInput: dataLama.tanggalInput || tanggalHariIni(),
            riwayatTonton: [
              ...riwayatLama,
              tanggalHariIni(),
            ],
          };
        }

        return {
          ...dataLama,
          ...dataBaru,
        };
      })
    );
  }

  const tombolMerah =
    "rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 active:scale-95";

  const tombolAbu =
    "rounded-full bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-700 active:scale-95";

  const tombolSelesai =
    "rounded-full border border-green-500 px-5 py-2.5 text-sm font-semibold text-green-400 transition hover:bg-green-500 hover:text-black active:scale-95";

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-red-500">
          Watching Progress
        </p>

        <h2 className="text-3xl font-black text-white sm:text-4xl">
          Progres Tontonan
        </h2>

        <p className="mt-2 text-sm text-neutral-400">
          Catat sampai mana kamu menonton.
        </p>
      </div>

      {/* Jika belum ada tontonan */}
      {tontonan.length === 0 && (
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-8 text-center">
          <div className="mb-3 text-5xl">🎬</div>

          <h3 className="font-bold text-white">
            Belum ada progres tontonan
          </h3>

          <p className="mt-2 text-sm text-neutral-400">
            Tambahkan film atau serial melalui menu Catat Tontonan.
          </p>
        </div>
      )}

      {/* Daftar tontonan */}
      <div className="flex flex-col gap-5">
        {tontonan.map((t) => {
          const format = t.format || "Serial";
          const episode = Math.max(Number(t.episode) || 0, 0);

          // Batas episode dari TMDB (0 = tidak diketahui).
          const maks = Number(t.totalEpisode) || 0;
          const mencapaiBatas = maks > 0 && episode >= maks;
          const persen = maks > 0 ? Math.min((episode / maks) * 100, 100) : 0;

          const terkunci =
            format === "Serial" && episode < 1;

          const selesai = t.status === "Selesai";

          return (
            <article
              key={t.id}
              className="group overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900 transition duration-300 hover:border-red-600/50 hover:shadow-xl hover:shadow-red-950/10"
            >
              <div className="flex flex-col gap-5 p-4 sm:flex-row sm:gap-6 sm:p-5">
                {/* Poster */}
                <div className="relative mx-auto aspect-[2/3] w-36 shrink-0 overflow-hidden rounded-2xl bg-neutral-800 sm:mx-0 sm:w-40">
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

                  <Badge className="absolute left-2 top-2 bg-black/80 text-white backdrop-blur">
                    {format}
                  </Badge>
                </div>

                {/* Informasi dan kontrol */}
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="mb-4">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="bg-neutral-800 text-neutral-300"
                      >
                        {t.kategori || "Lainnya"}
                      </Badge>

                      <Badge
                        className={
                          selesai
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }
                      >
                        {t.status || "Belum ditonton"}
                      </Badge>
                    </div>

                    <h3 className="break-words text-xl font-black text-white sm:text-2xl">
                      {t.judul}
                    </h3>
                  </div>

                  {/* Informasi progres */}
                  <div className="mb-5 rounded-2xl border border-neutral-800 bg-black/20 p-4">
                    {format === "Serial" ? (
                      <>
                        <p className="text-xs font-medium text-neutral-500">
                          Progres saat ini
                        </p>

                        <p className="mt-1 text-2xl font-black text-red-500">
                          Episode {episode}
                          {maks > 0 && (
                            <span className="ml-2 text-sm font-medium text-neutral-500">
                              dari {maks}
                            </span>
                          )}
                        </p>

                        {/* Bar progres */}
                        {maks > 0 && (
                          <div className="mt-3">
                            <Progress value={persen} />

                            <p className="mt-1.5 text-xs text-neutral-500">
                              {Math.round(persen)}% selesai
                            </p>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="text-xs font-medium text-neutral-500">
                          Jenis tontonan
                        </p>

                        <p className="mt-1 text-xl font-bold text-red-500">
                          Film
                        </p>
                      </>
                    )}
                  </div>

                  {/* Kontrol progres */}
                  <div className="mt-auto">
                    {selesai ? (
                      <button
                        type="button"
                        onClick={() =>
                          ubah(t.id, {
                            status: "Sedang ditonton",
                          })
                        }
                        className={tombolMerah}
                      >
                        Tonton Lagi
                      </button>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {format === "Serial" && (
                          <>
                            <button
                              type="button"
                              disabled={mencapaiBatas}
                              onClick={() =>
                                ubah(t.id, {
                                  episode:
                                    maks > 0
                                      ? Math.min(episode + 1, maks)
                                      : episode + 1,
                                })
                              }
                              className={`${tombolMerah} disabled:cursor-not-allowed disabled:opacity-40`}
                            >
                              + Episode
                            </button>

                            <button
                              type="button"
                              disabled={episode <= 0}
                              onClick={() =>
                                ubah(t.id, {
                                  episode: Math.max(episode - 1, 0),
                                })
                              }
                              className={`${tombolAbu} disabled:cursor-not-allowed disabled:opacity-40`}
                            >
                              − Episode
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                ubah(t.id, { episode: 0 })
                              }
                              className={tombolAbu}
                            >
                              Reset
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            ubah(t.id, { status: "Selesai" })
                          }
                          disabled={terkunci}
                          className={
                            terkunci
                              ? "cursor-not-allowed rounded-full border border-red-500/50 px-5 py-2.5 text-sm font-semibold text-red-400/50"
                              : tombolSelesai
                          }
                        >
                          Tandai Selesai
                        </button>

                        {terkunci && (
                          <p className="w-full rounded-2xl border border-red-500/30 bg-red-950/20 px-4 py-3 text-xs leading-relaxed text-red-400">
                            Tonton minimal 1 episode untuk membuka tombol Tandai Selesai.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}