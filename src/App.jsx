import { useState, useEffect, useCallback } from "react";
import { Routes, Route, NavLink, useLocation } from "react-router";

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

import { dataAwal } from "./data/tontonan";

// Menghasilkan tanggal hari ini dalam format YYYY-MM-DD.
function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
}

// Migrasi data lama agar memiliki tanggalInput dan riwayatTonton.
function ambilData() {
  const simpanan = localStorage.getItem("tontonan");
  const data = simpanan ? JSON.parse(simpanan) : dataAwal;
  const hariIni = tanggalHariIni();

  return data.map((t) => {
    const tanggalLama = t.tanggal || "";

    // Mengambil riwayat lama jika sudah tersedia.
    let riwayatTonton = Array.isArray(t.riwayatTonton)
      ? t.riwayatTonton.filter(Boolean)
      : [];

    // Data lama yang sudah selesai mendapatkan satu riwayat.
    if (t.status === "Selesai" && riwayatTonton.length === 0) {
      riwayatTonton = [tanggalLama || hariIni];
    }

    return {
      ...t,

      // Mempertahankan kategori baru.
      kategori:
        t.kategori === "Kartun" ? "Animasi" : t.kategori,

      // Tanggal pencatatan.
      tanggalInput: t.tanggalInput || tanggalLama || hariIni,

      // Riwayat seluruh tanggal selesai menonton.
      riwayatTonton,
    };
  });
}

function TeksBerjalan({ tontonan }) {
  if (tontonan.length === 0) return null;

  const durasi = Math.max(20, tontonan.length * 4) + "s";

  return (
    <div className="overflow-hidden bg-red-700 py-1 text-xs font-semibold">
      <div className="jalur" style={{ animationDuration: durasi }}>
        {[1, 2].map((salinan) => (
          <div key={salinan} className="grup" aria-hidden={salinan === 2}>
            {tontonan.map((t) => (
              <span key={t.id} className="px-4 whitespace-nowrap">
                ▶ {t.judul} • {t.status}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [tontonan, setTontonan] = useState(ambilData);
  const [menuOpen, setMenuOpen] = useState(false);
  const [splash, setSplash] = useState(true);

  const lokasi = useLocation();

  const selesaiSplash = useCallback(() => setSplash(false), []);

  // Menyimpan data setiap kali tontonan berubah.
  useEffect(() => {
    localStorage.setItem("tontonan", JSON.stringify(tontonan));
  }, [tontonan]);

  // Kunci scroll halaman ketika menu HP terbuka.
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

  // Tutup menu ketika pengguna berpindah halaman.
  useEffect(() => {
    setMenuOpen(false);
  }, [lokasi.pathname]);

  function kelas({ isActive }) {
    return isActive
      ? "block px-4 py-3 md:px-3 md:py-2 rounded-lg font-bold text-white bg-red-600"
      : "block px-4 py-3 md:px-3 md:py-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors";
  }

  return (
    <div className="latar min-h-screen flex flex-col text-white">
      {splash && (
        <SplashScreen tontonan={tontonan} onSelesai={selesaiSplash} />
      )}

      <Toaster theme="dark" position="top-center" />

      <div className="sticky top-0 z-20 bg-black border-b border-red-800">
        <div className="relative">
          <Header
            menuOpen={menuOpen}
            onMenuToggle={() => setMenuOpen(!menuOpen)}
          />

          <nav
            className={`
              ${menuOpen ? "flex" : "hidden"}
              absolute top-full left-0 right-0 z-30
              max-h-[calc(100dvh-120px)]
              overflow-y-auto overscroll-contain
              flex-col gap-1
              bg-black border-t border-neutral-800
              px-4 py-4 shadow-xl
              md:static md:flex md:max-h-none
              md:flex-row md:flex-wrap md:overflow-visible
              md:border-t-0 md:py-3 md:shadow-none
            `}
          >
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
          </nav>
        </div>

        <TeksBerjalan tontonan={tontonan} />
      </div>

      <div key={lokasi.pathname} className="halaman flex-1">
        <Routes>
          <Route
            path="/"
            element={<Beranda tontonan={tontonan} />}
          />

          <Route
            path="/rekomendasi"
            element={<CariTontonan />}
          />

          <Route
            path="/tambah"
            element={
              <TambahJudul
                tontonan={tontonan}
                setTontonan={setTontonan}
              />
            }
          />

          <Route
            path="/daftar"
            element={
              <Watchlist
                tontonan={tontonan}
                setTontonan={setTontonan}
              />
            }
          />

          <Route
            path="/progres"
            element={
              <ProgresTontonan
                tontonan={tontonan}
                setTontonan={setTontonan}
              />
            }
          />

          <Route
            path="/riwayat"
            element={
              <SudahDitonton
                tontonan={tontonan}
                setTontonan={setTontonan}
              />
            }
          />

          <Route
            path="/statistik"
            element={<StatistikSaya tontonan={tontonan} />}
          />

          <Route
            path="/tentang"
            element={<CaraPakai />}
          />
        </Routes>
      </div>

      <Footer />

      <AmbientSound />
    </div>
  );
}