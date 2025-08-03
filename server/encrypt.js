require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const AES_KEY = Buffer.from(process.env.AES_KEY, 'utf-8');

// Fungsi untuk mengenkripsi data
const encryptData = (data) => {
    const IV = crypto.randomBytes(16); // Initialization Vector unik
    const cipher = crypto.createCipheriv('aes-256-cbc', AES_KEY, IV);
    let encrypted = cipher.update(data);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return Buffer.concat([IV, encrypted]);
};

const assetsDir = path.join(__dirname, 'assets');
const files = fs.readdirSync(assetsDir);

files.forEach(file => {
    const filePath = path.join(assetsDir, file);
    
    // Abaikan jika file sudah terenkripsi atau merupakan folder
    if (file.endsWith('.enc') || fs.statSync(filePath).isDirectory()) {
        return;
    }

    try {
        const originalFile = fs.readFileSync(filePath);
        const encryptedFile = encryptData(originalFile);
        
        // Simpan file terenkripsi
        fs.writeFileSync(`${filePath}.enc`, encryptedFile);
        
        // Hapus file asli
        fs.unlinkSync(filePath);
        
        console.log(`File ${file} berhasil dienkripsi dan dihapus.`);
    } catch (error) {
        console.error(`Gagal mengenkripsi file ${file}:`, error);
    }
});

console.log('Proses enkripsi selesai!');