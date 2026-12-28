/**
 * Vespa Raya The Baker: penerima data pemain (Google Apps Script)
 *
 * Cara pasang (sekali sahaja):
 *  1. Buka Google Sheet baharu > Extensions > Apps Script.
 *  2. Padam kod contoh, tampal SEMUA kod fail ini, Save.
 *  3. Pilih fungsi "setup" di bar atas > Run > benarkan akses (Allow).
 *  4. Deploy > New deployment > jenis "Web app":
 *       Execute as: Me
 *       Who has access: Anyone
 *     Deploy, kemudian salin "Web app URL" (berakhir dengan /exec).
 *  5. Tampal URL itu dalam vespa-raya/config.js -> endpoint.
 *
 * Bila kod ini diubah: Deploy > Manage deployments > Edit (ikon pensel) > Version: New version > Deploy.
 * URL kekal sama.
 */

const SHEET_PLAYERS = 'Pemain';
const SHEET_GAMES = 'Permainan';
const HEAD_PLAYERS = ['Kemas kini', 'ID Pemain', 'Nama', 'Negeri', 'Umur', 'Setuju PDPA', 'Setuju Promosi', 'No. Telefon', 'Versi Notis', 'Daftar Pertama', 'Bil. Main', 'Skor Terbaik'];
const HEAD_GAMES = ['Diterima', 'ID Pemain', 'Nama', 'Keputusan', 'Skor', 'Hantaran', 'Masa (s)', 'Kuih', 'Combo', 'Nyawa', 'Kampung', 'Benih', 'Masa Peranti', 'ID Rekod', 'Elak', 'Jumlah Halangan'];
const MAX_SCORE = 100; // skor penuh = 100 mata
// Tempoh pertandingan (waktu Malaysia). Kosong = kira semua permainan. cth: '2027-03-01 00:00' dan '2027-03-14 23:59'
const TARIKH_MULA = '';
const TARIKH_TAMAT = '';
// Voucher ikut balang dihantar: [voucher, minimum balang], terbaik dahulu. Mesti sama dengan config.js.
const HAD_BALANG = [[1, 26], [2, 20], [3, 15]];
const SAAT_SEBALANG = 3; // lebih laju daripada ini mustahil dalam permainan sebenar, jadi rekod itu tidak layak
const SHEET_CODES = 'Voucher';
const SHEET_CLAIMS = 'Tebusan';
const HEAD_CODES = ['Voucher (1/2/3)', 'Kod', 'Had Tebusan', 'Sudah Ditebus'];
const HEAD_CLAIMS = ['Masa', 'ID Pemain', 'Nama', 'Negeri', 'Umur', 'Balang', 'Voucher', 'Kod', 'ID Rekod'];

function setup() {
  const ss = SpreadsheetApp.getActive();
  [[SHEET_PLAYERS, HEAD_PLAYERS], [SHEET_GAMES, HEAD_GAMES], [SHEET_CODES, HEAD_CODES], [SHEET_CLAIMS, HEAD_CLAIMS]].forEach(([name, head]) => {
    const sh = sheet_(ss, name, head);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#ffd447');
  });
  const s1 = ss.getSheetByName('Sheet1');
  if (s1 && s1.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(s1);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, error: 'sibuk' });
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.claim) return json_(claim_(SpreadsheetApp.getActive(), str_(body.claim.pid, 64), Number(body.claim.tier)));
    const recs = Array.isArray(body.records) ? body.records.slice(0, 20) : [];
    const cache = CacheService.getScriptCache();
    const ss = SpreadsheetApp.getActive();
    let n = 0;
    recs.forEach((r) => {
      if (!r || typeof r !== 'object') return;
      const id = str_(r.id, 64), pid = str_(r.pid, 64);
      if (!id || !pid) return;
      if (cache.get('r_' + id)) return; // rekod sama dihantar semula (cuba lagi)
      if (r.type === 'player') savePlayer_(ss, r, pid);
      else if (r.type === 'game') saveGame_(ss, r, pid, id);
      else return;
      cache.put('r_' + id, '1', 21600);
      n++;
    });
    return json_({ ok: true, saved: n });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'negeri') return json_({ ok: true, rows: negeri_(SpreadsheetApp.getActive()) });
  return json_({ ok: true, service: 'vespa-raya' });
}

// Jumlah balang setiap negeri, disimpan 60 saat. Hanya jumlah, tiada data peribadi.
function negeri_(ss) {
  const cache = CacheService.getScriptCache(), c = cache.get('negeri');
  if (c) return JSON.parse(c);
  const asal = {}, jum = {};
  rows_(ss.getSheetByName(SHEET_PLAYERS), HEAD_PLAYERS.length).forEach((v) => { asal[String(v[1])] = String(v[3]); });
  rows_(ss.getSheetByName(SHEET_GAMES), HEAD_GAMES.length).forEach((v) => {
    const n = asal[String(v[1])], d = Number(v[5]) || 0;
    if (n && d > 0 && (Number(v[6]) || 0) >= d * SAAT_SEBALANG) jum[n] = (jum[n] || 0) + d;
  });
  const rows = Object.keys(jum).map((n) => ({ n: n, b: jum[n] })).sort((a, b) => b.b - a.b).slice(0, 20);
  cache.put('negeri', JSON.stringify(rows), 60);
  return rows;
}

function rows_(sh, w) { return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, w).getValues() : []; }
function masa_(s) { return s ? new Date(s.replace(' ', 'T') + ':00+08:00').getTime() : null; }

// Beri satu kod voucher. Setiap voucher (1/2/3) boleh ditebus sekali oleh setiap pemain (ID Pemain = satu pelayar pada satu peranti).
// Layak jika ada satu permainan dengan bilangan balang dalam julat voucher itu.
// Dipanggil dalam kunci (lock), jadi kod tidak diberi dua kali.
function claim_(ss, pid, want) {
  const ti = HAD_BALANG.findIndex((h) => h[0] === want);
  if (!pid || ti < 0) return { ok: false, error: 'layak' };
  const cs = sheet_(ss, SHEET_CLAIMS, HEAD_CLAIMS), claims = rows_(cs, HEAD_CLAIMS.length).filter((v) => Number(v[6]) === want);
  const mine = claims.find((v) => String(v[1]) === pid);
  if (mine) return { ok: true, tier: want, code: String(mine[7]).replace(/^'/, '') };         // sudah tebus: kod sama
  const now = Date.now(), a = masa_(TARIKH_MULA), z = masa_(TARIKH_TAMAT);
  if ((a && now < a) || (z && now >= z + 60000)) return { ok: false, error: 'tamat' };
  const pl = rows_(ss.getSheetByName(SHEET_PLAYERS), HEAD_PLAYERS.length).find((v) => String(v[1]) === pid);
  if (!pl) return { ok: false, error: 'layak' };
  const lo = HAD_BALANG[ti][1], hi = ti ? HAD_BALANG[ti - 1][1] - 1 : 30;
  let best = null;
  rows_(ss.getSheetByName(SHEET_GAMES), HEAD_GAMES.length).forEach((v) => {
    const at = new Date(v[0]).getTime(), d = Number(v[5]) || 0;
    if (String(v[1]) !== pid || (a && at < a) || d < lo || d > hi || (Number(v[6]) || 0) < d * SAAT_SEBALANG) return;
    if (!best || d > best.d) best = { d: d, id: String(v[13]) };
  });
  if (!best) return { ok: false, error: 'layak' };
  const vs = sheet_(ss, SHEET_CODES, HEAD_CODES), codes = rows_(vs, HEAD_CODES.length);
  const i = codes.findIndex((v) => Number(v[0]) === want && String(v[1]).trim() && (v[2] === '' || (Number(v[3]) || 0) < Number(v[2])));
  if (i < 0) return { ok: false, error: 'habis' };
  const code = String(codes[i][1]).trim();
  vs.getRange(i + 2, 4, 1, 1).setValues([[(Number(codes[i][3]) || 0) + 1]]);
  cs.appendRow([new Date(), pid, txt_(String(pl[2]).replace(/^'/, '')), pl[3], pl[4], best.d, want, txt_(code), best.id]);
  return { ok: true, tier: want, code: code };
}

function savePlayer_(ss, r, pid) {
  const sh = sheet_(ss, SHEET_PLAYERS, HEAD_PLAYERS);
  const now = new Date();
  const row = findRow_(sh, pid);
  const vals = [now, pid, txt_(str_(r.name, 24)), txt_(str_(r.negeri, 24)), txt_(str_(r.umur, 12)),
    r.consent ? 'YA' : 'TIDAK', r.marketing ? 'YA' : 'TIDAK', r.marketing ? phone_(r.phone) : '', str_(r.policy, 20)];
  if (row) {
    sh.getRange(row, 1, 1, vals.length).setValues([vals]);
  } else {
    sh.appendRow(vals.concat([now, 0, 0]));
  }
}

function saveGame_(ss, r, pid, id) {
  const sh = sheet_(ss, SHEET_GAMES, HEAD_GAMES);
  const score = clamp1_(r.score, 0, MAX_SCORE), del = clamp_(r.delivered, 0, 30);
  const result = { selesai: 'Selesai', gagal: 'Gagal', berhenti: 'Berhenti' }[r.result] || 'Lain';
  const route = { ketupat: 'Kg. Ketupat', lemang: 'Kg. Lemang' }[r.route] || '-';
  sh.appendRow([new Date(), pid, txt_(str_(r.name, 24)), result, score, del, clamp1_(r.time, 0, 3600),
    clamp_(r.kuih, 0, 999), clamp_(r.combo, 0, 99), clamp_(r.lives, 0, 3), route, clamp_(r.seed, 0, 2147483647), str_(r.at, 40), id, clamp_(r.avoided, 0, 999), clamp_(r.faced, 0, 999)]);
  // kemas kini ringkasan pemain
  const ps = sheet_(ss, SHEET_PLAYERS, HEAD_PLAYERS);
  const row = findRow_(ps, pid);
  if (row) {
    const cur = ps.getRange(row, 11, 1, 2).getValues()[0];
    ps.getRange(row, 11, 1, 2).setValues([[(Number(cur[0]) || 0) + 1, Math.max(Number(cur[1]) || 0, score)]]);
  }
}

// Cipta helaian & tajuk jika belum ada (kalau "setup" terlupa dijalankan).
function sheet_(ss, name, head) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#ffd447');
    sh.setFrozenRows(1);
  }
  return sh;
}

function findRow_(sh, pid) {
  if (!sh || sh.getLastRow() < 2) return 0;
  const f = sh.getRange(2, 2, sh.getLastRow() - 1, 1).createTextFinder(pid).matchEntireCell(true).findNext();
  return f ? f.getRow() : 0;
}

function str_(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }
// Elak suntikan formula: teks bermula dengan = + - @ disimpan sebagai teks biasa.
function txt_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }
function phone_(v) { const s = str_(v, 20).replace(/[^0-9+]/g, ''); return s ? "'" + s : ''; }
function clamp_(v, lo, hi) { const n = Math.round(Number(v)); return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : 0; }
function clamp1_(v, lo, hi) { const n = Math.round(Number(v) * 10) / 10; return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : 0; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
