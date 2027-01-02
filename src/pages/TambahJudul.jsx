
import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  daftarKategori,
  daftarStatus,
  daftarFormat,
} from "../data/tontonan";

const KEY = import.meta.env.VITE_TMDB_KEY;
const API_URL = "http://localhost:5000/api/tontonan";

// =====================================
// STYLE INPUT DAN TOMBOL
// =====================================

const gaya =
  "w-full bg-neutral-900 border border-neutral-800 rounded-2xl px-4 py-3 text-white outline-none transition focus:border-red-600 focus:ring-1 focus:ring-red-600";

const tombolKecil =
  "flex h-11 w-11 items-center justify-center rounded-full bg-neutral-800 text-xl font-bold text-white transition hover:bg-red-600 active:scale-95";

// =====================================
// DAFTAR NEGARA
// =====================================

const negaraAsia = [
  "ID", "JP", "KR", "CN", "TH", "MY", "SG", "PH",
  "IN", "VN", "TW", "HK"
];

const negaraEropa = [
  "GB", "FR", "DE", "IT", "ES", "NL", "BE", "CH",
  "SE", "NO", "DK", "FI", "PL", "RU", "IE", "AT"
];

// =====================================
// FUNGSI TANGGAL
// =====================================

// Mengambil tanggal hari ini.
function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
}

// Memeriksa format tanggal, tanggal hari ini, dan tanggal rilis.
function tanggalValid(tanggal, tanggalRilis = "") {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return false;

  const [tahun, bulan, hari] = tanggal.split("-").map(Number);
  const objekTanggal = new Date(tahun, bulan - 1, hari);

  const valid =
    objekTanggal.getFullYear() === tahun &&
    objekTanggal.getMonth() === bulan - 1 &&
    objekTanggal.getDate() === hari;

  if (!valid) return false;
  if (tanggal > tanggalHariIni()) return false;
  if (tanggalRilis && tanggal < tanggalRilis) return false;

  return true;
}

// Mengubah tanggal menjadi format Indonesia.
function formatTanggal(tanggal) {
  if (!tanggal) return "-";

  return new Date(tanggal + "T12:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// =====================================
// INPUT TANGGAL MANUAL
// =====================================

function InputTanggal({ value, onChange }) {
  const bagian = (value || "").split("-");
  const [tahun, setTahun] = useState(bagian[0] || "");
  const [bulan, setBulan] = useState(bagian[1] || "");
  const [hari, setHari] = useState(bagian[2] || "");

  // Menggabungkan tanggal, bulan, dan tahun.
  function kirimTanggal(h, b, t) {
    if (h.length === 2 && b.length === 2 && t.length === 4) {
      onChange(`${t}-${b}-${h}`);
    } else {
      onChange("");
    }
  }

  // Mengatur input hari.
  function ubahHari(nilai) {
    const angka = nilai.replace(/\D/g, "").slice(0, 2);
    setHari(angka);
    kirimTanggal(angka, bulan, tahun);
  }

  // Mengatur input bulan.
  function ubahBulan(nilai) {
    const angka = nilai.replace(/\D/g, "").slice(0, 2);
    setBulan(angka);
    kirimTanggal(hari, angka, tahun);
  }

  // Mengatur input tahun.
  function ubahTahun(nilai) {
    const angka = nilai.replace(/\D/g, "").slice(0, 4);
    setTahun(angka);
    kirimTanggal(hari, bulan, angka);
  }

  const gayaBagian =
    "min-w-0 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-2 py-3 text-center text-white outline-none placeholder:text-neutral-600 focus:border-red-500";

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        inputMode="numeric"
        maxLength={2}
        value={hari}
        onChange={(e) => ubahHari(e.target.value)}
        placeholder="Tanggal"
        aria-label="Tanggal"
        className={`${gayaBagian} flex-[1.2]`}
      />

      <span className="text-neutral-600">/</span>

      <input
        type="text"
        inputMode="numeric"
        maxLength={2}
        value={bulan}
        onChange={(e) => ubahBulan(e.target.value)}
        placeholder="Bulan"
        aria-label="Bulan"
        className={`${gayaBagian} flex-[1.2]`}
      />

      <span className="text-neutral-600">/</span>

      <input
        type="text"
        inputMode="numeric"
        maxLength={4}
        value={tahun}
        onChange={(e) => ubahTahun(e.target.value)}
        placeholder="Tahun"
        aria-label="Tahun"
        className={`${gayaBagian} flex-[1.6]`}
      />
    </div>
  );
}

// =====================================
// MENENTUKAN KATEGORI DARI TMDB
// =====================================

// Menentukan kategori berdasarkan bahasa, genre, dan negara asal.
function tentukanKategori(item, detail) {
  const bahasa = item.original_language;
  const genre = detail.genres?.map((g) => g.id) || item.genre_ids || [];

  const negara =
    detail.production_countries?.map((n) => n.iso_3166_1) ||
    detail.origin_country ||
    item.origin_country ||
    [];

  if (genre.includes(16) && bahasa === "ja") return "Anime";
  if (genre.includes(16) && bahasa === "zh") return "Donghua";
  if (genre.includes(16)) return "Animasi";

  if (negara.some((n) => negaraAsia.includes(n))) return "Asia";
  if (negara.some((n) => negaraEropa.includes(n))) return "Eropa";

  if (["ja", "ko", "zh", "th", "id", "hi"].includes(bahasa)) {
    return "Asia";
  }

  return "Eropa";
}

// =====================================
// HALAMAN TAMBAH CATAT TONTONAN
// =====================================

export default function Tambah({ tontonan, setTontonan }) {
  const hariIni = tanggalHariIni();

  // State utama data tontonan.
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState(daftarKategori[0]);
  const [format, setFormat] = useState(daftarFormat[0]);
  const [episode, setEpisode] = useState(0);
  const [totalEpisode, setTotalEpisode] = useState(0);
  const [status, setStatus] = useState(daftarStatus[0]);
  const [catatan, setCatatan] = useState("");

  // State tanggal tontonan.
  const [tanggalSelesai, setTanggalSelesai] = useState(hariIni);
  const [tanggalRilis, setTanggalRilis] = useState("");

  // State pencarian TMDB.
  const [hasilCari, setHasilCari] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorCari, setErrorCari] = useState("");

  // State informasi judul yang dipilih.
  const [poster, setPoster] = useState("");
  const [tmdbId, setTmdbId] = useState(null);
  const [judulDipilih, setJudulDipilih] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);

  // =====================================
  // PENCARIAN JUDUL TMDB
  // =====================================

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

    // Memberi jeda agar pencarian tidak dilakukan setiap ketikan.
    const waktuTunggu = setTimeout(async () => {
      setLoading(true);
      setErrorCari("");

      try {
        const response = await fetch(
          `https://api.themoviedb.org/3/search/multi?api_key=${KEY}&query=${encodeURIComponent(judul)}&language=id-ID`
        );

        if (!response.ok) throw new Error("Pencarian gagal");

        const data = await response.json();

        // Mengambil maksimal enam hasil film atau serial.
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

  // =====================================
  // MEMILIH JUDUL DARI TMDB
  // =====================================

  // Mengambil informasi lengkap dari judul yang dipilih.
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

    // Mengambil tanggal rilis awal dari hasil pencarian.
    const rilisAwal =
      jenis === "movie"
        ? item.release_date
        : item.first_air_date;

    setTanggalRilis(rilisAwal || "");

    try {
      const response = await fetch(
        `https://api.themoviedb.org/3/${jenis}/${item.id}?api_key=${KEY}&language=id-ID`
      );

      if (!response.ok) throw new Error("Detail tidak ditemukan");

      const detail = await response.json();

      // Mengambil kategori dan informasi episode.
      setKategori(tentukanKategori(item, detail));

      const tanggalDetail =
        jenis === "movie"
          ? detail.release_date
          : detail.first_air_date;

      setTanggalRilis(tanggalDetail || rilisAwal || "");

      const total =
        jenis === "tv" ? Number(detail.number_of_episodes) || 0 : 0;

      setTotalEpisode(total);
      setEpisode(0);
    } catch {
      setKategori(tentukanKategori(item, item));
    }
  }

  // =====================================
  // MEMERIKSA DATA TONTONAN YANG SAMA
  // =====================================

  // Mencocokkan judul menggunakan TMDB ID atau nama.
  function judulSama(item) {
    if (tmdbId && item.tmdbId) {
      return String(item.tmdbId) === String(tmdbId);
    }

    return (
      item.judul?.trim().toLowerCase() ===
      judul.trim().toLowerCase()
    );
  }

  const tontonanAda = tontonan.find((item) => judulSama(item));

  // Memeriksa apakah judul sudah selesai ditonton.
  const tontonanSelesai =
    tontonanAda?.status === "Selesai" ? tontonanAda : null;

  const tanggalRilisDipakai =
    tontonanAda?.releaseDate || tanggalRilis;

  // Mengosongkan pilihan judul agar bisa mencari judul lain.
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
    setCatatan("");
    setTanggalSelesai(hariIni);
    setTanggalRilis("");
    setErrorCari("");
  }

  // =====================================
  // VALIDASI EPISODE DAN STATUS
  // =====================================

  // Membatasi episode agar tidak kurang dari nol atau melebihi total.
  function batasiEpisode(nilai) {
    const angka = Math.max(Math.floor(Number(nilai) || 0), 0);
    return totalEpisode > 0 ? Math.min(angka, totalEpisode) : angka;
  }

  // Mengatur input episode agar hanya menerima angka.
  function ketikEpisode(teks) {
    const angka = teks.replace(/\D/g, "");

    if (angka === "") {
      setEpisode("");
      return;
    }

    setEpisode(batasiEpisode(angka));
  }

  // Serial belum bisa ditandai selesai jika episode masih nol.
  const belumNonton =
    format === "Serial" && Number(episode) < 1;

  const statusDipakai =
    belumNonton && status === "Selesai"
      ? daftarStatus[0]
      : status;

  // Memeriksa apakah episode sudah mencapai jumlah maksimal.
  const mencapaiBatas =
    totalEpisode > 0 && Number(episode) >= totalEpisode;

  // Mengembalikan seluruh form ke kondisi awal.
  function resetForm() {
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
    setTanggalSelesai(tanggalHariIni());
    setTanggalRilis("");
  }

  // =====================================
  // MENYIMPAN DATA KE DATABASE
  // =====================================

  // Menyimpan data baru atau memperbarui judul yang sudah ada.
  async function simpan() {
    if (!judul.trim() || menyimpan) return;

    // Mengambil token login terbaru dari localStorage.
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Akses ditolak", {
        description: "Silakan login terlebih dahulu.",
      });
      return;
    }

    // Judul selesai harus menggunakan fitur Tonton Lagi.
    if (tontonanSelesai) {
      toast.error("Judul ini sudah selesai ditonton.", {
        description:
          "Gunakan tombol Tonton Lagi di menu Sudah Ditonton untuk memulai siklus baru.",
      });
      return;
    }

    // Memeriksa tanggal jika statusnya selesai.
    if (statusDipakai === "Selesai") {
      if (!tanggalSelesai) {
        toast.error("Tanggal selesai menonton wajib diisi.");
        return;
      }

      if (!tanggalValid(tanggalSelesai, tanggalRilisDipakai)) {
        toast.error("Tanggal tidak valid.", {
          description: tanggalRilisDipakai
            ? `Tanggal harus antara ${formatTanggal(tanggalRilisDipakai)} dan hari ini.`
            : "Tanggal harus sesuai kalender dan tidak boleh melebihi hari ini.",
        });
        return;
      }
    }

    setMenyimpan(true);

    try {
      const episodeBaru =
        format === "Serial" ? batasiEpisode(episode) : 0;

      // Header autentikasi untuk semua request ke backend.
      const headersAuth = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      // =====================================
      // MEMPERBARUI DATA YANG SUDAH ADA
      // =====================================

      // Jika judul sudah ada, perbarui data menggunakan PUT.
      if (tontonanAda) {
        const riwayatLama = Array.isArray(tontonanAda.riwayatTonton)
          ? tontonanAda.riwayatTonton
          : [];

        let riwayatBaru = riwayatLama;

        // Membuat riwayat awal ketika status berubah menjadi sedang ditonton.
        if (
          tontonanAda.status === "Mau ditonton" &&
          statusDipakai === "Sedang ditonton" &&
          riwayatLama.length === 0
        ) {
          riwayatBaru = [
            {
              tontonanKe: 1,
              tanggalMulai: hariIni,
              tanggalSelesai: null,
            },
          ];
        }

        // Menambahkan tanggal selesai pada siklus tontonan aktif.
        if (statusDipakai === "Selesai") {
          if (riwayatBaru.length === 0) {
            riwayatBaru = [
              {
                tontonanKe: 1,
                tanggalMulai: hariIni,
                tanggalSelesai: tanggalSelesai,
              },
            ];
          } else {
            const riwayatObjek = [...riwayatBaru];
            const indeksAktif = riwayatObjek.length - 1;
            const siklusAktif = riwayatObjek[indeksAktif];

            if (
              typeof siklusAktif === "object" &&
              siklusAktif !== null
            ) {
              riwayatObjek[indeksAktif] = {
                ...siklusAktif,
                tanggalSelesai: tanggalSelesai,
              };
            } else {
              riwayatObjek[indeksAktif] = {
                tontonanKe: indeksAktif + 1,
                tanggalMulai: null,
                tanggalSelesai: tanggalSelesai,
              };
            }

            riwayatBaru = riwayatObjek;
          }
        }

        // Menyiapkan data perubahan untuk backend.
        const dataPerubahan = {
          kategori,
          format,
          status: statusDipakai,
          episode: episodeBaru,
          totalEpisode:
            format === "Serial" ? totalEpisode : 0,
          catatan,
          poster: poster || tontonanAda.poster || "",
          tmdbId: tmdbId || tontonanAda.tmdbId || null,
          riwayatTonton: riwayatBaru,
        };

        const response = await fetch(
          `${API_URL}/${tontonanAda.id}`,
          {
            method: "PUT",
            headers: headersAuth,
            body: JSON.stringify(dataPerubahan),
          }
        );

        const hasil = await response.json();

        if (!response.ok || !hasil.success) {
          throw new Error(
            hasil.message || "Gagal memperbarui tontonan."
          );
        }

        // Memperbarui data pada tampilan setelah berhasil disimpan.
        setTontonan((sebelumnya) =>
          sebelumnya.map((item) =>
            item.id === tontonanAda.id
              ? hasil.data
              : item
          )
        );

        toast.success("Data tontonan berhasil diperbarui", {
          description: `${judul} • Episode ${episodeBaru}`,
        });

        resetForm();
        return;
      }

      // =====================================
      // MENAMBAHKAN DATA BARU
      // =====================================

      // Membuat riwayat awal sesuai status tontonan.
      const riwayatAwal =
        statusDipakai === "Sedang ditonton"
          ? [
              {
                tontonanKe: 1,
                tanggalMulai: hariIni,
                tanggalSelesai: null,
              },
            ]
          : statusDipakai === "Selesai"
            ? [
                {
                  tontonanKe: 1,
                  tanggalMulai: hariIni,
                  tanggalSelesai: tanggalSelesai,
                },
              ]
            : [];

      // Menyiapkan seluruh data sebelum dikirim ke backend.
      const itemBaru = {
        judul: judul.trim(),
        kategori,
        format,
        status: statusDipakai,
        episode: episodeBaru,
        totalEpisode: format === "Serial" ? totalEpisode : 0,
        rating: 0,
        tanggalInput: hariIni,
        riwayatTonton: riwayatAwal,
        catatan,
        poster,
        tmdbId,
      };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: headersAuth,
        body: JSON.stringify(itemBaru),
      });

      const hasil = await response.json();

      if (!response.ok || !hasil.success) {
        throw new Error(
          hasil.message || "Gagal menyimpan tontonan."
        );
      }

      // Menampilkan data baru tanpa perlu memuat ulang halaman.
      setTontonan((sebelumnya) => [
        ...sebelumnya,
        hasil.data,
      ]);

      toast.success("Tontonan berhasil ditambahkan", {
        description: itemBaru.judul,
      });

      resetForm();
    } catch (error) {
      console.error("Gagal menyimpan tontonan:", error);

      toast.error("Gagal menyimpan tontonan", {
        description:
          error.message || "Periksa koneksi backend PostgreSQL.",
      });
    } finally {
      setMenyimpan(false);
    }
  }

  // =====================================
  // KONDISI TAMPILAN
  // =====================================

  const modeRewatch = Boolean(tontonanSelesai);

  const tanggalSelesaiValid =
    tanggalSelesai &&
    tanggalValid(tanggalSelesai, tanggalRilisDipakai);

  return (
    <main className="max-w-xl mx-auto px-6 py-10">
      {/* Judul halaman */}
      <div className="mb-2">
        <p className="text-sm font-semibold tracking-widest text-red-500">
          ADD TO WATCHLIST
        </p>

        <h2 className="text-3xl font-black">
          Tambah Catat Tontonan
        </h2>
      </div>

      <p className="mb-6 text-sm text-neutral-400">
        Catat film atau serial yang ingin, sedang, atau sudah kamu tonton.
      </p>

      <div className="flex flex-col gap-5">
        {/* Pencarian TMDB */}
        <div className="relative">
          <input
            value={judul}
            readOnly={judulDipilih}
            onChange={(e) => setJudul(e.target.value)}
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

          {/* Daftar hasil pencarian */}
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

              <p className="font-bold text-white">{judul}</p>

              <p className="mt-1 text-sm text-neutral-400">
                {format} • {kategori}
                {format === "Serial" && totalEpisode > 0
                  ? ` • ${totalEpisode} episode`
                  : ""}
              </p>

              {tanggalRilis && (
                <p className="mt-1 text-xs text-neutral-500">
                  Rilis: {formatTanggal(tanggalRilis)}
                </p>
              )}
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

        {/* Informasi jika judul sudah ada di daftar */}
        {tontonanAda && (
          <div className="rounded-2xl border border-red-500/40 bg-red-950/20 p-4">
            <p className="text-sm font-bold text-red-400">
              Judul ini sudah ada di daftar tontonan.
            </p>

            <p className="mt-1 text-xs leading-relaxed text-neutral-300">
              Status saat ini: {tontonanAda.status}.
              {tontonanAda.status === "Sedang ditonton"
                ? " Data yang kamu simpan akan memperbarui progres judul yang sudah ada, bukan membuat judul baru."
                : tontonanAda.status === "Mau ditonton"
                  ? " Data yang kamu simpan akan memperbarui judul yang sudah ada."
                  : " Untuk menonton ulang, gunakan tombol Tonton Lagi di menu Sudah Ditonton."}
            </p>
          </div>
        )}

        {/* Pilihan kategori */}
        <label className="flex flex-col gap-2 text-sm text-neutral-400">
          Kategori

          <select
            value={kategori}
            disabled={judulDipilih}
            onChange={(e) => setKategori(e.target.value)}
            className={`${gaya} disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {daftarKategori.map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </label>

        {/* Pilihan format */}
        <label className="flex flex-col gap-2 text-sm text-neutral-400">
          Format

          <select
            value={format}
            disabled={judulDipilih}
            onChange={(e) => setFormat(e.target.value)}
            className={`${gaya} disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {daftarFormat.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </label>

        {/* Input progres episode untuk serial */}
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
                : "Masukkan jumlah episode yang sudah kamu tonton."}
            </p>
          </div>
        )}

        {/* Pilihan status tontonan */}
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

        {/* Pemberitahuan jika episode masih nol */}
        {belumNonton && (
          <p className="rounded-2xl border border-red-500/50 bg-red-950/20 px-4 py-3 text-sm text-red-400">
            Pilihan <b>"Selesai"</b> masih terkunci.
            Isi Episode minimal <b>1</b> untuk membukanya.
          </p>
        )}

        {/* Input tanggal selesai jika status selesai */}
        {statusDipakai === "Selesai" && (
          <div className="flex flex-col gap-2 text-sm text-neutral-400">
            <label>Selesai ditonton pada</label>

            <InputTanggal
              key={`${judul}-${modeRewatch}`}
              value={tanggalSelesai}
              onChange={setTanggalSelesai}
            />

            <p className="text-xs text-neutral-500">
              Pilih tanggal, bulan, dan tahun secara manual.
            </p>

            {tanggalRilis && (
              <p className="text-xs text-neutral-500">
                Batas tanggal: {formatTanggal(tanggalRilis)} sampai{" "}
                {formatTanggal(hariIni)}.
              </p>
            )}

            {tanggalSelesai && !tanggalValid(
              tanggalSelesai,
              tanggalRilisDipakai
            ) && (
              <p className="text-xs text-red-400">
                Tanggal harus valid, tidak boleh sebelum tanggal rilis, dan tidak boleh melewati hari ini.
              </p>
            )}
          </div>
        )}

        {/* Menampilkan tanggal pencatatan otomatis */}
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 px-4 py-3">
          <p className="text-xs text-neutral-500">
            Tanggal dicatat otomatis
          </p>

          <p className="mt-1 text-sm font-semibold text-neutral-300">
            {formatTanggal(hariIni)}
          </p>
        </div>

        {/* Catatan tambahan */}
        <input
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Catatan (opsional)"
          className={gaya}
        />

        {/* Tombol menyimpan atau memperbarui data */}
        <button
          type="button"
          onClick={simpan}
          disabled={
            menyimpan ||
            !judul.trim() ||
            (statusDipakai === "Selesai" &&
              !tanggalSelesaiValid)
          }
          className="w-full rounded-full bg-red-600 px-6 py-3 font-bold text-white transition hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {menyimpan
            ? "Menyimpan..."
            : tontonanSelesai
              ? "Sudah Selesai Ditonton"
              : tontonanAda
                ? "Perbarui Tontonan"
                : "Simpan Tontonan"}
        </button>
      </div>
    </main>
  );
}
