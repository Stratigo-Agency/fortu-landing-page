# Leads Bali & Nusa Tenggara ke Pandilo + halaman Bali: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pengunjung dari Bali, NTB, dan NTT sampai ke WhatsApp Pandilo dari tombol mana pun, wilayah lain tetap ke Jakarta-1 sampai Jakarta-4, dan iklan Google wilayah Bali punya empat halaman tujuan, sebelum Sabtu 12 Des 2026.

**Architecture:** Aturan routing tetap di CRM (`regionOf` + `lineFor`). Landing hanya menanyakan wilayah lewat enam chip, mengirim labelnya sebagai `city`, dan punya link cadangan bila CRM tidak menjawab. Halaman Bali adalah satu komponen Vue yang membaca isi bertipe dari satu file konten.

**Tech Stack:** fortu-landing-page: Vue 3, TypeScript, Tailwind, Sanity, vitest, `scripts/check-seo.mjs`. fortu-crm: Next.js App Router, PostgreSQL, vitest.

**Spec:** `docs/superpowers/specs/2026-12-08-leads-bali-google-ads-design.md` (disetujui Adib 8 Des 2026).

## Global Constraints

- Empat PR, masing-masing bercabang dari `origin/main` dan masuk `main`. Tidak ada PR di atas branch PR lain. Urutan: CRM → MAR-312 → MAR-313 (setelah 312 masuk `main`) → MAR-314 (setelah 313 masuk `main`).
- Commit lokal per task. `git push` dan buka PR hanya setelah Adib bilang iya untuk PR itu.
- fortu-crm: working tree utama sedang dipakai sesi lain dengan perubahan belum di-commit. Jangan disentuh. Kerja di worktree baru: `git -C ../fortu-crm worktree add ../fortu-crm-mar-311 -b adibwafi/mar-311-nusa-tenggara-pandilo origin/main`. Ikuti `CLAUDE.md` CRM untuk database uji.
- Landing dev server hanya di port 5173 (CORS Sanity). Build mengubah `tsconfig.tsbuildinfo` yang ter-track: `git checkout tsconfig.tsbuildinfo` sebelum commit.
- Nilai `city` = label chip persis: `Jabodetabek`, `Jawa`, `Sumatera`, `Bali & Nusa Tenggara`, `Kalimantan`, `Sulawesi & Indonesia Timur`.
- Line: Bali = `Pandilo`, `Kantor-Bali`. Jakarta = `Jakarta-1`, `Jakarta-2`, `Jakarta-3`, `Jakarta-4`.
- Teks: judul form tetap "Chat dengan sales Fortu". Kata "Bali" di form hanya ada di chip. Kalimat posisi halaman Bali: "Dilayani tim Fortu di Denpasar, didukung kantor pusat Jakarta."
- Halaman Bali tidak memuat: garansi, nama klien, harga, lama kirim, janji pemasangan, unit demo, jam layanan. Title ≤60 dan description ≤160 karakter.
- Teks UI: Bahasa Indonesia yang polos. Jalankan skill `humanizer` pada isi halaman Bali sebelum commit.
- UI baru (chip di Task 5, halaman di Task 9): pakai skill `impeccable` dan `ui-ux-pro-max` dengan token Tailwind `fortu-*` dan komponen yang sudah ada. Tidak ada font, warna, atau library baru.
- Bukti: screenshot HD (1440 px @2x dan 390 px @3x, puppeteer-core, simpan di `.claude/evidence/bali-leads/`) sebelum dan sesudah di tiap issue Linear, lewat `prepare_file_upload` satu per satu.

## Perubahan dari spec

- `manggarai` tidak masuk daftar tempat CRM. Manggarai juga nama kawasan di Jakarta Selatan, jadi "Manggarai, Jakarta" akan terbaca Bali. Diganti `manggarai barat` dan `manggarai timur`; `ruteng` dan `labuan bajo` tetap ada. Spec diperbarui di Task 1.
- Subjudul kartu Medan di `/hubungi` tetap "WhatsApp, kantor Medan" sampai pertanyaan terbuka 5 dijawab.
- Semua produk di Sanity ber-`category: "electronics"`, jadi halaman lini memilih produk lewat daftar slug, bukan kategori.

## Review Focus

1. Pengunjung lama dengan jawaban tersimpan tanpa wilayah: form terbuka dengan nama dan nomor terisi, chip kosong, dan Lanjut menunjuk ke chip, bukan mengirim tanpa `city`. (Task 4)
2. `utm_campaign` seperti `balikpapan-promo` atau rute `/balikpapan` tidak memilihkan chip Bali. (Task 4)
3. Link dengan grup campuran atau huruf berbeda (`pandilo,Jakarta-1`, `KANTOR-BALI`) dengan jawaban non-Bali jatuh ke empat line Jakarta; link `Medan-5` dan `Kantor-Jakarta` tidak diubah. (Task 4)
4. Sanity gagal atau kantor Bali tidak ada: halaman Bali tetap menampilkan hero, FAQ, dan CTA; bagian produk dan kantor hilang tanpa kotak kosong; `LocalBusiness` tidak dipancarkan. (Task 8, Task 9)
5. Teks bebas dari jalur lain CRM: "Manggarai, Jakarta Selatan", "Balikpapan", "Sumbawa" (tetap Bali), "Sumba" (Bali), "Endeavour" (bukan). (Task 1)

---

## Bagian 1: PR CRM (fortu-crm)

### Task 1: Tempat NTT masuk wilayah `bali`

**Files:**
- Modify: `lib/leadRegion.ts`
- Test: `tests/leadRegion.test.ts`
- Modify (repo landing, worktree `mar-313-wilayah`): spec bagian C, ganti `manggarai` seperti di "Perubahan dari spec"

**Interfaces:**
- Produces: `regionOf(city)` tidak berubah tanda tangannya; `LeadRegion` tetap `"bali"`.

- [ ] **Step 1: Ubah test.** Pindahkan `"Nusa Tenggara Timur"` dari daftar "no region" ke daftar Bali, lalu tambah:

```ts
it.each(["NTT", "Kupang", "Labuan Bajo", "Kab. Manggarai Barat", "Sumba Barat Daya", "Waingapu", "Flores", "nusra",
  "Nusa Tenggara", "Bali & Nusa Tenggara", "Sumbawa"])("reads %s as Bali", (c) => expect(regionOf(c)).toBe("bali"));

it.each(["Jabodetabek", "Jawa", "Sumatera", "Kalimantan", "Sulawesi & Indonesia Timur", "Manggarai, Jakarta Selatan",
  "Endeavour", "Sumbar"])("reads %s as no region", (c) => expect(regionOf(c)).toBeNull());
```

- [ ] **Step 2:** `npx vitest run tests/leadRegion.test.ts` → gagal di "Nusa Tenggara Timur", "NTT", "Kupang", dst.
- [ ] **Step 3:** Tambah ke `BALI_PLACES`: `ntt`, `nusa tenggara timur`, `nusa tenggara`, `nusra`, `kupang`, `flores`, `labuan bajo`, `manggarai barat`, `manggarai timur`, `ruteng`, `ende`, `maumere`, `larantuka`, `bajawa`, `sumba`, `waingapu`, `waikabubak`, `atambua`, `rote`, `alor`, `lembata`, `sabu`. Komentar kepala file: `'bali'` berarti Bali & Nusa Tenggara (Bali, NTB, NTT), dan sebut spec 2026-12-08 di fortu-landing-page.
- [ ] **Step 4:** Test yang sama → lulus.
- [ ] **Step 5:** Commit `feat(leads): Nusa Tenggara Timur joins the Bali sales' region (MAR-311)`.

### Task 2: Jawaban non-Bali di tombol Bali ke line milik sales dulu

**Files:**
- Modify: `lib/webform/waLink.ts` (`lineFor`, cabang terakhir, sekitar baris 185-195)
- Test: `tests/goWaLead.test.ts`, describe "POST /go/wa/lead with the Lokasi answer"

**Interfaces:**
- Produces: `export function salesLinesFirst<T extends { user_id: string | null }>(rows: T[]): T[]` di `lib/webform/waLink.ts`: baris yang `user_id`-nya terisi bila ada satu saja, selain itu semua baris.

- [ ] **Step 1: Test murni.**

```ts
describe("salesLinesFirst", () => {
  const sales = { label: "Jakarta-1", user_id: "u1" }, office = { label: "Kantor-Jakarta", user_id: null };
  it("keeps only lines that belong to a sales when there is one", () =>
    expect(salesLinesFirst([office, sales])).toEqual([sales]));
  it("keeps the office lines when no sales has a line", () =>
    expect(salesLinesFirst([office])).toEqual([office]));
  it("keeps nothing from nothing", () => expect(salesLinesFirst([])).toEqual([]));
});
```

- [ ] **Step 2: Test database**, di describe Lokasi (pakai `baliLine()` dan `lineForClick` yang sudah di-import):

```ts
it("another place on a Bali link never opens an office line while a sales has a line", async () => {
  const bali = await baliLine();
  await lineFor(); // a national sales' line
  const office = await createWaLine(null, true, `Kantor_${randomUUID().slice(0, 6)}`);
  const group = await lineForClick({ ...clickOf(bali.label) }, { holderUserId: null, region: null, answered: true });
  expect(group?.split(",")).not.toContain(office.label);
});
```

`clickOf(label)` = objek `Click` seperti yang dipakai test "lineFor keeps a holder's customer off the Bali line" di file yang sama; pakai bentuk itu.

- [ ] **Step 3:** Jalankan `npx vitest run tests/goWaLead.test.ts` → `salesLinesFirst` belum ada.
- [ ] **Step 4:** Tulis `salesLinesFirst`. Di cabang terakhir `lineFor`, query memilih `label, user_id` tanpa `LIMIT`, urut `connected_at DESC NULLS LAST`; hasilnya lewat `salesLinesFirst`, lalu ambil 10 pertama. Cabang `national` dari link (baris 186-187) juga lewat `salesLinesFirst`, jadi query `linked` ikut memilih `user_id`. Perbarui komentar JSDoc butir 3.
- [ ] **Step 5:** `npx vitest run tests/goWaLead.test.ts tests/leadRegion.test.ts` → lulus. Lalu `npm run lint` dan `npx tsc --noEmit` → bersih.
- [ ] **Step 6:** Commit `fix(leads): another place on a Bali link goes to a sales' line before an office line (MAR-311)`.
- [ ] **Step 7:** Minta izin Adib untuk push dan PR. Isi PR menyebut: tanpa migrasi, tanpa perubahan `messages/*` (tidak ada teks "Bali dan Lombok" di sana, dicek 8 Des).

---

## Bagian 2: PR MAR-312 (landing, worktree `mar-312-nomor-bali`)

### Task 3: Rilis nomor Kantor Bali

Perubahan kode sudah ada dan belum di-commit (`src/config/contact.ts`, `contact.test.ts`, `DEPLOYMENT.MD`).

- [ ] **Step 1:** Commit `feat(contact): the Bali office number is the Bali sales' WhatsApp Business (MAR-312)` (tanpa `git stash`: stash dipakai bersama worktree lain).
- [ ] **Step 2:** `git fetch origin && git rebase origin/main`, `npm test` → semua lulus; `npm run build` → lulus; `git checkout tsconfig.tsbuildinfo`.
- [ ] **Step 3:** Minta izin push dan PR. Minta Adib mengubah Sanity → Site Settings → offices → Bali → `phone` jadi `0858-6702-6139` saat PR masuk (sesi ini tidak punya token tulis Sanity).
- [ ] **Step 4:** Setelah rilis dan Sanity berubah: screenshot produksi peta kantor tab Bali (`capture-before-map.mjs`, nama file `05-…-nomor-baru.png`), unggah ke MAR-312, status Done. Sebelum bilang rilis: `git merge-base --is-ancestor <sha> origin/main`.

---

## Bagian 3: PR MAR-313 (landing, branch `adibwafi/mar-313-wilayah-form-chat`)

Sebelum mulai: MAR-312 sudah di `origin/main`; `git rebase origin/main`; lalu `git cherry-pick 5f7f638 a84b809`.

### Task 4: Model wilayah di `leadForm.ts`

**Files:**
- Modify: `src/utils/leadForm.ts`
- Test: `src/utils/leadForm.test.ts`

**Interfaces:**
- Produces (menggantikan `Lokasi`, `LOKASI`, `CITY`, `lokasi` dari cherry-pick):

```ts
export type Wilayah = 'jabodetabek' | 'jawa' | 'sumatera' | 'bali-nusra' | 'kalimantan' | 'timur'
export const WILAYAH: { value: Wilayah; label: string }[]   // urutan dan label persis tabel spec bagian B
export interface LeadFormValues { /* … */ wilayah: Wilayah | '' }
export type LeadFormErrors = Partial<Record<'name' | 'phone' | 'wilayah', string>>
export function isBaliContext(path: string, utmCampaign?: string): boolean   // di src/config/contact.ts (dipakai Task 10 juga)
export const BALI_LINES = ['Pandilo', 'Kantor-Bali']                         // di src/config/contact.ts
export function initialWilayah(saved: Wilayah | '' | undefined, path: string, utmCampaign?: string): Wilayah | ''
export function fallbackHref(href: string, wilayah: Wilayah | ''): string
```

- [ ] **Step 1: Test** (ganti test `lokasi` dari cherry-pick; `form()` mendapat `wilayah: 'jabodetabek'`):

```ts
it('needs a region', () =>
  expect(validateLeadForm(form({ wilayah: '' })).wilayah).toBe('Pilih wilayah Anda.'))

it('offers six regions, Jabodetabek first', () =>
  expect(WILAYAH.map((w) => w.label)).toEqual(
    ['Jabodetabek', 'Jawa', 'Sumatera', 'Bali & Nusa Tenggara', 'Kalimantan', 'Sulawesi & Indonesia Timur']))

it('sends the chip label as city', () => {
  expect(leadRequest(href, form({ wilayah: 'bali-nusra' }), 'id', 'https://fortu.co.id/').city).toBe('Bali & Nusa Tenggara')
  expect(leadRequest(href, form({ wilayah: '' }), 'id', 'https://fortu.co.id/').city).toBeUndefined()
})

it('remembers the region and drops a value it does not know', () => {
  rememberContact(form({ wilayah: 'bali-nusra' }))
  expect(savedContact().wilayah).toBe('bali-nusra')
  localStorage.setItem('fortu_lead_contact', JSON.stringify({ name: 'Budi', phone: '0812', lokasi: 'bali', wilayah: 'mars' }))
  expect(savedContact().wilayah).toBe('')
})

describe('isBaliContext', () => {
  it.each([['/bali'], ['/bali/videotron'], ['/bali/']])('%s is', (p) => expect(isBaliContext(p)).toBe(true))
  it.each([['/'], ['/balikpapan'], ['/products/bali']])('%s is not', (p) => expect(isBaliContext(p)).toBe(false))
  it.each(['bali-videotron', 'Search_Lombok', 'ntt_sekolah', 'promo nusra'])('campaign %s is', (c) =>
    expect(isBaliContext('/', c)).toBe(true))
  it.each(['balikpapan-promo', 'ifp-sekolah', ''])('campaign %s is not', (c) => expect(isBaliContext('/', c)).toBe(false))
})

describe('initialWilayah', () => {
  it('a saved answer wins over the page', () => expect(initialWilayah('jawa', '/bali')).toBe('jawa'))
  it('a Bali page or campaign picks Bali & Nusa Tenggara', () => {
    expect(initialWilayah('', '/bali/smartboard')).toBe('bali-nusra')
    expect(initialWilayah(undefined, '/products', 'bali-smartboard')).toBe('bali-nusra')
  })
  it('is empty otherwise', () => expect(initialWilayah('', '/products')).toBe(''))
})

describe('fallbackHref', () => {
  const link = (line: string) => `${STAGING_CRM_URL}/go/wa?line=${encodeURIComponent(line)}&text=Halo`
  const lineOf = (h: string) => new URL(h).searchParams.get('line')
  it('Bali answer goes to the Bali lines from any link', () =>
    expect(lineOf(fallbackHref(link('Jakarta-1,Jakarta-2'), 'bali-nusra'))).toBe('Pandilo,Kantor-Bali'))
  it.each(['Pandilo', 'KANTOR-BALI', 'pandilo,Jakarta-1'])('another answer on %s goes to the Jakarta sales', (l) =>
    expect(lineOf(fallbackHref(link(l), 'jawa'))).toBe('Jakarta-1,Jakarta-2,Jakarta-3,Jakarta-4'))
  it.each(['Medan-5', 'Kantor-Jakarta', 'Jakarta-1,Jakarta-2,Jakarta-3,Jakarta-4'])('another answer on %s keeps the link', (l) =>
    expect(fallbackHref(link(l), 'timur')).toBe(link(l)))
  it('no answer or a broken link keeps the link', () => {
    expect(fallbackHref(link('Pandilo'), '')).toBe(link('Pandilo'))
    expect(fallbackHref('not a url', 'bali-nusra')).toBe('not a url')
  })
  it('keeps the rest of the query', () =>
    expect(new URL(fallbackHref(link('Jakarta-1') + '&gclid=abc', 'bali-nusra')).searchParams.get('gclid')).toBe('abc'))
})
```

- [ ] **Step 2:** `npx vitest run src/utils/leadForm.test.ts` → gagal (nama belum ada).
- [ ] **Step 3:** Tulis sesuai Interfaces. `isBaliContext`: path sama dengan `/bali` atau diawali `/bali/`; campaign cocok `/(^|[^a-z0-9])(bali|lombok|ntb|ntt|nusra)([^a-z0-9]|$)/i` (bukan `\b`, karena `_` termasuk huruf kata). Line Jakarta diambil dari `SALES_TEAMS` id `jakarta`; line Bali dari `BALI_LINES`; pencocokan line tanpa membedakan huruf besar kecil. Hapus `Lokasi`, `LOKASI`, `CITY`.
- [ ] **Step 4:** Test → lulus.
- [ ] **Step 5:** Commit `feat(contact): six regions replace Bali & Lombok / Kota lain in the chat form (MAR-313)`.

### Task 5: Chip wilayah di dialog

**Files:**
- Modify: `src/components/LeadFormDialog.vue`

**Interfaces:**
- Consumes: Task 4 (`WILAYAH`, `initialWilayah`, `fallbackHref`), `savedCampaign()` dari `@/utils/attribution`.

- [ ] **Step 1:** Jalankan skill `impeccable` (lalu `ui-ux-pro-max` untuk aturan target sentuh) pada fieldset chip: enam chip harus muat rapi di 390 px (dua kolom grid, tinggi minimal 44 px, tanpa chip yatim yang lebarnya beda sendiri) dan di desktop.
- [ ] **Step 2:** Ganti `lokasi` → `wilayah` di template dan script: legend "Wilayah Anda", `name="lead-wilayah"`, id pesan salah `lead-wilayah-error`, `wilayahEl`. Letak tetap setelah Nomor WhatsApp.
- [ ] **Step 3:** Saat dialog terbuka: `values.wilayah = initialWilayah(saved.wilayah, route.path, savedCampaign().utm_campaign)`. Fokus awal ke tombol kirim hanya bila nama, nomor, dan wilayah terisi; bila nama dan nomor terisi tetapi wilayah kosong, fokus ke `wilayahEl`.
- [ ] **Step 4:** `submitLead(fallbackHref(state.href, values.wilayah), body)`. Parameter GA4 `lokasi` → `wilayah` (isi key, atau `'none'`) di `go_to_whatsapp` dan `generate_lead`.
- [ ] **Step 5:** `npm test` dan `npx vue-tsc -b` → lulus; `git checkout tsconfig.tsbuildinfo`.
- [ ] **Step 6:** Di browser (`preview_start` `fortu-dev-mar-313`, port 5173; tambah config-nya di `.claude/launch.json` seperti `fortu-dev-mar-312`), desktop dan 390 px: form dari `/hubungi` kartu Jakarta chip kosong; Lanjut tanpa chip → pesan "Pilih wilayah Anda." dan fokus di chip; panah kiri/kanan memindah pilihan; buka ulang setelah kirim → chip teringat. Lalu isi `localStorage.fortu_lead_contact` dengan nama dan nomor saja (pengunjung lama) → form terbuka, fokus di chip, Lanjut tidak mengirim.
- [ ] **Step 7:** Commit `feat(contact): region chips in the chat form, prefilled on Bali pages and campaigns (MAR-313)`.

### Task 6: Teks kantor pusat

**Files:**
- Modify: `src/config/contact.ts` (`SalesTeam` + `SALES_TEAMS`), `src/pages/Hubungi.vue:27`, `src/utils/offices.ts`, `src/pages/Contact.vue:57`
- Test: `src/config/contact.test.ts`, buat `src/utils/offices.test.ts`

**Interfaces:**
- Produces: `SalesTeam.note: string` (jakarta `'kantor pusat Jakarta'`, medan `'kantor Medan'`, bali `'perwakilan Bali & Nusa Tenggara'`); `export const officeTitle = (o: Pick<Office, 'city'>): string` di `offices.ts`.

- [ ] **Step 1: Test.**

```ts
// contact.test.ts
expect(SALES_TEAMS.map((t) => [t.id, t.note])).toEqual([
  ['jakarta', 'kantor pusat Jakarta'], ['medan', 'kantor Medan'], ['bali', 'perwakilan Bali & Nusa Tenggara']])
// offices.test.ts
expect(officeTitle({ city: 'Jakarta' })).toBe('Kantor Pusat Jakarta')
expect(officeTitle({ city: ' bali ' })).toBe('Kantor Perwakilan Bali')
expect(officeTitle({ city: 'Medan' })).toBe('Kantor Medan')
expect(officeTitle({ city: '' })).toBe('Kantor')
```

- [ ] **Step 2:** Jalankan → gagal. **Step 3:** Tulis; `Hubungi.vue` jadi `WhatsApp, {{ team.note }}`; `Contact.vue:57` jadi `officeTitle(office)`. **Step 4:** `npm test` → lulus.
- [ ] **Step 5:** Commit `feat(contact): Jakarta reads as the head office, Bali as its representative office (MAR-313)`.

### Task 7: Uji ujung ke ujung dan bukti MAR-313

- [ ] **Step 1:** `npm test && npm run build` → lulus; `git checkout tsconfig.tsbuildinfo`.
- [ ] **Step 2:** Terhadap CRM staging (dev memakai `STAGING_CRM_URL`), nama uji "Uji MAR-313", desktop dan 390 px. Catat di tabel: tombol, chip, nomor `wa.me` yang terbuka.
  - Kartu Sales Jakarta + chip Bali & Nusa Tenggara → nomor Pandilo `6285867026139`.
  - Kartu Sales Bali + chip Jabodetabek → salah satu Jakarta-1..4 (bila staging belum memuat PR CRM, line kantor Jakarta masih mungkin: catat apa adanya).
  - Kartu Sales Medan + chip Sumatera → Medan-5.
  - URL masuk `/?utm_source=google&utm_medium=cpc&utm_campaign=bali-videotron&gclid=uji123` → chip Bali terpilih sendiri; di tab Network, body `POST /go/wa/lead` memuat `city`, `utm.campaign`, `gclid`.
  - Blok `…/go/wa/lead` di DevTools (request gagal) + chip Bali → halaman cadangan memakai `line=Pandilo,Kantor-Bali`.
- [ ] **Step 3:** Screenshot sesudah (form dengan chip, desktop dan mobile; `/hubungi`; kartu kantor di `/contact`) → komentar di MAR-313 berdampingan dengan screenshot sebelum.
- [ ] **Step 4:** Minta izin push dan PR.

---

## Bagian 4: PR MAR-314 (landing, branch baru `adibwafi/mar-314-halaman-bali` dari `origin/main` setelah 313 masuk)

### Task 8: Isi dan data terstruktur halaman Bali

**Files:**
- Create: `src/content/regions/bali.ts`, `src/content/regions/bali.test.ts`, `src/utils/regionJsonLd.ts`, `src/utils/regionJsonLd.test.ts`

**Interfaces:**
- Produces:

```ts
export type RegionPageKey = 'bali' | 'bali-smartboard' | 'bali-digital-signage' | 'bali-videotron'
export interface RegionPage {
  key: RegionPageKey            // juga kunci usePageSeo dan sitemap
  path: string                  // '/bali', '/bali/smartboard', …
  navLabel: string              // 'Bali & Nusa Tenggara', 'Smartboard', 'Digital Signage', 'Videotron'
  title: string; description: string; h1: string; lead: string
  chatText: string              // 'Halo Fortu, saya di Bali, mau tanya tentang <lini>.'
  productSlugs: string[]
  sectors: { title: string; body: string }[]
  steps: { title: string; body: string }[]
  faqs: { q: string; a: string }[]
}
export const BALI_PAGES: RegionPage[]            // induk dulu
export const POSITION_LINE = 'Dilayani tim Fortu di Denpasar, didukung kantor pusat Jakarta.'
export function regionJsonLd(page: RegionPage, office: Office | undefined): Record<string, unknown>[]
```

Nilai yang ditetapkan:

| key | h1 | title | productSlugs | lini di chatText |
|---|---|---|---|---|
| `bali` | Smartboard, Digital Signage, dan Videotron untuk Bali & Nusa Tenggara | Smartboard, Signage & Videotron di Bali \| Fortu Digital | sembilan slug di bawah, urut lini | layar digital |
| `bali-smartboard` | Smartboard Interactive Flat Panel di Bali | Smartboard Interactive Flat Panel di Bali \| Fortu | `interactive-flat-panel` | smartboard |
| `bali-digital-signage` | Digital Signage di Bali | Digital Signage di Bali \| Fortu Digital | `digital-signage-standing`, `digital-signage-wall-mount`, `digital-signage-outdoor`, `smart-mobile-signage` | digital signage |
| `bali-videotron` | Videotron LED di Bali | Videotron LED di Bali \| Fortu Digital | `videotron-indoor`, `videotron-indoor-curve`, `videotron-indoor-gob`, `videotron-outdoor` | videotron |

Isi yang ditulis penulis task dalam batas ini: `sectors` 3 sampai 6 dari hotel dan vila, restoran, sekolah, rumah sakit, kantor pemerintah, ritel, dengan kalimat yang berbeda di tiap halaman (bukan salinan dengan nama lini diganti); `steps` tiga langkah: konsultasi lewat WhatsApp dengan tim Bali, penawaran, lalu pengiriman dan pemasangan "diatur bersama tim" tanpa angka dan tanpa janji; `faqs` 4 sampai 5 per halaman, salah satunya "Di mana kantor pusat Fortu?" dengan jawaban kantor pusat di Jakarta dan kantor perwakilan di Denpasar. Lewatkan skill `humanizer`.

- [ ] **Step 1: Test isi.**

```ts
it('has the four pages, parent first', () =>
  expect(BALI_PAGES.map((p) => p.path)).toEqual(['/bali', '/bali/smartboard', '/bali/digital-signage', '/bali/videotron']))
it.each(BALI_PAGES)('$path fits the SEO limits', (p) => {
  expect(p.title.length).toBeLessThanOrEqual(60)
  expect(p.description.length).toBeGreaterThanOrEqual(120)
  expect(p.description.length).toBeLessThanOrEqual(160)
  expect(p.h1).toMatch(/Bali/)
  expect(p.faqs.length).toBeGreaterThanOrEqual(4)
  expect(p.chatText).toMatch(/^Halo Fortu, saya di Bali, mau tanya tentang .+\.$/)
})
it('repeats no title, h1, description or sector text across pages', () => {
  for (const pick of [(p: RegionPage) => p.title, (p: RegionPage) => p.h1, (p: RegionPage) => p.description]) {
    expect(new Set(BALI_PAGES.map(pick)).size).toBe(4)
  }
  const bodies = BALI_PAGES.flatMap((p) => p.sectors.map((s) => s.body))
  expect(new Set(bodies).size).toBe(bodies.length)
})
it('claims nothing we cannot back up', () => {
  const text = JSON.stringify(BALI_PAGES).toLowerCase()
  for (const banned of ['garansi', 'hari kerja', 'gratis', 'kantor pusat bali', 'kantor pusat di bali', 'termurah', 'terbaik', 'no. 1'])
    expect(text).not.toContain(banned)
  expect(text).not.toMatch(/\brp\.?\s?\d/)   // no price
})
```

Catatan: pertanyaan FAQ kantor pusat ditulis "Di mana kantor pusat Fortu?" dengan jawaban "Kantor pusat Fortu ada di Jakarta…", supaya tidak memuat frasa terlarang.

- [ ] **Step 2: Test JSON-LD.**

```ts
const office = { city: 'Bali', name: 'Fortu Digital Teknologi (Bali Office)', address: 'Jl. Diponegoro No.204, Denpasar' } as Office
const blocks = regionJsonLd(BALI_PAGES[1], office)
const byType = (t: string) => blocks.find((b) => b['@type'] === t) as any
expect(byType('BreadcrumbList').itemListElement.map((i: any) => i.item)).toEqual(
  ['https://fortu.co.id/', 'https://fortu.co.id/bali', 'https://fortu.co.id/bali/smartboard'])
expect(byType('FAQPage').mainEntity).toHaveLength(BALI_PAGES[1].faqs.length)
expect(byType('LocalBusiness')).toMatchObject({
  telephone: '+6285867026139',
  areaServed: ['Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur'],
  parentOrganization: { '@type': 'Organization', name: 'Fortu Digital Teknologi', address: { addressLocality: 'Jakarta' } },
})
expect(regionJsonLd(BALI_PAGES[0], undefined).some((b) => b['@type'] === 'LocalBusiness')).toBe(false)
expect((regionJsonLd(BALI_PAGES[0], office).find((b) => b['@type'] === 'BreadcrumbList') as any).itemListElement).toHaveLength(2)
```

- [ ] **Step 3:** Jalankan kedua test → gagal. **Step 4:** Tulis kedua file (`SITE_URL` dari `@/config/seo`; alamat Jakarta untuk `parentOrganization` hanya `addressLocality: 'Jakarta'`, `addressCountry: 'ID'`). **Step 5:** Test → lulus.
- [ ] **Step 6:** Commit `feat(bali): content and structured data for the four Bali pages (MAR-314)`.

### Task 9: Komponen halaman, rute, dan sitemap

**Files:**
- Create: `src/pages/RegionLanding.vue`
- Modify: `src/router/index.ts`, `scripts/sitemap-plugin.ts` (`STATIC_PATHS`)

**Interfaces:**
- Consumes: Task 8; `usePageSeo(key, { title, description })`; `useJsonLd('region', …)`; `buildSalesWhatsAppUrl({ lines: ['Pandilo'] }, { location, text })`; `PRODUCTS_QUERY`, `SITE_SETTINGS_QUERY`, `getOffices`, `safeEmbedUrl`, `safeUrl`.
- Produces: empat rute bernama `Bali`, `BaliSmartboard`, `BaliDigitalSignage`, `BaliVideotron`, semua memakai `RegionLanding` dengan `props: { pageKey }`. `/bali/apa-saja` tetap jatuh ke `NotFound`.

- [ ] **Step 1:** Jalankan skill `impeccable` untuk susunan halaman, memakai pola yang sudah ada (`PageHero`, kartu produk di `Products.vue`, `FAQ.vue`, `OfficeMap.vue`). Susunan: hero (H1, `lead`, `POSITION_LINE`, CTA) → produk (kartu menaut ke `/products/:slug`, urut `productSlugs`) → sektor → cara kerja + CTA tengah → kantor perwakilan Denpasar (alamat, peta, `POSITION_LINE`) → FAQ → CTA penutup → tautan ke halaman saudara dan induk (`navLabel`).
- [ ] **Step 2:** Bangun komponen. Lokasi CTA: `bali_<key tanpa awalan "bali-" atau "induk">_hero|tengah|penutup` (contoh `bali_videotron_hero`, `bali_induk_penutup`). Produk yang slug-nya tidak ada di Sanity dilewati; bagian produk dan bagian kantor tidak dirender bila kosong. Tiap gambar punya `alt` yang bukan generik (aturan `check-seo`).
- [ ] **Step 3:** Tambah rute dan `STATIC_PATHS` (`bali: '/bali'`, `'bali-smartboard': '/bali/smartboard'`, `'bali-digital-signage': '/bali/digital-signage'`, `'bali-videotron': '/bali/videotron'`).
- [ ] **Step 4:** `npm test`; `npm run check:seo:full` → lulus dengan empat rute baru tercantum; `git checkout tsconfig.tsbuildinfo`.
- [ ] **Step 5:** Di browser, desktop dan 390 px: keempat halaman; `/bali/apa-saja` menampilkan halaman tidak ditemukan; blok domain `*.sanity.io` di DevTools → hero, sektor, FAQ, dan CTA tetap tampil tanpa kotak kosong; klik CTA hero → form terbuka dengan chip Bali & Nusa Tenggara terpilih dan link `line=Pandilo`.
- [ ] **Step 6:** Commit `feat(bali): landing pages for Bali & Nusa Tenggara (MAR-314)`.

### Task 10: "Hubungi Kami" di halaman Bali dan tautan masuk

**Files:**
- Modify: `src/config/contact.ts`, `src/components/ContactChooser.vue:104-116`, `src/components/Footer.vue`, `src/pages/Contact.vue`
- Test: `src/config/contact.test.ts`

**Interfaces:**
- Consumes: `isBaliContext(path)` dari `src/config/contact.ts` (Task 4).
- Produces: `export function chooserSales(path: string): { team: SalesTeam; description: string }` di `contact.ts`.

- [ ] **Step 1: Test.**

```ts
expect(chooserSales('/bali/videotron')).toEqual({
  team: SALES_TEAMS.find((t) => t.id === 'bali'),
  description: 'Chat WhatsApp dengan tim Fortu Bali: kebutuhan layar, produk, dan penawaran.' })
expect(chooserSales('/products').team.id).toBe('jakarta')
expect(chooserSales('/products').description).toBe('Chat WhatsApp dengan sales Jakarta: kebutuhan layar, produk, dan penawaran.')
expect(chooserSales('/balikpapan').team.id).toBe('jakarta')
```

- [ ] **Step 2:** Gagal → tulis → lulus. `ContactChooser.vue` memakai `chooserSales(route.path)`; teks "Di Medan atau mau lihat kontak lain?" tidak berubah.
- [ ] **Step 3:** Footer: di bawah daftar Tautan Cepat, judul kecil "Wilayah layanan" dengan satu `RouterLink` ke `/bali` berteks "Bali & Nusa Tenggara". `Contact.vue`: kartu kantor yang `city`-nya Bali mendapat `RouterLink` ke `/bali` berteks "Layanan Fortu di Bali".
- [ ] **Step 4:** Browser: di `/bali/smartboard` tombol mengambang, footer, dan bagian CTA membuka pemilih dengan teks tim Fortu Bali dan link `line=Pandilo`; di `/products` tetap Jakarta.
- [ ] **Step 5:** `npm test && npm run check:seo:full` → lulus. Commit `feat(bali): Hubungi Kami opens the Bali team on Bali pages, with links in (MAR-314)`.

### Task 11: Tinjau, bukti, dan serah terima MAR-314

- [ ] **Step 1:** Subagent `impeccable-finish-reviewer` pada keempat halaman (desktop dan 390 px); perbaiki temuan material.
- [ ] **Step 2:** Uji ujung ke ujung: `/bali/videotron?utm_source=google&utm_medium=cpc&utm_campaign=bali-videotron&gclid=uji314` → CTA → kirim → nomor Pandilo; ganti chip ke Jabodetabek → salah satu Jakarta-1..4. Uji Rich Results: salin JSON-LD dari `<head>` dan validasi bentuknya terhadap schema.org (FAQPage, BreadcrumbList, LocalBusiness).
- [ ] **Step 3:** Screenshot HD keempat halaman (halaman penuh, desktop dan mobile) dan pemilih "Hubungi Kami" di `/bali` → komentar MAR-314. Tulis di komentar yang sama: isi apa saja yang masih menunggu pertanyaan terbuka 1 sampai 4, 6, dan 8.
- [ ] **Step 4:** Komentar di MAR-311 untuk marketing: empat URL akhir dengan `utm_campaign=bali-<lini>`, target lokasi Bali/NTB/NTT "Presence", impor `generate_lead`.
- [ ] **Step 5:** Minta izin push dan PR. Setelah rilis: `git merge-base --is-ancestor`, buka empat URL di produksi, minta indeks lewat Search Console (dikerjakan Adib).
