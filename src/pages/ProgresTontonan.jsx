import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

const API_URL = "http://localhost:5000/api/tontonan";
const KEY = import.meta.env.VITE_TMDB_KEY;

function tanggalHariIni() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());
}

export default function ProgresTontonan({ tontonan, setTontonan }) {
  const [menyimpan, setMenyimpan] = useState([]);
  const [inputEpisode, setInputEpisode] = useState({});
  const [tahunRilis, setTahunRilis] = useState({});

  const daftarProgres = tontonan.filter(
    (t) => t.status === "Sedang ditonton"
  );

  // =====================================
  // MENGAMBIL TAHUN RILIS DARI TMDB
  // =====================================

  const daftarKey = daftarProgres
    .filter((t) => t.tmdbId)
    .map((t) => `${t.tmdbId}-${t.format}`)
    .join("|");

  useEffect(() => {
    let aktif = true;

    async function ambilTahunRilis() {
      if (!KEY || !daftarKey) return;

      const daftarUnik = [
        ...new Map(
          daftarProgres
            .filter((t) => t.tmdbId)
            .map((t) => [`${t.tmdbId}-${t.format}`, t])
        ).values(),
      ];

      const hasil = {};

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
  // MENGAMBIL TOKEN LOGIN
  // =====================================

  function ambilHeaderAuth() {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Akses ditolak", {
        description: "Silakan login terlebih dahulu.",
      });

      return null;
    }

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  // =====================================
  // UPDATE TONTONAN
  // =====================================

  async function ubah(id, dataBaru) {
    if (menyimpan.includes(id)) return;

    const tontonanLama = tontonan.find((t) => t.id === id);
    if (!tontonanLama) return;

    const headersAuth = ambilHeaderAuth();
    if (!headersAuth) return;

    const payload = { ...dataBaru };

    if (dataBaru.status === "Selesai") {
      const riwayatLama = Array.isArray(tontonanLama.riwayatTonton)
        ? [...tontonanLama.riwayatTonton]
        : [];

      const hariIni = tanggalHariIni();

      const indeksAktif = riwayatLama.findIndex(
        (item) =>
          typeof item === "object" &&
          item !== null &&
          !item.tanggalSelesai
      );

      if (indeksAktif !== -1) {
        riwayatLama[indeksAktif] = {
          ...riwayatLama[indeksAktif],
          tanggalSelesai: hariIni,
        };
      } else {
        const nomorTerakhir = riwayatLama.reduce(
          (maks, item) =>
            typeof item === "object" && item !== null
              ? Math.max(maks, Number(item.tontonanKe) || 0)
              : maks,
          0
        );

        riwayatLama.push({
          tontonanKe: nomorTerakhir + 1,
          tanggalMulai: hariIni,
          tanggalSelesai: hariIni,
        });
      }

      payload.riwayatTonton = riwayatLama;
    }

    try {
      setMenyimpan((sebelumnya) => [...sebelumnya, id]);

      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: headersAuth,
        body: JSON.stringify(payload),
      });

      const hasil = await response.json();

      if (!response.ok || !hasil.success) {
        throw new Error(hasil.message || "Gagal memperbarui tontonan.");
      }

      setTontonan((sebelumnya) =>
        sebelumnya.map((t) => (t.id === id ? hasil.data : t))
      );

      if (dataBaru.status === "Selesai") {
        toast.success(`${tontonanLama.judul} berhasil diselesaikan.`);
      } else {
        toast.success("Progres tontonan berhasil diperbarui.");
      }
    } catch (error) {
      console.error("Gagal memperbarui progres:", error);
      toast.error("Gagal menyimpan perubahan. Coba lagi.");
    } finally {
      setMenyimpan((sebelumnya) =>
        sebelumnya.filter((item) => item !== id)
      );
    }
  }

  // =====================================
  // VALIDASI EPISODE
  // =====================================

  function serialSudahSelesai(t, episodeSaatIni = t.episode) {
    const total = Number(t.totalEpisode) || 0;
    const episode = Number(episodeSaatIni) || 0;

    return total > 0 && episode >= total;
  }

  // =====================================
  // TANDAI SELESAI
  // =====================================

  function tandaiSelesai(t, episodeFinal = t.episode) {
    const format = t.format || "Serial";

    if (
      format === "Serial" &&
      !serialSudahSelesai(t, episodeFinal)
    ) {
      toast.error("Serial belum mencapai episode terakhir.", {
        description: `Selesaikan sampai episode ${t.totalEpisode || "terakhir"} terlebih dahulu.`,
      });
      return;
    }

    const yakin = window.confirm(
      `Apakah kamu yakin ingin menandai "${t.judul}" sebagai selesai ditonton?`
    );

    if (!yakin) return;

    ubah(t.id, {
      episode: Number(episodeFinal) || 0,
      status: "Selesai",
    });
  }

  // =====================================
  // TAMBAH EPISODE
  // =====================================

  function tambahEpisode(t) {
    const episode = Math.max(Number(t.episode) || 0, 0);
    const maks = Number(t.totalEpisode) || 0;

    if (maks > 0 && episode >= maks) return;

    const episodeBaru =
      maks > 0
        ? Math.min(episode + 1, maks)
        : episode + 1;

    setInputEpisode((sebelumnya) => ({
      ...sebelumnya,
      [t.id]: String(episodeBaru),
    }));

    ubah(t.id, { episode: episodeBaru });
  }

  // =====================================
  // INPUT EPISODE MANUAL
  // =====================================

  function simpanEpisodeManual(t) {
    const nilai = inputEpisode[t.id];

    if (nilai === undefined) return;

    if (nilai.trim() === "") {
      setInputEpisode((sebelumnya) => ({
        ...sebelumnya,
        [t.id]: String(t.episode || 0),
      }));
      return;
    }

    const angka = Math.max(Math.floor(Number(nilai) || 0), 0);
    const maks = Number(t.totalEpisode) || 0;

    const episodeBaru =
      maks > 0 ? Math.min(angka, maks) : angka;

    setInputEpisode((sebelumnya) => ({
      ...sebelumnya,
      [t.id]: String(episodeBaru),
    }));

    if (episodeBaru === Number(t.episode || 0)) return;

    ubah(t.id, { episode: episodeBaru });
  }

  // =====================================
  // RESET EPISODE
  // =====================================

  function resetEpisode(t) {
    const yakin = window.confirm(
      `Reset progres "${t.judul}" kembali ke episode 0? Riwayat tontonan tetap disimpan.`
    );

    if (!yakin) return;

    setInputEpisode((sebelumnya) => ({
      ...sebelumnya,
      [t.id]: "0",
    }));

    ubah(t.id, { episode: 0 });
  }

  // =====================================
  // HAPUS TONTONAN
  // =====================================

  async function hapus(id) {
    if (menyimpan.includes(id)) return;

    const tontonanLama = tontonan.find((t) => t.id === id);
    if (!tontonanLama) return;

    const yakin = window.confirm(
      `Yakin ingin menghapus "${tontonanLama.judul}" beserta riwayatnya?`
    );

    if (!yakin) return;

    const headersAuth = ambilHeaderAuth();
    if (!headersAuth) return;

    try {
      setMenyimpan((sebelumnya) => [...sebelumnya, id]);

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: headersAuth,
      });

      const hasil = await response.json();

      if (!response.ok || !hasil.success) {
        throw new Error(hasil.message || "Gagal menghapus tontonan.");
      }

      setTontonan((sebelumnya) =>
        sebelumnya.filter((t) => t.id !== id)
      );

      toast.success("Tontonan berhasil dihapus.");
    } catch (error) {
      console.error("Gagal menghapus tontonan:", error);
      toast.error("Gagal menghapus tontonan. Coba lagi.");
    } finally {
      setMenyimpan((sebelumnya) =>
        sebelumnya.filter((item) => item !== id)
      );
    }
  }

  // =====================================
  // STYLE TOMBOL
  // =====================================

  const tombolMerah =
    "rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40";

  const tombolAbu =
    "rounded-full bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40";

  const tombolSelesai =
    "rounded-full border border-green-500 px-5 py-2.5 text-sm font-semibold text-green-400 transition hover:bg-green-500 hover:text-black active:scale-95 disabled:cursor-not-allowed disabled:opacity-50";

  const tombolHapus =
    "rounded-full border border-red-500/50 px-5 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-600 hover:text-white active:scale-95";

  // =====================================
  // TAMPILAN
  // =====================================

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-red-500">
          Watching Progress
        </p>

        <h2 className="text-3xl font-black text-white sm:text-4xl">
          Progres Tontonan
        </h2>

        <p className="mt-2 text-sm text-neutral-400">
          Catat dan perbarui progres tontonanmu.
        </p>
      </div>

      {daftarProgres.length === 0 && (
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-8 text-center">
          <div className="mb-3 text-5xl">🎬</div>

          <h3 className="font-bold text-white">
            Belum ada progres tontonan
          </h3>

          <p className="mt-2 text-sm text-neutral-400">
            Tontonan yang sedang kamu ikuti akan muncul di sini.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {daftarProgres.map((t) => {
          const format = t.format || "Serial";
          const episode = Math.max(Number(t.episode) || 0, 0);
          const maks = Number(t.totalEpisode) || 0;

          const mencapaiBatas =
            maks > 0 && episode >= maks;

          const persen =
            maks > 0
              ? Math.min((episode / maks) * 100, 100)
              : 0;

          const sedangMenyimpan = menyimpan.includes(t.id);

          const nilaiInput =
            inputEpisode[t.id] ?? String(episode);

          const tahun =
            tahunRilis[`${t.tmdbId}-${t.format}`];

          return (
            <article
              key={t.id}
              className="group overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900 transition duration-300 hover:border-red-600/50 hover:shadow-xl hover:shadow-red-950/10"
            >
              <div className="flex flex-col gap-5 p-4 sm:flex-row sm:gap-5 sm:p-5">
                <div className="relative mx-auto aspect-[2/3] w-36 shrink-0 overflow-hidden rounded-2xl bg-neutral-800 sm:mx-0 sm:w-32">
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

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="mb-4">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="bg-neutral-800 text-neutral-300"
                      >
                        {t.kategori || "Lainnya"}
                        {tahun ? ` • ${tahun}` : ""}
                      </Badge>

                      <Badge className="bg-red-500/10 text-red-400">
                        Sedang ditonton
                      </Badge>
                    </div>

                    <h3 className="break-words text-xl font-black text-white">
                      {t.judul}
                    </h3>

                    {Array.isArray(t.riwayatTonton) &&
                      t.riwayatTonton.some(
                        (item) =>
                          typeof item === "object" &&
                          item !== null
                      ) && (
                        <p className="mt-2 text-xs font-bold text-red-400">
                          {(() => {
                            const siklusAktif = t.riwayatTonton.find(
                              (item) =>
                                typeof item === "object" &&
                                item !== null &&
                                !item.tanggalSelesai
                            );

                            const nomor =
                              siklusAktif?.tontonanKe ||
                              t.riwayatTonton.length;

                            return nomor > 1
                              ? `REWATCH × ${nomor}`
                              : "WATCH × 1";
                          })()}
                        </p>
                      )}
                  </div>

                  <div className="mb-5 rounded-2xl border border-neutral-800 bg-black/20 p-4">
                    {format === "Serial" ? (
                      <>
                        <p className="text-xs font-medium text-neutral-500">
                          Progres saat ini
                        </p>

                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="text-2xl font-black text-red-500">
                            Episode
                          </span>

                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={nilaiInput}
                            disabled={sedangMenyimpan}
                            aria-label={`Episode saat ini untuk ${t.judul}`}
                            onChange={(e) => {
                              const angka = e.target.value.replace(/\D/g, "");

                              setInputEpisode((sebelumnya) => ({
                                ...sebelumnya,
                                [t.id]: angka,
                              }));
                            }}
                            onFocus={(e) => e.target.select()}
                            onBlur={() => simpanEpisodeManual(t)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                e.currentTarget.blur();
                              }
                            }}
                            className="w-20 rounded-lg border border-neutral-700 bg-neutral-900 px-2 py-1 text-center text-2xl font-black text-red-500 outline-none focus:border-red-500 disabled:opacity-50"
                          />

                          {maks > 0 && (
                            <span className="text-sm font-medium text-neutral-500">
                              / {maks}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-xs text-neutral-500">
                          Klik angka untuk mengubah episode secara manual.
                        </p>

                        {maks > 0 ? (
                          <div className="mt-3">
                            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-800">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  mencapaiBatas
                                    ? "bg-green-500"
                                    : "bg-red-500"
                                }`}
                                style={{ width: `${persen}%` }}
                              />
                            </div>

                            <div className="mt-1.5 flex items-center justify-between">
                              <p
                                className={`text-xs ${
                                  mencapaiBatas
                                    ? "font-semibold text-green-400"
                                    : "text-neutral-500"
                                }`}
                              >
                                {mencapaiBatas
                                  ? "Lengkap"
                                  : `${Math.round(persen)}% selesai`}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-yellow-500">
                            Total episode belum tersedia.
                          </p>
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

                  <div className="mt-auto flex flex-wrap gap-2">
                    {format === "Serial" && (
                      <>
                        <button
                          type="button"
                          disabled={mencapaiBatas || sedangMenyimpan}
                          onClick={() => tambahEpisode(t)}
                          className={tombolMerah}
                        >
                          + Tambah Episode
                        </button>

                        <button
                          type="button"
                          disabled={episode <= 0 || sedangMenyimpan}
                          onClick={() => {
                            const baru = Math.max(episode - 1, 0);

                            setInputEpisode((sebelumnya) => ({
                              ...sebelumnya,
                              [t.id]: String(baru),
                            }));

                            ubah(t.id, { episode: baru });
                          }}
                          className={tombolAbu}
                        >
                          − Episode
                        </button>

                        <button
                          type="button"
                          disabled={sedangMenyimpan}
                          onClick={() => resetEpisode(t)}
                          className={tombolAbu}
                        >
                          Reset
                        </button>
                      </>
                    )}

                    {(format !== "Serial" || mencapaiBatas) && (
                      <button
                        type="button"
                        onClick={() => tandaiSelesai(t)}
                        disabled={sedangMenyimpan}
                        className={tombolSelesai}
                      >
                        Tandai Selesai
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={sedangMenyimpan}
                      onClick={() => hapus(t.id)}
                      className={`${tombolHapus} disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {sedangMenyimpan ? "Memproses..." : "Hapus"}
                    </button>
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