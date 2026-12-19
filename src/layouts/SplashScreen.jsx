import { useEffect, useMemo, useRef, useState } from "react";

const KEY = import.meta.env.VITE_TMDB_KEY;

const JUMLAH_POSTER = 12; // jumlah poster unik dari API
const JUMLAH_KARTU = 32; // slot dalam satu putaran (kelipatan 8 dan 4)
const WAKTU_MINIMAL = 1500; // loading minimal tampil (ms)
const LAMA_PUDAR = 600; // lama efek menghilang setelah tombol diklik (ms)

const gaya = `
  .splash-dinding {
    position: absolute;
    inset: 0;
    overflow: hidden;
    perspective: 1000px;
    perspective-origin: 50% 20%;
  }

  .splash-miring {
    position: absolute;
    left: 50%;
    top: -8%;
    width: 130%;
    transform: translateX(-50%) rotateX(52deg);
    transform-origin: 50% 0;
  }

  .splash-jalur {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 14px;
    padding-bottom: 14px;
    animation: splash-naik 30s linear infinite;
  }

  .splash-kartu {
    aspect-ratio: 2 / 3;
    overflow: hidden;
    border-radius: 12px;
    background: #1c1c1c;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  }

  .splash-kartu:nth-child(even) {
    margin-top: 44px;
  }

  .splash-kartu img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    animation: splash-pudar 0.7s ease-out both;
  }

  .splash-judul {
    animation: splash-muncul 0.9s ease-out both;
  }

  .splash-aksi {
    animation: splash-pudar 0.6s ease-out both;
  }

  .splash-titik {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: #ef4444;
    animation: splash-denyut 1.2s ease-in-out infinite;
  }

  @keyframes splash-naik {
    from { transform: translateY(0); }
    to { transform: translateY(-50%); }
  }

  @keyframes splash-muncul {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes splash-pudar {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes splash-denyut {
    0%, 80%, 100% { transform: scale(0.6); opacity: 0.35; }
    40% { transform: scale(1); opacity: 1; }
  }

  @media (max-width: 640px) {
    .splash-miring { width: 200%; }
    .splash-jalur {
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      padding-bottom: 10px;
    }
    .splash-kartu:nth-child(even) { margin-top: 30px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .splash-jalur,
    .splash-judul,
    .splash-titik { animation: none; }
  }
`;

function tunggu(ms) {
  return new Promise((selesai) => setTimeout(selesai, ms));
}

// Memuat gambar lebih dulu supaya muncul mulus.
function muatGambar(url) {
  return new Promise((selesai) => {
    const gambar = new Image();
    gambar.onload = selesai;
    gambar.onerror = selesai;
    gambar.src = url;
  });
}

// Mengambil poster film dan serial yang sedang trending dari TMDB.
async function ambilPosterTrending() {
  if (!KEY) return [];

  const pengendali = new AbortController();
  const batas = setTimeout(() => pengendali.abort(), 5000);

  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/trending/all/week?api_key=${KEY}&language=id-ID`,
      { signal: pengendali.signal }
    );

    if (!response.ok) return [];

    const json = await response.json();

    return (json.results || [])
      .filter(
        (item) =>
          (item.media_type === "movie" || item.media_type === "tv") &&
          item.poster_path
      )
      .map((item) => `https://image.tmdb.org/t/p/w342${item.poster_path}`);
  } catch {
    return [];
  } finally {
    clearTimeout(batas);
  }
}

export default function SplashScreen({ tontonan, onSelesai }) {
  const [poster, setPoster] = useState([]);
  const [siap, setSiap] = useState(false);
  const [keluar, setKeluar] = useState(false);

  // Poster dari watchlist dipakai sebagai cadangan jika API gagal.
  const cadangan = useRef(tontonan);
  const waktuKeluar = useRef(null);

  useEffect(() => {
    let aktif = true;

    async function muat() {
      const mulai = Date.now();

      let daftar = await ambilPosterTrending();

      if (daftar.length < JUMLAH_POSTER) {
        const dariWatchlist = cadangan.current
          .map((t) => t.poster)
          .filter(Boolean);

        daftar = [...new Set([...daftar, ...dariWatchlist])];
      }

      daftar = daftar.slice(0, JUMLAH_POSTER);

      // Tunggu gambar selesai dimuat (maksimal 5 detik).
      await Promise.race([
        Promise.all(daftar.map(muatGambar)),
        tunggu(5000),
      ]);

      const sisa = Math.max(0, WAKTU_MINIMAL - (Date.now() - mulai));
      await tunggu(sisa);

      if (!aktif) return;

      setPoster(daftar);
      setSiap(true);
    }

    muat();

    return () => {
      aktif = false;
    };
  }, []);

  // Kunci scroll halaman selama loading page tampil.
  useEffect(() => {
    const sebelumnya = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = sebelumnya;
    };
  }, []);

  useEffect(() => {
    return () => clearTimeout(waktuKeluar.current);
  }, []);

  function masuk() {
    if (keluar) return;

    setKeluar(true);
    waktuKeluar.current = setTimeout(onSelesai, LAMA_PUDAR);
  }

  // Tekan Enter untuk masuk setelah loading selesai.
  useEffect(() => {
    if (!siap) return;

    function tekan(e) {
      if (e.key === "Enter") masuk();
    }

    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  });

  // Menyusun slot poster, diulang sampai penuh dan diputar dua kali
  // supaya gerakannya mulus tanpa putus.
  const semuaKartu = useMemo(() => {
    const jumlah = poster.length;

    const satuPutaran = Array.from({ length: JUMLAH_KARTU }, (_, i) =>
      jumlah === 0 ? "" : poster[(i + Math.floor(i / 8) * 3) % jumlah]
    );

    return [...satuPutaran, ...satuPutaran];
  }, [poster]);

  return (
    <div
      role="dialog"
      aria-label="Halaman pembuka Tracker Tontonan"
      style={{ transitionDuration: `${LAMA_PUDAR}ms` }}
      className={`fixed inset-0 z-[100] overflow-hidden bg-[#0b0b0b] transition-opacity ${
        keluar ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <style>{gaya}</style>

      {/* Dinding poster miring */}
      <div className="splash-dinding" aria-hidden="true">
        <div className="splash-miring">
          <div className="splash-jalur">
            {semuaKartu.map((url, i) => (
              <div key={i} className="splash-kartu">
                {url ? (
                  <img src={url} alt="" decoding="async" />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-neutral-800 to-neutral-950" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gelap tipis di atas dan bawah saja */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/60" />

      {/* Gelap lembut di belakang teks supaya tetap terbaca */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.6)_0%,rgba(0,0,0,0.3)_35%,rgba(0,0,0,0)_70%)]" />

      {/* Konten tengah */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <div className="splash-judul">
          <h1 className="text-3xl font-black tracking-[0.25em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-5xl md:text-6xl">
            <span className="block sm:inline">TRACKER</span>{" "}
            <span className="block text-red-500 sm:inline">TONTONAN</span>
          </h1>

          <div className="mx-auto mt-5 h-px w-12 bg-red-500" />

          <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.35em] text-white/80 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-xs">
            Semua tontonanmu, satu tempat
          </p>
        </div>

        {/* Titik loading, berganti menjadi tombol saat sudah siap */}
        <div className="mt-10 flex h-[52px] items-center justify-center">
          {siap ? (
            <button
              type="button"
              onClick={masuk}
              className="splash-aksi rounded-full bg-red-600 px-10 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-lg shadow-black/40 outline-none transition hover:scale-105 hover:bg-red-500 focus-visible:ring-2 focus-visible:ring-white/70 active:scale-95 sm:text-sm"
            >
              Masuk
            </button>
          ) : (
            <div
              className="flex items-center gap-2"
              role="status"
              aria-label="Memuat"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="splash-titik"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}