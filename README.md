# 🛒 Shopee Comment Scraper

Chrome extension untuk scraping komentar/ulasan produk dari Shopee Indonesia dengan mudah dan ekspor ke format CSV.

## 📋 Fitur

- ✅ Scrape komentar dari halaman produk Shopee
- ✅ Pengumpulan otomatis dengan pagination (banyak halaman)
- ✅ Ekstrak username, rating, tanggal, dan isi komentar
- ✅ Ekspor hasil ke format CSV
- ✅ User interface yang mudah digunakan
- ✅ Progress indicator saat scraping

## 🚀 Instalasi

### Metode 1: Install dari Source

1. **Download atau Clone Repository**
   ```bash
   git clone https://github.com/yourusername/shopee-comment-scraper.git
   cd shopee-comment-scraper
   ```

2. **Buka Chrome Extensions**
   - Buka Google Chrome
   - Ketik `chrome://extensions` di address bar
   - Aktifkan "Developer mode" di kanan atas

3. **Load Extension**
   - Klik tombol "Load unpacked"
   - Pilih folder `shopee-comment-scraper`
   - Extension akan muncul di toolbar Chrome

### Metode 2: Convert SVG Icons ke PNG (Optional)

Icons dalam format SVG sudah tersedia. Jika ingin menggunakan PNG:
- Gunakan tool online seperti https://cloudconvert.com/svg-to-png
- Convert files: `icons/icon16.svg`, `icons/icon48.svg`, `icons/icon128.svg`
- Simpan sebagai `icon16.png`, `icon48.png`, `icon128.png` di folder `icons/`

## 📖 Cara Penggunaan

### Langkah-langkah:

1. **Buka Produk Shopee**
   - Buka halaman produk Shopee yang ingin di-scrape komentarnya
   - Contoh URL: `https://shopee.co.id/New-Arrival-Distro-Kemeja-Baju-Batik-Pria-Lengan-Panjang-Pria-Cowo-Cowok-Bordir-Sogan-HRB026-Modern-i.186172233.15588228803`

2. **Buka Extension**
   - Klik icon extension di toolbar Chrome
   - URL akan otomatis terisi jika Anda sudah di halaman produk

3. **Scrape Comments**
   - Klik tombol **"Scrape Comments"**
   - Extension akan:
     - Scroll ke section rating/komentar
     - Load semua halaman komentar (maksimal 10 halaman)
     - Ekstrak semua data komentar

4. **Export ke CSV**
   - Setelah scraping selesai, klik **"Export to CSV"**
   - File CSV akan otomatis terdownload
   - Nama file: `shopee-comments-YYYY-MM-DD.csv`

## 📊 Format Output CSV

CSV file akan berisi kolom-kolom berikut:

| Username | Rating | Date | Comment |
|----------|--------|------|---------|
| user123 | 5 | 2 hari yang lalu | Barang bagus, sesuai deskripsi... |
| buyer456 | 4 | 1 minggu yang lalu | Pengiriman cepat, kualitas oke... |

## 🔧 Konfigurasi

### Mengubah Jumlah Maksimal Halaman

Edit file `popup.js` baris yang berisi:
```javascript
{ action: 'scrapeComments', maxPages: 10 }
```

Ubah angka `10` sesuai kebutuhan (semakin banyak halaman, semakin lama prosesnya).

## ⚠️ Catatan Penting

1. **URL Harus Valid**
   - Pastikan URL adalah halaman produk Shopee yang valid
   - Format: `https://shopee.co.id/product-name-i.SHOPID.ITEMID`

2. **Batasan Shopee**
   - Shopee mungkin membatasi jumlah request
   - Jangan scrape terlalu banyak produk dalam waktu singkat
   - Gunakan dengan bijak dan ikuti Terms of Service Shopee

3. **Komentar yang Di-scrape**
   - Hanya komentar yang tampil di halaman (body comments)
   - Tidak termasuk gambar/video dalam komentar
   - Rating dalam format 1-5 bintang

4. **Browser Compatibility**
   - Extension ini dibuat untuk Google Chrome
   - Mungkin bekerja di browser berbasis Chromium (Edge, Brave, dll)

## 🛠️ Troubleshooting

### Extension Tidak Muncul
- Pastikan "Developer mode" aktif
- Refresh halaman extensions: `chrome://extensions`
- Cek Console untuk error messages

### Scraping Gagal
- Pastikan Anda berada di halaman produk Shopee
- Refresh halaman dan coba lagi
- Cek apakah ada komentar di produk tersebut
- Lihat Console browser (F12) untuk error details

### Export CSV Gagal
- Pastikan browser memiliki permission untuk download
- Cek folder Downloads
- Coba lagi dengan data yang lebih sedikit

### Tidak Semua Komentar Ter-scrape
- Tingkatkan nilai `maxPages` di `popup.js`
- Tunggu lebih lama saat proses scraping
- Beberapa komentar mungkin dinamis dan perlu scroll manual

## 📝 File Structure

```
shopee-comment-scraper/
├── manifest.json          # Extension configuration
├── popup.html            # UI interface
├── popup.js              # UI logic
├── content.js            # Scraping logic
├── background.js         # Background service worker
├── icons/                # Extension icons
│   ├── icon16.svg
│   ├── icon48.svg
│   └── icon128.svg
├── README.md             # Documentation
└── references.html       # Sample Shopee page
```

## 🔐 Privacy & Security

- Extension hanya bekerja di domain `shopee.co.id`
- Tidak ada data yang dikirim ke server eksternal
- Semua data disimpan secara lokal di browser Anda
- Data dapat dihapus dengan clear extension storage

## 📄 License

This project is for educational purposes only. Please respect Shopee's Terms of Service and robots.txt. Use responsibly.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 👨‍💻 Author

Created with ❤️ for learning purposes

## 📞 Support

Jika ada pertanyaan atau issue, silakan:
- Buka issue di GitHub repository
- Check Console browser untuk error messages
- Review dokumentasi ini

## ⚖️ Disclaimer

This tool is for educational and research purposes only. Always respect:
- Website Terms of Service
- Rate limiting
- Data privacy laws
- Copyright and intellectual property rights

Use at your own risk. The author is not responsible for any misuse of this tool.