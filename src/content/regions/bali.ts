/**
 * Copy for the Bali & Nusa Tenggara landing pages (Google Ads, MAR-314). Rendered by RegionLanding.vue.
 *
 * Only facts we can back up: product categories and what they are used for, the sectors in general terms
 * (no client names), the area served and how the Bali team works. No prices, delivery times, warranty,
 * opening hours or promises. Jakarta is the head office; Denpasar is a representative office.
 * Each page's sectors and FAQs must differ in substance, so the pages never read as doorway pages.
 */

export type RegionPageKey = 'bali' | 'bali-smartboard' | 'bali-digital-signage' | 'bali-videotron'

export interface RegionPage {
  /** Also the usePageSeo key and the sitemap key */
  key: RegionPageKey
  path: string
  /** Label in links between the region pages */
  navLabel: string
  title: string
  description: string
  h1: string
  lead: string
  /** Prefilled WhatsApp message for the Bali team */
  chatText: string
  /** Sanity product slugs shown on the page, in this order */
  productSlugs: string[]
  sectors: { title: string; body: string }[]
  steps: { title: string; body: string }[]
  faqs: { q: string; a: string }[]
}

export const POSITION_LINE = 'Dilayani tim Fortu di Denpasar, didukung kantor pusat Jakarta.'

const SMARTBOARD_SLUGS = ['interactive-flat-panel']
const SIGNAGE_SLUGS = ['digital-signage-standing', 'digital-signage-wall-mount', 'digital-signage-outdoor', 'smart-mobile-signage']
const VIDEOTRON_SLUGS = ['videotron-indoor', 'videotron-indoor-curve', 'videotron-indoor-gob', 'videotron-outdoor']

/** How working with the Bali team goes. No lead times and no promises: delivery and installation are arranged per job. */
const STEPS: RegionPage['steps'] = [
  {
    title: 'Konsultasi lewat WhatsApp',
    body: 'Ceritakan ke tim Fortu Bali di mana layar akan dipasang dan untuk apa layar itu dipakai.',
  },
  {
    title: 'Penawaran',
    body: 'Tim menyiapkan penawaran berisi pilihan produk dan ukuran yang sesuai dengan kebutuhan Anda.',
  },
  {
    title: 'Pengiriman dan pemasangan',
    body: 'Jadwal pengiriman dan pemasangan diatur bersama tim, menyesuaikan lokasi Anda di Bali, NTB, atau NTT.',
  },
]

const HEAD_OFFICE_FAQ = {
  q: 'Di mana kantor pusat Fortu?',
  a: 'Kantor pusat Fortu ada di Jakarta. Di Denpasar ada kantor perwakilan yang melayani pelanggan di Bali, NTB, dan NTT.',
}

export const BALI_PAGES: RegionPage[] = [
  {
    key: 'bali',
    path: '/bali',
    navLabel: 'Bali & Nusa Tenggara',
    title: 'Smartboard, Signage & Videotron di Bali | Fortu Digital',
    description:
      'Smartboard, digital signage, dan videotron untuk instansi dan perusahaan di Bali, NTB, dan NTT. Konsultasi lewat WhatsApp dengan tim Fortu di Denpasar.',
    h1: 'Smartboard, Digital Signage, dan Videotron untuk Bali & Nusa Tenggara',
    lead:
      'Fortu menyediakan smartboard, digital signage, dan videotron untuk sekolah, hotel, kantor pemerintah, dan perusahaan di Bali, Lombok, dan NTT. Tim kami di Denpasar menjawab lewat WhatsApp dan menyiapkan penawaran.',
    chatText: 'Halo Fortu, saya di Bali, mau tanya tentang layar digital.',
    productSlugs: [...SMARTBOARD_SLUGS, ...SIGNAGE_SLUGS, ...VIDEOTRON_SLUGS],
    sectors: [
      {
        title: 'Hotel dan vila di Bali',
        body: 'Hotel biasanya memasang digital signage di lobi untuk menyambut tamu dan memberi info fasilitas. Untuk ballroom atau acara di area terbuka, videotron lebih cocok karena layarnya jauh lebih besar.',
      },
      {
        title: 'Sekolah',
        body: 'Di kelas, smartboard dipakai guru untuk menampilkan dan menulisi materi pelajaran. Layar signage di lorong sekolah bisa memuat pengumuman dan jadwal kegiatan.',
      },
      {
        title: 'Kantor pemerintah',
        body: 'Kantor dinas memakai smartboard di ruang rapat. Di ruang layanan publik, layar signage menampilkan nomor antrean dan alur layanan.',
      },
      {
        title: 'Ritel',
        body: 'Toko memakai layar signage di dekat etalase untuk promo yang sedang berjalan. Videotron outdoor bisa dipasang di fasad toko sebagai papan iklan yang terlihat dari jalan.',
      },
    ],
    steps: STEPS,
    faqs: [
      {
        q: 'Wilayah mana saja yang dilayani tim Fortu di Denpasar?',
        a: 'Tim Fortu di Denpasar melayani Bali, Nusa Tenggara Barat termasuk Lombok, dan Nusa Tenggara Timur.',
      },
      {
        q: 'Saya belum tahu perlu smartboard, digital signage, atau videotron. Apakah bisa dibantu?',
        a: 'Bisa. Ceritakan ruangan dan tujuan pemakaiannya ke tim Fortu Bali lewat WhatsApp. Tim akan membantu memilih jenis layar dan ukuran yang cocok.',
      },
      {
        q: 'Bagaimana cara meminta penawaran?',
        a: 'Klik tombol chat di halaman ini untuk menghubungi tim Fortu Bali lewat WhatsApp. Sampaikan produk yang Anda minati dan lokasi pemasangannya, lalu tim akan menyiapkan penawaran.',
      },
      HEAD_OFFICE_FAQ,
      {
        q: 'Di mana saya bisa melihat spesifikasi produk?',
        a: 'Spesifikasi tiap produk ada di halaman produknya. Tautannya ada di bagian produk pada halaman ini.',
      },
    ],
  },
  {
    key: 'bali-smartboard',
    path: '/bali/smartboard',
    navLabel: 'Smartboard',
    title: 'Smartboard Interactive Flat Panel di Bali | Fortu',
    description:
      'Smartboard interactive flat panel untuk kelas dan ruang rapat di Bali, Lombok, dan NTT. Tanya ukuran dan penawaran ke tim Fortu di Denpasar lewat WhatsApp.',
    h1: 'Smartboard Interactive Flat Panel di Bali',
    lead:
      'Fortu menyediakan smartboard interactive flat panel untuk kelas dan ruang rapat di Bali, Lombok, dan NTT. Smartboard adalah layar sentuh besar yang bisa ditulisi dan dipakai untuk presentasi. Tim kami di Denpasar membantu memilih ukurannya.',
    chatText: 'Halo Fortu, saya di Bali, mau tanya tentang smartboard.',
    productSlugs: SMARTBOARD_SLUGS,
    sectors: [
      {
        title: 'Smartboard untuk sekolah di Bali',
        body: 'Guru bisa menulis langsung di atas materi, lalu menyimpan coretannya untuk dibagikan ke siswa. Siswa juga bisa maju dan mengerjakan soal di layar.',
      },
      {
        title: 'Ruang rapat kantor pemerintah',
        body: 'Bahan rapat dibuka dari laptop atau flashdisk, lalu ditandai bersama di layar. Untuk rapat dengan peserta dari kota lain, smartboard bisa dipakai bersama aplikasi video conference.',
      },
      {
        title: 'Ruang meeting hotel',
        body: 'Hotel yang menyewakan ruang meeting bisa memasang smartboard sebagai pengganti proyektor dan papan tulis untuk tamu korporat.',
      },
      {
        title: 'Rumah sakit',
        body: 'Di ruang diskusi dan ruang pelatihan staf, smartboard dipakai untuk membahas materi pelatihan atau jadwal kerja dengan tampilan yang bisa diubah saat itu juga.',
      },
    ],
    steps: STEPS,
    faqs: [
      {
        q: 'Apa itu smartboard interactive flat panel?',
        a: 'Smartboard adalah layar sentuh besar yang dipakai seperti papan tulis digital. Di layar ini Anda bisa membuka file presentasi lalu menulis di atasnya, baik untuk kelas maupun rapat.',
      },
      {
        q: 'Apa bedanya smartboard dengan proyektor?',
        a: 'Smartboard tidak butuh layar proyeksi atau ruangan yang digelapkan, karena gambarnya keluar dari panel itu sendiri. Layarnya juga bisa disentuh dan ditulisi langsung.',
      },
      {
        q: 'Apakah tim smartboard Bali melayani sekolah di Lombok dan NTT?',
        a: 'Ya. Tim Fortu di Denpasar melayani sekolah dan kantor di Bali, NTB termasuk Lombok, dan NTT. Pengiriman ke lokasi Anda diatur bersama tim.',
      },
      HEAD_OFFICE_FAQ,
      {
        q: 'Di mana saya bisa melihat ukuran dan spesifikasi smartboard?',
        a: 'Pilihan ukuran dan spesifikasi lengkap ada di halaman produk Interactive Flat Panel. Tim Fortu Bali juga bisa membantu memilih ukuran sesuai luas ruangan.',
      },
    ],
  },
  {
    key: 'bali-digital-signage',
    path: '/bali/digital-signage',
    navLabel: 'Digital Signage',
    title: 'Digital Signage di Bali | Fortu Digital',
    description:
      'Digital signage untuk menu, promo, antrean, dan penunjuk arah di hotel, restoran, dan rumah sakit di Bali. Konsultasi dengan tim Fortu di Denpasar.',
    h1: 'Digital Signage di Bali',
    lead:
      'Fortu menyediakan digital signage di Bali untuk menampilkan menu, promo, nomor antrean, atau penunjuk arah. Tim kami di Denpasar membantu memilih model standing, wall-mount, outdoor, atau mobile sesuai tempat pemasangannya.',
    chatText: 'Halo Fortu, saya di Bali, mau tanya tentang digital signage.',
    productSlugs: SIGNAGE_SLUGS,
    sectors: [
      {
        title: 'Hotel dan vila',
        body: 'Layar di lobi bisa menampilkan sambutan untuk tamu dan info fasilitas seperti spa atau restoran hotel. Isinya bisa diganti kapan saja tanpa mencetak ulang.',
      },
      {
        title: 'Digital signage untuk restoran di Bali',
        body: 'Menu di layar mudah diubah saat harga atau pilihan menu berganti. Satu layar bisa menampilkan menu sarapan di pagi hari dan menu makan malam di sore hari.',
      },
      {
        title: 'Rumah sakit',
        body: 'Di ruang tunggu, layar menampilkan nomor antrean dan informasi poli. Layar penunjuk arah di lorong membantu pasien dan pengunjung menemukan ruangan.',
      },
      {
        title: 'Ritel',
        body: 'Layar standing di pintu masuk toko menarik perhatian orang yang lewat. Model outdoor bisa dipasang di depan toko supaya promo terlihat dari jalan.',
      },
      {
        title: 'Kantor pemerintah',
        body: 'Kantor layanan publik memakai layar untuk menampilkan alur layanan dan pengumuman, sehingga warga tahu loket mana yang harus dituju.',
      },
    ],
    steps: STEPS,
    faqs: [
      {
        q: 'Apa itu digital signage?',
        a: 'Digital signage adalah layar untuk menampilkan informasi atau promosi, misalnya menu, promo, penunjuk arah, atau nomor antrean. Isinya bisa diganti tanpa mencetak ulang.',
      },
      {
        q: 'Apa bedanya model standing dan wall-mount?',
        a: 'Model standing berdiri sendiri di lantai, cocok untuk lobi atau pintu masuk. Model wall-mount dipasang menempel di dinding, cocok untuk lorong atau area di atas meja layanan.',
      },
      {
        q: 'Apakah ada digital signage Bali untuk area luar ruangan?',
        a: 'Ada. Digital Signage Outdoor dibuat untuk dipasang di luar ruangan, misalnya di depan toko atau di area parkir. Spesifikasinya ada di halaman produknya.',
      },
      {
        q: 'Bagaimana cara mengganti isi layarnya?',
        a: 'Fortu punya CMS cloud untuk mengatur isi layar dari jauh, jadi gambar atau video bisa diganti tanpa mendatangi layar satu per satu. Tim Fortu Bali bisa menjelaskan cara kerjanya saat konsultasi.',
      },
      HEAD_OFFICE_FAQ,
    ],
  },
  {
    key: 'bali-videotron',
    path: '/bali/videotron',
    navLabel: 'Videotron',
    title: 'Videotron LED di Bali | Fortu Digital',
    description:
      'Videotron LED indoor dan outdoor untuk ballroom, aula, panggung, dan papan iklan di Bali, Lombok, dan NTT. Konsultasi ukuran dengan tim Fortu di Denpasar.',
    h1: 'Videotron LED di Bali',
    lead:
      'Fortu menyediakan videotron LED di Bali untuk lobi, panggung, aula, dan papan iklan luar ruangan, termasuk untuk lokasi di Lombok dan NTT. Tim kami di Denpasar membantu menentukan ukuran layar dan jenis modul yang cocok untuk lokasi Anda.',
    chatText: 'Halo Fortu, saya di Bali, mau tanya tentang videotron.',
    productSlugs: VIDEOTRON_SLUGS,
    sectors: [
      {
        title: 'Videotron untuk ballroom hotel di Bali',
        body: 'Videotron indoor dipakai sebagai latar panggung untuk pernikahan dan konferensi. Layarnya disusun dari modul, jadi ukurannya bisa disesuaikan dengan lebar panggung.',
      },
      {
        title: 'Aula kantor pemerintah',
        body: 'Di aula, videotron membuat materi acara resmi dan sosialisasi tetap terbaca jelas oleh peserta yang duduk di barisan belakang.',
      },
      {
        title: 'Ritel dan papan iklan',
        body: 'Videotron outdoor dipasang di fasad gedung atau di tepi jalan sebagai papan iklan. Layar LED outdoor punya tingkat terang tinggi, jadi tetap terbaca di siang hari.',
      },
      {
        title: 'Restoran dan beach club',
        body: 'Restoran dan beach club memakai videotron sebagai layar besar saat ada acara musik atau promo malam. Untuk area tanpa atap, yang dipilih adalah jenis outdoor karena dibuat untuk dipasang di luar ruangan.',
      },
    ],
    steps: STEPS,
    faqs: [
      {
        q: 'Apa bedanya videotron dengan TV atau digital signage?',
        a: 'Videotron tersusun dari modul LED yang digabung menjadi satu layar. Karena itu ukurannya bisa jauh lebih besar dari TV dan bisa disesuaikan dengan dinding atau panggung.',
      },
      {
        q: 'Apa arti P2.5 atau P4 pada videotron?',
        a: 'Angka P adalah jarak antar titik LED dalam milimeter. Makin kecil angkanya, makin rapat titiknya, sehingga gambar tetap tajam dilihat dari dekat. Angka yang lebih besar biasanya dipakai untuk layar yang dilihat dari jauh.',
      },
      {
        q: 'Apa itu videotron GOB?',
        a: 'GOB (glue on board) berarti permukaan modul LED dilapisi lapisan pelindung, sehingga lebih tahan terhadap benturan ringan dan debu. Jenis ini sering dipilih untuk area yang mudah tersentuh orang.',
      },
      {
        q: 'Apakah tim videotron Bali melayani lokasi di Lombok dan NTT?',
        a: 'Ya. Tim Fortu di Denpasar melayani Bali, NTB, dan NTT. Ceritakan lokasi dan ukuran yang Anda perlukan, lalu pengiriman dan pemasangannya diatur bersama tim.',
      },
      HEAD_OFFICE_FAQ,
    ],
  },
]
