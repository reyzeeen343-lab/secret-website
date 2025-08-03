const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth');

const dbPath = path.join(__dirname, '..', 'db.json');

const readDb = () => {
  const data = fs.readFileSync(dbPath, 'utf-8');
  return JSON.parse(data);
};

const writeDb = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
};

router.post('/login', (req, res) => {
  const { password } = req.body;
  const db = readDb();

  if (!password) {
    return res.status(400).json({ msg: 'Mohon masukkan password.' });
  }

  let token;

  if (password === db.passwords.admin) {
    const payload = { role: 'admin' };
    token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });
    return res.json({ token, role: 'admin' });
  } else if (password === db.passwords.user) {
    if (db.userAccess.isUsed) {
      return res.status(403).json({ msg: 'Akses sudah hangus.' });
    }

    const payload = { role: 'user' };
    token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5s' });

    db.userAccess.isUsed = true;
    writeDb(db);

    setTimeout(() => {
      console.log('Sesi user biasa telah berakhir.');
    }, 5000);

    return res.json({ token, role: 'user' });
  } else {
    return res.status(401).json({ msg: 'Password salah.' });
  }
});

// Rute untuk mendapatkan status akses user
router.get('/user-access-status', auth, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ msg: 'Akses ditolak.' });
    }
    const db = readDb();
    res.json({ isUsed: db.userAccess.isUsed });
});

// Rute untuk mereset status akses user (khusus admin)
router.post('/reset-user-access', auth, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ msg: 'Akses ditolak.' });
    }

    const db = readDb();
    db.userAccess.isUsed = false;
    writeDb(db);

    res.json({ msg: 'Akses pengguna berhasil direset.', isUsed: false });
});

module.exports = router;