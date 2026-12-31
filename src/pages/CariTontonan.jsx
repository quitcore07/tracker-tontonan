
import { useState, useEffect, useRef } from "react";

const KEY = import.meta.env.VITE_TMDB_KEY;

const NEGARA_ASIA = {
  Indonesia: "id",
  Korea: "ko",
  Jepang: "ja",
  Thailand: "th",
  China: "zh",
};

const EROPA =
  "with_origin_country=GB|FR|DE|ES|IT|SE|DK|NO";

const ANIMASI = "with_genres=16";
const BUKAN_ANIMASI = "without_genres=16";

// Membuat URL rekomendasi TMDB.
function buatUrl(jenis, filter, halaman, minVote = 100) {
  const parameter = new URLSearchParams({
    api_key: KEY,
    language: "id-ID",
    sort_by: "vote_average.desc",
    "vote_count.gte": String(minVote),
    page: String(halaman),
  });

  return `https://api.themoviedb.org/3/discover/${jenis}?${parameter.toString()}&${filter}`;
}

// Menentukan sumber rekomendasi berdasarkan kategori.
function buatDaftarUrl(kategori, negara, halaman) {
  if (kategori === "Eropa") {
    return [
      {
        jenis: "movie",
        url: buatUrl("movie", EROPA, halaman),
      },
      {
        jenis: "tv",
        url: buatUrl("tv", EROPA, halaman),
      },
    ];
  }

  if (kategori === "Asia") {
    const bahasa = NEGARA_ASIA[negara];
    const filter = `with_original_language=${bahasa}&${BUKAN_ANIMASI}`;

    const minVote =
      negara === "Indonesia" || negara === "Thailand" ? 30 : 100;

    return [
      {
        jenis: "movie",
        url: buatUrl("movie", filter, halaman, minVote),
      },
      {
        jenis: "tv",
        url: buatUrl("tv", filter, halaman, minVote),
      },
    ];
  }

  if (kategori === "Anime") {
    const filter = `${ANIMASI}&with_original_language=ja`;

    return [
      {
        jenis: "movie",
        url: buatUrl("movie", filter, halaman),
      },
      {
        jenis: "tv",
        url: buatUrl("tv", filter, halaman),
      },
    ];
  }

  if (kategori === "Animasi") {
    const filter = `${ANIMASI}&with_original_language=en`;

    return [
      {
        jenis: "movie",
        url: buatUrl("movie", filter, halaman),
      },
      {
        jenis: "tv",
        url: buatUrl("tv", filter, halaman),
      },
    ];
  }

  if (kategori === "Donghua") {
    const filter = `${ANIMASI}&with_original_language=zh`;

    return [
      {
        jenis: "movie",
        url: buatUrl("movie", filter, halaman, 30),
      },
      {
        jenis: "tv",
        url: buatUrl("tv", filter, halaman, 30),
      },
    ];
  }

  return [];
}

const daftarKategori = [
  "Eropa",
  "Asia",
  "Anime",
  "Animasi",
  "Donghua",
];

const TOMBOL_AKTIF =
  "bg-red-600 text-white border-red-600";

const TOMBOL_NONAKTIF =
  "bg-neutral-900 text-neutral-300 border-neutral-700 hover:border-red-500 hover:text-white";

export default function CariTontonan() {
  const [kategori, setKategori] = useState("Eropa");
  const [negara, setNegara] = useState("Indonesia");

  const [data, setData] = useState([]);
  const [halaman, setHalaman] = useState(1);
  const [totalHalaman, setTotalHalaman] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State modal sinopsis.
  const [sinopsisTerbuka, setSinopsisTerbuka] = useState(false);
  const [filmDipilih, setFilmDipilih] = useState(null);
  const [sinopsis, setSinopsis] = useState("");
  const [loadingSinopsis, setLoadingSinopsis] = useState(false);
  const [errorSinopsis, setErrorSinopsis] = useState("");

  // Cache rekomendasi.
  const cache = useRef({});

  // Cache sinopsis agar tidak mengambil data yang sama berulang kali.
  const cacheSinopsis = useRef({});

  useEffect(() => {
    let masihAktif = true;

    async function ambilRekomendasi() {
      if (!KEY) {
        setError("API key TMDB belum tersedia di file .env.");
        setLoading(false);
        return;
      }

      const kunciCache = `${kategori}-${negara}-${halaman}`;
      const dataTersimpan = cache.current[kunciCache];

      if (dataTersimpan) {
        setData(dataTersimpan.data);
        setTotalHalaman(dataTersimpan.totalHalaman);
        setLoading(false);
        setError("");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const daftarUrl = buatDaftarUrl(
          kategori,
          negara,
          halaman
        );

        const hasil = await Promise.all(
          daftarUrl.map(async (item) => {
            const response = await fetch(item.url);

            if (!response.ok) {
              throw new Error("Gagal mengambil data TMDB.");
            }

            const json = await response.json();

            return {
              jenis: item.jenis,
              hasil: json,
            };
          })
        );

        if (!masihAktif) return;

        const gabungan = hasil.flatMap((kelompok) =>
          (kelompok.hasil.results || []).map((item) => ({
            ...item,
            media_type: kelompok.jenis,
          }))
        );

        const unik = Array.from(
          new Map(
            gabungan.map((item) => [
              `${item.media_type}-${item.id}`,
              item,
            ])
          ).values()
        );

        unik.sort(
          (a, b) =>
            (b.vote_average || 0) - (a.vote_average || 0)
        );

        // Maksimal 10 poster per halaman, sesuai kode awal.
        const sepuluhFilm = unik.slice(0, 10);

        const jumlahHalaman = Math.max(
          ...hasil.map((item) => item.hasil.total_pages || 1)
        );

        cache.current[kunciCache] = {
          data: sepuluhFilm,
          totalHalaman: jumlahHalaman,
        };

        setData(sepuluhFilm);
        setTotalHalaman(jumlahHalaman);
        setLoading(false);
      } catch {
        if (!masihAktif) return;

        setError(
          "Rekomendasi gagal dimuat. Coba periksa koneksi internet atau API TMDB."
        );
        setData([]);
        setLoading(false);
      }
    }

    ambilRekomendasi();

    return () => {
      masihAktif = false;
    };
  }, [kategori, negara, halaman]);

  // Mengambil sinopsis Indonesia, lalu Inggris jika kosong.
  async function bukaSinopsis(item) {
    setFilmDipilih(item);
    setSinopsisTerbuka(true);
    setSinopsis("");
    setErrorSinopsis("");

    const jenis = item.media_type;
    const kunci = `${jenis}-${item.id}`;

    // Menggunakan cache jika sinopsis pernah diambil.
    if (cacheSinopsis.current[kunci]) {
      setSinopsis(cacheSinopsis.current[kunci]);
      return;
    }

    setLoadingSinopsis(true);

    try {
      // Prioritas bahasa Indonesia.
      const urlIndonesia =
        `https://api.themoviedb.org/3/${jenis}/${item.id}` +
        `?api_key=${KEY}&language=id-ID`;

      const responseIndonesia = await fetch(urlIndonesia);

      if (!responseIndonesia.ok) {
        throw new Error("Gagal mengambil sinopsis.");
      }

      const dataIndonesia = await responseIndonesia.json();

      let hasilSinopsis = dataIndonesia.overview?.trim() || "";

      // Jika Indonesia kosong, coba bahasa Inggris.
      if (!hasilSinopsis) {
        const urlInggris =
          `https://api.themoviedb.org/3/${jenis}/${item.id}` +
          `?api_key=${KEY}&language=en-US`;

        const responseInggris = await fetch(urlInggris);

        if (!responseInggris.ok) {
          throw new Error("Gagal mengambil sinopsis bahasa Inggris.");
        }

        const dataInggris = await responseInggris.json();

        hasilSinopsis = dataInggris.overview?.trim() || "";
      }

      if (hasilSinopsis) {
        cacheSinopsis.current[kunci] = hasilSinopsis;
        setSinopsis(hasilSinopsis);
      } else {
        setSinopsis(
          "Sinopsis belum tersedia dalam bahasa Indonesia maupun bahasa Inggris."
        );
      }
    } catch {
      setErrorSinopsis(
        "Sinopsis gagal dimuat. Periksa koneksi internet dan coba lagi."
      );
    } finally {
      setLoadingSinopsis(false);
    }
  }

  function tutupSinopsis() {
    setSinopsisTerbuka(false);
    setFilmDipilih(null);
    setSinopsis("");
    setErrorSinopsis("");
  }

  function pilihKategori(nama) {
    setKategori(nama);
    setHalaman(1);
  }

  function pilihNegara(nama) {
    setNegara(nama);
    setHalaman(1);
  }

  function tahunFilm(item) {
    return (
      item.release_date ||
      item.first_air_date ||
      ""
    ).slice(0, 4);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-red-500">
          Discover Your Next Watch
        </p>

        <h2 className="text-3xl font-black text-white sm:text-4xl">
          Cari Tontonan
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm text-neutral-400">
          Temukan film, serial, anime, dan animasi dari
          berbagai negara melalui rekomendasi TMDB.
        </p>
      </div>

      {/* Pilihan kategori */}
      <div className="mb-4 flex flex-wrap justify-center gap-2">
        {daftarKategori.map((nama) => (
          <button
            key={nama}
            type="button"
            onClick={() => pilihKategori(nama)}
            className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
              kategori === nama
                ? TOMBOL_AKTIF
                : TOMBOL_NONAKTIF
            }`}
          >
            {nama}
          </button>
        ))}
      </div>

      {/* Pilihan negara Asia */}
      {kategori === "Asia" && (
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {Object.keys(NEGARA_ASIA).map((nama) => (
            <button
              key={nama}
              type="button"
              onClick={() => pilihNegara(nama)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                negara === nama
                  ? TOMBOL_AKTIF
                  : TOMBOL_NONAKTIF
              }`}
            >
              {nama}
            </button>
          ))}
        </div>
      )}

      {kategori !== "Asia" && <div className="mb-8" />}

      {/* Informasi halaman */}
      {!loading && !error && (
        <div className="mb-5 flex items-center justify-between">
          <p className="text-sm text-neutral-400">
            Rekomendasi {kategori}
            {kategori === "Asia" ? ` • ${negara}` : ""}
          </p>

          <p className="text-xs text-neutral-500">
            Halaman {halaman}
          </p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="py-20 text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-neutral-700 border-t-red-500" />

          <p className="text-sm text-neutral-400">
            Mengambil rekomendasi dari TMDB...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/40 bg-red-950/20 p-5 text-center">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Daftar poster */}
      {!loading && !error && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {data.map((item) => {
            const judul = item.title || item.name;
            const tahun = tahunFilm(item);

            const poster = item.poster_path
              ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
              : "";

            return (
              <button
                key={`${item.media_type}-${item.id}`}
                type="button"
                onClick={() => bukaSinopsis(item)}
                aria-label={`Lihat sinopsis ${judul}`}
                className="group overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 text-left transition duration-300 hover:-translate-y-1 hover:border-red-600/60 hover:shadow-xl hover:shadow-red-950/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <div className="relative aspect-[2/3] overflow-hidden bg-neutral-800">
                  {poster ? (
                    <img
                      src={poster}
                      alt={`Poster ${judul}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center px-3 text-center text-sm text-neutral-500">
                      Poster tidak tersedia
                    </div>
                  )}

                  <div className="absolute left-2 top-2 rounded-full bg-black/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    {item.media_type === "movie" ? "Film" : "Serial"}
                  </div>

                  <div className="absolute bottom-2 right-2 rounded-full bg-black/80 px-3 py-1 text-xs font-bold text-yellow-400 backdrop-blur">
                    ★ {Number(item.vote_average || 0).toFixed(1)}
                  </div>
                </div>

                <div className="p-3">
                  <h3 className="line-clamp-2 min-h-10 text-sm font-bold text-white">
                    {judul}
                  </h3>

                  <p className="mt-2 text-xs text-neutral-500">
                    {tahun || "Tahun tidak tersedia"}
                  </p>

                  <p className="mt-2 text-xs font-semibold text-red-400">
                    Lihat sinopsis →
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <p className="py-12 text-center text-neutral-400">
          Belum ada rekomendasi untuk kategori ini.
        </p>
      )}

      {/* Navigasi halaman */}
      {!loading && !error && data.length > 0 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setHalaman((sebelumnya) => sebelumnya - 1)}
            disabled={halaman <= 1}
            className="rounded-full border border-neutral-700 bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:border-red-500 disabled:cursor-not-allowed disabled:opacity-30"
          >
            ← Sebelumnya
          </button>

          <span className="text-sm text-neutral-400">
            {halaman}
          </span>

          <button
            type="button"
            onClick={() => setHalaman((sebelumnya) => sebelumnya + 1)}
            disabled={halaman >= totalHalaman}
            className="rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-30"
          >
            Selanjutnya →
          </button>
        </div>
      )}

      <p className="mt-6 text-center text-xs text-neutral-600">
        Data film dan poster disediakan oleh TMDB.
      </p>

      {/* Modal sinopsis */}
      {sinopsisTerbuka && filmDipilih && (
        <div
          onClick={tutupSinopsis}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-[1px]"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-sinopsis"
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-950 shadow-2xl shadow-black/50"
          >
            <button
              type="button"
              onClick={tutupSinopsis}
              aria-label="Tutup sinopsis"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/70 text-xl text-white transition hover:border-red-500 hover:bg-red-600"
            >
              ×
            </button>

            <div className="grid gap-5 p-5 sm:grid-cols-[150px_1fr] sm:p-7">
              <div className="mx-auto w-36 overflow-hidden rounded-2xl bg-neutral-900 sm:mx-0 sm:w-full">
                {filmDipilih.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w342${filmDipilih.poster_path}`}
                    alt={`Poster ${filmDipilih.title || filmDipilih.name}`}
                    className="aspect-[2/3] h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[2/3] items-center justify-center p-3 text-center text-xs text-neutral-500">
                    Poster tidak tersedia
                  </div>
                )}
              </div>

              <div className="min-w-0 pt-1">
                <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-red-500">
                  Detail Tontonan
                </p>

                <h3
                  id="judul-sinopsis"
                  className="pr-8 text-xl font-black text-white sm:text-2xl"
                >
                  {filmDipilih.title || filmDipilih.name}
                </h3>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                  <span className="rounded-full bg-neutral-800 px-3 py-1">
                    {filmDipilih.media_type === "movie" ? "Film" : "Serial"}
                  </span>

                  <span>
                    {tahunFilm(filmDipilih) || "Tahun tidak tersedia"}
                  </span>

                  <span className="font-bold text-yellow-400">
                    ★ {Number(filmDipilih.vote_average || 0).toFixed(1)}
                  </span>
                </div>

                <div className="mt-6">
                  <h4 className="mb-3 text-sm font-bold text-white">
                    Sinopsis
                  </h4>

                  {loadingSinopsis ? (
                    <div className="flex items-center gap-3 py-5">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-neutral-700 border-t-red-500" />

                      <p className="text-sm text-neutral-400">
                        Mengambil sinopsis...
                      </p>
                    </div>
                  ) : errorSinopsis ? (
                    <p className="rounded-xl border border-red-500/20 bg-red-950/20 p-4 text-sm text-red-400">
                      {errorSinopsis}
                    </p>
                  ) : (
                    <p className="text-sm leading-7 text-neutral-300">
                      {sinopsis}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-800 px-5 py-4 text-center sm:px-7">
              <p className="text-[11px] text-neutral-600">
                Sinopsis dan informasi tontonan disediakan oleh TMDB.
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
