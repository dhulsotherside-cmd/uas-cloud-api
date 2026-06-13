const express = require('express');
const cors = require('cors');

// Import Firebase Admin cara baru (Modular API)
const { initializeApp, cert } = require('firebase-admin/app');
const { getDatabase } = require('firebase-admin/database');

// Hubungkan Kunci Firebase
const serviceAccount = require('./firebase-key.json');

// Inisialisasi Firebase App
const firebaseApp = initializeApp({
  credential: cert(serviceAccount),
  databaseURL: "https://uas-praktikum-ka-e10d5-default-rtdb.asia-southeast1.firebasedatabase.app/" 
});

// Inisialisasi Database
const db = getDatabase(firebaseApp);
const app = express();
app.use(cors());
app.use(express.json());

// Referensi ke tabel/koleksi 'books' di Firebase
const booksRef = db.ref('books');

// --- 1. POST (Create: Menambah Buku) ---
app.post('/api/books', async (req, res) => {
  try {
    const { title, author, isbn, penerbit } = req.body;
    const newBookRef = booksRef.push(); 
    await newBookRef.set({
      title: String(title),
      author: String(author),
      isbn: String(isbn),
      penerbit: String(penerbit)
    });
    res.status(201).json({ id: newBookRef.key, message: "Buku berhasil ditambahkan" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 2. GET (Read: Mengambil Semua Data Buku) ---
app.get('/api/books', async (req, res) => {
  try {
    const snapshot = await booksRef.once('value');
    const data = snapshot.val();
    res.status(200).json(data || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 3. PUT (Update: Mengubah Data Buku Berdasarkan ID) ---
app.put('/api/books/:id', async (req, res) => {
  try {
    const bookId = req.params.id;
    const { title, author, isbn, penerbit } = req.body;

    const bookToUpdateRef = booksRef.child(bookId);
    await bookToUpdateRef.update({
      title: String(title),
      author: String(author),
      isbn: String(isbn),
      penerbit: String(penerbit)
    });
    res.status(200).json({ message: `Buku dengan ID ${bookId} berhasil diupdate` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 4. DELETE (Delete: Menghapus Buku Berdasarkan ID) ---
app.delete('/api/books/:id', async (req, res) => {
  try {
    const bookId = req.params.id;
    await booksRef.child(bookId).remove();
    res.status(200).json({ message: `Buku dengan ID ${bookId} berhasil dihapus` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Jalankan Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});