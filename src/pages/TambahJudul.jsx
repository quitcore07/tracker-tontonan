import { useState, useEffect } from "react";
import {
  daftarKategori,
  daftarStatus,
  daftarFormat,
} from "../data/tontonan";

const KEY = import.meta.env.VITE_TMDB_KEY;

const gaya =
  "w-full bg-neutral-900 border border-neutral-800 rounded-2xl px-4 py-3 text-white outline-none transition focus:border-red-600 focus:ring-1 focus:ring-red-600";

const tombolKecil =
  "flex h-11 w-11 items-center justify-center rounded-full bg-neutral-800 text-xl font-bold text-white transition hover:bg-red-600 active:scale-95";

const negaraAsia = [
  "ID", "JP", "KR", "CN", "TH", "MY", "SG", "PH",
  "IN", "VN", "TW", "HK"
];

const negaraEropa = [
  "GB", "FR", "DE", "IT", "ES", "NL", "BE", "CH",
  "SE", "NO", "DK", "FI", "PL", "RU", "IE", "AT"
];

// Menentukan kategori berdasarkan informasi TMDB.
function tentukanKategori(item, detail) {
  const bahasa = item.original_language;
  const genre = detail.genres?.map((g) => g.id) || item.genre_ids || [];

  const negara =
    detail.production_countries?.map((n) => n.iso_3166_1) ||
    detail.origin_country ||
    item.origin_country ||
    [];

  if (genre.includes(16) && bahasa === "ja") {
    return "Anime";
  }

  if (genre.includes(16) && bahasa === "zh") {
    return "Donghua";
  }

  if (genre.includes(16)) {
    return "Animasi";
  }

  if (negara.some((n) => negaraAsia.includes(n))) {
    return "Asia";
  }

  if (negara.some((n) => negaraEropa.includes(n))) {
    return "Eropa";
  }

  if (["ja", "ko", "zh", "th", "id", "hi"].includes(bahasa)) {
    return "Asia";
  }

  return "Eropa";
}

export default function Tambah({ tontonan, setTontonan }) {
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState(daftarKategori[0]);
  const [format, setFormat] = useState(daftarFormat[0]);
  const [episode, setEpisode] = useState(0);
  const [totalEpisode, setTotalEpisode] = useState(0); // batas dari TMDB
  const [status, setStatus] = useState(daftarStatus[0]);
  const [catatan, setCatatan] = useState("");

  const [hasilCari, setHasilCari] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorCari, setErrorCari] = useState("");

  const [poster, setPoster] = useState("");
  const [tmdbId, setTmdbId] = useState(null);
  const [judulDipilih, setJudulDipilih] = useState(false);

  const [berhasil, setBerhasil] = useState(false);

  // Mencari judul melalui TMDB.
  useEffect(() => {
    if (judul.trim().length < 2 || judulDipilih) {
      setHasilCari([]);
      setLoading(false);
      return;
    }

    if (!KEY) {
      setErrorCari("API key TMDB belum tersedia.");
      return;
    }

    const waktuTunggu = setTimeout(async () => {
      setLoading(true);
      setErrorCari("");

      try {
        const response = await fetch(
          `https://api.themoviedb.org/3/search/multi?api_key=${KEY}&query=${encodeURIComponent(judul)}&language=id-ID`
        );

        if (!response.ok) {
          throw new Error("Pencarian gagal");
        }

        const data = await response.json();

        const hasil = (data.results || [])
          .filter(
            (item) =>
              item.media_type === "movie" ||
              item.media_type === "tv"
          )
          .slice(0, 6);

        setHasilCari(hasil);
      } catch {
        setErrorCari("Gagal mengambil data dari TMDB.");
        setHasilCari([]);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(waktuTunggu);
  }, [judul, judulDipilih]);

  // Memilih judul dan mengambil informasi aslinya.
  async function pilihJudul(item) {
    const nama = item.title || item.name;
    const jenis = item.media_type;

    setJudul(nama);
    setFormat(jenis === "movie" ? "Film" : "Serial");

    setPoster(
      item.poster_path
        ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
        : ""
    );

    setTmdbId(item.id);
    setJudulDipilih(true);
    setHasilCari([]);
    setEpisode(0);
    setTotalEpisode(0);
    setErrorCari("");

    try {
      const response = await fetch(
        `https://api.themoviedb.org/3/${jenis}/${item.id}?api_key=${KEY}&language=id-ID`
      );

      if (!response.ok) {
        throw new Error("Detail tidak ditemukan");
      }

      const detail = await response.json();

      setKategori(tentukanKategori(item, detail));

      // Batas episode mengikuti data TMDB (khusus serial).
      const total =
        jenis === "tv" ? Number(detail.number_of_episodes) || 0 : 0;

      setTotalEpisode(total);

      // Jika sudah terlanjur mengetik angka, sesuaikan dengan batas.
      setEpisode((sebelumnya) => {
        const angka = Number(sebelumnya) || 0;
        return total > 0 ? Math.min(angka, total) : angka;
      });
    } catch {
      setKategori(tentukanKategori(item, item));
    }
  }

  // Menghapus pilihan agar bisa mencari judul lain.
  function gantiJudul() {
    setJudul("");
    setPoster("");
    setTmdbId(null);
    setJudulDipilih(false);
    setHasilCari([]);
    setKategori(daftarKategori[0]);
    setFormat(daftarFormat[0]);
    setEpisode(0);
    setTotalEpisode(0);
    setStatus(daftarStatus[0]);
    setErrorCari("");
  }

  // Membatasi episode: tidak boleh minus dan tidak boleh melebihi
  // total episode dari TMDB (jika datanya ada).
  function batasiEpisode(nilai) {
    const angka = Math.max(Math.floor(Number(nilai) || 0), 0);
    return totalEpisode > 0 ? Math.min(angka, totalEpisode) : angka;
  }

  // Dipakai saat episode diketik langsung.
  function ketikEpisode(teks) {
    const angka = teks.replace(/\D/g, "");

    // Boleh dikosongkan sementara saat mengetik.
    if (angka === "") {
      setEpisode("");
      return;
    }

    setEpisode(batasiEpisode(angka));
  }

  const belumNonton =
    format === "Serial" && Number(episode) < 1;

  const statusDipakai =
    belumNonton && status === "Selesai"
      ? daftarStatus[0]
      : status;

  const mencapaiBatas =
    totalEpisode > 0 && Number(episode) >= totalEpisode;

  function simpan() {
    if (!judul.trim()) return;

    const idBaru =
      tontonan.length === 0
        ? 1
        : Math.max(
            ...tontonan.map((item) => Number(item.id) || 0)
          ) + 1;

    const itemBaru = {
      id: idBaru,
      judul: judul.trim(),
      kategori: kategori,
      format: format,
      status: statusDipakai,
      episode: format === "Serial" ? batasiEpisode(episode) : 0,
      totalEpisode: format === "Serial" ? totalEpisode : 0,
      rating: 0,
      tanggal: "",
      catatan: catatan,
      poster: poster,
      tmdbId: tmdbId,
    };

    setTontonan([...tontonan, itemBaru]);

    setJudul("");
    setKategori(daftarKategori[0]);
    setFormat(daftarFormat[0]);
    setEpisode(0);
    setTotalEpisode(0);
    setStatus(daftarStatus[0]);
    setCatatan("");
    setPoster("");
    setTmdbId(null);
    setJudulDipilih(false);
    setHasilCari([]);
    setBerhasil(true);
  }

  return (
    <main className="max-w-xl mx-auto px-6 py-10">
      <h2 className="text-3xl font-black mb-2">
        Catat Tontonan
      </h2>

      <p className="mb-6 text-sm text-neutral-400">
        Catat film atau serial yang ingin, sedang, atau sudah kamu tonton.
      </p>

      <div className="flex flex-col gap-5">

        {/* Pencarian TMDB */}
        <div className="relative">
          <input
            value={judul}
            readOnly={judulDipilih}
            onChange={(e) => {
              setJudul(e.target.value);
              setBerhasil(false);
            }}
            placeholder="Cari judul film atau serial..."
            className={gaya}
          />

          {loading && (
            <p className="mt-2 text-sm text-neutral-400">
              Mencari judul...
            </p>
          )}

          {errorCari && (
            <p className="mt-2 text-sm text-red-400">
              {errorCari}
            </p>
          )}

          {hasilCari.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-20 mt-2 overflow-hidden rounded-2xl border border-neutral-700 bg-neutral-900 shadow-xl">
              {hasilCari.map((item) => {
                const nama = item.title || item.name;

                const tahun = (
                  item.release_date ||
                  item.first_air_date ||
                  ""
                ).slice(0, 4);

                const gambar = item.poster_path
                  ? `https://image.tmdb.org/t/p/w92${item.poster_path}`
                  : "";

                return (
                  <button
                    type="button"
                    key={`${item.media_type}-${item.id}`}
                    onClick={() => pilihJudul(item)}
                    className="flex w-full items-center gap-3 border-b border-neutral-800 px-3 py-3 text-left transition hover:bg-neutral-800"
                  >
                    {gambar ? (
                      <img
                        src={gambar}
                        alt={nama}
                        className="h-16 w-11 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-11 items-center justify-center rounded-lg bg-neutral-800 text-xs text-neutral-500">
                        No img
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-white">
                        {nama}
                      </p>

                      <p className="mt-1 text-xs text-neutral-400">
                        {item.media_type === "movie" ? "Film" : "Serial"}
                        {tahun ? ` • ${tahun}` : ""}
                      </p>
                    </div>

                    <span className="text-red-400">›</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Informasi judul yang dipilih */}
        {judulDipilih && (
          <div className="flex items-center gap-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-3">
            {poster && (
              <img
                src={poster}
                alt={judul}
                className="h-28 w-20 rounded-xl object-cover"
              />
            )}

            <div className="min-w-0 flex-1">
              <p className="mb-1 text-xs text-green-400">
                Judul dipilih dari TMDB
              </p>

              <p className="font-bold text-white">
                {judul}
              </p>

              <p className="mt-1 text-sm text-neutral-400">
                {format} • {kategori}
                {format === "Serial" && totalEpisode > 0
                  ? ` • ${totalEpisode} episode`
                  : ""}
              </p>
            </div>

            <button
              type="button"
              onClick={gantiJudul}
              className="rounded-full bg-neutral-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-700"
            >
              Ganti
            </button>
          </div>
        )}

        {/* Kategori */}
        <label className="flex flex-col gap-2 text-sm text-neutral-400">
          Kategori

          <select
            value={kategori}
            disabled={judulDipilih}
            onChange={(e) => setKategori(e.target.value)}
            className={`${gaya} disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {daftarKategori.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </label>

        {/* Format */}
        <label className="flex flex-col gap-2 text-sm text-neutral-400">
          Format

          <select
            value={format}
            disabled={judulDipilih}
            onChange={(e) => setFormat(e.target.value)}
            className={`${gaya} disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {daftarFormat.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>

        {/* Episode hanya untuk serial */}
        {format === "Serial" && (
          <div className="flex flex-col gap-2">
            <label className="text-sm text-neutral-400">
              Progres Episode
            </label>

            <div className="flex items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-3">
              <button
                type="button"
                onClick={() =>
                  setEpisode(Math.max(Number(episode) - 1, 0))
                }
                disabled={Number(episode) <= 0}
                aria-label="Kurangi episode"
                className={`${tombolKecil} disabled:cursor-not-allowed disabled:opacity-30`}
              >
                −
              </button>

              <div className="flex-1 text-center">
                {/* Episode bisa diketik langsung */}
                <input
                  type="text"
                  inputMode="numeric"
                  value={episode}
                  onChange={(e) => ketikEpisode(e.target.value)}
                  onFocus={(e) => e.target.select()}
                  onBlur={() => {
                    if (episode === "") setEpisode(0);
                  }}
                  aria-label="Jumlah episode yang sudah ditonton"
                  className="w-24 border-0 bg-transparent p-0 text-center text-2xl font-black text-white outline-none"
                />

                <p className="text-xs text-neutral-500">
                  {totalEpisode > 0
                    ? `dari ${totalEpisode} episode`
                    : "Episode"}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setEpisode(batasiEpisode(Number(episode) + 1))
                }
                disabled={mencapaiBatas}
                aria-label="Tambah episode"
                className={`${tombolKecil} disabled:cursor-not-allowed disabled:opacity-30`}
              >
                +
              </button>
            </div>

            <p className="text-xs text-neutral-500">
              {totalEpisode > 0
                ? `Ketik langsung atau pakai tombol. Maksimal ${totalEpisode} episode sesuai data TMDB.`
                : "Masukkan jumlah episode yang sudah kamu tonton. Kamu bisa mengetiknya langsung."}
            </p>
          </div>
        )}

        {/* Status */}
        <label className="flex flex-col gap-2 text-sm text-neutral-400">
          Status

          <select
            value={statusDipakai}
            onChange={(e) => setStatus(e.target.value)}
            className={gaya}
          >
            {daftarStatus.map((s) => (
              <option
                key={s}
                value={s}
                disabled={belumNonton && s === "Selesai"}
              >
                {s}
              </option>
            ))}
          </select>
        </label>

        {belumNonton && (
          <p className="rounded-2xl border border-red-500/50 bg-red-950/20 px-4 py-3 text-sm text-red-400">
            Pilihan <b>"Selesai"</b> masih terkunci.
            Isi Episode minimal <b>1</b> untuk membukanya.
          </p>
        )}

        {/* Catatan */}
        <input
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Catatan (opsional)"
          className={gaya}
        />

        {/* Tombol simpan */}
        <button
          type="button"
          onClick={simpan}
          disabled={!judul.trim()}
          className="w-full rounded-full bg-red-600 px-6 py-3 font-bold text-white transition hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Simpan Tontonan
        </button>

        {berhasil && (
          <p className="text-center text-sm text-green-400">
            Tontonan berhasil ditambahkan.
          </p>
        )}
      </div>
    </main>
  );
}