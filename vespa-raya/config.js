// ============================================================
// Tetapan pengumpulan data pemain
// Ubah fail ini sahaja selepas deploy Google Apps Script (lihat README, "Terbitkan & kumpul data").
// ============================================================
window.VRTB_CONFIG = {
  // URL Web App Google Apps Script, berakhir dengan /exec.
  // Kosong = mod pratonton: tiada data dihantar, tiada voucher sebenar diberi.
  // (Di localhost sentiasa mod pratonton, supaya ujian tidak masuk ke Sheet sebenar.)
  endpoint: /^(localhost|127\.|$)/.test(location.hostname) ? ''
    : 'https://script.google.com/macros/s/AKfycbxyNsgAFJRF8LxzlHN8zENLK61dB45S447FkZNkBUct9tl15w2Y96YKSeorft9bseNjKw/exec',

  // Dipaparkan dalam notis PDPA.
  organiser: 'The Baker',
  contact: '', // cth: 'hello@contoh.com.my' atau 'WhatsApp 012-345 6789'

  // Pilihan dalam borang pendaftaran (senarai juntai).
  negeri: [
    'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Perak', 'Perlis', 'Pulau Pinang',
    'Sabah', 'Sarawak', 'Selangor', 'Terengganu', 'W.P. Kuala Lumpur', 'W.P. Labuan', 'W.P. Putrajaya', 'Luar Malaysia',
  ],
  umur: ['Bawah 18', '18 - 25', '26 - 35', '36 - 45', '46 - 55', '56 ke atas'],

  // Jalan pertandingan: semua pemain dapat susunan halangan & kuih yang SAMA supaya adil.
  // Tukar nombor untuk jalan baharu (cth. minggu baharu). 0 = jalan rawak setiap kali main.
  courseSeed: 2091,

  // Tahap kesukaran: 'biasa' = versi pertandingan; 'gila' = versi cubaan, hampir mustahil (guna courseSeedGila).
  tahap: 'biasa',
  courseSeedGila: 2005,

  // Voucher ikut bilangan balang dihantar dalam satu permainan (terbaik dahulu).
  // Kod voucher TIDAK disimpan di sini: isi dalam helaian "Voucher" di Google Sheet.
  // Jika `min` diubah, ubah juga HAD_BALANG dalam apps-script/Code.gs.
  contest: {
    on: true,
    tiers: [
      { no: 1, min: 17, prize: 'Voucher Shopee 1' }, // nama yang dipapar kepada pemain
      { no: 2, min: 13, prize: 'Voucher Shopee 2' },
      { no: 3, min: 10, prize: 'Voucher Shopee 3' },
    ],
    start: '', end: '', // dipapar kepada pemain, cth: '1 Mac 2027', '14 Mac 2027'
  },

  // Tukar nilai ini bila teks notis PDPA berubah: pemain akan diminta setuju semula.
  policyVersion: '2026-12-28',
};
