
import { useState, useEffect, useCallback } from "react";
import {
  Routes,
  Route,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router";

import { toast } from "sonner";

import Header from "./layouts/Header";
import Footer from "./layouts/Footer";
import SplashScreen from "./layouts/SplashScreen";
import AmbientSound from "./components/AmbientSound";
import { Toaster } from "@/components/ui/sonner";

import Beranda from "./pages/Beranda";
import Watchlist from "./pages/Watchlist";
import TambahJudul from "./pages/TambahJudul";
import ProgresTontonan from "./pages/ProgresTontonan";
import SudahDitonton from "./pages/SudahDitonton";
import CariTontonan from "./pages/CariTontonan";
import StatistikSaya from "./pages/StatistikSaya";
import CaraPakai from "./pages/CaraPakai";

import Login from "./pages/Login";
import Register from "./pages/Register";

// =====================================
// KONFIGURASI API
// =====================================

const API_URL = "http://localhost:5000/api/tontonan";
const AUTH_URL = "http://localhost:5000/api/auth";

// Halaman yang membutuhkan login.
const halamanPribadi = [
  "/tambah",
  "/daftar",
  "/progres",
  "/riwayat",
  "/statistik",
];

// =====================================
// FUNGSI MEMBACA DATA AKUN
// =====================================

// Mengambil informasi pengguna dari localStorage.
function ambilUserTersimpan() {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
}

// Mengambil daftar akun yang pernah digunakan.
function ambilDaftarAkun() {
  try {
    const data = JSON.parse(
      localStorage.getItem("akunTersimpan")
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// =====================================
// KOMPONEN UTAMA
// =====================================

export default function App() {
  const [tontonan, setTontonan] = useState([]);

  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [user, setUser] = useState(ambilUserTersimpan);

  const [daftarAkun, setDaftarAkun] = useState(
    ambilDaftarAkun
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownAkun, setDropdownAkun] = useState(false);

  const [konfirmasiLogout, setKonfirmasiLogout] =
    useState(false);

  const [akunTujuan, setAkunTujuan] = useState(null);
  const [passwordGantiAkun, setPasswordGantiAkun] =
    useState("");

  const [lihatPasswordGanti, setLihatPasswordGanti] =
    useState(false);

  const [loadingGantiAkun, setLoadingGantiAkun] =
    useState(false);

  const [splash, setSplash] = useState(true);
  const [loading, setLoading] = useState(true);

  const lokasi = useLocation();
  const navigate = useNavigate();

  // Memeriksa jenis halaman yang sedang dibuka.
  const halamanAuth =
    lokasi.pathname === "/login" ||
    lokasi.pathname === "/register";

  const butuhLogin = halamanPribadi.includes(
    lokasi.pathname
  );

  // =====================================
  // SPLASH SCREEN
  // =====================================

  const selesaiSplash = useCallback(() => {
    setSplash(false);
  }, []);

  // =====================================
  // SINKRONISASI STATUS AKUN
  // =====================================

  useEffect(() => {
    const tokenTersimpan = localStorage.getItem("token");

    const userTersimpan = ambilUserTersimpan();
    const akunTersimpan = ambilDaftarAkun();

    setToken(tokenTersimpan);
    setUser(userTersimpan);
    setDaftarAkun(akunTersimpan);
  }, [lokasi.pathname]);

  // =====================================
  // PROTEKSI HALAMAN
  // =====================================

  useEffect(() => {
    if (butuhLogin && !token) {
      toast.info(
        "Silakan login terlebih dahulu untuk mengakses fitur ini."
      );

      navigate("/login", { replace: true });
    }
  }, [butuhLogin, token, navigate]);

  // =====================================
  // MENGAMBIL DATA TONTONAN
  // =====================================

  useEffect(() => {
    const controller = new AbortController();

    async function ambilData() {
      if (!token) {
        setTontonan([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        const hasil = await response.json();

        // Memeriksa apakah sesi login masih berlaku.
        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          setToken(null);
          setUser(null);
          setTontonan([]);

          toast.error(
            "Sesi login berakhir. Silakan login kembali."
          );

          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok || !hasil.success) {
          throw new Error(
            hasil.message || "Gagal mengambil data tontonan."
          );
        }

        // Menyesuaikan data dari database untuk frontend.
        const data = (hasil.data || []).map((t) => ({
          ...t,

          kategori:
            t.kategori === "Kartun" ? "Animasi" : t.kategori,

          riwayatTonton: Array.isArray(t.riwayatTonton)
            ? t.riwayatTonton.filter(Boolean)
            : [],
        }));

        setTontonan(data);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Gagal mengambil data:", error);

        toast.error("Gagal mengambil data tontonan.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    ambilData();

    return () => controller.abort();
  }, [token, navigate]);

  // =====================================
  // LOGOUT
  // =====================================

  function bukaKonfirmasiLogout() {
    setDropdownAkun(false);
    setKonfirmasiLogout(true);
  }

  function batalkanLogout() {
    setKonfirmasiLogout(false);
  }

  // Menghapus sesi login pengguna.
  function keluar() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setTontonan([]);

    setKonfirmasiLogout(false);
    setDropdownAkun(false);

    toast.success("Berhasil logout.");

    navigate("/");
  }

  // =====================================
  // GANTI AKUN
  // =====================================

  function bukaGantiAkun(akun) {
    if (String(akun.id) === String(user?.id)) {
      toast.info("Akun tersebut sedang digunakan.");
      return;
    }

    setDropdownAkun(false);
    setAkunTujuan(akun);
    setPasswordGantiAkun("");
    setLihatPasswordGanti(false);
  }

  function tutupGantiAkun() {
    if (loadingGantiAkun) return;

    setAkunTujuan(null);
    setPasswordGantiAkun("");
    setLihatPasswordGanti(false);
  }

  // Memverifikasi akun tujuan melalui backend.
  async function konfirmasiGantiAkun(e) {
    e.preventDefault();

    if (!akunTujuan) return;

    if (!passwordGantiAkun.trim()) {
      toast.error("Masukkan password akun terlebih dahulu.");
      return;
    }

    try {
      setLoadingGantiAkun(true);

      const response = await fetch(`${AUTH_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: akunTujuan.email,
          password: passwordGantiAkun,
        }),
      });

      const hasil = await response.json();

      if (!response.ok || !hasil.success) {
        toast.error(
          hasil.message || "Password akun tidak sesuai."
        );
        return;
      }

      // Mengganti sesi login dengan akun yang dipilih.
      localStorage.setItem("token", hasil.token);
      localStorage.setItem(
        "user",
        JSON.stringify(hasil.data)
      );

      setToken(hasil.token);
      setUser(hasil.data);

      // Memperbarui urutan akun yang pernah digunakan.
      const akunBaru = {
        id: hasil.data.id,
        nama: hasil.data.nama,
        email: hasil.data.email,
      };

      const akunTerbaru = [
        akunBaru,
        ...ambilDaftarAkun().filter(
          (akun) =>
            String(akun.id) !== String(akunBaru.id)
        ),
      ];

      localStorage.setItem(
        "akunTersimpan",
        JSON.stringify(akunTerbaru)
      );

      setDaftarAkun(akunTerbaru);

      setTontonan([]);
      setAkunTujuan(null);
      setPasswordGantiAkun("");

      toast.success(
        `Berhasil berpindah ke akun ${hasil.data.nama}.`
      );

      navigate("/");
    } catch (error) {
      console.error("Ganti akun error:", error);

      toast.error(
        "Tidak dapat terhubung ke server. Periksa backend."
      );
    } finally {
      setLoadingGantiAkun(false);
    }
  }

  // =====================================
  // KUNCI SCROLL MENU HP
  // =====================================

  useEffect(() => {
    if (!menuOpen) return;

    const posisiScroll = window.scrollY;

    document.body.style.position = "fixed";
    document.body.style.top = `-${posisiScroll}px`;
    document.body.style.width = "100%";

    return () => {
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";

      window.scrollTo(0, posisiScroll);
    };
  }, [menuOpen]);

  // =====================================
  // TUTUP MENU SAAT PINDAH HALAMAN
  // =====================================

  useEffect(() => {
    setMenuOpen(false);
    setDropdownAkun(false);
  }, [lokasi.pathname]);

  // =====================================
  // STYLE NAVIGASI MINIMALIS
  // =====================================

  // Mengatur tampilan tombol navigasi aktif dan tidak aktif.
   function kelas({ isActive }) {
    return isActive
    ? "inline-flex w-fit items-center rounded-lg px-3 py-1.5 text-sm font-semibold leading-5 text-white bg-red-600 transition-colors"
    : "inline-flex w-fit items-center rounded-lg px-3 py-1.5 text-sm leading-5 text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors";
}

  // =====================================
  // TAMPILAN
  // =====================================

  return (
    <div className="latar flex min-h-screen flex-col text-white">

      {/* SPLASH SCREEN */}
      {splash && !loading && !halamanAuth && (
        <SplashScreen
          tontonan={tontonan}
          onSelesai={selesaiSplash}
        />
      )}

      <Toaster theme="dark" position="top-center" />

      {/* =====================================
          HEADER DAN NAVIGASI
      ===================================== */}

      {!halamanAuth && (
        <div className="sticky top-0 z-20 border-b border-neutral-800 bg-black">
          <div className="relative">

            {/* LOGO DAN TOMBOL MENU MOBILE */}
            <Header
              menuOpen={menuOpen}
              onMenuToggle={() => setMenuOpen(!menuOpen)}
            />

            {/* MENU NAVIGASI UTAMA */}
            <nav
              className={`
                ${menuOpen ? "flex" : "hidden"}
                absolute top-full left-0 right-0 z-30
                max-h-[calc(100dvh-120px)]
                overflow-y-auto overscroll-contain
                flex-col items-start gap-1
                border-t border-neutral-800
                bg-black px-4 py-3 shadow-xl
                md:static md:flex md:max-h-none
                md:flex-row md:flex-wrap md:items-center md:gap-2
                md:overflow-visible
                md:border-t-0 md:py-2 md:shadow-none
              `}
            >
              {/* LINK HALAMAN */}
              <NavLink to="/" end className={kelas}>
                Beranda
              </NavLink>

              <NavLink to="/rekomendasi" className={kelas}>
                Rekomendasi
              </NavLink>

              <NavLink to="/tambah" className={kelas}>
                + Catat Tontonan
              </NavLink>

              <NavLink to="/daftar" className={kelas}>
                Watchlist
              </NavLink>

              <NavLink to="/progres" className={kelas}>
                Progres Tontonan
              </NavLink>

              <NavLink to="/riwayat" className={kelas}>
                Sudah Ditonton
              </NavLink>

              <NavLink to="/statistik" className={kelas}>
                Statistik Saya
              </NavLink>

              <NavLink to="/tentang" className={kelas}>
                Cara Pakai
              </NavLink>

              {/* =====================================
                  MENU AKUN
              ===================================== */}

              <div className="mt-3 flex flex-col gap-2 border-t border-neutral-800 pt-3 md:ml-auto md:mt-0 md:border-t-0 md:pt-0">

                {token && user ? (
                  <div className="relative">

                    {/* TOMBOL BUKA TUTUP AKUN */}
                    <button
                      type="button"
                      onClick={() =>
                        setDropdownAkun(!dropdownAkun)
                      }
                      aria-expanded={dropdownAkun}
                      className="flex w-full items-center justify-between gap-4 rounded-full border border-neutral-700 bg-neutral-900 px-4 py-2.5 transition hover:border-red-500 hover:bg-neutral-800 md:min-w-52"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-700 font-bold text-white">
                          {user.nama?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div className="min-w-0 text-left">
                          <p className="truncate text-sm font-bold text-white">
                            {user.nama || "Pengguna"}
                          </p>

                          <p className="truncate text-xs text-neutral-400">
                            Akun Saya
                          </p>
                        </div>
                      </div>

                      <span className="text-neutral-400">
                        {dropdownAkun ? "▲" : "▼"}
                      </span>
                    </button>

                    {/* ISI DROPDOWN AKUN */}
                    {dropdownAkun && (
                      <div className="mt-2 overflow-hidden rounded-2xl border border-neutral-700 bg-neutral-950 shadow-2xl md:absolute md:right-0 md:top-full md:mt-3 md:w-72">

                        <div className="border-b border-neutral-800 px-4 py-3">
                          <p className="text-sm font-bold text-white">
                            Akun Saya
                          </p>

                          <p className="mt-1 break-all text-xs text-neutral-400">
                            {user.email}
                          </p>
                        </div>

                        {/* DAFTAR AKUN TERSIMPAN */}
                        <div className="p-3">
                          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                            Ganti Akun
                          </p>

                          {daftarAkun.length > 0 ? (
                            <div className="space-y-1">
                              {daftarAkun.map((akun) => {
                                const sedangAktif =
                                  String(akun.id) ===
                                  String(user.id);

                                return (
                                  <button
                                    key={akun.id}
                                    type="button"
                                    onClick={() =>
                                      bukaGantiAkun(akun)
                                    }
                                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-neutral-800"
                                  >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-800 font-bold text-red-400">
                                      {akun.nama
                                        ?.charAt(0)
                                        ?.toUpperCase() || "U"}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-sm font-semibold text-white">
                                        {akun.nama}
                                      </p>

                                      <p className="truncate text-xs text-neutral-400">
                                        {akun.email}
                                      </p>
                                    </div>

                                    {sedangAktif && (
                                      <span className="text-xs font-semibold text-green-400">
                                        Aktif
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="px-2 py-3 text-xs text-neutral-500">
                              Belum ada akun tersimpan lainnya.
                            </p>
                          )}
                        </div>

                        {/* TOMBOL LOGOUT */}
                        <div className="border-t border-neutral-800 p-3">
                          <button
                            type="button"
                            onClick={bukaKonfirmasiLogout}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-900/60 px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-950/60 hover:text-red-300"
                          >
                            <span>↪</span>
                            Logout
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* TOMBOL LOGIN DAN REGISTER */
                  <div className="flex flex-col gap-2 md:flex-row">
                    <NavLink
                      to="/login"
                      className="block rounded-full border border-red-500 px-5 py-2 text-center font-semibold text-red-400 transition hover:bg-red-600 hover:text-white"
                    >
                      Login
                    </NavLink>

                    <NavLink
                      to="/register"
                      className="block rounded-full bg-red-600 px-5 py-2 text-center font-semibold text-white transition hover:bg-red-700"
                    >
                      Daftar
                    </NavLink>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* =====================================
          HALAMAN DAN ROUTING
      ===================================== */}

      <div key={lokasi.pathname} className="halaman flex-1">
        <Routes>

          {/* HALAMAN UMUM */}
          <Route
            path="/"
            element={<Beranda tontonan={tontonan} />}
          />

          <Route
            path="/rekomendasi"
            element={<CariTontonan />}
          />

          <Route
            path="/tentang"
            element={<CaraPakai />}
          />

          {/* HALAMAN PRIBADI */}
          <Route
            path="/tambah"
            element={
              token ? (
                <TambahJudul
                  tontonan={tontonan}
                  setTontonan={setTontonan}
                />
              ) : null
            }
          />

          <Route
            path="/daftar"
            element={
              token ? (
                <Watchlist
                  tontonan={tontonan}
                  setTontonan={setTontonan}
                />
              ) : null
            }
          />

          <Route
            path="/progres"
            element={
              token ? (
                <ProgresTontonan
                  tontonan={tontonan}
                  setTontonan={setTontonan}
                />
              ) : null
            }
          />

          <Route
            path="/riwayat"
            element={
              token ? (
                <SudahDitonton
                  tontonan={tontonan}
                  setTontonan={setTontonan}
                />
              ) : null
            }
          />

          <Route
            path="/statistik"
            element={
              token ? (
                <StatistikSaya tontonan={tontonan} />
              ) : null
            }
          />

          {/* LOGIN DAN REGISTER */}
          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

        </Routes>
      </div>

      {/* FOOTER DAN AUDIO */}
      {!halamanAuth && <Footer />}

      {!halamanAuth && <AmbientSound />}

      {/* =====================================
          MODAL KONFIRMASI LOGOUT
      ===================================== */}

      {konfirmasiLogout && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-neutral-700 bg-neutral-950 p-6 shadow-2xl">

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-950 text-2xl text-red-400">
              ↪
            </div>

            <h2 className="text-center text-xl font-bold text-white">
              Konfirmasi Logout
            </h2>

            <p className="mt-3 text-center text-sm leading-relaxed text-neutral-400">
              Apakah kamu yakin ingin keluar dari akun{" "}
              <span className="font-semibold text-white">
                {user?.nama}
              </span>
              ?
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={batalkanLogout}
                className="flex-1 rounded-full border border-neutral-700 px-4 py-3 text-sm font-semibold text-neutral-300 transition hover:bg-neutral-800"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={keluar}
                className="flex-1 rounded-full bg-red-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600"
              >
                Ya, Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          MODAL GANTI AKUN
      ===================================== */}

      {akunTujuan && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-neutral-700 bg-neutral-950 p-6 shadow-2xl">

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-950 text-2xl font-bold text-red-400">
              {akunTujuan.nama?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <h2 className="text-center text-xl font-bold text-white">
              Ganti Akun
            </h2>

            <p className="mt-2 text-center text-sm text-neutral-400">
              Kamu akan masuk sebagai
            </p>

            <div className="my-4 rounded-xl border border-neutral-800 bg-neutral-900 p-3 text-center">
              <p className="font-bold text-white">
                {akunTujuan.nama}
              </p>

              <p className="mt-1 break-all text-xs text-neutral-400">
                {akunTujuan.email}
              </p>
            </div>

            {/* FORM VERIFIKASI PASSWORD */}
            <form
              onSubmit={konfirmasiGantiAkun}
              className="space-y-4"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-neutral-300">
                  Masukkan Password
                </label>

                <div className="relative">
                  <input
                    type={lihatPasswordGanti ? "text" : "password"}
                    value={passwordGantiAkun}
                    onChange={(e) =>
                      setPasswordGantiAkun(e.target.value)
                    }
                    placeholder="Password akun tujuan"
                    autoComplete="current-password"
                    disabled={loadingGantiAkun}
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-3 pr-20 text-sm text-white outline-none transition placeholder:text-neutral-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                    autoFocus
                  />

                  {/* TOMBOL LIHAT PASSWORD */}
                  <button
                    type="button"
                    onClick={() =>
                      setLihatPasswordGanti(!lihatPasswordGanti)
                    }
                    disabled={loadingGantiAkun}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-red-400 hover:text-red-300"
                  >
                    {lihatPasswordGanti ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-neutral-500">
                Untuk keamanan, password akan diverifikasi
                melalui server dan tidak disimpan di perangkat.
              </p>

              {/* TOMBOL AKSI GANTI AKUN */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={tutupGantiAkun}
                  disabled={loadingGantiAkun}
                  className="flex-1 rounded-full border border-neutral-700 px-3 py-3 text-sm font-semibold text-neutral-300 transition hover:bg-neutral-800 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={loadingGantiAkun}
                  className="flex-1 rounded-full bg-red-700 px-3 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loadingGantiAkun
                    ? "Memeriksa..."
                    : "Ganti Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
