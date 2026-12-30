// =====================================
// IMPORT PACKAGE
// =====================================

import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

// =====================================
// INISIALISASI ROUTER
// =====================================

const router = express.Router();

// =====================================
// REGISTER API
// =====================================

router.post("/register", async (req, res) => {
  try {
    const { nama, email, password } = req.body;

    // Validasi input
    if (!nama || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Nama, email, dan password wajib diisi.",
      });
    }

    // Rapikan data
    const namaBersih = nama.trim();
    const emailBersih = email.trim().toLowerCase();

    if (!namaBersih || !emailBersih) {
      return res.status(400).json({
        success: false,
        message: "Nama dan email tidak boleh kosong.",
      });
    }

    // Validasi format email
    const polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!polaEmail.test(emailBersih)) {
      return res.status(400).json({
        success: false,
        message: "Format email tidak valid.",
      });
    }

    // Validasi panjang password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password minimal 8 karakter.",
      });
    }

    // Periksa email duplikat
    const cekEmail = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [emailBersih]
    );

    if (cekEmail.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email sudah terdaftar.",
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Simpan akun
    const hasil = await pool.query(
      `INSERT INTO users (nama, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, nama, email, created_at`,
      [namaBersih, emailBersih, passwordHash]
    );

    res.status(201).json({
      success: true,
      message: "Registrasi berhasil!",
      data: hasil.rows[0],
    });

  } catch (error) {
    console.error("Register Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
});

// =====================================
// LOGIN API
// =====================================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email dan password wajib diisi.",
      });
    }

    const emailBersih = email.trim().toLowerCase();

    // Cari akun berdasarkan email
    const hasil = await pool.query(
      `SELECT id, nama, email, password_hash
       FROM users
       WHERE email = $1`,
      [emailBersih]
    );

    // Periksa akun
    if (hasil.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah.",
      });
    }

    const user = hasil.rows[0];

    // Cocokkan password dengan hash
    const passwordCocok = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordCocok) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah.",
      });
    }

    // Buat JWT Token
    const token = jwt.sign(
      {
        id: user.id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // Kirim respons login
    res.json({
      success: true,
      message: "Login berhasil!",
      data: {
        id: user.id,
        nama: user.nama,
        email: user.email,
      },
      token,
    });

  } catch (error) {
    console.error("Login Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
});

// =====================================
// EXPORT ROUTER
// =====================================

export default router;