import { useEffect, useState } from "react";
import { toast } from "sonner";
import { daftarKategori } from "../data/tontonan";

// Menghasilkan tanggal hari ini berdasarkan waktu Jakarta.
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

// Mengubah tanggal menjadi format Indonesia.
function formatTanggal(tanggal) {
  if (!tanggal) return "-";

  const [tahun, bulan, hari] = tanggal.split("-").map(Number);

  if (!tahun || !bulan || !hari) return "-";

  return new Date(tahun, bulan - 1, hari).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Memastikan tanggal benar-benar valid.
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

// Input tanggal manual: Tanggal / Bulan / Tahun.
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
    "min-w-0 w-full bg-transparent text-center text-base font-semibold text-white outline-none placeholder:text-neutral-500/60";

  return (
    <div className="rounded-2xl border border-neutral-700 bg-neutral-900 px-3 py-3 transition focus-within:border-red-500">
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1.4fr] items-center gap-2">
        <div className="min-w-0">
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
        </div>

        <span className="text-neutral-600">/</span>

        <div className="min-w-0">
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
        </div>

        <span className="text-neutral-600">/</span>

        <div className="min-w-0">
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
      </div>

      {tanggalMinimal && (
        <p className="mt-2 text-[10px] text-neutral-500">
          Tanggal tidak boleh sebelum tanggal rilis.
        </p>
      )}
    </div>
  );
}

export default function SudahDitonton({ tontonan, setTontonan }) {
  const [idKonfirmasi, setIdKonfirmasi] = useState(null);
  const [konfirmasiSemua, setKonfirmasiSemua] = useState(false);
  const [ketikan, setKetikan] = useState("");
  const [filter, setFilter] = useState("Semua");

  const [editTanggal, setEditTanggal] = useState(null);
  const [tanggalBaru, setTanggalBaru] = useState("");

  const [tambahUntuk, setTambahUntuk] = useState(null);
  const [tanggalTambah, setTanggalTambah] = useState("");

  const [riwayatTerbuka, setRiwayatTerbuka] = useState({});

  const hariIni = tanggalHariIni();

  // Mengambil tontonan yang sudah selesai.
  const riwayat = tontonan.filter(
    (t) => t.status === "Selesai"
  );

  // Mengambil kategori yang tersedia.
  const kategoriTampil = daftarKategori.filter(
    (k) =>
      (filter === "Semua" || filter === k) &&
      riwayat.some((t) => t.kategori === k)
  );

  // Mengambil riwayat tanggal dengan dukungan data lama.
  function ambilRiwayat(t) {
    if (
      Array.isArray(t.riwayatTonton) &&
      t.riwayatTonton.length > 0
    ) {
      return t.riwayatTonton.filter(Boolean);
    }

    return [t.tanggal || hariIni];
  }

  // Mengambil tanggal rilis jika tersedia di data tontonan.
  function ambilTanggalRilis(t) {
    return t.tanggalRilis || t.releaseDate || "";
  }

  // Memvalidasi tanggal.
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

  // Memperbarui satu data tontonan.
  function perbaruiTontonan(id, perubahan) {
    setTontonan((sebelumnya) =>
      sebelumnya.map((t) =>
        t.id === id
          ? { ...t, ...perubahan }
          : t
      )
    );
  }

  // Membuka dan menutup riwayat.
  function toggleRiwayat(id) {
    setRiwayatTerbuka((sebelumnya) => ({
      ...sebelumnya,
      [id]: !sebelumnya[id],
    }));
  }

  // Memberikan rating.
  function beriRating(id, nilai) {
    perbaruiTontonan(id, {
      rating: nilai,
    });
  }

  // Membuka form edit tanggal.
  function bukaEditTanggal(id, index, tanggal) {
    setRiwayatTerbuka((sebelumnya) => ({
      ...sebelumnya,
      [id]: true,
    }));

    setEditTanggal({ id, index });
    setTanggalBaru(tanggal);
  }

  // Menyimpan tanggal yang diedit.
  function simpanEditTanggal() {
    if (!editTanggal) return;

    const data = tontonan.find(
      (t) => t.id === editTanggal.id
    );

    if (!data) return;

    if (!validasiTanggal(tanggalBaru, data)) return;

    const daftarTanggal = [...ambilRiwayat(data)];

    daftarTanggal[editTanggal.index] = tanggalBaru;

    perbaruiTontonan(data.id, {
      riwayatTonton: daftarTanggal,
    });

    setEditTanggal(null);
    setTanggalBaru("");

    toast.success("Tanggal tontonan berhasil diperbarui.");
  }

  // Menghapus satu tanggal riwayat.
  function hapusTanggal(id, index) {
    const data = tontonan.find((t) => t.id === id);

    if (!data) return;

    const daftarTanggal = ambilRiwayat(data);

    if (daftarTanggal.length <= 1) {
      toast.error("Minimal harus ada satu tanggal tontonan.");
      return;
    }

    const riwayatBaru = daftarTanggal.filter(
      (_, i) => i !== index
    );

    perbaruiTontonan(id, {
      riwayatTonton: riwayatBaru,
    });

    if (editTanggal?.id === id) {
      setEditTanggal(null);
      setTanggalBaru("");
    }

    toast.success("Riwayat tontonan berhasil dihapus.");
  }

  // Membuka form tonton ulang.
  function bukaTambahTontonUlang(id) {
    setTambahUntuk(id);
    setTanggalTambah(hariIni);
  }

  // Menyimpan tonton ulang.
  function simpanTontonUlang(id) {
    const data = tontonan.find((t) => t.id === id);

    if (!data) return;

    if (!validasiTanggal(tanggalTambah, data)) return;

    const daftarTanggal = ambilRiwayat(data);

    perbaruiTontonan(id, {
      riwayatTonton: [
        ...daftarTanggal,
        tanggalTambah,
      ],
    });

    setTambahUntuk(null);
    setTanggalTambah("");

    toast.success("Tontonan ulang berhasil ditambahkan", {
      description: data.judul,
    });
  }

  // Menghapus satu judul.
  function hapus(id) {
    setTontonan(
      tontonan.filter((t) => t.id !== id)
    );

    setIdKonfirmasi(null);
    toast.success("Judul berhasil dihapus.");
  }

  // Menghapus seluruh riwayat selesai.
  function hapusSemua() {
    setTontonan(
      tontonan.filter((t) => t.status !== "Selesai")
    );

    setKonfirmasiSemua(false);
    setKetikan("");

    toast.success("Seluruh riwayat berhasil dihapus.");
  }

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

      {/* Riwayat kosong */}
      {riwayat.length === 0 && (
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-10 text-center">
          <div className="mb-4 text-5xl">🍿</div>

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

      {/* Kategori kosong */}
      {riwayat.length > 0 && kategoriTampil.length === 0 && (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-8 text-center">
          <p className="text-sm text-neutral-400">
            Belum ada judul di kategori ini.
          </p>
        </div>
      )}

      {/* Daftar kategori */}
      {kategoriTampil.map((k) => {
        const daftarJudul = riwayat.filter(
          (t) => t.kategori === k
        );

        return (
          <section key={k} className="mb-10">

            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-black text-white">
                {k}
              </h3>

              <span className="rounded-full bg-neutral-800 px-3 py-1 text-xs font-semibold text-neutral-400">
                {daftarJudul.length} judul
              </span>
            </div>

            {/* Grid kartu tetap ringkas */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {daftarJudul.map((t, nomor) => {
                const daftarTanggal = ambilRiwayat(t);
                const jumlahTonton = daftarTanggal.length;
                const panelTerbuka = Boolean(riwayatTerbuka[t.id]);

                return (
                  <article
                    key={t.id}
                    className="group overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900 transition duration-300 hover:border-red-600/50 hover:shadow-xl hover:shadow-red-950/10"
                  >

                    {/* Informasi utama */}
                    <div className="flex gap-4 p-4">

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
                            <span className="text-3xl">🎬</span>

                            <p className="text-[10px] text-neutral-500">
                              Poster belum tersedia
                            </p>
                          </div>
                        )}

                        <span className="absolute left-1.5 top-1.5 rounded-full bg-black/80 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">
                          {t.format || "Tontonan"}
                        </span>

                        {jumlahTonton > 1 && (
                          <span className="absolute right-1.5 top-1.5 rounded-full bg-red-600 px-2 py-1 text-[10px] font-black text-white shadow-lg">
                            {jumlahTonton}x ditonton
                          </span>
                        )}
                      </div>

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

                        <div className="mt-3">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                            Dicatat pada
                          </p>

                          <p className="mt-1 text-xs text-neutral-300">
                            {formatTanggal(t.tanggalInput || t.tanggal)}
                          </p>
                        </div>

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
                                onClick={() => beriRating(t.id, n)}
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

                    {/* Riwayat tontonan */}
                    <div className="mx-4 mb-3">
                      <button
                        type="button"
                        onClick={() => toggleRiwayat(t.id)}
                        aria-expanded={panelTerbuka}
                        className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-black/20 px-3 py-3 text-left transition hover:border-red-500/40 hover:bg-neutral-800/60"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="text-sm">📅</span>

                          <div>
                            <p className="text-xs font-bold text-neutral-200">
                              Riwayat Tontonan
                            </p>

                            <p className="mt-0.5 text-[10px] text-neutral-500">
                              {jumlahTonton} kali ditonton
                            </p>
                          </div>
                        </div>

                        <span
                          className={`ml-2 text-sm text-neutral-400 transition-transform duration-300 ${
                            panelTerbuka ? "rotate-180" : ""
                          }`}
                        >
                          ▼
                        </span>
                      </button>

                      {panelTerbuka && (
                        <div className="mt-2 rounded-2xl border border-neutral-800 bg-black/20 p-3">

                          <div className="mb-3 flex items-center justify-between">
                            <p className="text-xs font-bold text-neutral-300">
                              Daftar selesai menonton
                            </p>

                            <span className="rounded-full bg-red-600/10 px-2 py-1 text-[10px] font-bold text-red-400">
                              {jumlahTonton}x
                            </span>
                          </div>

                          {/* Scroll internal agar daftar panjang tidak memenuhi halaman */}
                          <div className="flex max-h-56 flex-col gap-2 overflow-y-auto pr-1 sm:grid sm:grid-cols-2 sm:content-start">

                            {daftarTanggal.map((tanggal, index) => {
                              const sedangEdit =
                                editTanggal?.id === t.id &&
                                editTanggal?.index === index;

                              return (
                                <div
                                  key={`${t.id}-${index}`}
                                  className="min-w-0 rounded-xl border border-neutral-800/70 bg-neutral-900/70 p-3"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs font-semibold text-white">
                                      Tontonan ke-{index + 1}
                                    </p>

                                    {!sedangEdit && (
                                      <div className="flex shrink-0 gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            bukaEditTanggal(
                                              t.id,
                                              index,
                                              tanggal
                                            )
                                          }
                                          className="rounded-full bg-neutral-800 px-3 py-1.5 text-[10px] font-semibold text-neutral-300 transition hover:bg-neutral-700 hover:text-white"
                                        >
                                          Edit
                                        </button>

                                        <button
                                          type="button"
                                          disabled={jumlahTonton <= 1}
                                          onClick={() =>
                                            hapusTanggal(t.id, index)
                                          }
                                          className="rounded-full border border-red-500/40 px-3 py-1.5 text-[10px] font-semibold text-red-400 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                        >
                                          Hapus
                                        </button>
                                      </div>
                                    )}
                                  </div>

                                  {sedangEdit ? (
                                    <div className="mt-3">
                                      <InputTanggal
                                        value={tanggalBaru}
                                        onChange={setTanggalBaru}
                                        tanggalMinimal={ambilTanggalRilis(t)}
                                      />

                                      <div className="mt-2 flex flex-wrap gap-2">
                                        <button
                                          type="button"
                                          onClick={simpanEditTanggal}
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
                                    <p className="mt-2 text-xs text-neutral-400">
                                      {formatTanggal(tanggal)}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {jumlahTonton <= 1 && (
                            <p className="mt-3 text-[10px] text-neutral-500">
                              Minimal satu riwayat tontonan harus tersimpan.
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Form tambah tonton ulang */}
                    {tambahUntuk === t.id && (
                      <div className="mx-4 mb-4 rounded-2xl border border-red-500/30 bg-red-950/20 p-3">
                        <label className="mb-2 block text-xs font-semibold text-neutral-300">
                          Tanggal tonton ulang
                        </label>

                        <InputTanggal
                          value={tanggalTambah}
                          onChange={setTanggalTambah}
                          tanggalMinimal={ambilTanggalRilis(t)}
                        />

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => simpanTontonUlang(t.id)}
                            className={tombolMerah}
                          >
                            Simpan Tonton Ulang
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

                    {/* Aksi kartu */}
                    <div className="flex flex-wrap items-center gap-2 border-t border-neutral-800 px-4 py-3">

                      {idKonfirmasi === t.id ? (
                        <>
                          <span className="mr-auto text-xs font-semibold text-neutral-300">
                            Yakin hapus judul ini?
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