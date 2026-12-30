// =====================================
// IMPORT PACKAGE
// =====================================

import express from "express";
import cors from "cors";
import "dotenv/config";

import pool from "./config/db.js";
import tontonanRoutes from "./routes/tontonanRoutes.js";
import authRoutes from "./routes/authRoutes.js";

// =====================================
// INISIALISASI SERVER
// =====================================

const app = express();
const PORT = process.env.PORT || 5000;

// =====================================
// MIDDLEWARE
// =====================================

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

// =====================================
// ENDPOINT UTAMA
// =====================================

app.get("/", (req, res) => {
  res.json({
    message: "Tracker Tontonan Backend API",
    status: "Server berjalan",
  });
});

// =====================================
// HEALTH CHECK DATABASE
// =====================================

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      success: true,
      message: "Backend dan PostgreSQL berhasil terhubung!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database belum terhubung",
      error: error.message,
    });
  }
});

// =====================================
// ROUTES
// =====================================

app.use("/api/tontonan", tontonanRoutes);
app.use("/api/auth", authRoutes);

// =====================================
// MENJALANKAN SERVER
// =====================================

async function jalankanServer() {
  try {
    await pool.query("SELECT NOW()");

    console.log("================================");
    console.log("TRACKER TONTONAN BACKEND");
    console.log("================================");
    console.log("PostgreSQL berhasil terhubung!");
    console.log(`Database: ${process.env.DB_NAME}`);
    console.log("================================");

    app.listen(PORT, () => {
      console.log(`Server berjalan di port ${PORT}`);
      console.log("Status: Aktif");
      console.log("================================");
    });
  } catch (error) {
    console.error("Gagal menghubungkan PostgreSQL:");
    console.error(error.message);
    process.exit(1);
  }
}

jalankanServer();