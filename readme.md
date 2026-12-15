# 🌸 TodoApp

Aplikasi daftar tugas harian berbasis React Native dan Expo. TodoApp memakai tampilan pastel yang ceria dan menyimpan daftar tugas di perangkat.

## 📱 Pratinjau aplikasi

![Screenshot halaman Beranda TodoApp](assets/WhatsApp%20Image%202026-12-15%20at%2009.09.17.jpeg)

Screenshot menampilkan halaman **Beranda** TodoApp: sapaan pagi dengan maskot kelinci, progress misi harian, pesan penyemangat, ajakan menambah tugas, serta menu navigasi di bagian bawah.

## ✨ Fitur

- **Beranda** dengan sapaan sesuai waktu, maskot, progress tugas, dan kalimat penyemangat.
- **Tugas** untuk menambah, menandai selesai, dan menghapus tugas.
- Kategori tugas: Kuliah 📚, Rumah 🏡, Belanja 🛍️, dan Pribadi 💖.
- Filter tugas: Semua, Belum, dan Selesai.
- **Selesai** menampilkan tugas yang telah dituntaskan dan menyediakan opsi hapus semua dengan konfirmasi.
- **Profil** berisi statistik tugas dan lencana pencapaian.
- Data tugas disimpan secara lokal menggunakan AsyncStorage, sehingga tetap tersedia setelah aplikasi ditutup.
- Animasi kartu, centang, dan progress menggunakan Animated bawaan React Native.

## 🧰 Teknologi

- Expo SDK `~58.1.3`
- React Native `0.88.2`
- React `19.3.0`
- AsyncStorage `2.2.0`
- JavaScript; seluruh antarmuka dan logika aplikasi berada di `App.js`

## 🚀 Menjalankan aplikasi

Pastikan Node.js dan npm sudah terpasang. Dari folder proyek, pasang dependency dan jalankan Expo:

```bash
npm install
npx expo start
```

Setelah Metro Bundler terbuka, pindai kode QR menggunakan Expo Go yang mendukung SDK proyek, atau jalankan pada emulator/simulator yang tersedia.

Perintah lain yang tersedia:

```bash
npm run android
npm run ios
npm run web
```

## 📁 Struktur proyek

```text
TodoApp/
├── App.js           # Antarmuka dan logika aplikasi
├── app.json         # Konfigurasi Expo
├── index.js         # Mendaftarkan komponen App ke Expo
├── package.json     # Dependensi dan perintah npm
├── package-lock.json
└── assets/          # Ikon dan aset visual
```

## 💾 Penyimpanan

Daftar tugas disimpan di perangkat dengan AsyncStorage menggunakan kunci `daftar-tugas`. Tugas lama yang belum memiliki kategori akan ditampilkan sebagai kategori **Pribadi**. Penyimpanan ini bersifat lokal pada perangkat dan tidak menyinkronkan data ke cloud.
