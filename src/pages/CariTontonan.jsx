
import { useState, useEffect, useRef } from "react";

const KEY = import.meta.env.VITE_TMDB_KEY;

// =====================================
// KONFIGURASI NEGARA DAN KATEGORI
// =====================================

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

// =====================================
// FUNGSI URL TMDB
// =====================================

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

// =====================================
// DAFTAR KATEGORI DAN STYLE TOMBOL
// =====================================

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

// =====================================
// HALAMAN REKOMENDASI
// =====================================

export default function CariTontonan() {
  // State kategori dan negara.
  const [kategori, setKategori] = useState("Eropa");
  const [negara, setNegara] = useState("Indonesia");

  // State data rekomendasi.
  const [data, setData] = useState([]);
  const [halaman, setHalaman] = useState(1);
  const [totalHalaman, setTotalHalaman] = useState(1);

  // State loading dan error.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State pencarian.
  const [pencarian, setPencarian] = useState("");
  const [kataKunci, setKataKunci] = useState("");

  // State modal sinopsis.
  const [sinopsisTerbuka, setSinopsisTerbuka] = useState(false);
  const [filmDipilih, setFilmDipilih] = useState(null);
  const [sinopsis, setSinopsis] = useState("");
  const [loadingSinopsis, setLoadingSinopsis] = useState(false);
  const [errorSinopsis, setErrorSinopsis] = useState("");

  // Menyimpan hasil rekomendasi dan pencarian agar tidak mengambil data berulang.
  const cache = useRef({});

  // Menyimpan sinopsis yang sudah pernah diambil.
  const cacheSinopsis = useRef({});

  // =====================================
  // DEBOUNCE PENCARIAN
  // =====================================

  // Menunggu pengguna selesai mengetik sebelum memulai pencarian.
  useEffect(() => {
    const timer = setTimeout(() => {
      setKataKunci(pencarian.trim());
      setHalaman(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [pencarian]);

  // =====================================
  // MENGAMBIL REKOMENDASI TMDB
  // =====================================

  useEffect(() => {
    let masihAktif = true;

    async function ambilRekomendasi() {
      // Jika sedang mencari, rekomendasi tidak perlu diambil.
      if (kataKunci) return;

      if (!KEY) {
        setError("API key TMDB belum tersedia di file .env.");
        setLoading(false);
        return;
      }

      // Memeriksa apakah hasil sudah tersedia di cache.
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
        // Mengambil rekomendasi film dan serial secara bersamaan.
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

        // Menggabungkan hasil film dan serial.
        const gabungan = hasil.flatMap((kelompok) =>
          (kelompok.hasil.results || []).map((item) => ({
            ...item,
            media_type: kelompok.jenis,
          }))
        );

        // Menghapus data yang memiliki ID sama.
        const unik = Array.from(
          new Map(
            gabungan.map((item) => [
              `${item.media_type}-${item.id}`,
              item,
            ])
          ).values()
        );

        // Mengurutkan berdasarkan rating tertinggi.
        unik.sort(
          (a, b) =>
            (b.vote_average || 0) - (a.vote_average || 0)
        );

        const sepuluhFilm = unik.slice(0, 10);

        // Mengambil jumlah halaman terbesar dari kedua hasil.
        const jumlahHalaman = Math.max(
          ...hasil.map((item) => item.hasil.total_pages || 1)
        );

        // Menyimpan hasil ke cache.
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
  }, [kategori, negara, halaman, kataKunci]);

  // =====================================
  // PENCARIAN JUDUL TMDB
  // =====================================

  useEffect(() => {
    let masihAktif = true;

    async function cariTontonan() {
      if (!kataKunci) return;

      if (!KEY) {
        setError("API key TMDB belum tersedia di file .env.");
        setLoading(false);
        return;
      }

      // Memeriksa cache pencarian.
      const kunciCache = `search-${kataKunci.toLowerCase()}-${halaman}`;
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
        const parameter = new URLSearchParams({
          api_key: KEY,
          language: "id-ID",
          query: kataKunci,
          page: String(halaman),
          include_adult: "false",
        });

        const response = await fetch(
          `https://api.themoviedb.org/3/search/multi?${parameter.toString()}`
        );

        if (!response.ok) {
          throw new Error("Gagal mencari tontonan.");
        }

        const json = await response.json();

        if (!masihAktif) return;

        // Hanya mengambil hasil film dan serial.
        const hasil = (json.results || [])
          .filter(
            (item) =>
              item.media_type === "movie" ||
              item.media_type === "tv"
          )
          .slice(0, 10);

        // Menyimpan hasil pencarian ke cache.
        cache.current[kunciCache] = {
          data: hasil,
          totalHalaman: Math.max(json.total_pages || 1, 1),
        };

        setData(hasil);
        setTotalHalaman(Math.max(json.total_pages || 1, 1));
        setLoading(false);
      } catch {
        if (!masihAktif) return;

        setError(
          "Pencarian gagal. Coba periksa koneksi internet atau API TMDB."
        );

        setData([]);
        setLoading(false);
      }
    }

    cariTontonan();

    return () => {
      masihAktif = false;
    };
  }, [kataKunci, halaman]);

  // =====================================
  // MODAL SINOPSIS
  // =====================================

  // Mengambil sinopsis bahasa Indonesia, lalu Inggris jika kosong.
  async function bukaSinopsis(item) {
    setFilmDipilih(item);
    setSinopsisTerbuka(true);
    setSinopsis("");
    setErrorSinopsis("");

    const jenis = item.media_type;
    const kunci = `${jenis}-${item.id}`;

    // Menggunakan sinopsis yang sudah tersimpan jika tersedia.
    if (cacheSinopsis.current[kunci]) {
      setSinopsis(cacheSinopsis.current[kunci]);
      return;
    }

    setLoadingSinopsis(true);

    try {
      // Mengambil sinopsis bahasa Indonesia.
      const urlIndonesia =
        `https://api.themoviedb.org/3/${jenis}/${item.id}` +
        `?api_key=${KEY}&language=id-ID`;

      const responseIndonesia = await fetch(urlIndonesia);

      if (!responseIndonesia.ok) {
        throw new Error("Gagal mengambil sinopsis.");
      }

      const dataIndonesia = await responseIndonesia.json();

      let hasilSinopsis = dataIndonesia.overview?.trim() || "";

      // Mengambil sinopsis bahasa Inggris jika terjemahan kosong.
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

  // Menutup modal dan mengosongkan data sinopsis.
  function tutupSinopsis() {
    setSinopsisTerbuka(false);
    setFilmDipilih(null);
    setSinopsis("");
    setErrorSinopsis("");
  }

  // =====================================
  // FUNGSI FILTER DAN PENCARIAN
  // =====================================

  // Mengganti kategori rekomendasi.
  function pilihKategori(nama) {
    setKategori(nama);
    setHalaman(1);
  }

  // Mengganti negara asal tontonan.
  function pilihNegara(nama) {
    setNegara(nama);
    setHalaman(1);
  }

  // Menghapus kata kunci pencarian.
  function hapusPencarian() {
    setPencarian("");
    setKataKunci("");
    setHalaman(1);
  }

  // Mengambil tahun rilis film atau serial.
  function tahunFilm(item) {
    return (
      item.release_date ||
      item.first_air_date ||
      ""
    ).slice(0, 4);
  }

  const sedangMencari = Boolean(kataKunci);

  // =====================================
  // TAMPILAN HALAMAN
  // =====================================

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header halaman */}
      <div className="mb-8 text-center">

        <p className="mb-1 text-sm font-semibold tracking-widest text-red-500">
          RECOMMENDATIONS
        </p>

        <h2 className="text-3xl font-black text-white sm:text-4xl">
          Rekomendasi Tontonan
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm text-neutral-400">
          Temukan rekomendasi sekaligus cari film, serial,
          anime, dan animasi dari berbagai negara.
        </p>
      </div>

      {/* Kolom pencarian */}
      <div className="mx-auto mb-8 max-w-2xl">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-neutral-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </div>

          <input
            type="text"
            value={pencarian}
            onChange={(e) => setPencarian(e.target.value)}
            placeholder="Cari judul film atau serial..."
            className="w-full rounded-full border border-neutral-700 bg-neutral-900 py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-neutral-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
          />

          {pencarian && (
            <button
              type="button"
              onClick={hapusPencarian}
              aria-label="Hapus pencarian"
              className="absolute inset-y-0 right-4 text-lg text-neutral-400 transition hover:text-white"
            >
              ×
            </button>
          )}
        </div>

        <p className="mt-2 pl-4 text-xs text-neutral-500">
          {sedangMencari
            ? `Hasil pencarian untuk "${kataKunci}"`
            : "Ketik judul untuk mencari tontonan melalui TMDB."}
        </p>
      </div>

      {/* Filter kategori hanya tampil saat tidak mencari */}
      {!sedangMencari && (
        <>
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

          {/* Pilihan negara untuk kategori Asia */}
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
        </>
      )}

      {/* Informasi hasil */}
      {!loading && !error && (
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-neutral-400">
            {sedangMencari
              ? `Hasil pencarian: ${kataKunci}`
              : `Rekomendasi ${kategori}${
                  kategori === "Asia" ? ` • ${negara}` : ""
                }`}
          </p>

          <p className="shrink-0 text-xs text-neutral-500">
            Halaman {halaman}
          </p>
        </div>
      )}

      {/* Tampilan loading */}
      {loading && (
        <div className="py-20 text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-neutral-700 border-t-red-500" />

          <p className="text-sm text-neutral-400">
            {sedangMencari
              ? "Mencari tontonan di TMDB..."
              : "Mengambil rekomendasi dari TMDB..."}
          </p>
        </div>
      )}

      {/* Pesan error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/40 bg-red-950/20 p-5 text-center">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Daftar poster film dan serial */}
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
                {/* Poster dan rating */}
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

                {/* Informasi judul */}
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

      {/* Pesan jika hasil kosong */}
      {!loading && !error && data.length === 0 && (
        <p className="py-12 text-center text-neutral-400">
          {sedangMencari
            ? `Tontonan "${kataKunci}" tidak ditemukan. Coba judul lainnya.`
            : "Belum ada rekomendasi untuk kategori ini."}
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

      {/* Keterangan sumber data */}
      <p className="mt-6 text-center text-xs text-neutral-600">
        Data film dan poster disediakan oleh TMDB.
      </p>

      {/* =====================================
          MODAL DETAIL DAN SINOPSIS
      ===================================== */}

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
            {/* Tombol tutup modal */}
            <button
              type="button"
              onClick={tutupSinopsis}
              aria-label="Tutup sinopsis"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/70 text-xl text-white transition hover:border-red-500 hover:bg-red-600"
            >
              ×
            </button>

            <div className="grid gap-5 p-5 sm:grid-cols-[150px_1fr] sm:p-7">
              {/* Poster pada modal */}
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

              {/* Informasi dan sinopsis */}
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

                {/* Isi sinopsis */}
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

            {/* Keterangan sumber sinopsis */}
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
