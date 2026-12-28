// ============================================================
// Tetapan pengumpulan data pemain
// Ubah fail ini sahaja selepas deploy Google Apps Script (lihat README, "Terbitkan & kumpul data").
// ============================================================
window.VRTB_CONFIG = {
  // URL Web App Google Apps Script, berakhir dengan /exec.
  // Kosong = mod pratonton: tiada data dihantar, tiada voucher sebenar diberi.
  endpoint: '',

  // Dipaparkan dalam notis PDPA.
  organiser: 'The Baker',
  contact: '', // cth: 'hello@contoh.com.my' atau 'WhatsApp 012-345 6789'

  // Medan borang
  askPhone: true, phoneRequired: true,
  askEmail: true, emailRequired: false,
  askMarketing: true, // kotak pilihan berasingan untuk terima promosi

  // Jalan pertandingan: semua pemain dapat susunan halangan & kuih yang SAMA supaya adil.
  // Tukar nombor untuk jalan baharu (cth. minggu baharu). 0 = jalan rawak setiap kali main.
  courseSeed: 2026,

  // Voucher ikut bilangan balang dihantar dalam satu permainan (terbaik dahulu).
  // Kod voucher TIDAK disimpan di sini: isi dalam helaian "Voucher" di Google Sheet.
  // Jika `min` diubah, ubah juga HAD_BALANG dalam apps-script/Code.gs.
  contest: {
    on: true,
    tiers: [
      { no: 1, min: 26, prize: 'diskaun Shopee paling besar' }, // cth: 'Shopee RM20'
      { no: 2, min: 20, prize: 'diskaun Shopee sederhana' },
      { no: 3, min: 15, prize: 'diskaun Shopee' },
    ],
    start: '', end: '', // dipapar kepada pemain, cth: '1 Mac 2027', '14 Mac 2027'
  },

  // Tukar nilai ini bila teks notis PDPA berubah: pemain akan diminta setuju semula.
  policyVersion: '2026-12',
};
