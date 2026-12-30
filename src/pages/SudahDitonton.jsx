import { useEffect, useState } from "react";
import { toast } from "sonner";
import { daftarKategori } from "../data/tontonan";

const API_URL = "http://localhost:5000/api/tontonan";

// =====================================
// FUNGSI TANGGAL
// =====================================

function tanggalHariIni() {
  const sekarang = new Date();

  const bagian = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(sekarang);

  const ambil = (jenis) =>
    bagian.find((item) => item.type === jenis)?.value || "";

  return `${ambil("year")}-${ambil("month")}-${ambil("day")}`;
}

function formatTanggal(tanggal) {
  if (!tanggal) return "Belum diatur";

  const [tahun, bulan, hari] = tanggal.split("-").map(Number);

  if (!tahun || !bulan || !hari) return "Belum diatur";

  return new Date(tahun, bulan - 1, hari).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function tanggalValid(tanggal) {
  if (!tanggal) return false;

  const [tahun, bulan, hari] = tanggal.split("-").map(Number);

  if (!tahun || !bulan || !hari) return false;

  const hasil = new Date(tahun, bulan - 1, hari);

  return (
    hasil.getFullYear() === tahun &&
    hasil.getMonth() === bulan - 1 &&
    hasil.getDate() === hari
  );
}

// =====================================
// INPUT TANGGAL
// =====================================

function InputTanggal({ value, onChange, tanggalMinimal }) {
  const [tanggal, setTanggal] = useState("");
  const [bulan, setBulan] = useState("");
  const [tahun, setTahun] = useState("");

  useEffect(() => {
    if (value) {
      const bagian = value.split("-");
      setTahun(bagian[0] || "");
      setBulan(bagian[1] || "");
      setTanggal(bagian[2] || "");
    } else {
      setTanggal("");
      setBulan("");
      setTahun("");
    }
  }, [value]);

  function perbaruiTanggal(hariBaru, bulanBaru, tahunBaru) {
    if (
      hariBaru.length === 2 &&
      bulanBaru.length === 2 &&
      tahunBaru.length === 4
    ) {
      const hasil = `${tahunBaru}-${bulanBaru}-${hariBaru}`;

      if (tanggalValid(hasil)) {
        onChange(hasil);
      }
    }
  }

  function ubahTanggal(nilai) {
    const hasil = nilai.replace(/\D/g, "").slice(0, 2);
    setTanggal(hasil);
    perbaruiTanggal(hasil, bulan, tahun);
  }

  function ubahBulan(nilai) {
    const hasil = nilai.replace(/\D/g, "").slice(0, 2);
    setBulan(hasil);
    perbaruiTanggal(tanggal, hasil, tahun);
  }

  function ubahTahun(nilai) {
    const hasil = nilai.replace(/\D/g, "").slice(0, 4);
    setTahun(hasil);
    perbaruiTanggal(tanggal, bulan, hasil);
  }

  const gayaInput =
    "min-w-0 w-full bg-transparent text-center text-sm font-semibold text-white outline-none placeholder:text-neutral-500";

  return (
    <div className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-3 transition focus-within:border-red-500">
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1.4fr] items-center gap-2">
        <input
          type="text"
          inputMode="numeric"
          value={tanggal}
          onChange={(e) => ubahTanggal(e.target.value)}
          placeholder="Tanggal"
          aria-label="Tanggal"
          maxLength={2}
          className={gayaInput}
        />

        <span className="text-neutral-600">/</span>

        <input
          type="text"
          inputMode="numeric"
          value={bulan}
          onChange={(e) => ubahBulan(e.target.value)}
          placeholder="Bulan"
          aria-label="Bulan"
          maxLength={2}
          className={gayaInput}
        />

        <span className="text-neutral-600">/</span>

        <input
          type="text"
          inputMode="numeric"
          value={tahun}
          onChange={(e) => ubahTahun(e.target.value)}
          placeholder="Tahun"
          aria-label="Tahun"
          maxLength={4}
          className={gayaInput}
        />
      </div>

      {tanggalMinimal && (
        <p className="mt-2 text-[10px] text-neutral-500">
          Tanggal tidak boleh sebelum tanggal rilis.
        </p>
      )}
    </div>
  );
}

// =====================================
// HALAMAN SUDAH DITONTON
// =====================================

export default function SudahDitonton({ tontonan, setTontonan }) {
  const [filter, setFilter] = useState("Semua");

  const [riwayatTerbuka, setRiwayatTerbuka] = useState({});
  const [siklusTerbuka, setSiklusTerbuka] = useState(null);

  const [editTanggal, setEditTanggal] = useState(null);
  const [tanggalBaru, setTanggalBaru] = useState("");

  const [tambahUntuk, setTambahUntuk] = useState(null);
  const [tanggalTambah, setTanggalTambah] = useState("");

  const [idKonfirmasi, setIdKonfirmasi] = useState(null);
  const [konfirmasiSemua, setKonfirmasiSemua] = useState(false);
  const [ketikan, setKetikan] = useState("");

  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);

  const hariIni = tanggalHariIni();

  // =====================================
  // AUTENTIKASI JWT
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
  // DATA RIWAYAT
  // =====================================

  const riwayat = tontonan.filter((t) => t.status === "Selesai");

  const kategoriTampil = daftarKategori.filter(
    (k) =>
      (filter === "Semua" || filter === k) &&
      riwayat.some((t) => t.kategori === k)
  );

  function ambilRiwayat(t) {
    if (Array.isArray(t.riwayatTonton) && t.riwayatTonton.length > 0) {
      return t.riwayatTonton.map((item, index) => {
        if (typeof item === "string") {
          return {
            tontonanKe: index + 1,
            tanggalMulai: null,
            tanggalSelesai: item,
          };
        }

        return {
          tontonanKe: item.tontonanKe || index + 1,
          tanggalMulai: item.tanggalMulai || null,
          tanggalSelesai: item.tanggalSelesai || null,
        };
      });
    }

    return [
      {
        tontonanKe: 1,
        tanggalMulai: t.tanggalMulai || null,
        tanggalSelesai: t.tanggalSelesai || t.tanggal || null,
      },
    ];
  }

  function ambilTanggalRilis(t) {
    return t.tanggalRilis || t.releaseDate || "";
  }

  function validasiTanggal(tanggal, data) {
    if (!tanggal || !tanggalValid(tanggal)) {
      toast.error("Tanggal yang dimasukkan tidak valid.");
      return false;
    }

    if (tanggal > hariIni) {
      toast.error("Tanggal tidak boleh melebihi hari ini.");
      return false;
    }

    const tanggalRilis = ambilTanggalRilis(data);

    if (tanggalRilis && tanggal < tanggalRilis) {
      toast.error("Tanggal tidak boleh sebelum tanggal rilis.");
      return false;
    }

    return true;
  }

  // =====================================
  // UPDATE DATABASE
  // =====================================

  async function perbaruiTontonan(id, perubahan) {
    if (sedangMenyimpan) return false;

    const headersAuth = ambilHeaderAuth();
    if (!headersAuth) return false;

    setSedangMenyimpan(true);

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: headersAuth,
        body: JSON.stringify(perubahan),
      });

      const hasil = await response.json();

      if (!response.ok || !hasil.success) {
        throw new Error(hasil.message || "Gagal memperbarui tontonan.");
      }

      setTontonan((sebelumnya) =>
        sebelumnya.map((t) => (t.id === id ? hasil.data : t))
      );

      return true;
    } catch (error) {
      console.error("Gagal memperbarui tontonan:", error);
      toast.error(error.message || "Gagal menyimpan perubahan.");
      return false;
    } finally {
      setSedangMenyimpan(false);
    }
  }

  // =====================================
  // ACCORDION
  // =====================================

  function toggleRiwayat(id) {
    const akanDibuka = !riwayatTerbuka[id];

    setRiwayatTerbuka((sebelumnya) => ({
      ...sebelumnya,
      [id]: akanDibuka,
    }));

    if (!akanDibuka) {
      setSiklusTerbuka(null);
      setEditTanggal(null);
      setTanggalBaru("");
    }
  }

  function toggleSiklus(id, index) {
    setSiklusTerbuka((sebelumnya) => {
      if (sebelumnya?.id === id && sebelumnya?.index === index) {
        return null;
      }

      return { id, index };
    });

    setEditTanggal(null);
    setTanggalBaru("");
  }

  // =====================================
  // RATING
  // =====================================

  async function beriRating(id, nilai) {
    await perbaruiTontonan(id, { rating: nilai });
  }

  // =====================================
  // EDIT TANGGAL
  // =====================================

  function bukaEditTanggal(id, index, field, tanggal) {
    setSiklusTerbuka({ id, index });
    setEditTanggal({ id, index, field });
    setTanggalBaru(tanggal || hariIni);
  }

  async function simpanEditTanggal() {
    if (!editTanggal || sedangMenyimpan) return;

    const data = tontonan.find((t) => t.id === editTanggal.id);
    if (!data) return;

    if (!validasiTanggal(tanggalBaru, data)) return;

    const daftarSiklus = ambilRiwayat(data);
    const siklus = daftarSiklus[editTanggal.index];

    if (!siklus) return;

    const siklusBaru = {
      ...siklus,
      [editTanggal.field]: tanggalBaru,
    };

    if (
      siklusBaru.tanggalMulai &&
      siklusBaru.tanggalSelesai &&
      siklusBaru.tanggalSelesai < siklusBaru.tanggalMulai
    ) {
      toast.error("Tanggal selesai tidak boleh sebelum tanggal mulai.");
      return;
    }

    daftarSiklus[editTanggal.index] = siklusBaru;

    const berhasil = await perbaruiTontonan(data.id, {
      riwayatTonton: daftarSiklus,
    });

    if (!berhasil) return;

    setEditTanggal(null);
    setTanggalBaru("");
    toast.success("Tanggal siklus berhasil diperbarui.");
  }

  // =====================================
  // HAPUS SIKLUS
  // =====================================

  async function hapusSiklus(id, index) {
    if (sedangMenyimpan) return;

    const data = tontonan.find((t) => t.id === id);
    if (!data) return;

    const daftarSiklus = ambilRiwayat(data);

    if (daftarSiklus.length <= 1) {
      toast.error("Minimal harus ada satu riwayat tontonan.");
      return;
    }

    if (!window.confirm("Hapus siklus tontonan ini dari riwayat?")) {
      return;
    }

    const siklusBaru = daftarSiklus
      .filter((_, i) => i !== index)
      .map((item, i) => ({
        ...item,
        tontonanKe: i + 1,
      }));

    const berhasil = await perbaruiTontonan(id, {
      riwayatTonton: siklusBaru,
    });

    if (!berhasil) return;

    setSiklusTerbuka(null);
    setEditTanggal(null);
    setTanggalBaru("");
    toast.success("Siklus tontonan berhasil dihapus.");
  }

  // =====================================
  // TONTON ULANG
  // =====================================

  function bukaTambahTontonUlang(id) {
    setTambahUntuk(id);
    setTanggalTambah(hariIni);
  }

  async function simpanTontonUlang(id) {
    if (sedangMenyimpan) return;

    const data = tontonan.find((t) => t.id === id);
    if (!data) return;

    if (!validasiTanggal(tanggalTambah, data)) return;

    if (
      !window.confirm(
        `Mulai tonton ulang ${data.judul} dari episode 0? Riwayat sebelumnya tetap tersimpan.`
      )
    ) {
      return;
    }

    const daftarSiklus = ambilRiwayat(data);

    const siklusBaru = [
      ...daftarSiklus,
      {
        tontonanKe: daftarSiklus.length + 1,
        tanggalMulai: tanggalTambah,
        tanggalSelesai: null,
      },
    ];

    const berhasil = await perbaruiTontonan(id, {
      status: "Sedang ditonton",
      episode: 0,
      tanggalMulai: tanggalTambah,
      tanggalSelesai: null,
      riwayatTonton: siklusBaru,
    });

    if (!berhasil) return;

    setTambahUntuk(null);
    setTanggalTambah("");
    setRiwayatTerbuka((sebelumnya) => ({
      ...sebelumnya,
      [id]: false,
    }));
    setSiklusTerbuka(null);

    toast.success("Tontonan ulang berhasil dimulai.", {
      description: `${data.judul} sekarang masuk ke Progres Tontonan.`,
    });
  }

  // =====================================
  // HAPUS JUDUL
  // =====================================

  async function hapus(id) {
    if (sedangMenyimpan) return;

    const headersAuth = ambilHeaderAuth();
    if (!headersAuth) return;

    setSedangMenyimpan(true);

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: headersAuth,
      });

      const hasil = await response.json();

      if (!response.ok || !hasil.success) {
        throw new Error(hasil.message || "Gagal menghapus judul.");
      }

      setTontonan((sebelumnya) =>
        sebelumnya.filter((t) => t.id !== id)
      );

      setIdKonfirmasi(null);
      toast.success("Judul berhasil dihapus.");
    } catch (error) {
      console.error("Gagal menghapus judul:", error);
      toast.error(error.message || "Gagal menghapus judul.");
    } finally {
      setSedangMenyimpan(false);
    }
  }

  // =====================================
  // HAPUS SEMUA RIWAYAT
  // =====================================

  async function hapusSemua() {
    if (ketikan !== "HAPUS" || sedangMenyimpan) return;

    const headersAuth = ambilHeaderAuth();
    if (!headersAuth) return;

    setSedangMenyimpan(true);

    try {
      const hasilHapus = await Promise.allSettled(
        riwayat.map(async (t) => {
          const response = await fetch(`${API_URL}/${t.id}`, {
            method: "DELETE",
            headers: headersAuth,
          });

          const hasil = await response.json();

          if (!response.ok || !hasil.success) {
            throw new Error(hasil.message || `Gagal menghapus ${t.judul}.`);
          }

          return t.id;
        })
      );

      const idBerhasil = hasilHapus
        .filter((hasil) => hasil.status === "fulfilled")
        .map((hasil) => hasil.value);

      if (idBerhasil.length > 0) {
        setTontonan((sebelumnya) =>
          sebelumnya.filter((t) => !idBerhasil.includes(t.id))
        );
      }

      const jumlahGagal = hasilHapus.length - idBerhasil.length;

      if (jumlahGagal > 0) {
        toast.error(
          `${idBerhasil.length} judul terhapus, ${jumlahGagal} judul gagal dihapus.`
        );
      } else {
        toast.success("Seluruh riwayat berhasil dihapus.");
      }

      setKonfirmasiSemua(false);
      setKetikan("");
    } catch (error) {
      console.error("Gagal menghapus seluruh riwayat:", error);
      toast.error(error.message || "Gagal menghapus seluruh riwayat.");
    } finally {
      setSedangMenyimpan(false);
    }
  }

  function batalHapusSemua() {
    setKonfirmasiSemua(false);
    setKetikan("");
  }

  // =====================================
  // STYLE
  // =====================================

  const tombolMerah =
    "rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50";

  const tombolAbu =
    "rounded-full bg-neutral-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-700 active:scale-95";

  // =====================================
  // TAMPILAN
  // =====================================

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
      {/* HEADER */}
      <div className="mb-7">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[3px] text-red-500">
          Watch History
        </p>

        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Sudah Ditonton
        </h2>

        <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-400">
          Daftar film dan serial yang sudah selesai kamu tonton.
        </p>

        {riwayat.length > 0 && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900 px-4 py-2">
            <span>🎬</span>
            <span className="text-xs font-semibold text-neutral-200">
              {riwayat.length} judul selesai ditonton
            </span>
          </div>
        )}
      </div>

      {/* RIWAYAT KOSONG */}
      {riwayat.length === 0 && (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-10 text-center">
          <div className="mb-4 text-5xl">🍿</div>
          <h3 className="text-lg font-bold text-white">
            Belum ada riwayat tontonan
          </h3>
          <p className="mt-2 text-sm text-neutral-400">
            Film atau serial yang sudah selesai akan muncul di sini.
          </p>
        </div>
      )}

      {/* FILTER KATEGORI */}
      {riwayat.length > 0 && (
        <div className="mb-7">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Filter kategori
          </p>

          <div className="flex flex-wrap gap-2">
            {["Semua", ...daftarKategori].map((k) => {
              const jumlah =
                k === "Semua"
                  ? riwayat.length
                  : riwayat.filter((t) => t.kategori === k).length;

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

      {/* KATEGORI KOSONG */}
      {riwayat.length > 0 && kategoriTampil.length === 0 && (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-8 text-center">
          <p className="text-sm text-neutral-400">
            Belum ada judul di kategori ini.
          </p>
        </div>
      )}

      {/* DAFTAR KATEGORI */}
      {kategoriTampil.map((k) => {
        const daftarJudul = riwayat.filter((t) => t.kategori === k);

        return (
          <section key={k} className="mb-9">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white sm:text-xl">
                {k}
              </h3>

              <span className="rounded-full bg-neutral-800 px-3 py-1 text-[11px] font-semibold text-neutral-400">
                {daftarJudul.length} judul
              </span>
            </div>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 xl:gap-5">
              {daftarJudul.map((t, nomor) => {
                const daftarSiklus = ambilRiwayat(t);
                const jumlahTonton = daftarSiklus.length;

                const panelTerbuka = Boolean(riwayatTerbuka[t.id]);

                const tanggalRilis = ambilTanggalRilis(t);
                const tahunRilis = tanggalRilis
                  ? tanggalRilis.slice(0, 4)
                  : "";

                return (
                  <article
                    key={t.id}
                    className="group min-w-0 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 transition duration-300 hover:border-red-600/50"
                  >
                    {/* INFORMASI UTAMA */}
                    <div className="flex gap-3 p-3 sm:gap-4 sm:p-4">
                      <div className="relative aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-800 sm:w-28">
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
                            <span className="text-3xl">🎬</span>
                            <p className="text-[10px] text-neutral-500">
                              Poster belum tersedia
                            </p>
                          </div>
                        )}

                        <span className="absolute left-1 top-1 rounded-full bg-black/80 px-2 py-1 text-[9px] font-semibold text-white backdrop-blur">
                          {t.format || "Tontonan"}
                        </span>
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-green-500/10 px-2.5 py-1 text-[10px] font-bold text-green-400">
                            Selesai
                          </span>

                          <span className="text-[10px] text-neutral-500">
                            #{nomor + 1}
                          </span>
                        </div>

                        <h4 className="break-words text-base font-extrabold leading-snug text-white sm:text-lg">
                          {t.judul}
                        </h4>

                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-neutral-400">
                          {tahunRilis && <span>{tahunRilis}</span>}
                          <span>{t.kategori || "Kategori tidak tersedia"}</span>
                        </div>

                        <p className="mt-2 text-[11px] text-neutral-400">
                          {t.format === "Film"
                            ? "Film"
                            : `Episode ${t.episode || 0}${
                                t.totalEpisode ? ` / ${t.totalEpisode}` : ""
                              }`}
                        </p>

                        <div className="mt-3">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-neutral-500">
                            Ditambahkan
                          </p>
                          <p className="mt-1 text-[11px] text-neutral-300">
                            {formatTanggal(t.tanggalInput)}
                          </p>
                        </div>

                        {/* RATING */}
                        <div className="mt-3">
                          <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-neutral-500">
                            Rating kamu
                          </p>

                          <div className="flex flex-wrap items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                disabled={sedangMenyimpan}
                                onClick={() => beriRating(t.id, n)}
                                aria-label={`Beri rating ${n}`}
                                className={`text-lg leading-none transition hover:scale-110 ${
                                  n <= (Number(t.rating) || 0)
                                    ? "text-yellow-400"
                                    : "text-neutral-700 hover:text-yellow-400"
                                }`}
                              >
                                ★
                              </button>
                            ))}

                            <span className="ml-1 text-[10px] text-neutral-400">
                              {t.rating > 0
                                ? `${t.rating}/5`
                                : "Belum dinilai"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIWAYAT TONTONAN */}
                    <div className="mx-3 mb-3 sm:mx-4">
                      <button
                        type="button"
                        onClick={() => toggleRiwayat(t.id)}
                        aria-expanded={panelTerbuka}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-neutral-800 bg-neutral-950/70 px-3 py-3 text-left transition hover:border-red-500/40 hover:bg-neutral-800/50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm">
                            📅
                          </span>

                          <div className="min-w-0">
                            <p className="text-xs font-bold text-neutral-100">
                              Riwayat Tontonan
                            </p>
                            <p className="mt-0.5 text-[10px] text-neutral-500">
                              {jumlahTonton} kali ditonton
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 text-xs text-neutral-400 transition-transform duration-300 ${
                            panelTerbuka ? "rotate-180" : ""
                          }`}
                        >
                          ▼
                        </span>
                      </button>

                      {panelTerbuka && (
                        <div className="mt-2 rounded-xl border border-neutral-800 bg-neutral-950/50 p-3">
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-neutral-200">
                                Daftar siklus
                              </p>
                              <p className="mt-1 text-[10px] text-neutral-500">
                                Pilih siklus untuk melihat tanggalnya.
                              </p>
                            </div>

                            <span className="shrink-0 rounded-full bg-red-500/10 px-2.5 py-1 text-[10px] font-bold text-red-400">
                              {jumlahTonton} kali
                            </span>
                          </div>

                          <div className="max-h-[150px] space-y-2 overflow-y-auto overscroll-contain pr-2 [scrollbar-color:#525252_#171717] [scrollbar-width:thin]">
                            {daftarSiklus.map((siklus, index) => {
                              const sedangTerbuka =
                                siklusTerbuka?.id === t.id &&
                                siklusTerbuka?.index === index;

                              const sedangEdit =
                                editTanggal?.id === t.id &&
                                editTanggal?.index === index;

                              const labelSiklus =
                                index === 0 ? "WATCH" : "REWATCH";

                              return (
                                <div
                                  key={`${t.id}-${index}`}
                                  className="shrink-0 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900"
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggleSiklus(t.id, index)}
                                    aria-expanded={sedangTerbuka}
                                    className="flex min-h-[42px] w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition hover:bg-neutral-800/70"
                                  >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                      <span
                                        className={`shrink-0 rounded-md px-2 py-1 text-[9px] font-extrabold tracking-wider ${
                                          index === 0
                                            ? "bg-green-500/10 text-green-400"
                                            : "bg-red-500/10 text-red-400"
                                        }`}
                                      >
                                        {labelSiklus}
                                      </span>

                                      <span className="truncate text-xs font-semibold text-neutral-200">
                                        {index === 0
                                          ? "Tontonan pertama"
                                          : `Tonton ulang ke-${siklus.tontonanKe}`}
                                      </span>
                                    </div>

                                    <span
                                      className={`shrink-0 text-[11px] text-neutral-500 transition-transform ${
                                        sedangTerbuka ? "rotate-180" : ""
                                      }`}
                                    >
                                      ▼
                                    </span>
                                  </button>

                                  {/* DETAIL SIKLUS */}
                                  {sedangTerbuka && (
                                    <div className="border-t border-neutral-800 px-3 py-3">
                                      {/* TANGGAL MULAI */}
                                      <div className="mb-4">
                                        <div className="mb-1 flex items-center justify-between gap-2">
                                          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                                            Tanggal mulai
                                          </p>

                                          {!sedangEdit && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                bukaEditTanggal(
                                                  t.id,
                                                  index,
                                                  "tanggalMulai",
                                                  siklus.tanggalMulai
                                                )
                                              }
                                              className="text-[10px] font-semibold text-red-400 hover:text-red-300"
                                            >
                                              Edit
                                            </button>
                                          )}
                                        </div>

                                        {sedangEdit &&
                                        editTanggal.field === "tanggalMulai" ? (
                                          <div>
                                            <InputTanggal
                                              value={tanggalBaru}
                                              onChange={setTanggalBaru}
                                              tanggalMinimal={tanggalRilis}
                                            />

                                            <div className="mt-2 flex gap-2">
                                              <button
                                                type="button"
                                                onClick={simpanEditTanggal}
                                                disabled={sedangMenyimpan}
                                                className={tombolMerah}
                                              >
                                                Simpan
                                              </button>

                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setEditTanggal(null);
                                                  setTanggalBaru("");
                                                }}
                                                className={tombolAbu}
                                              >
                                                Batal
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <p className="text-xs text-neutral-300">
                                            {formatTanggal(siklus.tanggalMulai)}
                                          </p>
                                        )}
                                      </div>

                                      {/* TANGGAL SELESAI */}
                                      <div className="mb-3">
                                        <div className="mb-1 flex items-center justify-between gap-2">
                                          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                                            Tanggal selesai
                                          </p>

                                          {!sedangEdit && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                bukaEditTanggal(
                                                  t.id,
                                                  index,
                                                  "tanggalSelesai",
                                                  siklus.tanggalSelesai
                                                )
                                              }
                                              className="text-[10px] font-semibold text-red-400 hover:text-red-300"
                                            >
                                              Edit
                                            </button>
                                          )}
                                        </div>

                                        {sedangEdit &&
                                        editTanggal.field === "tanggalSelesai" ? (
                                          <div>
                                            <InputTanggal
                                              value={tanggalBaru}
                                              onChange={setTanggalBaru}
                                              tanggalMinimal={tanggalRilis}
                                            />

                                            <div className="mt-2 flex gap-2">
                                              <button
                                                type="button"
                                                onClick={simpanEditTanggal}
                                                disabled={sedangMenyimpan}
                                                className={tombolMerah}
                                              >
                                                Simpan
                                              </button>

                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setEditTanggal(null);
                                                  setTanggalBaru("");
                                                }}
                                                className={tombolAbu}
                                              >
                                                Batal
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <p className="text-xs text-neutral-300">
                                            {formatTanggal(siklus.tanggalSelesai)}
                                          </p>
                                        )}
                                      </div>

                                      {!sedangEdit && (
                                        <button
                                          type="button"
                                          disabled={sedangMenyimpan}
                                          onClick={() =>
                                            hapusSiklus(t.id, index)
                                          }
                                          className="mt-1 text-[10px] font-semibold text-red-400 transition hover:text-red-300"
                                        >
                                          Hapus siklus ini
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {jumlahTonton > 3 && (
                            <p className="mt-2 text-center text-[10px] text-neutral-500">
                              Scroll untuk melihat {jumlahTonton - 3} siklus lainnya.
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* FORM TONTON ULANG */}
                    {tambahUntuk === t.id && (
                      <div className="mx-3 mb-3 rounded-xl border border-red-500/30 bg-red-950/20 p-3 sm:mx-4">
                        <p className="mb-1 text-xs font-bold text-white">
                          Mulai Tonton Ulang
                        </p>

                        <p className="mb-3 text-[10px] leading-relaxed text-neutral-400">
                          Tontonan akan dimulai kembali dari episode 0.
                          Riwayat sebelumnya tetap tersimpan.
                        </p>

                        <label className="mb-2 block text-xs font-semibold text-neutral-300">
                          Tanggal mulai
                        </label>

                        <InputTanggal
                          value={tanggalTambah}
                          onChange={setTanggalTambah}
                          tanggalMinimal={tanggalRilis}
                        />

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => simpanTontonUlang(t.id)}
                            disabled={sedangMenyimpan}
                            className={tombolMerah}
                          >
                            Ya, mulai ulang
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setTambahUntuk(null);
                              setTanggalTambah("");
                            }}
                            className={tombolAbu}
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    )}

                    {/* AKSI KARTU */}
                    <div className="flex flex-wrap items-center gap-2 border-t border-neutral-800 px-3 py-3 sm:px-4">
                      {idKonfirmasi === t.id ? (
                        <>
                          <span className="mr-auto text-xs font-semibold text-neutral-300">
                            Yakin hapus judul ini?
                          </span>

                          <button
                            type="button"
                            disabled={sedangMenyimpan}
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
                            disabled={sedangMenyimpan}
                            onClick={() => bukaTambahTontonUlang(t.id)}
                            className={tombolMerah}
                          >
                            + Tonton Ulang
                          </button>

                          <button
                            type="button"
                            onClick={() => setIdKonfirmasi(t.id)}
                            className="rounded-full border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-600 hover:text-white active:scale-95"
                          >
                            Hapus Judul
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* HAPUS SELURUH RIWAYAT */}
      {riwayat.length > 0 && (
        <div className="mt-10 border-t border-neutral-800 pt-6">
          {konfirmasiSemua ? (
            <div className="rounded-2xl border border-red-500/40 bg-neutral-900 p-5">
              <p className="font-extrabold text-red-500">
                Peringatan Penghapusan
              </p>

              <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                Sebanyak {riwayat.length} judul akan dihapus permanen
                dari daftar tontonan kamu dan tidak bisa dibatalkan.
              </p>

              <p className="mt-2 text-sm text-neutral-400">
                Ketik <span className="font-extrabold text-white">HAPUS</span>{" "}
                untuk melanjutkan.
              </p>

              <input
                type="text"
                value={ketikan}
                onChange={(e) => setKetikan(e.target.value)}
                placeholder="Ketik HAPUS"
                className="mb-4 mt-3 w-full rounded-full border border-neutral-700 bg-neutral-950 px-5 py-3 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-red-500"
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={hapusSemua}
                  disabled={ketikan !== "HAPUS" || sedangMenyimpan}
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