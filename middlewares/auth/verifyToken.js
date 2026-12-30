const jwt = require('jsonwebtoken');

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
  return 'classinfy-local-dev-secret-only';
};

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Akses ditolak. Format token salah.' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded; // { id, email, roleId }
    next();
  } catch (error) {
    if (error.message && error.message.includes('JWT_SECRET')) {
      return res.status(500).json({ message: 'Konfigurasi autentikasi server belum lengkap.' });
    }
    return res.status(403).json({ message: 'Token tidak valid atau sudah kedaluwarsa.' });
  }
};

verifyToken.getJwtSecret = getJwtSecret;
module.exports = verifyToken;
