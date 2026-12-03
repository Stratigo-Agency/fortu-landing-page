# Tambah 7 studi kasus klien ke portfolio (Sanity)

Tanggal: 2026-12-03. Ukuran: perubahan kecil (konten Sanity, tanpa kode untuk tahap 1).

## Tujuan
Menampilkan 7 klien baru di portfolio fortu.co.id (slider beranda tidak berubah, kartu muncul di `/studi-kasus`) lewat dokumen `caseStudy` di Sanity. Data diisi dari nama folder di `~/Downloads/FOTO TESTIMONI/`. Semua klien sudah memberi izin nama dan foto (konfirmasi pengguna, 2026-12-03), jadi status `published`.

## Bukan tujuan
- Tidak mengarang tantangan, solusi, hasil, latar belakang, atau narasumber. Kosong sampai ada datanya.
- Tidak mengubah kode situs atau skema pada tahap 1.
- Tidak menambah klien ke marquee logo beranda.

## Anti-tujuan
Halaman tayang berisi klaim yang tidak bisa dibuktikan, atau gambar logo rusak di production.

## Data per klien
| Folder | clientName | slug | order | industry / location |
|---|---|---|---|---|
| SMA ISLAM PB SOEDIRMAN CIJANTUNG | SMA Islam PB Soedirman Cijantung | sma-islam-pb-soedirman-cijantung | 17 | Sekolah / Jakarta (usulan) |
| PT CAHAYA KALIMAS UTAMA | PT Cahaya Kalimas Utama | cahaya-kalimas-utama | 18 | kosong |
| PT SENTRA KARYA MANDIRI | PT Sentra Karya Mandiri | sentra-karya-mandiri | 19 | kosong |
| SALOMO MUSIK | Salomo Musik | salomo-musik | 20 | kosong |
| PT MANTRA RODA PIRANTI | PT Mantra Roda Piranti | mantra-roda-piranti | 21 | kosong |
| APOTEK ROXY | Apotek Roxy | apotek-roxy | 22 | Apotek / kosong (usulan) |
| RUMAH SAKIT ADAM MALIK | Rumah Sakit Adam Malik | rumah-sakit-adam-malik | 23 | Rumah sakit / Medan (usulan) |

Tetap sama untuk semua: `status=published`, `featured=false`, `projectType="Instalasi digital signage"` (usulan: foto menunjukkan pemasangan braket dan panel TV), `headline="Instalasi digital signage di <klien>"`, `summary` satu kalimat faktual ("Fortu Digital memasang digital signage di <klien>."), `seoTitle` dan `seoDescription` dari pola yang sama. `logoKey` tidak diisi pada tahap 1.

## Foto
- Foto utama: `Papan Karya1.png`. Galeri: sisa foto bernomor, urut angka (bukan urut abjad). Semua dipakai (5 sampai 19 per klien).
- Dikonversi ke JPG 1500x2000 (seperti dokumen yang ada), diunggah sebagai asset Sanity.
- Alt text netral per foto ("Tim Fortu Digital saat instalasi di <klien>"), disesuaikan setelah melihat foto bila perlu.
- File logo tidak diunggah ke Sanity (skema tidak punya kolomnya).

## Pendekatan (dipilih)
1. Skrip Node sekali pakai memakai `@sanity/client`, menulis dokumen dengan `_id` tetap `caseStudy-<slug>` (idempoten: dijalankan ulang tidak menggandakan).
2. Jalankan ke dataset **staging** dulu, periksa di situs staging, lalu jalankan ke **production**.
3. Tahap 2 (terpisah, lewat PR ke `staging` lalu `main`): logo lewat `scripts/originals` + `build-client-logos.py`, lalu isi `logoKey`. Logo Apotek Roxy kuning dan perlu dipulas ke warna gelap agar terlihat di kartu putih. Logo beresolusi kecil (151 sampai 554 px) bisa tampak buram; sebaiknya minta file lebih tajam.

Ditolak: unggah manual lewat Studio (80+ foto, lambat dan rawan salah); langsung ke production tanpa staging (tidak ada kesempatan memeriksa).

## Syarat akses
Menulis ke Sanity butuh token. Pengguna menjalankan `npx sanity login` di `studio-fortu` (CLI saat ini belum login) atau menyiapkan token Editor sebagai environment variable `SANITY_WRITE_TOKEN`. Token tidak ditulis ke repo atau chat.

## Verifikasi
Setelah tiap dataset: query GROQ menghitung 7 dokumen baru dengan cover dan galeri, buka `/studi-kasus` dan satu halaman detail, cek tidak ada error konsol dan gambar termuat.

## Diserahkan ke pelaksana
Nama berkas skrip, ukuran kompresi JPG, dan urutan unggahan.
