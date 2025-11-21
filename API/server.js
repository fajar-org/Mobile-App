const express = require('express');
const mysql2 = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const saltRounds = 10;
const app = express();

app.use(cors({
  origin: 'http://localhost:8100', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));

const port = 3000;
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const STATIC_TOKEN = process.env.STATIC_TOKEN || '220320';

const verifyToken = (req, res, next) => {
  const bearerHeader = req.headers['authorization'] || req.headers['Authorization'];
  if (!bearerHeader) {
    return res.status(401).json({ message: 'Token tidak ditemukan' });
  }
  const parts = bearerHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ message: 'Format token salah' });
  }
  const token = parts[1];

  if (token === STATIC_TOKEN) {
    req.user = { username: 'static' };
    return next();
  }

  return res.status(401).json({ message: 'Token tidak valid' });
};

const db = mysql2.createConnection({
    host: 'localhost',
    user: 'root',   
    password: '',
    database : 'db-api'
});

db.connect((err) => {
  if (err) {
    console.error('Koneksi database gagal: ' + err.stack);
    return;
  }
  console.log('Koneksi database berhasil dengan ID: ' + db.threadId);
});

app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});     

// Endpoint Login
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password diperlukan.' });
  }

  const query = 'SELECT * FROM user WHERE username = ?';
  db.query(query, [username, password], (err, results) => {
    if (err) {
      console.error('Error saat query:', err);
      return res.status(500).json({ message: 'Terjadi kesalahan server.' });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: 'Username atau password salah.' });
    }

    const user = results[0];

    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) {
        console.error('Error saat membandingkan password:', err);
        return res.status(500).json({ message: 'Terjadi kesalahan server.' });
      }

      if (isMatch) {
          return res.status(200).json({
          message: 'Login berhasil!',
          user: { id: user.id, username: user.username }
        });
      } else {
        return res.status(401).json({ message: 'Username atau password salah.' });
      }
    });
  });
});

// Endpoint Register
app.post('/register', (req, res) => {
  const { username, password } = req.body;
    if ( !username || !password ) {
        return res.status(400).json({ message : 'username dan password harus di isi.'});
    }
  const chechUserQuery = 'SELECT * FROM user WHERE username = ?';
  db.query(chechUserQuery, [username], (err, results) => {
        if (err) {
            console.error('Error saat query:', err);
            return res.status(500).json({ message: 'Terjadi kesalahan server.' });
        }
        if (results.length > 0) {
            return res.status(409).json({ message: 'Username sudah terdaftar.' });
        }
        bcrypt.hash(password, saltRounds, (err, hash) => {
            if (err) {
                console.error('Error saat hashing password:', err);
                return res.status(500).json({ message: 'Terjadi kesalahan server.' });
            }
            const insertUserQuery = 'INSERT INTO user (username, password) VALUES (?, ?)';
            db.query(insertUserQuery, [username, hash], (err, results) => {
                if (err) {
                    console.error('Error saat menyimpan user:', err);
                    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
                }
                return res.status(201).json({ message: 'Registrasi berhasil!', user: { id: results.insertId, username } });
            });
        });
    });
});

// endpoint melihat data
// Endpoint Melihat Semua Data (Read All)
app.get('/data', verifyToken, (req, res) => { 
    const sql = 'SELECT user_id, id, title, body FROM data';

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error saat mengambil data:', err);
            return res.status(500).json({ message: 'Terjadi kesalahan server.' });
        }
        // Kirimkan data yang ditemukan
        return res.status(200).json({ 
            message: 'Data berhasil diambil.',
            data: results 
        });
    });
});

// Endpoint Menambah Data (Create)
app.post('/data', verifyToken, (req, res) => { 
  const { user_id, id, title, body } = req.body;
  const sql = 'INSERT INTO data (user_id, id, title, body) VALUES (?, ?, ?, ?)';
  
    if (!user_id || !id || !title || !body) {
        return res.status(400).json({ message: 'Semua field harus di isi.' });
    }
    
    // Pastikan urutan parameter sesuai dengan kolom SQL: [user_id, id, title, body]
    db.query(sql, [user_id, id, title, body], (err, results) => { 
        if (err) {
            console.error('Error saat menambah data:', err);
            // Tambahkan cek jika ID duplikat (tergantung konfigurasi DB)
            if (err.code === 'ER_DUP_ENTRY') {
                 return res.status(409).json({ message: 'ID data sudah ada.' });
            }
            return res.status(500).json({ message: 'Terjadi kesalahan server saat menyimpan data.' });
        }

        return res.status(201).json({ message: 'Data berhasil ditambahkan.', data: { user_id, id, title, body } });
    });
});

// Endpoint Menghapus Data (Delete)
app.delete('/data/:id', verifyToken, (req, res) => {
    // Ambil ID dari parameter URL
    const dataId = req.params.id;

    // SQL untuk DELETE data berdasarkan ID
    const sql = 'DELETE FROM data WHERE id = ?';
    
    db.query(sql, [dataId], (err, results) => {
        if (err) {
            console.error('Error saat menghapus data:', err);
            return res.status(500).json({ message: 'Terjadi kesalahan server saat menghapus data.' });
        }

        // Cek apakah ada baris yang terpengaruh (berhasil dihapus)
        if (results.affectedRows === 0) {
            return res.status(404).json({ message: `Data dengan ID ${dataId} tidak ditemukan.` });
        }

        // Kirim respon sukses
        return res.status(200).json({ 
            message: `Data dengan ID ${dataId} berhasil dihapus.`
        });
    });
});

// 🔎 Endpoint Melihat Data Tunggal (Read Single)
app.get('/data/:id', verifyToken, (req, res) => {
    // Ambil ID dari parameter URL
    const dataId = req.params.id;
    
    // SQL untuk mengambil satu baris data berdasarkan ID
    const sql = 'SELECT user_id, id, title, body FROM data WHERE id = ?';
    
    db.query(sql, [dataId], (err, results) => {
        if (err) {
            console.error('Error saat mengambil data tunggal:', err);
            return res.status(500).json({ message: 'Terjadi kesalahan server.' });
        }
        
        // Cek apakah data ditemukan
        if (results.length === 0) {
            return res.status(404).json({ message: `Data dengan ID ${dataId} tidak ditemukan.` });
        }

        // Kirimkan data tunggal yang ditemukan (yaitu elemen pertama dari array results)
        return res.status(200).json(results[0]); 
        // Penting: Server mengembalikan objek tunggal, bukan array.
    });
});

// Endpoint Memperbarui Data (Update)
app.put('/data/:id', verifyToken, (req, res) => { 
    const dataId = req.params.id;
    const { user_id, title, body } = req.body;
    const sql = 'UPDATE data SET user_id = ?, title = ?, body = ? WHERE id = ?';
    db.query(sql, [user_id, title, body, dataId], (err, results) => {
        if (err) {
            console.error('Error saat memperbarui data:', err);
            return res.status(500).json({ message: 'Terjadi kesalahan server saat memperbarui data.' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ message: 'Data tidak ditemukan.' });
        }
        return res.status(200).json({ message: 'Data berhasil diperbarui.' });
    });
});
