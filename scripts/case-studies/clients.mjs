/**
 * Seven new client case studies (Dec 2026). `folder` is the exact folder name in
 * ~/Downloads/FOTO TESTIMONI/ (every name ends with a space). `hero` is the photo that shows the
 * product installed at the client (no technicians installing it); it becomes the cover and header photo. industry/location are only set
 * where the name makes them clear; everything else stays empty rather than guessed.
 */
export const CLIENTS = [
  { folder: 'SMA ISLAM PB SOEDIRMAN CIJANTUNG - WEBSITE ', name: 'SMA Islam PB Soedirman Cijantung', slug: 'sma-islam-pb-soedirman-cijantung', order: 17, hero: 'Papan Karya7.png', industry: 'Sekolah', location: 'Jakarta' },
  { folder: 'PT CAHAYA KALIMAS UTAMA - WEBSITE ', name: 'PT Cahaya Kalimas Utama', slug: 'cahaya-kalimas-utama', order: 18, hero: 'Papan Karya2.png' },
  { folder: 'PT SENTRA KARYA MANDIRI - WEBSITE ', name: 'PT Sentra Karya Mandiri', slug: 'sentra-karya-mandiri', order: 19, hero: 'Papan Karya5.png' },
  { folder: 'SALOMO MUSIK - WEBSITE ', name: 'Salomo Musik', slug: 'salomo-musik', order: 20, hero: 'Papan Karya3.png' },
  { folder: 'PT MANTRA RODA PIRANTI - WEBSITE ', name: 'PT Mantra Roda Piranti', slug: 'mantra-roda-piranti', order: 21, hero: 'Papan Karya9.png' },
  { folder: 'APOTEK ROXY - WEBSITE ', name: 'Apotek Roxy', slug: 'apotek-roxy', order: 22, hero: 'Papan Karya5.png', industry: 'Apotek' },
  { folder: 'RUMAH SAKIT ADAM MALIK - WEBSITE ', name: 'Rumah Sakit Adam Malik', slug: 'rumah-sakit-adam-malik', order: 23, hero: 'Papan Karya3.png', industry: 'Rumah sakit', location: 'Medan' },
]

/**
 * Six more clients (14 Dec 2026, feedback from partnership). Photos are the edited ones in each
 * folder's `JADI/` subfolder. `files` lists only photos that show the product installed and on:
 * shots of technicians unboxing, drilling or mounting are left out, and `hero` (the cover and
 * header photo) is always a lit screen at the client. Product names match the product pages;
 * industry/location are set only where the photos make them plain.
 */
export const NEW_CLIENTS = [
  { folder: 'RS NURHAYATI - WEBSITE ', name: 'Rumah Sakit Umum Nurhayati Cikajang', slug: 'rumah-sakit-nurhayati', order: 0, featured: true, hero: 'Papan Karya53.png', files: ['Papan Karya53.png', 'Papan Karya54.png', 'Papan Karya55.png', 'Papan Karya56.png', 'Papan Karya57.png'], industry: 'Rumah sakit', location: 'Cikajang', productsUsed: ['Videotron Indoor Flat'], projectType: 'Videotron di area pendaftaran', headline: 'Videotron di area pendaftaran Rumah Sakit Umum Nurhayati Cikajang', summary: 'Videotron LED memanjang di dinding area pendaftaran Rumah Sakit Umum Nurhayati Cikajang, bersama layar nomor antrean di atas loket.', alt: 'Videotron menyala di dinding area pendaftaran Rumah Sakit Umum Nurhayati Cikajang' },
  { folder: 'BOCOROCCO - WEBSITE ', name: 'Bocorocco', slug: 'bocorocco', order: 3, featured: true, hero: 'Papan Karya27.png', files: ['Papan Karya27.png', 'Papan Karya26.png', 'Papan Karya28.png', 'Papan Karya31.png', 'Papan Karya35.png', 'Papan Karya33.png', 'Papan Karya25.png'], industry: 'Ritel fesyen', productsUsed: ['Videotron Indoor Flat', 'Videotron Indoor Curve'], projectType: 'Videotron di pintu masuk dan dinding toko', headline: 'Videotron melengkung dan videotron pintu masuk di toko Bocorocco', summary: 'Videotron vertikal di pintu masuk dan videotron melengkung di sekeliling area display sepatu toko Bocorocco.', alt: 'Videotron menyala di toko Bocorocco' },
  { folder: 'BANK MAJU SERPONG - WEBSITE', name: 'Bank Maju Serpong', slug: 'bank-maju-serpong', order: 8.5, featured: true, hero: 'Papan Karya24.png', files: ['Papan Karya24.png', 'Papan Karya23.png'], industry: 'Perbankan', location: 'Serpong', productsUsed: ['Smart Mobile Signage'], projectType: 'Layar mobile di ruang tunggu', headline: 'Smart Mobile Signage di ruang tunggu Bank Maju Serpong', summary: 'Layar sentuh beroda yang bisa dipindah di ruang tunggu Bank Maju Serpong.', alt: 'Smart Mobile Signage menyala di kantor Bank Maju Serpong' },
  { folder: 'RS UMUM PAKUWON - WEBSITE', name: 'Rumah Sakit Umum Pakuwon', slug: 'rumah-sakit-umum-pakuwon', order: 9.5, featured: true, hero: 'Papan Karya67.png', files: ['Papan Karya67.png', 'Papan Karya68.png', 'Papan Karya69.png', 'Papan Karya65.png', 'Papan Karya62.png'], industry: 'Rumah sakit', productsUsed: ['Digital Signage Standing'], projectType: 'Digital signage standing di ruang tunggu', headline: 'Digital signage standing di ruang tunggu Rumah Sakit Umum Pakuwon', summary: 'Layar standing di ruang tunggu Rumah Sakit Umum Pakuwon menampilkan informasi layanan untuk pasien.', alt: 'Digital signage standing menyala di ruang tunggu Rumah Sakit Umum Pakuwon' },
  { folder: 'IDSurvey - WEBSITE', name: 'IDSurvey', slug: 'idsurvey', order: 24, hero: 'Papan Karya48.png', files: ['Papan Karya48.png', 'Papan Karya45.png', 'Papan Karya46.png', 'Papan Karya47.png'], productsUsed: ['Digital Signage Standing'], projectType: 'Digital signage standing di kantor', headline: 'Dua digital signage standing di kantor IDSurvey', summary: 'Dua layar standing berdampingan di area kantor IDSurvey.', alt: 'Digital signage standing menyala di kantor IDSurvey' },
  { folder: 'ERION SPACE - WEBSITE ', name: 'Erion Space', slug: 'erion-space', order: 25, hero: 'Papan Karya37.png', files: ['Papan Karya37.png', 'Papan Karya40.png', 'Papan Karya41.png', 'Papan Karya39.png', 'Papan Karya38.png'], productsUsed: ['Digital Signage Standing'], projectType: 'Digital signage standing untuk jadwal acara dan paket', headline: 'Digital signage standing untuk jadwal acara dan paket di Erion Space', summary: 'Layar standing di Erion Space menampilkan jadwal acara dan daftar paket.', alt: 'Digital signage standing menyala di Erion Space' },
]
