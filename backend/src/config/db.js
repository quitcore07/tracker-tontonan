// =====================================
// KONEKSI POSTGRESQL
// =====================================

import pg from "pg";
import "dotenv/config";

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || "tracker_tontonan",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
});

// Mengecek error koneksi database
pool.on("error", (error) => {
  console.error("Database error:", error.message);
});

export default pool;