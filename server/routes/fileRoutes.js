const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const auth = require('../middleware/auth');

const AES_KEY = Buffer.from(process.env.AES_KEY, 'utf-8');

const decryptData = (encryptedData) => {
  const iv = encryptedData.slice(0, 16);
  const encrypted = encryptedData.slice(16);
  const decipher = crypto.createDecipheriv('aes-256-cbc', AES_KEY, iv);
  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted;
};

// Rute untuk mendapatkan daftar file (sekarang bisa diakses oleh admin dan user)
router.get('/list', auth, (req, res) => {
  // Validasi role admin di sini dihapus, cukup pastikan token valid
  const assetsDir = path.join(__dirname, '..', 'assets');
  fs.readdir(assetsDir, (err, files) => {
    if (err) {
      return res.status(500).json({ msg: 'Gagal memuat daftar file.' });
    }

    const fileNames = files
      .filter(file => file.endsWith('.enc'))
      .map(file => file.replace('.enc', ''));

    res.json({ files: fileNames });
  });
});

// Rute untuk mendapatkan konten file
router.get('/secret/:fileName', auth, (req, res) => {
  const { fileName } = req.params;
  const filePath = path.join(__dirname, '..', 'assets', `${fileName}.enc`);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ msg: 'File rahasia tidak ditemukan.' });
  }

  try {
    const encryptedFile = fs.readFileSync(filePath);
    const decryptedFile = decryptData(encryptedFile);

    const mimeType = path.extname(fileName) === '.png' ? 'image/png'
                   : path.extname(fileName) === '.jpg' ? 'image/jpeg'
                   : path.extname(fileName) === '.jpeg' ? 'image/jpeg'
                   : 'application/octet-stream';

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
    res.setHeader('Cache-Control', 'no-store, must-revalidate');
    res.send(decryptedFile);
  } catch (error) {
    console.error('Error saat mendeskripsi file:', error);
    res.status(500).json({ msg: 'Terjadi kesalahan server.' });
  }
});

module.exports = router;