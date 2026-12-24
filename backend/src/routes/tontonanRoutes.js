import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// =====================================
// FORMAT DATA DATABASE KE FRONTEND
// =====================================

function formatTontonan(row) {
  return {
    id: row.id,
    judul: row.judul,
    kategori: row.kategori,
    format: row.format,
    status: row.status,
    episode: row.episode,
    totalEpisode: row.total_episode,
    rating: Number(row.rating),
    catatan: row.catatan,
    tanggalInput: row.tanggal_input,
    riwayatTonton: row.riwayat_tonton,
    poster: row.poster,
    tmdbId: row.tmdb_id,
    createdAt: row.created_at,
  };
}

// =====================================
// GET - MENGAMBIL SEMUA TONTONAN
// =====================================

router.get("/", async (req, res) => {
  try {
    const hasil = await pool.query(
      "SELECT * FROM public.tontonan ORDER BY created_at DESC"
    );

    res.json({
      success: true,
      data: hasil.rows.map(formatTontonan),
    });
  } catch (error) {
    console.error("Gagal mengambil tontonan:", error.message);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil data tontonan",
    });
  }
});

// =====================================
// GET - MENGAMBIL TONTONAN BERDASARKAN ID
// =====================================

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID tontonan tidak valid",
      });
    }

    const hasil = await pool.query(
      "SELECT * FROM public.tontonan WHERE id = $1",
      [id]
    );

    if (hasil.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Tontonan tidak ditemukan",
      });
    }

    res.json({
      success: true,
      data: formatTontonan(hasil.rows[0]),
    });
  } catch (error) {
    console.error("Gagal mengambil tontonan:", error.message);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil detail tontonan",
    });
  }
});

// =====================================
// POST - MENAMBAHKAN TONTONAN
// =====================================

router.post("/", async (req, res) => {
  try {
    const {
      judul,
      kategori,
      format,
      status,
      episode,
      totalEpisode,
      rating,
      catatan,
      tanggalInput,
      tanggal,
      riwayatTonton,
      poster,
      tmdbId,
    } = req.body;

    if (typeof judul !== "string" || !judul.trim()) {
      return res.status(400).json({
        success: false,
        message: "Judul tontonan wajib diisi",
      });
    }

    const episodeValue = Number(episode) || 0;
    const totalEpisodeValue = Number(totalEpisode) || 0;
    const ratingValue = Number(rating) || 0;

    if (
      episodeValue < 0 ||
      totalEpisodeValue < 0 ||
      ratingValue < 0 ||
      ratingValue > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Nilai episode atau rating tidak valid",
      });
    }

    const tanggalValue = tanggalInput || tanggal || null;

    const riwayatValue = Array.isArray(riwayatTonton)
      ? JSON.stringify(riwayatTonton)
      : "[]";

    const hasil = await pool.query(
      `INSERT INTO public.tontonan (
        judul,
        kategori,
        format,
        status,
        episode,
        total_episode,
        rating,
        catatan,
        tanggal_input,
        riwayat_tonton,
        poster,
        tmdb_id
      )
      VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10::jsonb, $11, $12
      )
      RETURNING *`,
      [
        judul.trim(),
        kategori || "",
        format || "Film",
        status || "Mau ditonton",
        episodeValue,
        totalEpisodeValue,
        ratingValue,
        catatan || "",
        tanggalValue,
        riwayatValue,
        poster || "",
        tmdbId || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Tontonan berhasil ditambahkan",
      data: formatTontonan(hasil.rows[0]),
    });
  } catch (error) {
    console.error("Gagal menambahkan tontonan:", error.message);

    res.status(500).json({
      success: false,
      message: "Gagal menambahkan tontonan",
    });
  }
});

// =====================================
// PUT - MENGUBAH TONTONAN
// =====================================

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID tontonan tidak valid",
      });
    }

    const kolomDiizinkan = {
      judul: "judul",
      kategori: "kategori",
      format: "format",
      status: "status",
      episode: "episode",
      totalEpisode: "total_episode",
      rating: "rating",
      catatan: "catatan",
      tanggalInput: "tanggal_input",
      tanggal: "tanggal_input",
      riwayatTonton: "riwayat_tonton",
      poster: "poster",
      tmdbId: "tmdb_id",
    };

    const perubahan = [];
    const nilai = [];

    for (const [key, value] of Object.entries(req.body)) {
      const kolom = kolomDiizinkan[key];

      if (!kolom) continue;

      let nilaiBaru = value;

      if (key === "riwayatTonton") {
        if (!Array.isArray(value)) {
          return res.status(400).json({
            success: false,
            message: "Riwayat tontonan harus berupa array",
          });
        }

        nilaiBaru = JSON.stringify(value);
      }

      if (key === "episode" || key === "totalEpisode") {
        nilaiBaru = Number(value);

        if (!Number.isInteger(nilaiBaru) || nilaiBaru < 0) {
          return res.status(400).json({
            success: false,
            message: "Jumlah episode tidak valid",
          });
        }
      }

      if (key === "rating") {
        nilaiBaru = Number(value);

        if (!Number.isFinite(nilaiBaru) || nilaiBaru < 0 || nilaiBaru > 5) {
          return res.status(400).json({
            success: false,
            message: "Rating harus antara 0 sampai 5",
          });
        }
      }

      nilai.push(nilaiBaru);

      const nomorParameter = nilai.length;

      if (key === "riwayatTonton") {
        perubahan.push(
          `${kolom} = $${nomorParameter}::jsonb`
        );
      } else {
        perubahan.push(
          `${kolom} = $${nomorParameter}`
        );
      }
    }

    if (perubahan.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Tidak ada data yang diperbarui",
      });
    }

    nilai.push(id);

    const hasil = await pool.query(
      `UPDATE public.tontonan
       SET ${perubahan.join(", ")}
       WHERE id = $${nilai.length}
       RETURNING *`,
      nilai
    );

    if (hasil.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Tontonan tidak ditemukan",
      });
    }

    res.json({
      success: true,
      message: "Tontonan berhasil diperbarui",
      data: formatTontonan(hasil.rows[0]),
    });
  } catch (error) {
    console.error("Gagal memperbarui tontonan:", error.message);

    res.status(500).json({
      success: false,
      message: "Gagal memperbarui tontonan",
    });
  }
});

// =====================================
// DELETE - MENGHAPUS TONTONAN
// =====================================

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID tontonan tidak valid",
      });
    }

    const hasil = await pool.query(
      "DELETE FROM public.tontonan WHERE id = $1 RETURNING *",
      [id]
    );

    if (hasil.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Tontonan tidak ditemukan",
      });
    }

    res.json({
      success: true,
      message: "Tontonan berhasil dihapus",
      data: formatTontonan(hasil.rows[0]),
    });
  } catch (error) {
    console.error("Gagal menghapus tontonan:", error.message);

    res.status(500).json({
      success: false,
      message: "Gagal menghapus tontonan",
    });
  }
});

export default router;