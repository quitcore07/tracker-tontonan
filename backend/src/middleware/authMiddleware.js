import jwt from "jsonwebtoken";

export default function authMiddleware(req, res, next) {
  try {
    // Mengambil token dari header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Akses ditolak. Silakan login terlebih dahulu.",
      });
    }

    // Mengambil token tanpa tulisan Bearer
    const token = authHeader.split(" ")[1];

    // Memverifikasi token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Menyimpan identitas user ke request
    req.user = {
      id: decoded.id,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Token tidak valid atau sudah kedaluwarsa.",
    });
  }
}