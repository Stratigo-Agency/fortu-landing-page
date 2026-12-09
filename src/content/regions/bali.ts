/**
 * Copy for the Bali & Nusa Tenggara landing page (/bali). Rendered by pages/RegionLanding.vue.
 *
 * One regional page covers smartboard, digital signage and videotron for Bali. The products open on their own
 * product pages (/products/<slug>), so no per-product regional pages exist. To optimise another region later, add
 * one more object of this shape and one route, not a set of child pages.
 *
 * Only facts we can back up: product categories and what they are used for, the sectors in general terms
 * (no client names), the area served and how the Bali team works. No prices, delivery times, warranty,
 * opening hours or promises. Jakarta is the head office; Denpasar is a representative office.
 */

export interface RegionPage {
  path: string
  /** Breadcrumb label */
  navLabel: string
  title: string
  description: string
  h1: string
  lead: string
  /** Prefilled WhatsApp message for the Bali team */
  chatText: string
  /** Sanity product slugs shown on the page, in this order; each opens its own product page */
  productSlugs: string[]
  sectors: { title: string; body: string }[]
  steps: { title: string; body: string }[]
  faqs: { q: string; a: string }[]
}

export const POSITION_LINE = 'Dilayani tim Fortu di Denpasar, didukung kantor pusat Jakarta.'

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
    title: 'Penawaran dan tindak lanjut',
    body: 'Tim Fortu menjelaskan opsi pengiriman dan pemasangan sesuai lokasi Anda.',
  },
]

const HEAD_OFFICE_FAQ = {
  q: 'Di mana kantor pusat Fortu?',
  a: 'Kantor pusat Fortu ada di Jakarta. Di Denpasar ada kantor perwakilan yang melayani pelanggan di Bali, NTB, dan NTT.',
}

export const BALI_PAGE: RegionPage = {
  path: '/bali',
  navLabel: 'Bali & Nusa Tenggara',
  title: 'Smartboard, Signage & Videotron di Bali | Fortu Digital',
  description:
    'Smartboard, digital signage, dan videotron untuk instansi dan perusahaan di Bali, NTB, dan NTT. Konsultasi lewat WhatsApp dengan tim Fortu di Denpasar.',
  h1: 'Smartboard, Digital Signage, dan Videotron untuk Bali & Nusa Tenggara',
  lead:
    'Fortu menyediakan smartboard, digital signage, dan videotron untuk sekolah, hotel, kantor pemerintah, dan perusahaan di Bali, Lombok, dan NTT. Tim kami di Denpasar menjawab lewat WhatsApp dan menyiapkan penawaran.',
  chatText: 'Halo Fortu, saya lihat halaman Fortu untuk Bali & Nusa Tenggara, mau tanya tentang layar digital.',
  productSlugs: [
    'interactive-flat-panel',
    'digital-signage-standing',
    'digital-signage-wall-mount',
    'digital-signage-outdoor',
    'smart-mobile-signage',
    'videotron-indoor',
    'videotron-indoor-curve',
    'videotron-indoor-gob',
    'videotron-outdoor',
  ],
  sectors: [
    {
      title: 'Hotel dan vila',
      body: 'Hotel biasanya memasang digital signage di lobi untuk menyambut tamu dan memberi info fasilitas seperti spa atau restoran. Untuk ballroom atau acara di area terbuka, videotron lebih cocok karena layarnya jauh lebih besar.',
    },
    {
      title: 'Sekolah',
      body: 'Di kelas, smartboard dipakai guru untuk menampilkan dan menulisi materi pelajaran, dan siswa bisa maju mengerjakan soal di layar yang sama. Layar signage di lorong sekolah bisa memuat pengumuman dan jadwal kegiatan.',
    },
    {
      title: 'Kantor pemerintah',
      body: 'Kantor dinas memakai smartboard di ruang rapat. Di ruang layanan publik, layar signage menampilkan nomor antrean dan alur layanan, sedangkan videotron di aula membuat materi acara tetap terbaca dari barisan belakang.',
    },
    {
      title: 'Restoran dan beach club',
      body: 'Menu di layar mudah diubah saat harga atau pilihan menu berganti. Satu layar bisa menampilkan menu sarapan di pagi hari dan menu makan malam di sore hari. Untuk acara musik atau promo malam di area terbuka, videotron outdoor bisa dipakai sebagai layar besar.',
    },
    {
      title: 'Rumah sakit',
      body: 'Di ruang tunggu, layar menampilkan nomor antrean dan informasi poli. Layar penunjuk arah di lorong membantu pasien dan pengunjung menemukan ruangan.',
    },
    {
      title: 'Ritel',
      body: 'Layar standing di pintu masuk toko menarik perhatian orang yang lewat, dan layar di dekat etalase menampilkan promo yang sedang berjalan. Videotron outdoor bisa dipasang di fasad toko sebagai papan iklan yang terlihat dari jalan.',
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
      q: 'Apa itu smartboard interactive flat panel?',
      a: 'Smartboard adalah layar sentuh besar yang dipakai seperti papan tulis digital. Di layar ini Anda bisa membuka file presentasi lalu menulis di atasnya, baik untuk kelas maupun rapat.',
    },
    {
      q: 'Apa bedanya smartboard dengan proyektor?',
      a: 'Smartboard tidak butuh layar proyeksi atau ruangan yang digelapkan, karena gambarnya keluar dari panel itu sendiri. Layarnya juga bisa disentuh dan ditulisi langsung.',
    },
    {
      q: 'Ukuran smartboard berapa yang cocok untuk ruang kelas?',
      a: 'Ukurannya tergantung luas ruangan dan jarak dari layar ke bangku paling belakang. Kirim ukuran ruang kelas ke tim Fortu di Denpasar lewat WhatsApp, lalu tim membantu memilih dari ukuran yang tersedia.',
    },
    {
      q: 'Apa itu digital signage?',
      a: 'Digital signage adalah layar untuk menampilkan informasi atau promosi, misalnya menu, promo, penunjuk arah, atau nomor antrean. Isinya bisa diganti tanpa mencetak ulang.',
    },
    {
      q: 'Apa bedanya model standing dan wall-mount?',
      a: 'Model standing berdiri sendiri di lantai, cocok untuk lobi atau pintu masuk. Model wall-mount dipasang menempel di dinding, cocok untuk lorong atau area di atas meja layanan.',
    },
    {
      q: 'Bagaimana cara mengganti isi layarnya?',
      a: 'Fortu punya CMS cloud untuk mengatur isi layar dari jauh, jadi gambar atau video bisa diganti tanpa mendatangi layar satu per satu. Tim Fortu Bali bisa menjelaskan cara kerjanya saat konsultasi.',
    },
    {
      q: 'Apa bedanya videotron dengan TV atau digital signage?',
      a: 'Videotron tersusun dari modul LED yang digabung menjadi satu layar. Karena itu ukurannya bisa jauh lebih besar dari TV dan bisa disesuaikan dengan dinding atau panggung.',
    },
    {
      q: 'Apa arti P2.5 atau P4 pada videotron?',
      a: 'Angka P adalah jarak antar titik LED dalam milimeter. Makin kecil angkanya, makin rapat titiknya, sehingga gambar tetap tajam dilihat dari dekat. Angka yang lebih besar biasanya dipakai untuk layar yang dilihat dari jauh.',
    },
    {
      q: 'Bagaimana menentukan ukuran videotron?',
      a: 'Ukuran layar mengikuti dinding atau panggung tempat videotron dipasang, dan jarak penonton ke layar ikut menentukan angka P yang cocok. Kirim foto dan ukuran lokasinya ke tim Fortu di Denpasar lewat WhatsApp.',
    },
  ],
}
