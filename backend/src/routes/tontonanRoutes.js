import express from "express";
import pool from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// =====================================
// MIDDLEWARE AUTENTIKASI
// =====================================

// Semua endpoint tontonan wajib login
router.use(authMiddleware);

// =====================================
// VALIDASI TANGGAL
// =====================================

function tanggalValid(tanggal) {
  if (tanggal === null || tanggal === undefined || tanggal === "") {
    return true;
  }

  if (typeof tanggal !== "string") {
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    return false;
  }

  const date = new Date(`${tanggal}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === tanggal
  );
}

// =====================================
// VALIDASI RIWAYAT TONTONAN
// =====================================

function validasiRiwayat(riwayat) {
  if (!Array.isArray(riwayat)) {
    return {
      valid: false,
      data: null,
    };
  }

  const hasil = [];

  for (const item of riwayat) {
    // Mendukung data lama yang masih berupa tanggal
    if (typeof item === "string") {
      if (!tanggalValid(item)) {
        return {
          valid: false,
          data: null,
        };
      }

      hasil.push(item);
      continue;
    }

    // Format riwayat baru
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item)
    ) {
      return {
        valid: false,
        data: null,
      };
    }

    const {
      tontonanKe,
      tanggalMulai,
      tanggalSelesai,
    } = item;

    if (
      !Number.isInteger(tontonanKe) ||
      tontonanKe < 1 ||
      !tanggalValid(tanggalMulai) ||
      !tanggalValid(tanggalSelesai)
    ) {
      return {
        valid: false,
        data: null,
      };
    }

    hasil.push({
      tontonanKe,
      tanggalMulai: tanggalMulai || null,
      tanggalSelesai: tanggalSelesai || null,
    });
  }

  return {
    valid: true,
    data: hasil,
  };
}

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
    tanggalMulai: row.tanggal_mulai,
    tanggalSelesai: row.tanggal_selesai,
    riwayatTonton: row.riwayat_tonton || [],
    poster: row.poster,
    tmdbId: row.tmdb_id,
    createdAt: row.created_at,
  };
}

// =====================================
// GET - MENGAMBIL SEMUA TONTONAN USER
// =====================================

router.get("/", async (req, res) => {
  try {
    const hasil = await pool.query(
      `SELECT *
       FROM public.tontonan
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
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
      `SELECT *
       FROM public.tontonan
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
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
      tanggalMulai,
      tanggalSelesai,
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

    const episodeValue =
      episode === undefined ? 0 : Number(episode);

    const totalEpisodeValue =
      totalEpisode === undefined ? 0 : Number(totalEpisode);

    const ratingValue =
      rating === undefined ? 0 : Number(rating);

    if (
      !Number.isInteger(episodeValue) ||
      !Number.isInteger(totalEpisodeValue) ||
      episodeValue < 0 ||
      totalEpisodeValue < 0 ||
      !Number.isFinite(ratingValue) ||
      ratingValue < 0 ||
      ratingValue > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Nilai episode atau rating tidak valid",
      });
    }

    const hasilValidasiRiwayat = validasiRiwayat(
      riwayatTonton === undefined ? [] : riwayatTonton
    );

    if (!hasilValidasiRiwayat.valid) {
      return res.status(400).json({
        success: false,
        message: "Format riwayat tontonan tidak valid",
      });
    }

    const riwayatValue = JSON.stringify(
      hasilValidasiRiwayat.data
    );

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
        tanggal_mulai,
        tanggal_selesai,
        riwayat_tonton,
        poster,
        tmdb_id,
        user_id
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12::jsonb, $13, $14, $15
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
        tanggalInput || null,
        tanggalMulai || null,
        tanggalSelesai || null,
        riwayatValue,
        poster || "",
        tmdbId || null,
        req.user.id,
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
      tanggalMulai: "tanggal_mulai",
      tanggalSelesai: "tanggal_selesai",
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

      // Validasi riwayat tontonan
      if (key === "riwayatTonton") {
        const hasilValidasi = validasiRiwayat(value);

        if (!hasilValidasi.valid) {
          return res.status(400).json({
            success: false,
            message: "Format riwayat tontonan tidak valid",
          });
        }

        nilaiBaru = JSON.stringify(hasilValidasi.data);
      }

      // Validasi episode
      if (key === "episode" || key === "totalEpisode") {
        nilaiBaru = Number(value);

        if (!Number.isInteger(nilaiBaru) || nilaiBaru < 0) {
          return res.status(400).json({
            success: false,
            message: "Jumlah episode tidak valid",
          });
        }
      }

      // Validasi rating
      if (key === "rating") {
        nilaiBaru = Number(value);

        if (
          !Number.isFinite(nilaiBaru) ||
          nilaiBaru < 0 ||
          nilaiBaru > 5
        ) {
          return res.status(400).json({
            success: false,
            message: "Rating harus antara 0 sampai 5",
          });
        }
      }

      nilai.push(nilaiBaru);

      const nomorParameter = nilai.length;

      if (key === "riwayatTonton") {
        perubahan.push(`${kolom} = $${nomorParameter}::jsonb`);
      } else {
        perubahan.push(`${kolom} = $${nomorParameter}`);
      }
    }

    if (perubahan.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Tidak ada data yang diperbarui",
      });
    }

    nilai.push(id);
    const parameterId = nilai.length;

    nilai.push(req.user.id);
    const parameterUser = nilai.length;

    const hasil = await pool.query(
      `UPDATE public.tontonan
       SET ${perubahan.join(", ")}
       WHERE id = $${parameterId}
       AND user_id = $${parameterUser}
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
      `DELETE FROM public.tontonan
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, req.user.id]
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