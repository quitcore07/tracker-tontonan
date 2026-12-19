import { useState, useEffect } from "react";
import { Link } from "react-router";
import { daftarStatus } from "../data/tontonan";

export default function Beranda({ tontonan }) {
  const [indeks, setIndeks] = useState(0);

  const jumlah = tontonan.length;
  const pilihan = jumlah > 0 ? tontonan[indeks % jumlah] : null;

  useEffect(() => {
    if (jumlah < 2) return;

    const waktu = setTimeout(() => {
      setIndeks((sebelumnya) => (sebelumnya + 1) % jumlah);
    }, 5000);

    return () => clearTimeout(waktu);
  }, [indeks, jumlah]);

  return (
    <main className="beranda">
      {/* HERO */}
      <section className="beranda-hero">
        <div className="hero-label">
          <span className="hero-label-dot"></span>
          PERSONAL ENTERTAINMENT TRACKER
        </div>

        <h2 className="judul-banner">
          Semua tontonanmu,
          <br />
          <span>satu tempat.</span>
        </h2>

        <p className="hero-description">
          Catat perjalanan menontonmu. Simpan film, series, dan anime
          favorit dalam satu tempat yang mudah dikelola.
        </p>

        <Link to="/tambah" className="hero-cta">
          + Tambahkan Tontonan
        </Link>

        <div className="hero-decoration" aria-hidden="true">
          <span>WATCH</span>
          <span>TRACK</span>
          <span>REPEAT</span>
        </div>
      </section>

      {/* PILIHAN TONTONAN */}
      <section className="beranda-feature">
        <div className="section-heading">
          <div>
            <p className="section-eyebrow">YOUR COLLECTION</p>
            <h2>Pilihan Tontonan</h2>
          </div>

          <Link to="/daftar" className="section-link">
            Lihat Watchlist →
          </Link>
        </div>

        {pilihan ? (
          <div className="feature-card">
            {/* AREA POSTER */}
            <div className="feature-background relative flex min-h-[480px] items-center justify-center overflow-hidden rounded-3xl bg-neutral-950 p-5 sm:min-h-[560px] sm:p-8">
              {pilihan.poster ? (
                <img
                  key={pilihan.poster}
                  src={pilihan.poster}
                  alt={`Poster ${pilihan.judul}`}
                  loading="eager"
                  decoding="async"
                  className="h-full max-h-[520px] w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-neutral-500">
                  <span className="text-6xl">🎬</span>
                  <p className="text-sm">
                    Poster belum tersedia
                  </p>
                </div>
              )}

              <span className="feature-number">
                {String(indeks + 1).padStart(2, "0")}
              </span>
            </div>

            {/* INFORMASI TONTONAN */}
            <div key={pilihan.id} className="feature-content pudar">
              <p className="feature-label">
                REKOMENDASI DARI WATCHLIST
              </p>

              <h3>{pilihan.judul}</h3>

              <div className="feature-meta">
                <span>{pilihan.kategori}</span>
                <span>{pilihan.format}</span>
                <span>{pilihan.status}</span>

                {pilihan.format !== "Film" && (
                  <span>Episode {pilihan.episode || 0}</span>
                )}
              </div>

              <div className="feature-actions">
                <Link to="/progres" className="feature-primary">
                  Lihat Progres →
                </Link>

                <Link to="/daftar" className="feature-secondary">
                  Buka Watchlist
                </Link>
              </div>
            </div>

            {/* INDIKATOR */}
            <div className="feature-indicators">
              {tontonan.map((t, nomor) => (
                <button
                  key={t.id}
                  onClick={() => setIndeks(nomor)}
                  aria-label={"Tampilkan " + t.judul}
                  aria-current={t.id === pilihan.id ? "true" : undefined}
                  className={
                    t.id === pilihan.id
                      ? "indicator active"
                      : "indicator"
                  }
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="feature-empty">
            <div className="empty-icon">＋</div>

            <h3>Belum ada tontonan</h3>

            <p>
              Mulai buat koleksi film, series, dan anime favoritmu.
            </p>

            <Link to="/tambah" className="feature-primary">
              Tambah Judul Pertama →
            </Link>
          </div>
        )}
      </section>

      {/* STATISTIK */}
      <section className="beranda-statistik">
        <div className="section-heading">
          <div>
            <p className="section-eyebrow">YOUR ACTIVITY</p>
            <h2>Ringkasan Tontonan</h2>
          </div>
        </div>

        <div className="statistik-grid">
          {daftarStatus.map((status, indeksStatus) => {
            const jumlahStatus = tontonan.filter(
              (t) => t.status === status
            ).length;

            return (
              <div key={status} className="statistik-item">
                <span className="statistik-index">
                  0{indeksStatus + 1}
                </span>

                <p className="statistik-angka">
                  {jumlahStatus}
                </p>

                <p className="statistik-label">
                  {status}
                </p>
              </div>
            );
          })}
        </div>

        <div className="statistik-footer">
          <span>TOTAL KOLEKSI</span>
          <strong>{jumlah} Tontonan</strong>
        </div>
      </section>
    </main>
  );
}