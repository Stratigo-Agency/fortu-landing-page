# Leads Bali & Nusa Tenggara ke Pandilo, dan halaman Bali untuk Google Ads

Status: disetujui Adib 8 Des 2026. Rencana kerja: `docs/superpowers/plans/2026-12-08-leads-bali-google-ads.md`. Linear: MAR-311 (induk), MAR-312, MAR-313, MAR-314.
Repo: fortu-landing-page (utama) dan fortu-crm (satu PR kecil).
Rancangan sebelumnya yang dilanjutkan: fortu-crm `docs/superpowers/specs/2026-12-05-bali-lead-routing-design.md` (MAR-302).

## Kenapa

Mulai Sabtu 12 Des 2026, selama dua minggu, porsi Meta Ads dikurangi dan Google Ads mulai jalan. Sasarannya pembeli
instansi dan perusahaan (mayoritas klien Fortu), bukan pasar retail. Pandilo Gultom adalah Sales Bali dengan WhatsApp
Business +62 858-6702-6139. Leads dari wilayahnya harus sampai ke dia, dan leads wilayah lain tetap ke empat sales
Jakarta (Rudi, Siska, Dimas, Verry). Fortu harus tetap terbaca sebagai perusahaan yang berkantor pusat di Jakarta.

## Kondisi sekarang (dicek 8 Des 2026)

- CRM `main` sudah punya aturannya: line `Pandilo` = +6285867026139 (migrasi 171), wilayah `bali` di `users`, `wa_lines`,
  `leads` (migrasi 173), `regionOf(city)` di `lib/leadRegion.ts`, dan `POST /go/wa/lead` yang menerima `city`.
  Urutan pilih line: pemegang akun, lalu jawaban lokasi, lalu tombol yang diklik.
- Landing `main` tidak mengirim `city`. PR #75 (isian Lokasi) di-merge ke branch `adibwafi/sales-bali-pandilo` setelah
  branch itu masuk `main`, lalu branch dihapus. Commit `5f7f638` dan `a84b809` hanya ada di branch lokal
  `adibwafi/lokasi-bali`. Form di produksi berisi Nama, Nomor WhatsApp, Instansi, Kebutuhan.
- Nomor Kantor Bali di Sanity masih `085121197329` dan kartunya membuka line `Kantor-Bali`.
- Tidak ada halaman khusus Bali. Tidak ada studi kasus berlokasi Bali di Sanity (20 studi kasus, dicek lewat API).
- CRM tidak menampilkan wilayah lead di layar mana pun (`leads.region` hanya tersimpan).

## Tujuan

1. Nomor kontak Fortu Bali di website adalah 0858-6702-6139.
2. Dari tombol chat mana pun, pengunjung yang menjawab wilayah Bali & Nusa Tenggara membuka chat ke Pandilo dan tercatat
   di CRM dengan `region = bali`.
3. Jawaban wilayah lain dari tombol umum (line Jakarta) atau dari tombol Bali (`Pandilo`, `Kantor-Bali`) membuka salah
   satu dari Jakarta-1 sampai Jakarta-4. Dua pengecualian yang sudah disetujui 5 Des dan tidak diubah:
   - Pemegang akun menang: nomor atau perusahaan yang sudah dipegang seorang sales tetap ke sales itu, apa pun chipnya.
   - Tombol yang memang dipilih pengunjung untuk tujuan lain tetap ke tujuannya: kartu "Chat Sales Medan" ke `Medan-5`,
     kartu Kantor Jakarta ke `Kantor-Jakarta`. Jawaban Bali & Nusa Tenggara tetap menang atas keduanya.
4. Iklan Google wilayah Bali punya empat halaman tujuan dengan CTA ke Pandilo, bisa diindeks, lolos `check:seo`.
5. Kampanye Google (utm dan gclid) ikut tercatat di lead CRM.

## Bukan tujuan

- Wilayah kedua selain Bali & Nusa Tenggara. Medan tetap reseller tanpa aturan wilayah.
- Menebak lokasi dari IP. Di Indonesia IP operator seluler sering terbaca Jakarta atau Surabaya, jadi tidak dipakai
  sebagai penentu maupun isian awal.
- Layar Pengaturan untuk wilayah sales, laporan per wilayah di CRM, dan impor konversi offline ke Google Ads.
- Menyetel kampanye Google Ads itu sendiri (dikerjakan marketing; daftar yang perlu disetel ada di bagian Google Ads).
- Memindahkan isi halaman Bali ke Sanity. Isi ada di kode dulu supaya selesai sebelum Sabtu.

## Yang tidak boleh terjadi

- Teks yang memberi kesan kantor pusat Fortu di Bali.
- Fakta karangan di halaman Bali: nama klien, harga, lama kirim, layanan pasang, unit demo. Hanya yang bisa dibuktikan
  atau sudah dijawab Adib/Pandilo yang boleh tampil.
- Halaman per kota yang isinya sama dan hanya nama kota diganti (pola doorway page).
- Lead hilang karena CRM lambat menyimpan: pengunjung tetap dibawa ke link `/go/wa` CRM (perilaku MAR-232). CRM mati
  total tidak ditangani di sini, sama seperti sekarang: landing tidak menyimpan nomor sales.
- PR menumpuk di atas branch PR lain. Setiap PR bercabang dari `main` dan masuk ke `main` (pelajaran dari PR #75).

## Pendekatan

Tiga hal diputuskan Adib pada 8 Des lewat pertanyaan pilihan.

**Cakupan Pandilo.** Dipilih: Bali + NTB + NTT. Alternatif: Bali + NTB saja (aturan CRM sekarang, tanpa perubahan CRM);
Bali saja (perlu mempersempit daftar CRM). Alasan pilihan: label "Bali & Nusa Tenggara" jelas dan mencakup "pulau
sekitarnya".

**Cara bertanya lokasi.** Dipilih: chip wilayah, Jabodetabek pertama. Alternatif: dropdown 38 provinsi (data lebih rinci,
lebih banyak ketukan di HP); ketik kota (paling rinci, rawan salah ketik sehingga leads Bali lolos ke Jakarta). Rancangan
5 Des ("Bali & Lombok" / "Kota lain") ditinggalkan karena menaruh Bali di depan dan menyebut sisanya "lain".

**Halaman SEO.** Dipilih: satu induk + tiga lini. Alternatif: satu halaman `/bali` saja (cepat, relevansi per kata kunci
iklan lebih rendah); satu halaman per kota seperti kliklogistics.co.id (ditolak: isi kembar, risiko kebijakan spam Google).

Aturan routing tetap satu tempat: CRM. Landing hanya mengirim jawaban dan punya cadangan kalau CRM tidak menjawab.

## Desain

### A. Nomor Kantor Bali (MAR-312, sudah dikerjakan di branch `adibwafi/mar-312-nomor-kantor-bali-pandilo`)

- `src/config/contact.ts`: `OFFICE_WHATSAPP_LINES.bali = 'Pandilo'`. Test dan `DEPLOYMENT.MD` ikut.
- Sanity produksi, Site Settings → offices → Bali: `phone` jadi `0858-6702-6139`. Diubah saat PR ini rilis.
- CRM tidak berubah. Line `Kantor-Bali` (nomor lama) tetap aktif.

### B. Isian wilayah di form chat (MAR-313, landing)

Titik awal: cherry-pick `5f7f638` dan `a84b809` ke branch dari `main`, lalu ubah pilihannya.

Pilihan (chip radio, wajib, urutan tetap), nilai yang dikirim sebagai `city` sama dengan labelnya:

| key | Label dan nilai `city` | Hasil di CRM |
|---|---|---|
| `jabodetabek` | Jabodetabek | nasional |
| `jawa` | Jawa | nasional |
| `sumatera` | Sumatera | nasional |
| `bali-nusra` | Bali & Nusa Tenggara | `regionOf` → `bali` → line Pandilo |
| `kalimantan` | Kalimantan | nasional |
| `timur` | Sulawesi & Indonesia Timur | nasional |

- Judul isian: "Wilayah Anda". Pesan salah: "Pilih wilayah Anda." Nama di kode `wilayah` (menggantikan `lokasi`).
  Parameter GA4 `wilayah` berisi key.
- Letak: setelah Nomor WhatsApp, sebelum Instansi (seperti commit lama).
- Isian awal, urutan menang: jawaban tersimpan di perangkat (`fortu_lead_contact`), lalu konteks Bali, lalu kosong.
  Konteks Bali = rute diawali `/bali`, atau `utm_campaign` tersimpan cocok `/\b(bali|lombok|ntb|ntt|nusra)\b/i`.
  Pengunjung selalu bisa mengubahnya.
- Cadangan saat CRM tidak menjawab (`fallbackHref`): jawaban `bali-nusra` → line `Pandilo,Kantor-Bali`; jawaban lain di
  link yang line-nya wilayah Bali (`Pandilo`, `Kantor-Bali`) → `Jakarta-1,Jakarta-2,Jakarta-3,Jakarta-4`; selain itu
  link apa adanya.
- Kesan kantor pusat, teks saja:
  - `/hubungi`: subjudul kartu jadi "WhatsApp, kantor pusat Jakarta", "WhatsApp, reseller Medan"*, "WhatsApp, perwakilan
    Bali & Nusa Tenggara". Urutan kartu tetap Jakarta dulu. (*Medan: lihat pertanyaan terbuka 5.)
  - Halaman Kontak: label kartu kantor "Kantor Pusat Jakarta" dan "Kantor Perwakilan Bali" (dari `city`: Jakarta → pusat,
    Bali → perwakilan, lainnya tetap "Kantor {kota}").
  - Judul form tetap "Chat dengan sales Fortu". Tidak ada kata "Bali" di luar chip.

### C. CRM (fortu-crm, satu PR)

- `lib/leadRegion.ts`: tambah tempat NTT ke daftar wilayah `bali`: `ntt`, `nusa tenggara timur`, `nusa tenggara`,
  `nusra`, `kupang`, `flores`, `labuan bajo`, `manggarai barat`, `manggarai timur` (bukan `manggarai` saja: itu juga nama kawasan di Jakarta Selatan), `ruteng`, `ende`, `maumere`, `larantuka`, `bajawa`, `sumba`,
  `waingapu`, `waikabubak`, `atambua`, `rote`, `alor`, `lembata`, `sabu`. Nilai wilayah tetap `bali` (tanpa migrasi,
  CHECK di database tidak berubah); komentar file menyebut artinya sekarang "Bali & Nusa Tenggara".
- `tests/leadRegion.test.ts` hari ini menyatakan "Nusa Tenggara Timur" bukan wilayah: dibalik. Tambah tiap label chip
  di tabel B (hanya "Bali & Nusa Tenggara" yang `bali`), contoh kota NTT, dan "Balikpapan" tetap bukan Bali.
- `lib/webform/waLink.ts` `lineFor`, langkah jawaban non-Bali di link wilayah (baris 185-188): hari ini memilih semua
  line nasional aktif kecuali `medan-5`, termasuk `Kantor-Jakarta`. Diubah jadi line nasional milik seorang sales
  (`user_id IS NOT NULL`) dulu, yaitu Jakarta-1 sampai Jakarta-4; line kantor hanya bila tidak ada satu pun. Test
  `goWaLead` untuk kasus ini ikut.
- `messages/id.json` dan `en.json` bila ada teks yang menyebut "Bali dan Lombok".
- Skema endpoint tidak berubah: `city` (≤100) sudah diterima, `answered` sudah `!!body.city`.

### D. Halaman Bali (MAR-314, landing)

Rute dan kata kunci:

| Rute | H1 | Kata kunci utama |
|---|---|---|
| `/bali` | Smartboard, Digital Signage, dan Videotron untuk Bali & Nusa Tenggara | distributor layar digital Bali |
| `/bali/smartboard` | Smartboard Interactive Flat Panel di Bali | smartboard Bali, papan tulis digital Bali |
| `/bali/digital-signage` | Digital Signage di Bali | digital signage Bali, kiosk digital Bali |
| `/bali/videotron` | Videotron LED di Bali | videotron Bali, LED display Bali |

- Satu komponen `src/pages/RegionLanding.vue`, isi dari `src/content/regions/bali.ts` (bertipe, satu objek per halaman).
  Title ≤60 dan description ≤160 karakter (batas `check-seo`). Canonical ke rute itu sendiri.
- Susunan halaman: hero (H1, satu kalimat, CTA) → produk lini itu dari Sanity (kartu produk yang sudah ada, menaut ke
  `/products/:slug`) → penggunaan di Bali per sektor → cara kerja dengan tim Bali (konsultasi, penawaran, kirim, pasang,
  garansi) → kantor perwakilan Denpasar (alamat dan peta dari Sanity) → FAQ → CTA penutup. Induk `/bali` menaut ke tiga
  halaman lini; tiap halaman lini menaut balik ke induk dan ke dua saudaranya.
- Kalimat posisi di hero dan bagian kantor: "Dilayani tim Fortu di Denpasar, didukung kantor pusat Jakarta."
- CTA: `buildSalesWhatsAppUrl({ lines: ['Pandilo'] }, { location: 'bali_<halaman>_<posisi>', text })` dengan teks
  "Halo Fortu, saya di Bali, mau tanya tentang <lini>." Form terbuka dengan chip Bali & Nusa Tenggara terpilih (konteks
  rute, bagian B).
- Pemilih "Hubungi Kami" (`ContactChooser.vue`, dipakai tombol mengambang, footer, dan bagian CTA) hari ini selalu
  memakai `SALES_TEAMS[0]` dengan teks "Chat WhatsApp dengan sales Jakarta". Di rute `/bali*` pilihan sales-nya memakai
  tim Bali (line `Pandilo`) dengan teks "Chat WhatsApp dengan tim Fortu Bali", dari semua pintu masuk di halaman itu.
  Di rute lain tidak berubah.
- Data terstruktur (`useJsonLd`): `BreadcrumbList`; `FAQPage` dari FAQ yang tampil; `LocalBusiness` untuk kantor Denpasar
  dengan `parentOrganization` = Fortu Digital Teknologi beralamat Jakarta, `areaServed` Bali, NTB, NTT, `telephone`
  +6285867026139.
- Sitemap: empat rute masuk `scripts/sitemap-plugin.ts`; `check-seo` memeriksanya seperti halaman lain.
- Tautan masuk: footer mendapat satu tautan "Bali & Nusa Tenggara" di bawah judul "Wilayah layanan"; kartu Kantor
  Perwakilan Bali di halaman Kontak mendapat tautan "Layanan Fortu di Bali".
- Yang ditiru dari kliklogistics: kata kunci dan nama wilayah di slug, title, H1, dan sebagian H2; FAQ; CTA WhatsApp di
  hero, tengah, dan penutup; halaman induk yang menautkan turunannya. Yang tidak ditiru: frasa kunci di setiap heading,
  angka yang berbeda antar bagian, ulasan yang menyebut kota lain.

Isi yang butuh fakta (lihat pertanyaan terbuka). Sampai dijawab, halaman hanya memuat: alamat kantor Denpasar, lini
produk dan spesifikasi dari Sanity, dan sektor pengguna secara umum (hotel dan vila, restoran, sekolah, rumah sakit,
kantor pemerintah, ritel) tanpa nama klien. Garansi tidak disebut sampai pertanyaan 8 dijawab: situs hari ini tidak
punya teks garansi (hanya label ikon di skema produk Sanity).

### E. Google Ads (untuk marketing, bukan kode)

- URL akhir per grup iklan ke halaman lininya, dengan `utm_source=google&utm_medium=cpc&utm_campaign=bali-<lini>`;
  auto-tagging menambah `gclid`. Landing sudah menyimpan dan meneruskan keduanya ke CRM (`src/utils/attribution.ts`).
- Target lokasi kampanye Bali: Bali, NTB, NTT, opsi "Presence" (orang yang berada di lokasi).
- Konversi: impor Key event GA4 `generate_lead` ke Google Ads.

### Urutan rilis

1. PR CRM (C). Bebas kapan saja; chip "Bali & Nusa Tenggara" sudah terbaca `bali` oleh CRM sekarang.
2. PR MAR-312 (A) + ubah nomor di Sanity.
3. PR MAR-313 (B), bercabang dari `main` setelah (2) masuk.
4. PR MAR-314 (D), bercabang dari `main` setelah (3) masuk.

### Verifikasi

- Unit test landing (vitest) untuk pilihan wilayah, isian awal, `fallbackHref`, `leadRequest`; `vue-tsc`; `vite build`.
- `npm run check:seo:full` lolos dengan empat rute baru.
- Ujung ke ujung terhadap CRM uji (database uji, bukan produksi), desktop dan 390 px: chip Bali dari tombol Jakarta
  membuka nomor Pandilo dan lead ber-`region = bali` milik Pandilo; chip Jabodetabek dari CTA halaman Bali membuka line
  Jakarta; lead membawa `utm_*` dan `gclid`.
- Screenshot HD sebelum dan sesudah di tiap issue Linear.

## Keputusan builder (bisa dikoreksi)

- Nilai `city` yang dikirim adalah label chip, bukan kode: CRM sudah mencocokkan kata, dan sales membaca teks yang sama
  dengan yang dilihat pengunjung.
- Jawaban tersimpan menang atas konteks halaman: itu lokasi yang pernah dipilih orangnya sendiri.
- Isi halaman Bali di kode, bukan Sanity.
- Struktur URL `/bali/<lini>`, bukan `/<lini>-bali`: ada halaman induk yang jelas dan bisa dipakai lagi untuk wilayah lain.
- Wilayah lead belum ditampilkan di layar CRM (di luar lingkup; bisa jadi issue lanjutan).
- Dari tombol Bali dengan jawaban wilayah lain, CRM memilih line milik sales dulu (Jakarta-1 sampai Jakarta-4), bukan
  nomor kantor Jakarta. Ini mengubah `lineFor` di CRM, jadi PR CRM menyentuh dua file logika, bukan satu.
- Kartu "Chat Sales Medan" dan kartu Kantor Jakarta tetap ke tujuannya untuk jawaban non-Bali (aturan 5 Des).
- Pemilih "Hubungi Kami" di `/bali*` memakai tim Bali dari semua pintu masuk, bukan hanya tombol mengambang.
- Cadangan saat CRM mati total tidak ditambah (tidak ada `wa.me` langsung ke nomor Pandilo di kode landing).

## Pertanyaan terbuka (butuh jawaban Adib/Pandilo sebelum isi halaman D final)

1. Apakah ada unit demo yang bisa dilihat di kantor Denpasar? Lini apa saja?
2. Siapa yang memasang di Bali, NTB, dan NTT: teknisi Fortu sendiri, tim Bali, atau mitra? Boleh ditulis "termasuk
   pemasangan"?
3. Barang dikirim dari mana dan berapa lama kira-kira sampai Bali? Boleh disebut angkanya?
4. Klien di Bali atau Nusa Tenggara yang boleh disebut namanya atau ditampilkan fotonya?
5. Kartu "Chat Sales Medan" di /hubungi: boleh ditulis "reseller Medan", atau tetap "kantor Medan"?
6. Jam layanan WhatsApp Pandilo, bila ingin ditampilkan.
7. Hero beranda sengaja mengurutkan lokasi Medan, Jakarta, Bali (`LOCATION_ORDER` di `src/components/Hero.vue`).
   Mau diubah jadi Jakarta dulu supaya kesan kantor pusat lebih kuat? Tidak diubah tanpa jawaban.
8. Garansi: boleh disebut di halaman Bali? Kalau boleh, sumbernya ketentuan Kartu garansi di CRM
   (`lib/warranty/terms.ts`, `TERMS_V1`) atau teks lain?
