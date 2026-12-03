# Portfolio 7 Klien Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membuat 7 dokumen `caseStudy` berstatus Tayang (foto utama + galeri) di Sanity, ke staging dulu, lalu production.

**Architecture:** Modul murni (data klien, pemilih foto, pembentuk dokumen) diuji dengan vitest. Satu runner `sanity exec --with-user-token` mengonversi foto dengan `sips`, mengunggah asset, lalu `createOrReplace` dokumen ber-`_id` tetap, jadi aman dijalankan ulang.

**Tech Stack:** Node ESM (`.mjs`), vitest, `sanity/cli` `getCliClient`, `sips` (bawaan macOS).

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-7-klien-design.md`

## Global Constraints

- Semua dokumen: `_type: "caseStudy"`, `status: "published"`, `featured: false`, `_id: "caseStudy-<slug>"`.
- `order` 17 sampai 23 sesuai tabel di spec. `logoKey` TIDAK diisi (tahap 1).
- Jangan mengarang `background`, `challenge`, `solution`, `result`, `spokesperson*`: tidak ada di dokumen.
- `headline` maks 110 karakter, `summary` maks 280 (validasi skema). `seoTitle` maks 60, `seoDescription` maks 155.
- Foto: JPG, sisi panjang 2000 px (1500x2000), tanpa menyentuh folder sumber `~/Downloads/FOTO TESTIMONI/`.
- Token Sanity tidak pernah ditulis ke repo, log, atau chat.
- Jangan commit kecuali pengguna memintanya.

## Review Focus

- Urutan foto: `Papan Karya2` harus sebelum `Papan Karya10` (urut angka, bukan abjad).
- Nama folder berakhir spasi (`... - WEBSITE `): path harus tidak dipotong.
- File logo (`images (4).png`, `og-default.png`, `download (5).jpg`) dan `.DS_Store` tidak boleh ikut jadi foto galeri.
- Dijalankan dua kali tidak menggandakan dokumen atau asset.
- `industry` dan `location` kosong tidak boleh tersimpan sebagai string kosong.

---

### Task 1: Data klien dan pemilih foto

**Files:**
- Create: `scripts/case-studies/clients.mjs`
- Create: `scripts/case-studies/photos.mjs`
- Test: `scripts/case-studies/photos.test.mjs`

**Interfaces:**
- Produces: `clients.mjs` mengekspor `CLIENTS: Array<{folder: string, name: string, slug: string, order: number, industry?: string, location?: string}>` (7 entri persis seperti tabel spec; `folder` memuat spasi akhir ` - WEBSITE `).
- Produces: `photos.mjs` mengekspor `isPhoto(filename: string): boolean` (true hanya untuk `Papan Karya<angka>.png`) dan `sortPhotos(filenames: string[]): string[]` (hanya foto, urut angka naik).

- [ ] **Step 1: Tulis tes yang gagal** di `photos.test.mjs`: `sortPhotos(['Papan Karya10.png','Papan Karya2.png','Papan Karya1.png','.DS_Store','images (4).png'])` sama dengan `['Papan Karya1.png','Papan Karya2.png','Papan Karya10.png']`; `isPhoto` false untuk `og-default.png`, `download (5).jpg`, `.DS_Store`, true untuk `Papan Karya1.png`; `CLIENTS` punya 7 entri, `order` 17 sampai 23 tanpa duplikat, slug unik dan cocok `/^[a-z0-9-]+$/`.
- [ ] **Step 2: Jalankan** `npx vitest run scripts/case-studies` — harapan: GAGAL (modul belum ada).
- [ ] **Step 3: Implementasi** kedua modul sesuai Interfaces; `sortPhotos` memakai angka dari regex `/^Papan Karya(\d+)\.png$/`.
- [ ] **Step 4: Jalankan** perintah yang sama — harapan: PASS.

### Task 2: Pembentuk dokumen

**Files:**
- Create: `scripts/case-studies/buildDoc.mjs`
- Test: `scripts/case-studies/buildDoc.test.mjs`

**Interfaces:**
- Consumes: bentuk entri `CLIENTS` dari Task 1.
- Produces: `buildCaseStudyDoc(client: ClientEntry, coverRef: string, galleryRefs: string[]): object` — `coverRef` dan `galleryRefs` adalah `_ref` asset Sanity (`image-...`). Mengembalikan dokumen siap `createOrReplace`.

- [ ] **Step 1: Tulis tes yang gagal.** Untuk entri Apotek Roxy (`order 22`) dan 3 galeri: `_id === 'caseStudy-apotek-roxy'`; `status === 'published'`; `featured === false`; `order === 22`; `slug.current === 'apotek-roxy'`; tidak ada properti `logoKey`; `headline === 'Instalasi digital signage di Apotek Roxy'`; `summary` memuat nama klien; `coverImage.asset._ref === coverRef` dan `coverImage.alt` memuat nama klien; `gallery` berisi 3 item dengan `_key` unik (`g1..g3`) dan `alt` tidak kosong; tidak ada properti `challenge`, `solution`, `result`, `background`. Untuk klien tanpa industri, `'industry' in doc` false (tidak ada string kosong). Untuk semua 7 klien: `headline.length <= 110`, `seoTitle.length <= 60`, `seoDescription.length <= 155`.
- [ ] **Step 2: Jalankan** `npx vitest run scripts/case-studies/buildDoc.test.mjs` — harapan: GAGAL.
- [ ] **Step 3: Implementasi** `buildCaseStudyDoc`. `seoTitle` pola `Digital Signage <nama> | Fortu`; bila >60 karakter, buang awalan "Digital Signage " dulu. `seoDescription` pola `Studi kasus instalasi digital signage di <nama>. Lihat solusi Fortu Digital.` `projectType: 'Instalasi digital signage'`. Alt foto: `Tim Fortu Digital saat instalasi di <nama>`.
- [ ] **Step 4: Jalankan** tes yang sama — harapan: PASS.

### Task 3: Runner dan penulisan ke Sanity

**Files:**
- Create: `studio-fortu/scripts/addCaseStudies.mjs`

**Interfaces:**
- Consumes: `CLIENTS`, `sortPhotos` (Task 1), `buildCaseStudyDoc` (Task 2) lewat import relatif `../../scripts/case-studies/*.mjs`.
- Produces: CLI `npx sanity exec scripts/addCaseStudies.mjs --with-user-token -- --dataset <staging|production> [--dry-run]` yang dijalankan dari `studio-fortu/`. Foto sumber dibaca dari `process.env.PHOTOS_DIR` (default `~/Downloads/FOTO TESTIMONI`).

- [ ] **Step 1: Implementasi runner.** Untuk tiap klien: baca isi `<PHOTOS_DIR>/<folder>`, `sortPhotos`, konversi tiap foto dengan `sips -s format jpeg -s formatOptions 85 -Z 2000 <src> --out <tmp>.jpg` (tmp di direktori sementara), unggah dengan `client.assets.upload('image', stream, {filename})`, ambil `_id` asset sebagai `_ref`, panggil `buildCaseStudyDoc` (foto pertama = cover, sisanya galeri), lalu `client.createOrReplace(doc)`. `--dry-run` hanya mencetak jumlah foto per klien dan tidak mengunggah atau menulis. Tolak dataset selain `staging` dan `production`.
- [ ] **Step 2: Cek kering** `cd studio-fortu && npx sanity exec scripts/addCaseStudies.mjs --with-user-token -- --dataset staging --dry-run` — harapan: tujuh baris, jumlah foto 19, 12, 14, 7, 13, 10, 5 (urut folder di spec; Cahaya Kalimas 12, Sentra 14, Mantra 13, Salomo 7, Roxy 10, Adam Malik 5), tanpa error.
- [ ] **Step 3: Tulis ke staging** dengan perintah yang sama tanpa `--dry-run`. Lalu verifikasi: `curl -s -G "https://mb1o2t9p.api.sanity.io/v2024-01-01/data/query/staging" --data-urlencode 'query=count(*[_type=="caseStudy" && order>=17])'` harapan `7`; jalankan runner sekali lagi, hitung tetap `7`.
- [ ] **Step 4: Periksa situs staging** `https://fortu-landing-page-staging.up.railway.app/studi-kasus` dan satu halaman detail: 7 kartu baru dengan foto, galeri termuat, konsol tanpa error.
- [ ] **Step 5: Tulis ke production** hanya setelah pengguna mengonfirmasi hasil staging: `--dataset production`. Verifikasi hitungan `7` dan buka `https://fortu.co.id/studi-kasus` serta satu halaman detail.
