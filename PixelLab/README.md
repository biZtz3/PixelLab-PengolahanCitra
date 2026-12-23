# PixelLab — Pengolahan Citra Digital

Proyek aplikasi web sederhana untuk mata kuliah Pengolahan Citra Digital.
NPM: 2557051005  
Fitur pilihan berdasarkan digit terakhir NPM: Edge Detection (Sobel dan Prewitt).

## Cara menjalankan
1. Ekstrak folder `PixelLab`.
2. Buka folder tersebut di Visual Studio Code.
3. (Disarankan) Pasang ekstensi **Live Server**.
4. Klik kanan `index.html` → **Open with Live Server**.
5. Unggah gambar melalui Dashboard atau tombol Unggah gambar di modul.

Aplikasi berjalan di browser dan pemrosesan utama dilakukan secara lokal menggunakan JavaScript dan Canvas API.

## Fitur
- Konversi warna: Grayscale, Biner, visualisasi HSV, visualisasi YCbCr.
- Operasi aritmetika: tambah, kurang, kali, bagi dua citra.
- Operasi logika: AND, OR, NOT, XOR.
- Operasi intensitas: brightness, contrast, negative.
- Thresholding: global dan adaptive mean.
- Histogram: grayscale, RGB, normalisasi, stretching, matching.
- Geometri: translasi, rotasi, scaling, flipping horizontal/vertikal.
- Deteksi tepi: Sobel dan Prewitt.
- Bonus: JPEG dan simulasi RLE.

## Catatan akademik dan batasan implementasi
- HSV dan YCbCr ditampilkan sebagai visualisasi tiga kanal hasil konversi yang dipetakan ke kanal tampilan RGB. Ini bukan tampilan warna HSV/YCbCr asli.
- Operasi aritmetika dan logika memerlukan gambar kedua, kecuali NOT. Gambar kedua akan disesuaikan ke ukuran citra pertama.
- Histogram normalisasi memiliki bentuk kurva yang sama dengan histogram biasa, tetapi frekuensi tiap bin dinyatakan sebagai proporsi terhadap total piksel.
- Histogram matching menggunakan pencocokan cumulative distribution function (CDF) grayscale.
- Adaptive thresholding menggunakan rata-rata lokal (integral image) dikurangi konstanta C.
- Sobel dan Prewitt dihitung dengan kernel 3×3 dan magnitudo gradien.
- JPEG memakai encoder JPEG bawaan browser melalui Canvas `toBlob`.
- RLE pada aplikasi ini adalah simulasi pengukuran run-length atas urutan byte RGBA, bukan format file gambar RLE standar.

## Saran pengujian
Gunakan gambar yang sama untuk Sobel dan Prewitt. Coba juga gambar dengan tepi jelas (bangunan, tulisan, atau objek) dan gambar yang memiliki noise. Catat hasil dan bandingkan ketebalan/kejelasan garis tepi.