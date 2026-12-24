# Ocarina of Time | LUSH RUIN

LUSH RUIN adalah dunia 3D interaktif bertema *The Legend of Zelda: Ocarina of Time* untuk Tugas 3 Komputer Grafik (IF38022). Adegan ini menampilkan reruntuhan hutan berkabut, artefak batu, dan ocarina biru 12 lubang di atas pedestal. [Kredit aset](assets/CREDITS.md)

## Buka proyek

Klik dua kali **`index.html`**. Adegan otomatis dimuat di browser yang mendukung WebGL 2. Semua aset bawaan tersedia lokal.

## Ganti foto kelompok

Timpa **`assets/foto-kelompok.jpg`**, lalu buka ulang **`index.html`**. Rasio 8:5 meminimalkan pemotongan. GitHub Pages membaca JPG yang sama.

## GitHub Pages

Simpan struktur folder proyek di root repo. Di **Settings → Pages**, pilih **Deploy from a branch** lalu branch yang memuat proyek dan folder **/(root)**. `index.html` dan `.nojekyll` sudah di root. CSS, JavaScript, dan gambar memakai path relatif agar bisa dimuat dari `namaakun.github.io/nama-repo/`. [Dokumentasi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Kendali

- **Kamera.** Seret untuk orbit, gulir atau cubit untuk zoom. Pilih **Depan** untuk tampak perspektif sejajar atau **Atas** untuk proyeksi ortografis. Tombol **−** dan **+** juga mengatur zoom.
- **Artefak.** Pilih dari baris ikon atau klik modelnya di adegan. Pilih sumbu X, Y, atau Z lalu ubah posisi, rotasi, dan skala. **Reset objek** mengembalikan semua sumbu ke susunan awal.
- **Cahaya.** Pilih **Siang** atau **Malam**, lalu buka tab **Cahaya** untuk mengatur intensitas dan rona lampu utama.

## Berkas

| Berkas | Isi |
| --- | --- |
| `index.html` dan `styles.css` | Halaman dan antarmuka kendali |
| `world.js` | Geometri, material, lantai, batas area, dan penataan artefak |
| `app.js` | Render, kamera, pemilihan, transformasi, pencahayaan, dan tekstur foto |
| `assets/` | Mesh ocarina, thumbnail, foto kelompok, font, Three.js r187 dan OrbitControls |
| `docs/` | Laporan dan tangkapan layar |
| `tests/verify.cjs` | Pemeriksaan interaksi browser dengan Playwright |

Baca laporan sebelum pengumpulan. Isi nama dan bukti kontribusi anggota, ganti tekstur dengan foto kelompok, serta cantumkan tautan repo dan situs kelompok. [Laporan Tugas 3](docs/Laporan%20Tugas%203.md)

Referensi teknis dan lisensi tersedia di dokumentasi pustaka dan dalam folder aset. [OrbitControls](https://threejs.org/docs/pages/OrbitControls.html) · [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html) · [CanvasTexture](https://threejs.org/docs/pages/CanvasTexture.html)
