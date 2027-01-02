import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

const API_URL = "http://localhost:5000/api/auth";

const posterData = [
  { title: "THE LAST\nKINGDOM", color: "from-red-950 to-neutral-950", icon: "♛" },
  { title: "DARK\nHORIZON", color: "from-blue-950 to-black", icon: "◈" },
  { title: "BEYOND\nTHE SKY", color: "from-indigo-950 to-slate-950", icon: "✦" },
  { title: "RED\nSHADOW", color: "from-red-900 to-black", icon: "◉" },
  { title: "THE\nUNKNOWN", color: "from-neutral-800 to-black", icon: "✧" },
  { title: "FINAL\nDESTINY", color: "from-orange-950 to-neutral-950", icon: "♢" },
  { title: "NIGHT\nFALL", color: "from-purple-950 to-black", icon: "☾" },
  { title: "LOST\nWORLD", color: "from-emerald-950 to-black", icon: "◇" },
  { title: "THE\nLEGEND", color: "from-amber-950 to-black", icon: "♜" },
  { title: "NO\nRETURN", color: "from-rose-950 to-black", icon: "✕" },
  { title: "LAST\nMISSION", color: "from-slate-800 to-black", icon: "⌁" },
  { title: "DREAM\nCATCHER", color: "from-violet-950 to-black", icon: "✧" },
];

function BackgroundCinematic() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-black">
      <div
        className="absolute inset-[-25%] grid grid-cols-3 gap-3 opacity-60 sm:grid-cols-4 lg:grid-cols-6"
        style={{ transform: "rotate(-9deg) scale(1.12)" }}
      >
        {[...posterData, ...posterData, ...posterData].map((poster, index) => (
          <div
            key={index}
            className={`relative flex min-h-44 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br ${poster.color} shadow-2xl`}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-white/5" />

            <span className="absolute text-7xl font-black text-white/10">
              {poster.icon}
            </span>

            <div className="relative z-10 px-2 text-center">
              <div className="mb-3 text-3xl text-red-500/70">
                {poster.icon}
              </div>

              <p className="whitespace-pre-line text-sm font-black tracking-[0.2em] text-white/70">
                {poster.title}
              </p>
            </div>

            <div className="absolute bottom-0 h-1 w-full bg-gradient-to-r from-transparent via-red-600/50 to-transparent" />
          </div>
        ))}
      </div>

      <div className="absolute inset-0 bg-black/65" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/80" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60" />

      <div className="absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-red-700/20 blur-[130px]" />
      <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-red-600/20 blur-[130px]" />

      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
          backgroundSize: "55px 55px",
        }}
      />
    </div>
  );
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [lihatPassword, setLihatPassword] = useState(false);
  const [kemiringan, setKemiringan] = useState({ x: 0, y: 0 });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function masuk(e) {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Email dan password wajib diisi.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const hasil = await response.json();

      if (!response.ok || !hasil.success) {
        toast.error(
          hasil.message || "Login gagal. Periksa kembali akun kamu."
        );
        return;
      }

      // Menyimpan token dan data pengguna yang sedang login.
      localStorage.setItem("token", hasil.token);
      localStorage.setItem("user", JSON.stringify(hasil.data));

      // Mengambil daftar akun yang pernah login di perangkat ini.
      let daftarAkun = [];

      try {
        daftarAkun = JSON.parse(
          localStorage.getItem("akunTersimpan")
        ) || [];
      } catch {
        daftarAkun = [];
      }

      // Menghindari akun yang sama tersimpan dua kali.
      const akunBaru = {
        id: hasil.data.id,
        nama: hasil.data.nama,
        email: hasil.data.email,
      };

      daftarAkun = daftarAkun.filter(
        (akun) =>
          akun.email?.toLowerCase() !==
          akunBaru.email?.toLowerCase()
      );

      // Menempatkan akun terbaru di urutan paling atas.
      daftarAkun.unshift(akunBaru);

      localStorage.setItem(
        "akunTersimpan",
        JSON.stringify(daftarAkun)
      );

      toast.success("Login berhasil! Selamat datang kembali.");

      navigate("/");
    } catch (error) {
      console.error("Login Error:", error);

      toast.error(
        "Tidak dapat terhubung ke server. Periksa backend kamu."
      );
    } finally {
      setLoading(false);
    }
  }

  function gerakkanKartu(e) {
    const kartu = e.currentTarget.getBoundingClientRect();

    const x = (e.clientY - kartu.top) / kartu.height;
    const y = (e.clientX - kartu.left) / kartu.width;

    setKemiringan({
      x: (0.5 - x) * 5,
      y: (y - 0.5) * 5,
    });
  }

  function resetKartu() {
    setKemiringan({ x: 0, y: 0 });
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-12 text-white">
      <BackgroundCinematic />

      <Link
        to="/"
        className="absolute left-6 top-6 z-20 text-xl font-black tracking-wider sm:left-10 sm:top-8 sm:text-2xl"
      >
        TRACKER
        <span className="ml-1 text-red-500">TONTONAN.</span>
      </Link>

      <div className="absolute right-6 top-8 z-20 hidden items-center gap-2 text-xs font-semibold tracking-[0.25em] text-neutral-400 sm:flex">
        <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
        YOUR PERSONAL CINEMA
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-red-600/30 via-transparent to-red-950/30 opacity-70 blur-2xl" />

        <div
          onMouseMove={gerakkanKartu}
          onMouseLeave={resetKartu}
          className="relative rounded-[2rem] border border-white/10 bg-neutral-950/75 p-7 shadow-2xl shadow-black/60 backdrop-blur-2xl transition-transform duration-200 sm:p-9"
          style={{
            transform: `perspective(1000px) rotateX(${kemiringan.x}deg) rotateY(${kemiringan.y}deg)`,
          }}
        >
          <div className="absolute left-10 right-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent" />

          <div className="mb-9 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-600 to-red-950 shadow-lg shadow-red-900/40">
              <span className="text-3xl font-black">T</span>
            </div>

            <p className="mb-2 text-xs font-bold tracking-[0.35em] text-red-400">
              WELCOME BACK
            </p>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Selamat Datang
            </h1>

            <p className="mt-3 text-sm text-neutral-400">
              Lanjutkan perjalanan tontonan kamu.
            </p>
          </div>

          <form onSubmit={masuk} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-neutral-300">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email kamu"
                className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-neutral-500 hover:border-white/20 focus:border-red-500 focus:bg-white/[0.09] focus:ring-4 focus:ring-red-500/10"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-neutral-300">
                Password
              </label>

              <div className="relative">
                <input
                  type={lihatPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 pr-20 text-sm text-white outline-none transition placeholder:text-neutral-500 hover:border-white/20 focus:border-red-500 focus:bg-white/[0.09] focus:ring-4 focus:ring-red-500/10"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  onClick={() => setLihatPassword(!lihatPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-red-400 transition hover:text-red-300"
                  disabled={loading}
                >
                  {lihatPassword ? "Sembunyikan" : "Lihat"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative mt-3 w-full overflow-hidden rounded-xl bg-gradient-to-r from-red-700 via-red-600 to-red-700 py-3.5 font-bold text-white shadow-lg shadow-red-950/40 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-900/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

              <span className="relative flex items-center justify-center gap-2">
                {loading ? "Sedang Memproses..." : "Masuk ke Akun"}

                {!loading && (
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                )}
              </span>
            </button>
          </form>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[10px] font-bold tracking-[0.25em] text-neutral-500">
              ATAU
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <p className="text-center text-sm text-neutral-400">
            Belum punya akun?{" "}
            <Link
              to="/register"
              className="font-bold text-red-400 transition hover:text-red-300"
            >
              Daftar sekarang
            </Link>
          </p>

          <div className="mt-8 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-[10px] tracking-[0.15em] text-neutral-500">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            YOUR MOVIE JOURNEY STARTS HERE
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/")}
          className="relative z-20 mt-7 w-full cursor-pointer text-center text-sm font-medium text-neutral-400 transition hover:text-white"
        >
          ← Kembali sebagai pengunjung
        </button>

        <p className="mt-6 text-center text-xs text-neutral-600">
          © {new Date().getFullYear()} Tracker Tontonan. All rights reserved.
        </p>
      </div>
    </main>
  );
}