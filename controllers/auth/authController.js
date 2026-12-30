const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Role, Matkul, Kelas, Schedule, Prodi } = require('../../models');
const { Op } = require('sequelize');
const { getJwtSecret } = require('../../middlewares/auth/verifyToken');

// ==================== REGISTER ====================
exports.register = async (req, res) => {
  try {
    const { username, email, password, roleId, prodiId, kelasId } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Semua field (username, email, password) harus diisi' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password minimal 6 karakter' });
    }

    // Prevent self-registration as Admin (roleId 1)
    const parsedRoleId = [2, 3, 4].includes(Number(roleId)) ? Number(roleId) : 2;

    const existingUser = await User.findOne({ where: { email: String(email).trim().toLowerCase() } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }

    const newUser = await User.create({
      username: String(username).trim(),
      email: String(email).trim().toLowerCase(),
      password,
      roleId: parsedRoleId,
      prodiId: prodiId ? Number(prodiId) : null,
      kelasId: kelasId ? Number(kelasId) : null,
      isVerified: false,
    });

    const rawMatkulIds = Array.isArray(req.body.matkulIds) ? req.body.matkulIds : [];
    const safeMatkulIds = [...new Set(rawMatkulIds.map(Number).filter((id) => Number.isInteger(id) && id > 0))];

    if (safeMatkulIds.length > 0) {
      const validMatkuls = await Matkul.findAll({ where: { id: { [Op.in]: safeMatkulIds } } });
      if (validMatkuls.length > 0) {
        await newUser.setMatkuls(validMatkuls);

        // Otomatis assign Schedule ke PJ jika matkul dipilih
        if (parsedRoleId === 4) {
          const kelas = kelasId ? await Kelas.findByPk(Number(kelasId)) : null;
          const orConditions = validMatkuls.map((matkul) => ({
            activity: {
              [Op.iLike]: kelas ? `%${matkul.name}%${kelas.name}%` : `%${matkul.name}%`,
            },
          }));
          await Schedule.update({ pjId: newUser.id }, { where: { [Op.or]: orConditions } });
        }
      }
    }

    const userWithRole = await User.findByPk(newUser.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Role, as: 'role', attributes: ['id', 'name'] },
        { model: Prodi, as: 'prodi', attributes: ['id', 'code', 'name'] },
      ],
    });

    res.status(201).json({
      message: 'Registrasi berhasil. Menunggu verifikasi administrator.',
      data: userWithRole,
    });
  } catch (error) {
    console.error('Error saat register:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

// ==================== LOGIN ====================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password harus diisi' });
    }

    const user = await User.findOne({
      where: { email: String(email).trim().toLowerCase() },
      include: [
        { model: Role, as: 'role', attributes: ['id', 'name'] },
        { model: Prodi, as: 'prodi', attributes: ['id', 'code', 'name'] },
      ],
    });
    if (!user) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Akun Anda belum diverifikasi oleh Administrator. Silakan hubungi admin untuk aktivasi akun.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, roleId: user.roleId },
      getJwtSecret(),
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Login berhasil',
      token,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        roleId: user.roleId,
        role: user.role,
        profilePicture: user.profilePicture,
        prodi: user.prodi,
      },
    });
  } catch (error) {
    console.error('Error saat login:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

// ==================== GET PROFILE ====================
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Role, as: 'role', attributes: ['id', 'name'] },
        { model: Prodi, as: 'prodi', attributes: ['id', 'code', 'name'] },
      ],
    });

    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.status(200).json({
      message: 'Profil user',
      data: user,
    });
  } catch (error) {
    console.error('Error saat get profile:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

// ==================== UPLOAD PROFILE PICTURE ====================
exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Tidak ada file yang diunggah' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    const profilePictureUrl = `/uploads/profiles/${req.file.filename}`;
    user.profilePicture = profilePictureUrl;
    await user.save();

    res.json({ success: true, message: 'Foto profil berhasil diperbarui', profilePicture: profilePictureUrl });
  } catch (error) {
    console.error('Upload profile picture error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
