import { useEffect, useRef, useState } from "react";

const NADA = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];

// Pola batang statis: tinggi, kecil, sedang, tinggi, kecil, dst.
const POLA_BATANG = [0.9, 0.3, 0.6, 1, 0.25, 0.85, 0.5, 0.95, 0.3, 0.7, 0.4, 0.8];

function buatIR(ctx, detik) {
  const panjang = Math.floor(ctx.sampleRate * detik);
  const buffer = ctx.createBuffer(2, panjang, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < panjang; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / panjang, 3);
    }
  }
  return buffer;
}

export default function AmbientSound() {
  const [buka, setBuka] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [mode, setMode] = useState("bawaan"); // "bawaan" | "saya"
  const [namaFile, setNamaFile] = useState("");
  const [adaFile, setAdaFile] = useState(false);
  const [error, setError] = useState("");

  const wrapRef = useRef(null);
  const ctxRef = useRef(null);
  const audioRef = useRef(null);      // elemen <audio> untuk "Audio Saya"
  const sumberSayaRef = useRef(null); // MediaElementSource, dibuat sekali
  const urlRef = useRef(null);
  const volumeRef = useRef(volume);

  // Bagian bawaan: disimpan supaya bisa dihentikan total
  const bawaanRef = useRef(null); // { master, reverb, nodes, timer }

  // Sinkron volume ke sumber yang sedang aktif
  useEffect(() => {
    volumeRef.current = volume;
    const ctx = ctxRef.current;
    if (ctx && bawaanRef.current && mode === "bawaan" && playing) {
      bawaanRef.current.master.gain.setTargetAtTime(volume, ctx.currentTime, 0.2);
    }
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, playing, mode]);

  // Tutup panel saat klik di luar (audio tetap jalan)
  useEffect(() => {
    if (!buka) return;
    const klikLuar = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setBuka(false);
      }
    };
    document.addEventListener("mousedown", klikLuar);
    document.addEventListener("touchstart", klikLuar);
    return () => {
      document.removeEventListener("mousedown", klikLuar);
      document.removeEventListener("touchstart", klikLuar);
    };
  }, [buka]);

  // Bersihkan saat komponen dilepas
  useEffect(() => {
    return () => {
      matikanBawaan();
      if (audioRef.current) audioRef.current.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      ctxRef.current?.close();
    };
  }, []);

  // Membuat AudioContext (dipanggil dari klik user)
  const pastikanCtx = () => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctxRef.current = new AudioCtx();
    return ctxRef.current;
  };

  // ---------- BAWAAN: sintetis film noir ----------

  const pluck = (ctx, dest, reverb, waktu) => {
    const frek = NADA[Math.floor(Math.random() * NADA.length)];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, waktu);
    g.gain.exponentialRampToValueAtTime(0.18, waktu + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, waktu + 3);

    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = frek;

    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = frek * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;

    osc.connect(g);
    osc2.connect(g2).connect(g);
    g.connect(dest);
    g.connect(reverb);

    osc.start(waktu);
    osc2.start(waktu);
    osc.stop(waktu + 3);
    osc2.stop(waktu + 3);
  };

  const jadwalkanBawaan = () => {
    const b = bawaanRef.current;
    const ctx = ctxRef.current;
    if (!b || !ctx) return;
    pluck(ctx, b.master, b.reverb, ctx.currentTime + 0.05);
    if (Math.random() < 0.3) {
      pluck(ctx, b.master, b.reverb, ctx.currentTime + 0.4);
    }
    b.timer = setTimeout(jadwalkanBawaan, 1800 + Math.random() * 2500);
  };

  // Membangun seluruh sumber bawaan dari nol
  const bangunBawaan = (ctx) => {
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const reverb = ctx.createConvolver();
    reverb.buffer = buatIR(ctx, 4);
    reverb.connect(master);

    const nodes = [];

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 380;
    padFilter.Q.value = 2;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.04;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain).connect(padFilter.frequency);
    lfo.start();
    nodes.push(lfo);

    const padGain = ctx.createGain();
    padGain.gain.value = 0.05;
    padFilter.connect(padGain).connect(master);

    [110, 130.81, 164.81].forEach((frek, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = frek;
      osc.detune.value = i === 1 ? 7 : -5;
      osc.connect(padFilter);
      osc.start();
      nodes.push(osc);
    });

    const panjangNoise = ctx.sampleRate * 2;
    const noiseBuf = ctx.createBuffer(1, panjangNoise, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < panjangNoise; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    noise.loop = true;
    const hujanFilter = ctx.createBiquadFilter();
    hujanFilter.type = "bandpass";
    hujanFilter.frequency.value = 1400;
    hujanFilter.Q.value = 0.6;
    const hujanGain = ctx.createGain();
    hujanGain.gain.value = 0.025;
    noise.connect(hujanFilter).connect(hujanGain).connect(master);
    noise.start();
    nodes.push(noise);

    bawaanRef.current = { master, reverb, nodes, timer: null };
  };

  // Menghentikan seluruh sumber bawaan dan membatalkan jadwal nada
  const matikanBawaan = () => {
    const b = bawaanRef.current;
    if (!b) return;
    clearTimeout(b.timer);
    b.nodes.forEach((n) => {
      try { n.stop(); } catch {}
    });
    try { b.master.disconnect(); } catch {}
    bawaanRef.current = null;
  };

  // ---------- AUDIO SAYA: file dari pengguna ----------

  const siapkanAudioSaya = (url) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = url;
      audioRef.current.load();
      return;
    }
    const audio = new Audio(url);
    audio.loop = true;
    audio.addEventListener("error", () => {
      setPlaying(false);
      setError("File tidak bisa diputar. Coba format lain.");
    });
    audioRef.current = audio;
  };

  // Sambungkan ke speaker hanya sekali
  const sambungkanAudioSaya = (ctx) => {
    if (sumberSayaRef.current) return;
    sumberSayaRef.current = ctx.createMediaElementSource(audioRef.current);
    sumberSayaRef.current.connect(ctx.destination);
  };

  // ---------- KONTROL ----------

  const jeda = () => {
    matikanBawaan();
    audioRef.current?.pause();
    setPlaying(false);
  };

  const mainkan = async () => {
    setError("");
    const ctx = pastikanCtx();
    await ctx.resume();

    if (mode === "bawaan") {
      matikanBawaan();
      bangunBawaan(ctx);
      const b = bawaanRef.current;
      b.master.gain.setTargetAtTime(volumeRef.current, ctx.currentTime, 0.8);
      jadwalkanBawaan();
      setPlaying(true);
      return;
    }

    // Mode Audio Saya: pastikan bawaan benar-benar mati
    matikanBawaan();
    if (!audioRef.current) return;
    sambungkanAudioSaya(ctx);
    audioRef.current.volume = volumeRef.current;
    try {
      await audioRef.current.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
      setError("File tidak bisa diputar.");
    }
  };

  const toggle = () => (playing ? jeda() : mainkan());

  const pilihMode = (m) => {
    if (m === mode) return;
    jeda();
    setMode(m);
    setError("");
  };

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    jeda();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    siapkanAudioSaya(url);

    setNamaFile(file.name);
    setAdaFile(true);
    setMode("saya");
    setError("");
  };

  const bisaMain = mode === "bawaan" || adaFile;

  return (
    <div
      ref={wrapRef}
      className={`fixed bottom-4 left-4 z-50 overflow-hidden border border-red-700/60 bg-neutral-950/95 text-white shadow-lg backdrop-blur transition-all duration-300 ${
        playing ? "shadow-red-700/40" : "shadow-red-900/30"
      } ${buka ? "w-[min(300px,calc(100vw-2rem))] rounded-3xl" : "rounded-full"}`}
    >
      <div className="flex h-12 items-center gap-2 px-2">
        <button
          onClick={toggle}
          disabled={!bisaMain}
          aria-label={playing ? "Jeda suara latar" : "Putar suara latar"}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-700 transition hover:bg-red-600 disabled:opacity-40"
        >
          {playing ? (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
              <rect x="6" y="5" width="4" height="14" />
              <rect x="14" y="5" width="4" height="14" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        {/* Gelombang statis: tidak ada animasi, hanya berubah warna saat main */}
        <button
          onClick={() => setBuka((b) => !b)}
          aria-label="Buka pengaturan suara latar"
          className="flex h-8 w-20 items-end gap-[2px] px-1"
        >
          {POLA_BATANG.map((v, i) => (
            <span
              key={i}
              className={`flex-1 rounded-full ${playing ? "bg-red-500" : "bg-red-900"}`}
              style={{ height: `${Math.round(v * 26)}px` }}
            />
          ))}
        </button>

        <button
          onClick={() => setBuka((b) => !b)}
          aria-label="Buka atau tutup panel"
          className="flex h-8 w-6 shrink-0 items-center justify-center text-neutral-400 hover:text-white"
        >
          <svg
            viewBox="0 0 24 24"
            className={`h-3.5 w-3.5 transition-transform duration-300 ${buka ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      {buka && (
        <div className="space-y-3 border-t border-neutral-800 px-4 pb-4 pt-3">
          <div className="flex rounded-full border border-neutral-700 p-0.5 text-xs font-semibold">
            <button
              onClick={() => pilihMode("bawaan")}
              className={`flex-1 rounded-full py-1.5 transition ${
                mode === "bawaan" ? "bg-red-700 text-white" : "text-neutral-400 hover:text-white"
              }`}
            >
              Bawaan
            </button>
            <button
              onClick={() => pilihMode("saya")}
              className={`flex-1 rounded-full py-1.5 transition ${
                mode === "saya" ? "bg-red-700 text-white" : "text-neutral-400 hover:text-white"
              }`}
            >
              Audio Saya
            </button>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              aria-label="Volume suara latar"
              className="h-1 flex-1 cursor-pointer accent-red-600"
            />
            <label className="shrink-0 cursor-pointer rounded-full border border-neutral-700 px-3 py-1 text-xs text-neutral-300 transition hover:border-red-600 hover:text-white">
              + File
              <input type="file" accept="audio/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>

          <p className="truncate text-[11px] text-neutral-500">
            {mode === "bawaan" ? "Musik bawaan (sintetis)" : namaFile || "Belum ada file"}
          </p>

          {error && <p className="text-[11px] text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
}