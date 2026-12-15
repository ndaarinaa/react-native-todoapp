# 🌸 TodoApp

Aplikasi To-Do List sederhana dengan React Native dan Expo. TodoApp membantu mencatat aktivitas harian dalam tampilan pastel yang ceria, dengan navigasi yang mudah dan penyimpanan lokal.

## ✨ Fitur

- **Beranda** dengan sapaan sesuai waktu, maskot, progress tugas, dan kalimat penyemangat.
- **Tugas** untuk menambah, menandai selesai, dan menghapus tugas.
- Kategori tugas: Kuliah 📚, Rumah 🏡, Belanja 🛍️, dan Pribadi 💖.
- Filter tugas: Semua, Belum, dan Selesai.
- **Selesai** menampilkan tugas yang telah dituntaskan dan menyediakan opsi hapus semua dengan konfirmasi.
- **Profil** berisi statistik tugas dan lencana pencapaian.
- Data disimpan secara lokal menggunakan AsyncStorage dan tetap tersedia setelah aplikasi ditutup.
- Animasi kartu dan progress menggunakan Animated bawaan React Native.

## 🧰 Teknologi

- React Native 0.88
- Expo SDK 58
- React 19
- AsyncStorage

## 🚀 Menjalankan aplikasi

Pastikan Node.js dan npm sudah terpasang, lalu jalankan dari folder proyek:

```bash
npm install
npx expo start
```

Setelah Metro Bundler terbuka, pindai kode QR dengan Expo Go atau pilih emulator yang tersedia.

Perintah lain yang tersedia:

```bash
npm run android
npm run ios
npm run web
```

## 📁 Struktur proyek

```text
TodoApp/
├── App.js          # Antarmuka dan logika aplikasi
├── app.json        # Konfigurasi Expo
├── index.js        # Titik masuk aplikasi
├── package.json    # Dependensi dan perintah npm
└── assets/         # Ikon dan aset visual
```

## 💾 Penyimpanan

Daftar tugas disimpan di perangkat dengan AsyncStorage menggunakan kunci `daftar-tugas`. Tugas lama yang belum memiliki kategori akan ditampilkan sebagai kategori **Pribadi**.
