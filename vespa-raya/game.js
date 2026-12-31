/* Vespa Raya The Baker — permainan runner pixel art 2D.
   Semua grafik dilukis secara prosedural (tiada fail imej luar). */
(() => {
'use strict';

// ============================================================
// Pemalar
// ============================================================
const W = 216, H = 384;
const GY = 284;                 // garis tayar menyentuh jalan
const ROAD_TOP = 266, ROAD_BOT = 294;
const VERGE_TOP = 254;
const CANAL_TOP = 300, CANAL_BOT = 324;
const PX = 30;                  // kedudukan x vespa di skrin
const TUTOR = 2;                // rumah latihan di awal (tidak dikira)
const TOTAL = 20;               // rumah yang dikira
const STOPS = TUTOR + TOTAL;    // semua hentian di jalan
const JUMP_V = 330, GRAV = 1000, HOLD_G = 0.7;
const SPEED = 108;                                          // laju biasa, sama sepanjang jalan (booster sahaja yang melajukan)
const FONT_PIX = '"Press Start 2P", monospace';
const FONT_BODY = '"Pixelify Sans", "Trebuchet MS", sans-serif';
const QS = new URLSearchParams(location.search);
const FRAME = QS.get('frame');

// Jenama The Baker: merah logo + putih. Logo sebenar dilukis tajam (bukan piksel) di papan iklan & ketuhar.
const BRAND = { red: '#e3141f', redH: '#ff4d4d', redS: '#a00c16', redD: '#5e0a12', logo: '#ff0000', white: '#ffffff' };
const RAYA = { red: '#14814a', redH: '#35b36c', redS: '#0b5a33', redD: '#063a22' };   // hijau raya: sepanduk, papan & baju Melayu (merah hanya motor, kotak & HANTAR)
const LOGO = new Image(); LOGO.src = 'assets/thebaker-logo.png';
const LOGO_R = 118 / 640;   // tinggi / lebar logo
function drawLogo(c, x, y, w) {
  if (!LOGO.complete || !LOGO.naturalWidth) return;
  const sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = true;
  c.drawImage(LOGO, x, y, w, w * LOGO_R);
  c.imageSmoothingEnabled = sm;
}

const PAL = {
  ink: '#1d1530',
  cream: '#f3e6c4', creamS: '#cdb68a', creamH: '#fff9e8',
  red: '#d93a3a', redS: '#9e2333', redH: '#ff8a76',
  skin: '#c98a5c', skinS: '#9b6343', blush: '#e0866e',
  teal: '#2f9e9a', tealS: '#1f716f', tealH: '#55c2b8',
  songket: '#2c6a3f', gold: '#f2c14e', goldS: '#c98f22',
  tyre: '#2a2633', hub: '#c7ccd6', metal: '#8d95a3', metalD: '#5b6372',
  pants: '#3b3f6b', shoe: '#2b2230', seat: '#4a2a24', seatH: '#71443a', lamp: '#fff2a8',
  box: '#d9823b', boxS: '#a3561f', ribbon: '#e94f64',
  wood: '#a8653a', woodS: '#6e3c22', woodH: '#cf8b55',
  grass: '#5cb34a', grassS: '#3f8b3a', grassH: '#8fd66b', grassD: '#2f6e30',
  water: '#3c8fd0', waterS: '#2a6aa8', waterH: '#9fdcf7',
  road: '#6b6878', roadS: '#56535f', roadH: '#858293', roadLine: '#efe6c4',
  dirt: '#b48a5a', dirtS: '#8e6640',
  rock: '#8b8f9c', rockS: '#5d6170', rockH: '#b7bcc8',
  dung: '#6a4424', dungS: '#4a2d16', dungH: '#8a5c34',
  coconut: '#6b4b2a', coconutH: '#8f6a3e', coconutG: '#6a9a34',
  leaf: '#3e9a46', leafS: '#2c6e35', leafH: '#68c060', trunk: '#8a6a45', trunkS: '#614a30',
  jar: '#cfeaf5', jarS: '#8fbfd6', lid: '#e0b640', lidS: '#b88a22',
  ketG: '#4fae4a', ketGS: '#2f7a34', ketY: '#e8d27a',
  flame: '#ffd34a', flameO: '#ff7a2a', bamboo: '#b89a4a', bambooS: '#7f6a2c',
  warnY: '#ffcf33', warnS: '#d89a14',
  white: '#ffffff',
};

const NAMES = ['Mak Cik Kiah', 'Pak Abu', 'Tok Wan', 'Kak Long', 'Abang Man', 'Cikgu Rahim',
  'Mak Teh', 'Pak Long Hassan', 'Nek Som', 'Pak Cik Salim', 'Mak Cik Limah', 'Kak Yah', 'Pak Mat',
  'Mak Lang', 'Cikgu Ani', 'Tok Penghulu', 'Abang Jai', 'Kak Ngah', 'Pak Su', 'Mak Uda', 'Mak Ngah',
  'Atuk Din', 'Bang Leh', 'Kak Ida', 'Mak Andak', 'Pak Ngah', 'Cik Siti', 'Encik Ahmad',
  'Kak Maryam', 'Imam Kassim'];

const PHASES = [
  { name: 'SIANG', sub: 'Jalan kampung yang tenang' },
  { name: 'PETANG', sub: 'Awas tayar golek & kelapa jatuh!' },
  { name: 'SENJA', sub: 'Pelita dah menyala' },
  { name: 'MALAM', sub: 'Malam raya, pelita menyala!' },
];
const PHASE_AT = [0, 7 / STOPS, 12 / STOPS, 17 / STOPS];

const PHASES_LEMANG = [
  { name: 'SIANG', sub: 'Jalan berbukit, hutan buluh' },
  { name: 'PETANG', sub: 'Hujan lebat di hutan buluh' },
  { name: 'SENJA', sub: 'Lemang dibakar di pondok' },
  { name: 'MALAM', sub: 'Menuju Rumah Tok!' },
];
const PHASES_BANDAR = [
  { name: 'SIANG', sub: 'Kota raya, jalan sesak!' },
  { name: 'PETANG', sub: 'Awas teksi laju & pasu jatuh!' },
  { name: 'SENJA', sub: 'Lampu bandar dah menyala' },
  { name: 'MALAM', sub: 'KL malam raya, menuju Rumah Tok!' },
];
const NAMES_ORANG = ['Mak Jah', 'Pak Wahab', 'Adik Mira', 'Tok Ngah', 'Kak Ani', 'Abang Lan', 'Nenek Esah', 'Pak Hamid',
  'Adik Danish', 'Mak Su Ros', 'Pak Cik Rahman', 'Kak Zura', 'Atok Yusof', 'Adik Aiman', 'Mak Long Senah'];
const HURT_LEMANG = { lubang: 'PLOK! LOPAK LUMPUR!', batu: 'ADUH! BATU BERLUMUT!' };
const HURT_TEXT = {
  bonggol: 'BUK! BONGGOL!', tong: 'KELENTANG! TONG GOLEK!', mercun: 'POM! MERCUN!', guni: 'GEDEBUK! GUNI BERAS!', durian: 'ALAMAK, DURIAN!',
  meriam: 'DUMM! MERIAM BULUH!', motor: 'DUM! MOTOR TERLEPAS!', batang: 'TUK! BATANG BULUH!', banjir: 'BASAH KUYUP!',
  dahan: 'PRAK! DAHAN PATAH!', petir: 'ZZZT! KENA RENJATAN!', kayu: 'DUM! KAYU GOLEK!',
  kon: 'PLAK! KON JALAN!', berlubang: 'GEDEGANG! JALAN BERLUBANG!', kereta: 'DUM! KERETA ROSAK!', teksi: 'PIN! TEKSI LAJU!', bas: 'PONN! BAS MINI!', bomba: 'PSSH! PAIP BOCOR!', pasu: 'PRANG! PASU BUNGA!', paip: 'DUM! PAIP GOLEK!',
  lubang: 'ALAMAK! LUBANG!', batu: 'ADUH! BATU!', tahi: 'EEE! SELUT!',
  tayar: 'BOING! TAYAR GOLEK!', kelapa: 'BUK! KELAPA!', parit: 'PLUP! MASUK PARIT!',
};

// ============================================================
// Utiliti
// ============================================================
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rand = mulberry32(12345);
const rr = (a, b) => a + rand() * (b - a);
const ri = (a, b) => Math.floor(rr(a, b + 1));
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const rgbStr = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixRgb = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const overlap = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;
function hash(n) { n = (n << 13) ^ n; return 1 - ((n * (n * n * 15731 + 789221) + 1376312589) & 0x7fffffff) / 1073741824; }
const time1 = (t) => Math.round(t * 10) / 10;
const fmtTime1 = (t) => { t = Math.round(t * 10); return String(Math.floor(t / 600)).padStart(2, '0') + ':' + String(Math.floor(t / 10) % 60).padStart(2, '0') + '.' + (t % 10); };
const fmtTime = (s) => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storan disekat */ } },
};

// ============================================================
// Pengumpulan data: hantar pendaftaran & keputusan ke Google Apps Script (config.js)
// Rekod disimpan dalam peti keluar dahulu, jadi tiada data hilang bila talian putus.
// ============================================================
const CFG = Object.assign({
  endpoint: '', organiser: 'The Baker', contact: '',
  negeri: [], umur: [],
  policyVersion: '1', contest: null,
}, window.VRTB_CONFIG || {});
CFG.endpoint = String(CFG.endpoint || '').trim();

const uid = () => {
  try { if (crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* tiada */ }
  return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
};
const Net = {
  on: !!CFG.endpoint && !FRAME,
  pid: (() => { let p = store.get('vrtb_pid', ''); if (!p) { p = uid(); store.set('vrtb_pid', p); } return p; })(),
  busy: null,
  outbox() { return store.get('vrtb_outbox', []); },
  send(type, data) {
    if (!this.on) return Promise.resolve(false);
    const q = this.outbox();
    q.push({ id: uid(), type, pid: this.pid, at: new Date().toISOString(), ...data });
    store.set('vrtb_outbox', q.slice(-200));
    return this.flush();
  },
  flush() {
    if (!this.on) return Promise.resolve(false);
    if (this.busy) return this.busy.then(() => this.flush());
    this.busy = (async () => {
      let q = this.outbox();
      while (q.length) {
        const batch = q.slice(0, 10);
        try {
          const r = await fetch(CFG.endpoint, { method: 'POST', body: JSON.stringify({ records: batch }), keepalive: true });
          const j = await r.json();
          if (!j || !j.ok) throw new Error((j && j.error) || 'ditolak');
        } catch (e) { return false; }
        const sent = new Set(batch.map((b) => b.id));
        q = this.outbox().filter((b) => !sent.has(b.id)); store.set('vrtb_outbox', q);
      }
      return true;
    })().finally(() => { this.busy = null; });
    return this.busy;
  },
  // tebus voucher: pelayan semak rekod pemain ini, kemudian beri kod dari Google Sheet
  async claim(tier) {
    if (!this.on) return { ok: false, error: 'pratonton' };
    if (!(await this.flush())) return { ok: false, error: 'talian' };
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = setTimeout(() => ctl && ctl.abort(), 20000);
    try {
      const r = await fetch(CFG.endpoint, { method: 'POST', body: JSON.stringify({ claim: { pid: this.pid, tier } }), ...(ctl ? { signal: ctl.signal } : {}) });
      return await r.json();
    } catch (e) { return { ok: false, error: 'talian' }; } finally { clearTimeout(tm); }
  },
};

// ============================================================
// Pembina sprite piksel (dengan garis luar automatik)
// ============================================================
class PG {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); this.ox = 0; this.oy = 0; }
  px(x, y, c) { x = Math.round(x + this.ox); y = Math.round(y + this.oy); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
  hline(x0, x1, y, c) { for (let x = x0; x <= x1; x++) this.px(x, y, c); }
  vline(x, y0, y1, c) { for (let y = y0; y <= y1; y++) this.px(x, y, c); }
  ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x - cx) / (rx + 0.5), dy = (y - cy) / (ry + 0.5);
        if (dx * dx + dy * dy <= 1) this.px(x, y, c);
      }
  }
  circ(cx, cy, r, c) { this.ell(cx, cy, r, r, c); }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  poly(pts, c) {
    let minY = Infinity, maxY = -Infinity;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [], yc = y + 0.5;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.px(x, y, c);
    }
  }
  outline(c) {
    const s = this.d.slice(), w = this.w, h = this.h;
    const n = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (s[y * w + x]) continue;
      if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) this.d[y * w + x] = c;
    }
  }
  canvas() {
    const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
    const g = cv.getContext('2d'); const id = g.createImageData(this.w, this.h);
    for (let i = 0; i < this.d.length; i++) {
      const c = this.d[i]; if (!c) continue;
      const [r, gg, b] = hex2rgb(c); id.data[i * 4] = r; id.data[i * 4 + 1] = gg; id.data[i * 4 + 2] = b; id.data[i * 4 + 3] = 255;
    }
    g.putImageData(id, 0, 0); return cv;
  }
}
function sprite(w, h, fn, outline = PAL.ink) { const g = new PG(w, h); g.ox = 1; g.oy = 1; fn(g); if (outline) g.outline(outline); return g.canvas(); }

// ---------------- Watak & vespa (shading berlapis gaya arked) ----------------
const MS = {
  creamD: '#a8916a', redD: '#6e1626', tealD: '#155a57', skinD: '#7a4a30', metalH: '#eef2f8', tyreH: '#4d475c',
  songketS: '#1d4a2b', boxH: '#f2a75e', boxD: '#7a3f17', scarf: '#ffd447', scarfS: '#d18b16', lens: '#8fe0ff', lensD: '#2f6f9a',
  strap: '#5a3a2a', mouth: '#7a2030', teeth: '#ffffff', sweat: '#9fdcff', pantsS: '#2a2d52', pantsH: '#555b94', shoeH: '#4a4058',
};
function drawRider(g, ox = 0, oy = 0, pose = 'ride', f = 0, mood = 'ride', rain = false) {
  // busana Melayu: songkok, baju Melayu cekak musang sedondon hijau zamrud, samping songket hitam-emas, capal
  const P = PAL, X = (x) => x + ox, Y = (y) => y + oy;
  const SAMP = '#2a2230', SAMPS = '#141018', SAMPH = '#5a4a3a', CAPAL = '#7a4a22', SONG = '#1a1626', SONGH = '#3e3856', HAIR = '#2b2033';
  const RR = rain ? '#0f6b3c' : RAYA.red, RH = rain ? '#25935a' : RAYA.redH, RS = rain ? '#08462a' : RAYA.redS, RD = rain ? '#042b19' : RAYA.redD;   // kain basah lebih gelap
  if (pose === 'ride') {
    // seluar sedondon (warna sama dengan baju)
    g.rect(X(14), Y(20), 9, 3, RR); g.hline(X(14), X(22), Y(22), RS);
    g.rect(X(21), Y(22), 3, 5, RR); g.vline(X(23), Y(22), Y(26), RS);
    // capal kulit
    g.rect(X(20), Y(26), 6, 1, P.skin); g.px(X(25), Y(26), P.skinS);
    g.rect(X(19), Y(27), 8, 1, CAPAL); g.px(X(22), Y(26), CAPAL); g.px(X(26), Y(27), '#4a2a12');
    // samping songket labuh (pinggang ke lutut) + hujung berkibar
    g.rect(X(11), Y(16), 12, 6, SAMP); g.hline(X(11), X(22), Y(21), SAMPS); g.vline(X(22), Y(17), Y(21), SAMPS);
    g.hline(X(11), X(22), Y(16), P.gold); g.hline(X(12), X(21), Y(20), P.goldS);
    for (const [x, y] of [[13, 18], [16, 18], [19, 18], [14, 19], [17, 19], [20, 19], [12, 17], [21, 17]]) g.px(X(x), Y(y), (x + y) % 2 ? P.gold : SAMPH);
    const flap = f ? [[10, 17], [9, 18], [8, 18], [9, 19], [8, 20]] : [[10, 17], [9, 17], [8, 18], [9, 19], [9, 20]];
    for (const [x, y] of flap) g.px(X(x), Y(y), SAMP);
    g.px(X(f ? 7 : 8), Y(19), P.gold);
  } else {
    g.rect(X(8), Y(20), 3, 6, RR); g.vline(X(10), Y(20), Y(25), RS); g.rect(X(14), Y(19), 7, 3, RR); g.hline(X(14), X(20), Y(21), RS);
    g.rect(X(6), Y(26), 5, 2, CAPAL); g.rect(X(7), Y(25), 3, 1, P.skin); g.rect(X(20), Y(17), 2, 4, CAPAL);
    g.rect(X(10), Y(16), 11, 5, SAMP); g.hline(X(10), X(20), Y(16), P.gold); g.hline(X(10), X(20), Y(20), SAMPS);
    for (const [x, y] of [[12, 18], [15, 18], [18, 18], [13, 19], [16, 19]]) g.px(X(x), Y(y), P.gold);
  }
  // baju Melayu (3 tona) + cekak musang & butang emas
  g.rect(X(12), Y(8), 8, 9, RR);
  g.rect(X(12), Y(9), 2, 7, RH); g.vline(X(19), Y(9), Y(15), RS); g.hline(X(13), X(19), Y(15), RS); g.px(X(19), Y(15), RD);
  g.rect(X(15), Y(7), 3, 2, RR); g.hline(X(15), X(17), Y(7), RS);             // kolar cekak musang
  g.px(X(16), Y(9), P.gold); g.px(X(16), Y(11), P.gold); g.px(X(16), Y(13), P.gold);   // butang
  if (pose === 'ride') {
    g.rect(X(18), Y(10), 9, 3, RR); g.hline(X(18), X(25), Y(10), RH); g.hline(X(18), X(26), Y(12), RS);
    g.rect(X(26), Y(9), 3, 4, P.skin); g.vline(X(28), Y(9), Y(12), P.skinS);
  } else {
    g.rect(X(18), Y(4), 3, 7, RR); g.vline(X(20), Y(4), Y(10), RS); g.rect(X(18), Y(1), 3, 3, P.skin);
    g.rect(X(7), Y(10), 6, 3, RR); g.hline(X(7), X(12), Y(12), RS); g.rect(X(4), Y(10), 3, 3, P.skin);
  }
  // kepala besar
  g.ell(X(17), Y(4), 4.4, 3.8, P.skin);
  g.vline(X(21), Y(4), Y(7), P.skinS); g.hline(X(17), X(20), Y(8), P.skinS);
  // rambut di bawah songkok + telinga
  g.rect(X(13), Y(2), 3, 2, HAIR); g.px(X(13), Y(4), HAIR); g.px(X(16), Y(2), HAIR);
  g.px(X(15), Y(5), P.skinS); g.px(X(15), Y(4), P.skin);
  // songkok baldu hitam
  g.rect(X(12), Y(-2), 9, 4, SONG); g.hline(X(12), X(20), Y(-2), SONGH); g.px(X(13), Y(-1), SONGH); g.px(X(14), Y(-1), '#56507a');
  g.hline(X(12), X(20), Y(1), '#0e0b16'); g.px(X(20), Y(0), '#0e0b16');
  // muka
  g.rect(X(18), Y(3), 3, 5, P.skin);
  // semua watak tanpa mata, hidung & mulut (permintaan The Baker): perasaan ditunjuk dengan gerak badan
  if (mood === 'hurt' || pose !== 'ride') { g.px(X(10), Y(1), MS.sweat); g.px(X(10), Y(2), MS.sweat); g.px(X(9), Y(2), MS.sweat); }
  if (rain) {
    // basah lencun: rambut melekat di dahi & pipi, kain berkilat, air di muka
    const W1 = '#d8f1ff', W2 = '#8fcdf0';
    for (const [x, y] of [[17, 2], [18, 2], [20, 2], [16, 3], [16, 4], [14, 5], [13, 5], [13, 6], [14, 6], [13, 7]]) g.px(X(x), Y(y), HAIR);
    g.px(X(15), Y(-1), W1); g.px(X(16), Y(-1), W2); g.px(X(19), Y(0), W2);            // songkok berkilat
    g.px(X(20), Y(8), W1);                                                          // air di dagu
    if (pose === 'ride') {
      g.vline(X(14), Y(9), Y(12), '#8fd8ae'); g.px(X(14), Y(9), W1); g.px(X(17), Y(12), W2); g.px(X(18), Y(14), W1);
      g.px(X(21), Y(10), W1); g.px(X(24), Y(10), W1); g.hline(X(19), X(25), Y(12), RD);
      g.px(X(14), Y(17), W2); g.px(X(18), Y(17), W2); g.px(X(21), Y(23), W2);
    }
  }
}
const LOGO_W = new Image(); LOGO_W.src = 'assets/thebaker-logo-white.png';
const HAT_W = document.createElement('canvas');              // ikon topi chef putih daripada logo sebenar
function drawBoxLogo(c, x, y, k = 1) {                       // x,y = penjuru kiri atas peti dalam piksel sprite
  if (!LOGO_W.complete || !LOGO_W.naturalWidth) return;
  const sm = c.imageSmoothingEnabled, q = c.imageSmoothingQuality; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  if (!HAT_W.width || HAT_W.width === 300) { HAT_W.width = 160; HAT_W.height = 118; HAT_W.getContext('2d').drawImage(LOGO_W, 0, 0, 160, 118, 0, 0, 160, 118); }
  c.drawImage(HAT_W, x + 4.2 * k, y + 4.4 * k, 8.2 * k, 5.8 * k);
  c.drawImage(LOGO_W, 166, 0, 474, 118, x + 1.5 * k, y + 10.3 * k, 14 * k, 3.5 * k);
  c.imageSmoothingEnabled = sm; c.imageSmoothingQuality = q;
}
function drawVespa(g, f, withRider, mood = 'ride', rain = false) {
  const P = { ...PAL, cream: '#dc1420', creamS: '#9c0c17', creamH: '#ff6a62' }, CR = '#fff3dc', CRS = '#d9c096';   // badan merah, jalur krim
  const wheel = (cx, cy) => {
    g.circ(cx, cy, 4.6, P.tyre);
    for (let k = 0; k < 4; k++) { const a = f * 0.4 + k * Math.PI / 2; g.px(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, MS.tyreH); }
    g.px(cx - 3, cy - 3, MS.tyreH);
    g.circ(cx, cy, 2.4, P.metal); g.circ(cx - 0.5, cy - 0.5, 1.5, P.hub); g.px(cx - 1, cy - 1, MS.metalH); g.px(cx, cy, P.metalD);
  };
  wheel(10, 31); wheel(33, 31);
  // ekzos krom
  g.rect(0, 28, 7, 3, P.metal); g.hline(0, 6, 28, MS.metalH); g.hline(0, 6, 30, P.metalD); g.px(0, 29, P.ink);
  // badan belakang: 3 tona + kilat
  g.ell(12, 25, 10.5, 5.5, '#6a0710');
  g.ell(12, 24.4, 10, 5, P.creamS);
  g.ell(11.4, 23.6, 9, 4.2, P.cream);
  g.ell(9, 21.8, 4.6, 1.5, P.creamH); g.px(6, 21, P.white); g.px(7, 21, P.white);
  for (let x = 4; x <= 20; x++) if (x % 2) g.px(x, 28, '#6a0710');     // dither bawah
  g.hline(15, 19, 23, '#6a0710'); g.hline(15, 19, 25, '#6a0710');        // gril angin
  g.hline(3, 21, 25, CR); g.hline(4, 20, 26, CRS);
  for (const [x, y] of [[5, 27], [8, 28], [17, 28]]) g.px(x, y, P.dirtS); // percikan lumpur
  // lantai kaki bergetah
  g.rect(19, 27, 10, 2, P.creamS); for (const x of [20, 23, 26]) g.px(x, 27, P.metalD);
  // perisai kaki depan
  g.poly([[27, 30], [32, 30], [35, 13], [31, 12], [28, 20]], P.cream);
  g.line(34, 14, 32, 29, P.creamS); g.line(33, 16, 31.5, 29, P.creamS);
  g.line(30, 14, 28, 27, CR); g.line(31, 14, 29, 28, P.creamH);
  // fender depan
  g.ell(33, 26.5, 5.5, 2, P.cream); g.hline(30, 36, 25, CR); g.px(37, 27, P.creamS); g.px(36, 28, P.creamS);
  // kepala, lampu krom & hon
  g.rect(30, 9, 7, 3, P.cream); g.hline(30, 36, 9, CR); g.hline(31, 36, 11, P.creamS);
  g.rect(37, 8, 3, 4, P.metal); g.rect(38, 9, 2, 2, P.lamp); g.px(38, 9, P.white); g.px(39, 11, P.metalD);
  g.rect(33, 13, 2, 2, P.metal); g.px(33, 13, MS.metalH);
  g.px(28, 10, P.tyre); g.px(29, 10, P.tyre); g.px(28, 11, P.tyre);
  g.vline(31, 6, 8, P.metal); g.rect(30, 4, 3, 2, MS.metalH); g.px(32, 5, P.metalD);
  // tempat duduk berjahit
  g.rect(5, 18, 13, 2, P.seat); g.hline(6, 16, 18, P.seatH); for (let x = 6; x < 17; x += 3) g.px(x, 19, P.seatH);
  // rak krom & peti kurier merah The Baker (logo penuh ditindih dalam drawBoxLogo)
  g.hline(-6, 10, 17, P.metal); for (let x = -6; x <= 10; x += 3) g.px(x, 17, MS.metalH);
  g.rect(-6, 2, 17, 15, BRAND.red); g.rect(-6, 2, 17, 3, '#f5303a'); g.hline(-6, 10, 2, BRAND.redH); g.hline(-6, 10, 5, CR);
  g.vline(-6, 6, 15, BRAND.redH); g.vline(10, 3, 16, BRAND.redS); g.hline(-6, 10, 16, BRAND.redD); g.hline(-5, 9, 15, BRAND.redS);
  g.rect(1, 1, 3, 1, P.metal);
  if (withRider) drawRider(g, 0, 0, 'ride', f, mood, rain);
}

// ---------------- Tayar bergolek pengejar ----------------
function drawTayar(g, f) {                                  // tayar lori terlepas, bergolek dari belakang
  const cx = 13, cy = 13;
  g.circ(cx, cy, 11, PAL.tyre); g.circ(cx - 0.6, cy - 0.6, 9.6, '#3a3546'); g.circ(cx, cy, 7, PAL.tyre);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + f * 0.26; g.px(cx + Math.cos(a) * 10.4, cy + Math.sin(a) * 10.4, '#5a546c'); g.px(cx + Math.cos(a) * 9.4, cy + Math.sin(a) * 9.4, '#17131f'); }
  g.circ(cx, cy, 5.6, RAYA.red); g.circ(cx - 0.4, cy - 0.4, 4.4, RAYA.redH); g.circ(cx, cy, 3.8, RAYA.red);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + f * 0.7; g.px(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, RAYA.redD); }
  g.circ(cx, cy, 1.4, PAL.hub); g.px(cx - 6, cy - 7, '#8a84a0'); g.px(cx - 7, cy - 6, '#8a84a0');
}

// ---------------- Kesan khas: asap, debu, letupan, serpihan ----------------
const PUFF_COL = {
  smoke: ['#ffffff', '#d9dce8', '#a4a9bd', '#6f748c'],
  dust: ['#f3e2bf', '#d9c08f', '#b39566', '#7d6646'],
  dark: ['#8a8798', '#5d5a6c', '#403d4e', '#26232f'],
};
function drawPuff(g, k, col) {
  const C = PUFF_COL[col], r = 2 + k * 1.6, c = 11;
  const blobs = [[0, 0, 1], [-0.7, 0.3, 0.7], [0.7, 0.35, 0.75], [0.1, -0.55, 0.65]];
  for (const [dx, dy, s] of blobs) g.circ(c + dx * r, c + dy * r, r * s + 0.5, C[2]);
  for (const [dx, dy, s] of blobs) g.circ(c + dx * r - 0.6, c + dy * r - 0.7, r * s - 0.3, C[1]);
  for (const [dx, dy, s] of blobs) if (r * s > 2.2) g.circ(c + dx * r - 1.2, c + dy * r - 1.3, r * s * 0.45, C[0]);
}
function drawExplo(g, k) {
  const c = 15;
  if (k === 0) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.line(c, c, c + Math.cos(a) * 7, c + Math.sin(a) * 7, '#fff6b0'); } g.circ(c, c, 3.5, '#ffffff'); return; }
  const r = [0, 7, 10, 12, 12][k];
  const outer = ['', '#ff9a2a', '#ff6a1f', '#c8381f', '#5d5a6c'][k], mid = ['', '#ffd447', '#ff9a2a', '#ff6a1f', '#8a8798'][k], core = ['', '#fff6b0', '#ffd447', '#ff9a2a', '#a4a9bd'][k];
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + k; g.circ(c + Math.cos(a) * r * 0.45, c + Math.sin(a) * r * 0.45, r * 0.55, outer); }
  g.circ(c, c, r * 0.75, mid); g.circ(c - 1, c - 1, r * 0.42, core);
  if (k >= 2) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; g.px(c + Math.cos(a) * (r + 1.5), c + Math.sin(a) * (r + 1.5), k >= 3 ? '#5d5a6c' : '#ffd447'); }
}

function drawChip(g, col) { g.poly([[0, 2], [3, 0], [5, 2], [3, 4]], col); g.px(2, 1, '#ffffff'); }
function drawBolt(g) { g.rect(0, 0, 3, 3, PAL.metal); g.px(1, 1, MS.metalH); g.px(2, 2, PAL.metalD); }

// ---------------- Hiasan kampung tambahan ----------------
function drawJemuran(g) {
  g.vline(0, 4, 26, PAL.woodS); g.vline(1, 4, 26, PAL.wood); g.vline(38, 4, 26, PAL.woodS); g.vline(39, 4, 26, PAL.wood);
  g.line(1, 5, 20, 7, '#d8d0c0'); g.line(20, 7, 38, 5, '#d8d0c0');
  const cloth = (x, w, h, a, b) => { g.rect(x, 7, w, h, a); for (let yy = 8; yy < 7 + h; yy += 2) for (let xx = x; xx < x + w; xx += 2) g.px(xx + ((yy / 2) % 2), yy, b); g.hline(x, x + w - 1, 7 + h - 1, b); };
  cloth(4, 7, 11, '#d94f6e', '#f2c14e');   // batik merah
  cloth(13, 6, 9, '#3a6fc0', '#ffffff');   // kain pelekat biru
  cloth(22, 8, 12, '#2c6a3f', '#f2c14e');  // songket hijau
  cloth(32, 4, 7, '#f6f2e4', '#c9c2b0');   // baju putih
}
function drawTempayan(g) {
  g.ell(7, 9, 6.5, 6, '#a0522d'); g.ell(6, 8, 5, 4.6, '#c8683a'); g.ell(4.5, 6.5, 1.8, 1.6, '#e8925a');
  g.rect(3, 1, 9, 2, '#8a4524'); g.hline(4, 10, 1, '#c8683a');
  g.hline(2, 12, 10, '#7a3f1d'); for (let x = 3; x < 12; x += 2) g.px(x, 11, '#e8925a');
  g.ell(7, 15.5, 5, 1, '#5a3a2a');
}
function drawFgGrass(g) {
  const C = ['#1f4d26', '#2c6a33', '#3b8a3e'];
  for (let i = 0; i < 9; i++) { const x = 3 + i * 2.6, h = 14 + ((i * 7) % 9), lean = (i % 3) - 1; g.line(x, 30, x + lean * 3, 30 - h, C[i % 3]); g.line(x + 1, 30, x + 1 + lean * 3, 31 - h, C[(i + 1) % 3]); }
  g.ell(13, 29, 12, 2.5, '#1a3f20');
}
function drawFgRock(g) { g.ell(10, 9, 9.5, 6, '#3d3b4c'); g.ell(8.5, 7.5, 7.5, 4.5, '#5a586c'); g.ell(6.5, 6, 3, 1.6, '#7c7a90'); g.hline(2, 18, 14, '#24222e'); }
function drawFgPost(g) {
  g.rect(2, 0, 5, 34, '#5a3a2a'); g.vline(2, 0, 33, '#7a5232'); g.vline(6, 0, 33, '#3d2618');
  g.hline(1, 7, 0, '#8a6038'); for (const y of [8, 19, 27]) g.px(4, y, '#3d2618');
  g.line(7, 6, 18, 9, '#a8a8b8'); g.line(7, 16, 18, 19, '#a8a8b8');   // dawai pagar
}

// ---------------- Rumah kampung ----------------
const HOUSE_VARIANTS = [
  { wall: ['#b06a3c', '#8a4f2a', '#cf8b55'], roof: ['#8a3b2a', '#64281d'], shut: '#2f7a5a' },
  { wall: ['#6fa3c7', '#4f7fa3', '#9ac6e3'], roof: ['#9aa4ae', '#6d7782'], shut: '#d9533f' },
  { wall: ['#86b874', '#5f9353', '#acd79a'], roof: ['#a0452e', '#742f20'], shut: '#f0c24a' },
  { wall: ['#e3cf9c', '#bda672', '#f5e6bd'], roof: ['#7a5c3a', '#5a422a'], shut: '#3a6fc0' },
];
function drawHouse(g, v) {
  const P = PAL, V = HOUSE_VARIANTS[v];
  // tiang
  for (const x of [5, 19, 52, 67]) { g.rect(x, 52, 3, 17, P.woodS); g.vline(x, 52, 68, P.wood); }
  g.rect(2, 49, 74, 4, P.woodS); g.hline(2, 75, 49, P.wood);
  // dinding papan
  g.rect(4, 28, 70, 21, V.wall[0]);
  for (let x = 6; x < 74; x += 4) g.vline(x, 31, 48, V.wall[1]);
  g.rect(4, 28, 70, 3, V.wall[2]);
  for (let x = 6; x < 73; x += 3) g.px(x, 29, V.wall[1]);            // ukiran kerawang
  // tingkap
  const win = (x) => {
    g.rect(x, 34, 11, 11, P.woodS); g.rect(x + 1, 35, 9, 9, '#3a2418');
    g.vline(x + 5, 35, 43, P.woodS); g.hline(x + 1, x + 9, 39, P.woodS);
    g.rect(x - 4, 34, 4, 11, V.shut); g.rect(x + 11, 34, 4, 11, V.shut);
    g.vline(x - 2, 35, 43, P.ink); g.vline(x + 13, 35, 43, P.ink);
  };
  win(11); win(56);
  // pintu
  g.rect(33, 32, 12, 17, P.woodS); g.rect(34, 33, 10, 16, '#7a4a2a');
  g.vline(38, 33, 48, P.woodS); g.vline(39, 33, 48, P.woodS);
  g.px(36, 41, P.gold); g.px(41, 41, P.gold);
  // tangga
  for (let i = 0; i < 4; i++) g.rect(32, 53 + i * 4, 14, 2, i % 2 ? P.wood : P.woodH);
  g.vline(31, 50, 68, P.woodS); g.vline(46, 50, 68, P.woodS);
  // bumbung
  g.poly([[-1, 29], [79, 29], [66, 8], [12, 8]], V.roof[0]);
  for (let y = 11; y < 29; y += 3) g.hline(Math.round(12 - (y - 8) * 0.62), Math.round(66 + (y - 8) * 0.62), y, V.roof[1]);
  g.hline(0, 78, 28, V.roof[1]);
  // tebar layar (gable berukir)
  g.poly([[27, 9], [51, 9], [39, -1]], P.woodH);
  for (const dx of [-8, -4, 0, 4, 8]) g.line(39, 1, 39 + dx, 8, P.wood);
  g.hline(28, 50, 9, P.woodS);
}
function drawHouseFar(g) {
  g.rect(3, 10, 20, 8, '#9a6a4a'); g.rect(4, 18, 2, 3, '#6e4a35'); g.rect(20, 18, 2, 3, '#6e4a35');
  g.rect(6, 12, 3, 3, '#3a2418'); g.rect(16, 12, 3, 3, '#3a2418');
  g.poly([[0, 11], [26, 11], [21, 2], [5, 2]], '#7a3b2a');
}

// ---------------- Pokok ----------------
function drawPalm(g) {
  const P = PAL;
  // batang melengkung
  for (let y = 86; y > 18; y--) {
    const t = (86 - y) / 68, x = 20 + Math.sin(t * 1.6) * 6;
    g.rect(x, y, 4, 1, (y % 5 === 0) ? P.trunkS : P.trunk);
    g.px(x + 3, y, P.trunkS);
  }
  const cx = 26, cy = 17;
  const frond = (ang, len, droop) => {
    let px = cx, py = cy;
    for (let i = 0; i < len; i++) {
      const t = i / len, a = ang + droop * t * t;
      px += Math.cos(a); py += Math.sin(a);
      g.px(px, py, P.leaf); g.px(px, py + 1, P.leafS);
      if (i > 2 && i % 2 === 0) { g.px(px + Math.cos(a + 1.4) * 2, py + Math.sin(a + 1.4) * 2 + 1, P.leaf); g.px(px + Math.cos(a - 1.4) * 2, py + Math.sin(a - 1.4) * 2 + 1, P.leafS); }
    }
  };
  frond(Math.PI, 20, -1.1); frond(Math.PI * 0.82, 18, -0.9); frond(-Math.PI * 0.75, 14, -0.6);
  frond(0, 19, 1.1); frond(Math.PI * 0.16, 17, 0.9); frond(-Math.PI * 0.25, 15, 0.6); frond(-Math.PI / 2, 9, 0.4);
  g.circ(24, 19, 2, PAL.coconutG); g.circ(28, 19, 2, PAL.coconut); g.circ(26, 21, 2, PAL.coconutG);
}
function drawBanana(g) {
  const P = PAL;
  g.rect(13, 22, 4, 22, '#7aa33e'); g.vline(13, 22, 43, '#55782a');
  const leaf = (pts) => g.poly(pts, P.leafH);
  leaf([[15, 23], [2, 14], [0, 18], [10, 25]]); leaf([[15, 22], [28, 12], [29, 17], [18, 25]]);
  leaf([[15, 22], [9, 3], [13, 2], [17, 20]]); leaf([[15, 22], [22, 4], [25, 6], [17, 22]]);
  g.line(15, 23, 2, 15, P.leafS); g.line(15, 22, 28, 13, P.leafS); g.line(15, 22, 10, 3, P.leafS); g.line(16, 22, 23, 5, P.leafS);
  g.rect(16, 26, 4, 6, '#d6c34a'); g.px(18, 32, '#8a3b2a');
}
function drawBush(g) {
  g.ell(6, 8, 6, 4, PAL.grassS); g.ell(14, 7, 7, 5, PAL.grass); g.ell(20, 9, 4, 3, PAL.grassS);
  g.px(11, 5, PAL.grassH); g.px(16, 4, PAL.grassH); g.px(13, 6, '#ff8fb0'); g.px(18, 7, '#ffe066');
}

// ---------------- Halangan ----------------
function drawRock(g) { g.ell(8, 7, 7.5, 4.5, PAL.rockS); g.ell(7, 6, 6.5, 3.8, PAL.rock); g.hline(4, 8, 3, PAL.rockH); g.px(10, 5, PAL.rockH); g.px(12, 8, PAL.rockS); }
function drawDung(g) { g.ell(7, 5.5, 6, 2, PAL.dungS); g.ell(7, 4, 4.5, 1.6, PAL.dung); g.ell(7, 2.5, 2.6, 1.2, PAL.dungH); g.px(7, 1, PAL.dungH); }
function drawCoconut(g) { g.circ(5, 5, 4.6, PAL.coconut); g.px(3, 3, PAL.coconutH); g.px(4, 2, PAL.coconutH); g.hline(3, 7, 1, PAL.coconutG); g.px(6, 6, PAL.ink); g.px(4, 7, PAL.ink); }
function drawWarn(g) {
  g.poly([[6.5, -0.5], [13.5, 12], [-0.5, 12]], PAL.warnY);
  g.hline(1, 12, 11, PAL.warnS);
  g.vline(6, 4, 7, PAL.ink); g.vline(7, 4, 7, PAL.ink); g.rect(6, 9, 2, 1, PAL.ink);
}

// ---------------- Kuih raya & item ----------------
function drawSemperit(g) {
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.circ(4.5 + Math.cos(a) * 3, 4.5 + Math.sin(a) * 3, 1.5, '#f2cf86'); }
  g.circ(4.5, 4.5, 2.5, '#f6dc9e'); g.circ(4.5, 4.5, 1, '#e23b4a'); g.px(4, 4, '#ff9aa0');
}
function drawTart(g) {
  g.circ(4.5, 4.5, 4.5, '#e3a957'); g.circ(4.5, 4.5, 3, '#f4c271'); g.circ(4.5, 4.5, 2, '#f08a24');
  g.px(4, 3, '#ffc070'); g.hline(3, 6, 1, '#f9d79a');
}
function drawBangkit(g) {
  g.poly([[4, -0.5], [5.5, 3], [8.5, 3], [6, 5], [7, 8.5], [4, 6.5], [1, 8.5], [2, 5], [-0.5, 3], [2.5, 3]], '#fbf3e4');
  g.px(4, 4, '#f08aa0');
}
function drawKekLapis(g) {
  g.rect(0, 0, 10, 8, '#7a3e1e');
  for (let y = 1; y < 8; y += 2) g.hline(0, 9, y, '#f2c14e');
  g.hline(0, 9, 0, '#5a2a12');
}
function drawJar(g) {
  g.rect(3, 0, 7, 3, PAL.lid); g.hline(3, 9, 2, PAL.lidS);
  g.rect(1, 3, 11, 12, PAL.jar); g.vline(1, 4, 14, PAL.jarS); g.vline(11, 4, 14, PAL.jarS); g.hline(2, 10, 14, PAL.jarS);
  for (const [x, y, c] of [[3, 11, '#f2cf86'], [6, 12, '#f4c271'], [9, 11, '#f2cf86'], [4, 8, '#f4c271'], [7, 9, '#fbf3e4'], [5, 5, '#f2cf86'], [8, 6, '#f4c271']]) { g.rect(x, y, 2, 2, c); }
  g.vline(3, 4, 7, PAL.white);
  g.rect(3, 6, 7, 4, BRAND.white); g.hline(3, 9, 9, '#e8d8d0'); g.rect(5, 7, 3, 1, RAYA.red); g.px(6, 8, RAYA.red);
}
function drawKetupat(g) {
  g.poly([[6, -0.5], [12.5, 6], [6, 12.5], [-0.5, 6]], PAL.ketG);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if ((i + j) % 4 === 0 && Math.abs(i - 6) + Math.abs(j - 6) < 6) g.px(i, j, PAL.ketY);
  g.line(6, 0, 12, 6, PAL.ketGS); g.line(6, 12, 12, 6, PAL.ketGS);
  g.line(7, -1, 9, -4, PAL.ketG); g.line(5, -1, 4, -4, PAL.ketG);
}
function drawGift(g) {
  g.rect(0, 2, 8, 6, RAYA.red); g.rect(0, 6, 8, 2, RAYA.redS);
  g.vline(3, 2, 7, BRAND.white); g.vline(4, 2, 7, BRAND.white); g.hline(0, 7, 4, BRAND.white);
  g.px(2, 1, BRAND.white); g.px(5, 1, BRAND.white); g.px(1, 0, BRAND.white); g.px(6, 0, BRAND.white);
}
function drawPelita(g) {
  g.rect(2, 4, 3, 17, PAL.bamboo); g.vline(4, 4, 20, PAL.bambooS);
  g.hline(2, 4, 9, PAL.bambooS); g.hline(2, 4, 15, PAL.bambooS);
  g.rect(1, 2, 5, 3, '#6b4b2a'); g.px(3, 1, '#3a2a1a');
}
function drawCloud(g, w) {
  const big = w > 30;
  if (big) { g.ell(10, 10, 9, 4, '#e6eefc'); g.ell(20, 7, 10, 6, '#ffffff'); g.ell(30, 10, 7, 4, '#ffffff'); g.hline(4, 34, 13, '#d3defa'); }
  else { g.ell(8, 7, 7, 3.5, '#ffffff'); g.ell(17, 5, 7, 4.5, '#ffffff'); g.hline(3, 22, 9, '#d3defa'); }
}
function drawOrangJerami(g) {                                             // orang-orang jerami di sawah: caping, baju lusuh, tangan mendepa; tanpa muka
  const J = '#e8c25a', JS = '#b98a2c', B = '#3f7fb0', BS = '#2c5d86';
  g.vline(10, 8, 25, '#7a5230');                                           // tiang
  g.hline(1, 19, 11, '#7a5230');                                           // palang tangan
  g.rect(3, 10, 15, 3, B); g.hline(3, 17, 12, BS);                         // lengan baju
  g.rect(7, 10, 7, 9, B); g.vline(13, 11, 18, BS); g.px(9, 15, '#f2d48a'); g.rect(8, 16, 2, 2, '#d9734a');   // badan & tampal
  g.hline(7, 13, 14, '#f2d48a');                                           // tali pinggang jerami
  for (const [x, y] of [[0, 10], [0, 12], [1, 13], [2, 11], [18, 11], [19, 13], [20, 10], [20, 12]]) g.px(x, y, J);        // jerami di tangan
  for (const x of [7, 9, 11, 13]) g.vline(x, 19, x % 4 === 1 ? 21 : 20, x % 4 === 1 ? JS : J);                              // jerami di bawah baju
  g.rect(8, 5, 5, 5, J); g.vline(12, 5, 9, JS);                            // kepala jerami
  g.hline(4, 16, 5, JS); g.hline(5, 15, 4, '#d9a94a'); g.hline(7, 13, 3, '#e8bd62'); g.hline(8, 12, 2, '#e8bd62'); g.hline(9, 11, 1, '#f2d48a');   // caping
}
function drawSign(g) {
  g.rect(9, 10, 2, 24, PAL.woodS); g.vline(9, 10, 33, PAL.wood);
  g.rect(0, 0, 21, 12, RAYA.redS); g.rect(1, 1, 19, 10, RAYA.red); g.hline(1, 19, 1, RAYA.redH);
}
function drawAwas(g) {
  g.rect(9, 12, 2, 22, PAL.woodS);
  g.rect(0, 0, 21, 14, PAL.warnY); g.rect(1, 1, 19, 12, '#ffe066');
  g.hline(1, 19, 12, PAL.warnS);
}

// ---------------- Kampung B: rumah tiang tinggi gaya Kutai (Perak) — dinding kelarai, bumbung limas nipah ----------------
const KUTAI_VARIANTS = [
  { roof: ['#8a7a4a', '#6e5f36', '#5a4a2a'], weave: ['#d9b97a', '#b8955a'] },
  { roof: ['#7a6a3e', '#5e5030', '#4a3c22'], weave: ['#cfae6e', '#a8854c'] },
  { roof: ['#93844f', '#74653a', '#a8322e'], weave: ['#e0c486', '#bf9c60'] },
  { roof: ['#6e6440', '#544a2c', '#3e3420'], weave: ['#d4b072', '#b08a50'] },
];
function drawKutai(g, v) {
  const P = PAL, V = KUTAI_VARIANTS[v];
  // tiang tinggi + palang silang (tahan banjir)
  for (const x of [5, 23, 52, 70]) { g.rect(x, 50, 3, 19, P.woodS); g.vline(x, 50, 68, P.wood); }
  g.line(8, 54, 22, 66, P.woodS); g.line(22, 54, 8, 66, P.woodS); g.line(55, 54, 69, 66, P.woodS); g.line(69, 54, 55, 66, P.woodS);
  g.rect(2, 48, 76, 3, P.woodS); g.hline(2, 77, 48, P.wood);
  // dinding kelarai (anyaman buluh)
  for (let y = 29; y < 48; y++) for (let x = 5; x < 77; x++) g.px(x, y, (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2)) ? V.weave[0] : V.weave[1]);
  for (const x of [5, 30, 51, 76]) g.vline(x, 28, 47, P.woodS);
  g.hline(5, 76, 28, P.woodS); g.hline(5, 76, 47, P.woodS);
  const win = (x) => { g.rect(x, 35, 11, 10, P.woodS); g.rect(x + 1, 36, 9, 8, '#2a1810'); g.rect(x - 4, 35, 4, 10, P.wood); g.vline(x - 2, 36, 43, P.woodS); g.px(x + 2, 37, '#4a3020'); };
  win(11); win(56);
  g.rect(35, 33, 11, 15, P.woodS); g.rect(36, 34, 9, 14, '#7a4a2a'); g.vline(40, 34, 47, P.woodS); g.px(38, 41, P.gold);
  // tangga kayu
  g.vline(34, 49, 68, P.woodS); g.vline(46, 49, 68, P.woodS);
  for (let i = 0; i < 5; i++) g.hline(35, 45, 52 + i * 4, i % 2 ? P.wood : P.woodH);
  // bumbung limas curam beratap nipah
  g.poly([[-1, 30], [81, 30], [64, 3], [16, 3]], V.roof[0]);
  for (let y = 7; y < 30; y += 3) g.hline(Math.round(16 - (y - 3) * 0.63), Math.round(64 + (y - 3) * 0.63), y, V.roof[1]);
  for (let x = 0; x < 81; x += 2) g.px(x, 30 + (x % 4 === 0 ? 1 : 0), V.roof[1]);   // jumbai nipah
  g.hline(16, 64, 3, V.roof[2]); g.hline(18, 62, 2, V.roof[2]);
}

// ---------------- Rumah Tok: Rumah Melaka (tangga berjubin warna-warni) ----------------
function drawOpahHouse(g) {
  const P = PAL, TILE = ['#3a6fc0', '#f2c14e', '#2f9e6a', '#d9533f'];
  for (const x of [6, 40, 106, 140]) { g.rect(x, 70, 6, 29, '#eeeae0'); g.vline(x + 5, 70, 98, '#c9c2b0'); for (let y = 90; y < 99; y += 3) g.hline(x, x + 5, y, TILE[(x + y) % 4]); }
  g.rect(2, 66, 148, 5, P.woodS); g.hline(2, 149, 66, P.wood);
  // dinding & kerawang
  g.rect(4, 36, 144, 30, '#cf9258'); for (let x = 7; x < 147; x += 4) g.vline(x, 41, 65, '#b07642');
  for (let x = 4; x < 148; x++) { g.px(x, 36, '#ffffff'); g.px(x, 37, x % 3 === 0 ? '#ffffff' : '#8a4f2a'); g.px(x, 38, x % 3 === 1 ? '#ffffff' : '#8a4f2a'); g.px(x, 39, '#ffffff'); }
  const win = (x) => { g.rect(x, 43, 12, 18, '#6a3c22'); g.rect(x + 1, 44, 10, 16, '#2a1810'); g.vline(x + 6, 44, 59, '#6a3c22'); g.rect(x - 4, 43, 4, 18, '#3a6fc0'); g.rect(x + 12, 43, 4, 18, '#3a6fc0'); g.hline(x - 4, x + 15, 42, '#ffffff'); };
  for (const x of [14, 40, 104, 130]) win(x);
  // serambi berpagar kekisi
  for (let x = 6; x < 60; x += 3) { g.vline(x, 58, 65, '#ffffff'); } g.hline(4, 60, 58, '#ffffff'); g.hline(92, 148, 58, '#ffffff'); for (let x = 94; x < 148; x += 3) g.vline(x, 58, 65, '#ffffff');
  // pintu besar berukir
  g.rect(64, 42, 24, 24, '#5a3018'); g.rect(65, 43, 10, 23, '#8a5030'); g.rect(77, 43, 10, 23, '#8a5030');
  for (const [x, y] of [[69, 48], [81, 48], [69, 56], [81, 56]]) { g.px(x, y, P.gold); g.px(x + 1, y + 1, P.gold); }
  // tangga Melaka berjubin warna-warni
  g.rect(58, 67, 4, 32, '#eeeae0'); g.rect(90, 67, 4, 32, '#eeeae0'); g.px(58, 66, '#ffffff'); g.px(93, 66, '#ffffff');
  for (let i = 0; i < 8; i++) { const y = 68 + i * 4; g.hline(62, 89, y, '#e8e2d2'); for (let x = 62; x < 90; x += 3) { g.rect(x, y + 1, 2, 2, TILE[(i + x / 3) % 4 | 0]); } }
  // bumbung panjang genting merah + tebar layar tengah
  g.poly([[-1, 39], [153, 39], [134, 12], [18, 12]], '#b84a3a');
  for (let y = 15; y < 39; y += 3) g.hline(Math.round(18 - (y - 12) * 0.7), Math.round(134 + (y - 12) * 0.7), y, '#8e3428');
  g.hline(0, 152, 38, '#6e2a20');
  g.poly([[52, 14], [100, 14], [76, -1]], '#e8dcc0');
  for (const dx of [-14, -7, 0, 7, 14]) g.line(76, 2, 76 + dx, 13, '#c98a52');
  g.line(52, 14, 76, -1, '#ffffff'); g.line(100, 14, 76, -1, '#ffffff'); g.px(76, -1, P.gold);
}
function drawOven(g) {
  // ketuhar batu-bata The Baker + papan tanda
  g.rect(3, 1, 40, 10, BRAND.white); g.hline(3, 42, 1, RAYA.red); g.hline(3, 42, 10, RAYA.red); g.vline(3, 1, 10, RAYA.red); g.vline(42, 1, 10, RAYA.red);
  g.vline(8, 11, 18, '#5a3a22'); g.vline(37, 11, 18, '#5a3a22');
  g.ell(23, 34, 18, 15, '#b5523a');
  for (let y = 22; y < 46; y += 3) for (let x = 6; x < 41; x++) g.px(x, y, '#7a3424');
  for (let y = 20; y < 46; y += 3) for (let x = 6 + (y % 6 === 2 ? 3 : 0); x < 41; x += 6) g.px(x, y + 1, '#7a3424');
  g.ell(17, 27, 6, 3, '#d47258');
  g.ell(23, 40, 8, 7, '#1e140f'); g.rect(15, 40, 17, 6, '#1e140f');
  g.ell(23, 42, 6, 4, '#ff7a2a'); g.ell(23, 43, 4, 2.5, '#ffd447'); g.hline(20, 26, 45, '#fff2a0');
  g.rect(33, 13, 6, 12, '#8a3a28'); g.hline(32, 39, 12, '#5d6372'); g.hline(32, 39, 13, '#8d95a3');
  g.rect(1, 46, 45, 3, '#9a5a3a'); g.hline(1, 45, 46, '#c47a52');
}
function P_GOLD() { return PAL.gold; }
// Papan iklan The Baker tepi jalan: bingkai merah, ruang putih untuk logo, jalur merah untuk slogan
function drawBillboard(g) {
  for (const x of [11, 52]) { g.rect(x, 24, 3, 20, PAL.metalD); g.vline(x, 24, 43, PAL.metal); }
  g.hline(11, 54, 33, PAL.metalD);
  g.rect(0, 0, 66, 25, RAYA.redS); g.rect(1, 1, 64, 23, RAYA.red); g.hline(1, 64, 1, RAYA.redH);
  g.rect(3, 3, 60, 13, BRAND.white); g.hline(3, 62, 15, '#efe2da');
  for (const x of [1, 64]) for (const y of [2, 22]) g.px(x, y, RAYA.redH);
  // lampu sorot kecil di atas
  for (const x of [18, 46]) { g.px(x, -1 + 1, PAL.metal); g.rect(x - 1, 0, 3, 1, PAL.metalD); }
}
function drawOpahLady(g, f) {
  const P = PAL;
  g.rect(3, 17, 9, 8, '#2f7a4a'); for (const [x, y] of [[5, 19], [9, 21], [7, 23]]) g.px(x, y, '#f2c14e');
  g.rect(3, 24, 3, 1, '#7a4a22'); g.rect(8, 24, 3, 1, '#7a4a22');
  g.rect(3, 10, 9, 8, '#3f9a5a'); g.vline(11, 11, 17, '#2f7a4a');
  g.poly([[1, 6], [13, 6], [13, 13], [1, 13]], '#f6f2e4'); g.hline(2, 12, 12, '#d8d0c8');
  g.ell(7, 4, 4, 4, '#f6f2e4'); g.rect(3, 3, 4, 4, P.skin);
  g.rect(f ? 0 : 1, f ? 4 : 8, 2, 5, '#3f9a5a'); g.rect(f ? 0 : 1, f ? 2 : 6, 2, 2, P.skin);
}

// ---------------- Jalan bersama: bonggol, tong, duit raya ----------------
function drawTong(g, f) {                                   // tong minyak bergolek
  g.circ(7, 6.5, 6.4, '#174a7c'); g.circ(7, 6.5, 5.4, '#2f86cf'); g.circ(7, 6.5, 4.2, '#174a7c'); g.circ(7, 6.5, 3.4, '#4a9fe0');
  const a = f * 2.09; g.rect(7 + Math.cos(a) * 2 - 0.5, 6.5 + Math.sin(a) * 2 - 0.5, 2, 2, PAL.gold);      // penutup tong
  for (let k = 0; k < 5; k++) g.px(7 + Math.cos(a + 2.2 + k * 0.45) * 4.8, 6.5 + Math.sin(a + 2.2 + k * 0.45) * 4.8, '#bfe2ff');
}
function drawTempurung(g, f) { g.circ(3, 3.4, 3, '#6b4b2a'); g.circ(2.6, 3, 1.8, '#93693c'); g.px(f ? 4 : 2, f ? 4 : 5, '#3a2614'); g.px(f ? 5 : 3, f ? 3 : 5, '#3a2614'); g.px(2, 1, '#c79a62'); }
function drawDuit(g) {
  g.rect(0, 0, 9, 12, '#1f8a46'); g.hline(0, 8, 0, '#2fae5a'); g.vline(0, 0, 11, '#2fae5a');
  g.poly([[0, 0], [9, 0], [4.5, 5]], '#176a36'); g.hline(1, 7, 11, '#14552c');
  g.poly([[4.5, 6], [6.5, 8], [4.5, 10], [2.5, 8]], PAL.gold); g.px(4, 8, '#fff2a0');
}

// ---------------- Kampung A (cerah) ----------------
function drawMercun(g) {
  g.ell(7, 8, 6.5, 1.5, '#7a3424');
  for (const x of [3, 6, 9]) { g.rect(x, 1, 3, 7, '#d93a3a'); g.vline(x, 1, 7, '#ff6a5a'); g.hline(x, x + 2, 3, PAL.gold); g.hline(x, x + 2, 6, PAL.gold); }
  g.line(7, 1, 10, -2, '#3a2a1a');
}
function drawGuni(g, f) {                                   // guni beras jatuh dari lori + kon jalan
  const sack = (x, y, w, h) => {
    g.ell(x + w / 2, y + h / 2, w / 2, h / 2, '#d8bd86'); g.rect(x + 2, y + 1, w - 4, h - 2, '#d8bd86'); g.hline(x + 3, x + w - 4, y, '#f3e0b4'); g.hline(x + 2, x + w - 3, y + h - 1, '#a5834c');
    for (let k = 3; k < w - 2; k += 3) g.px(x + k, y + 2 + (k % 2), '#bb9a60');
    g.rect(x - 1, y + h / 2 - 1, 2, 3, '#a5834c'); g.px(x - 2, y + h / 2, '#8a6a38'); g.rect(x + w / 2 - 3, y + 2, 6, h - 4, RAYA.red); g.hline(x + w / 2 - 2, x + w / 2 + 1, y + h / 2, '#fff3dc');
  };
  sack(3, 14, 14, 8); sack(15, 14, 13, 8);
  if (f) sack(9, 8, 14, 7);
  for (const [x, y] of [[2, 21], [13, 21], [29, 21], [28, 20]]) g.px(x, y, '#ffffff');              // beras tumpah
  g.poly([[31, 21], [36, 21], [34.4, 11], [32.6, 11]], '#ff7a1e'); g.hline(32, 35, 17, '#ffffff'); g.hline(32, 35, 16, '#ffffff'); g.hline(29, 37, 21, '#d9560e'); g.px(33, 12, '#ffb070');
}
function drawDurianTree(g) {
  g.rect(20, 34, 6, 53, '#6a4a30'); g.vline(20, 34, 86, '#856044'); g.vline(25, 34, 86, '#4a3020');
  g.line(22, 44, 8, 30, '#6a4a30'); g.line(24, 40, 38, 28, '#6a4a30');
  for (const [x, y, r, c] of [[23, 16, 15, '#2f6a2e'], [9, 24, 9, '#2a5e28'], [37, 24, 9, '#2a5e28'], [23, 8, 9, '#3a7a36']]) g.circ(x, y, r, c);
  for (const [x, y] of [[12, 32], [30, 30], [20, 30]]) { g.circ(x, y, 2.4, '#8a9a3a'); g.px(x - 1, y - 2, '#5a6a22'); g.px(x + 2, y, '#5a6a22'); }
}
function drawDurian(g) {
  g.circ(6, 6, 4.6, '#8a9a3a'); g.circ(5, 5, 3, '#a8b84a');
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; g.px(6 + Math.cos(a) * 5.6, 6 + Math.sin(a) * 5.6, '#5a6a22'); }
  g.px(6, 0, '#6a4a30'); g.px(6, -1, '#6a4a30'); g.px(4, 4, '#d8e07a');
}
function drawMeriam(g) {                                    // meriam buluh atas kaki kayu, sumbu menyala sendiri
  g.rect(8, 7, 32, 6, '#8cb84a'); g.hline(8, 39, 7, '#c4e484'); g.hline(8, 39, 12, '#5a8a2a');
  for (const x of [15, 23, 31]) { g.vline(x, 7, 12, '#4a6a22'); g.vline(x + 1, 7, 12, '#b4d870'); }
  g.ell(39, 9.5, 1.8, 2.8, '#2a2018'); g.vline(8, 8, 11, '#5a8a2a');
  for (const x of [13, 33]) { g.line(x, 13, x - 4, 19, '#6e4a2e'); g.line(x, 13, x + 4, 19, '#8a6038'); g.hline(x - 2, x + 2, 16, '#6e4a2e'); }
  g.line(12, 7, 9, 3, '#3a2a1a'); g.px(9, 2, '#ff7a2a'); g.px(8, 1, '#ffd447'); g.px(10, 1, '#fff2a8');
}
function drawWau(g, f) {                                    // wau bulan putus tali
  const y = f ? 0 : 1;
  g.poly([[0, 3 + y], [6, 1 + y], [12, 3 + y], [6, 6 + y]], RAYA.red); g.hline(2, 10, 3 + y, PAL.gold); g.px(6, 2 + y, '#fff3dc'); g.px(3, 3 + y, '#fff3dc'); g.px(9, 3 + y, '#fff3dc');
  g.vline(6, 5 + y, 8 + y, '#7a5230'); for (let x = 2; x <= 10; x++) { const q = Math.round(Math.abs(x - 6) * 0.7); g.px(x, 11 + y - q, '#1f8a46'); g.px(x, 10 + y - q, PAL.gold); }
  g.px(f ? 12 : 13, 7, '#fff3dc'); g.px(f ? 13 : 12, 9, '#fff3dc');
}
// ---------------- Kampung B (hujan lebat, bukit & buluh) ----------------
function drawBatang(g) {                                    // ikatan batang buluh tumbang
  for (const [y, x0, x1, c, h, d] of [[6, 0, 12, '#7da53a', '#c6dc74', '#4e7a26'], [3, 1, 12, '#9cc04a', '#e0f09a', '#5c8a2a'], [0, 3, 11, '#8fb544', '#d3ea80', '#527a26']]) {
    g.rect(x0, y, x1 - x0, 3, c); g.hline(x0, x1 - 1, y, h); g.hline(x0, x1 - 1, y + 2, d); g.vline(x0 + 4, y, y + 2, d); g.vline(x0 + 5, y, y + 2, h); g.rect(x1 - 1, y, 2, 3, '#efe2a8'); g.px(x1, y + 1, '#6b5a2a');
  }
  g.vline(7, 0, 8, '#8a5a30'); g.vline(8, 0, 8, '#c8925a');
}
function drawDahan(g) {
  g.line(0, 7, 25, 3, '#6a4a30'); g.line(0, 8, 25, 4, '#4a3020'); g.line(10, 5, 15, 0, '#6a4a30');
  for (const [x, y, r] of [[6, 3, 3], [14, 1, 2.6], [20, 2, 3], [24, 5, 2.4]]) g.circ(x, y, r, '#2f6e30');
  g.px(14, 0, '#58a050'); g.px(21, 1, '#58a050'); g.px(0, 6, '#c8a06a'); g.px(0, 8, '#c8a06a');
}
function drawPayung(g, f) {
  const C = ['#e33a3a', '#ffffff'];
  if (!f) { for (let x = 1; x < 17; x++) { const h = Math.round(4 - Math.abs(x - 9) * 0.45); g.vline(x, 4 - h, 5, C[Math.floor(x / 4) % 2]); } g.hline(1, 16, 5, '#9e2333'); g.vline(9, 5, 11, '#5a3a22'); g.px(10, 11, '#5a3a22'); }
  else { for (let y = 1; y < 12; y++) { const w = Math.round(4 - Math.abs(y - 6) * 0.6); g.hline(9 - w, 9, y, C[Math.floor(y / 3) % 2]); } g.vline(9, 1, 11, '#9e2333'); g.hline(9, 15, 6, '#5a3a22'); g.px(15, 7, '#5a3a22'); }
}
function drawKayu(g, f) {                                   // batang kayu balak bergolek (kulit kayu berputar ikut f)
  const B = ['#6e4526', '#7d5230', '#5c381e', '#875a36'], top = (x) => 5 + Math.round((x - 12) * -0.04), R = 12;
  for (let x = 12; x < 60; x++) for (let y = -R; y <= R; y++) {
    const e = x > 56 ? (x - 56) * 1.6 : 0; if (Math.abs(y) > R - e) continue;
    const a = Math.asin(clamp(y / R, -1, 1)), u = Math.floor((a + Math.PI / 2) * 5.2 + f * 1.3), kn = ((x * 3 + u * 17) % 41) < 3;
    let col = B[((u % 4) + 4) % 4]; if (kn) col = '#3f2412'; else if (y < -R + 3) col = '#a8754a'; else if (y > R - 4) col = '#432813';
    if (((u + 40) % 16 === 3) && x > 22 && x < 46) col = x % 3 ? '#4f8a3a' : '#7cc454';                 // lumut berputar
    g.px(x, top(x) + R + y, col);
  }
  g.ell(12, 17, 8, 12, '#4a2c16'); g.ell(12, 17, 7, 11, '#e2b87a'); g.ell(12, 17, 5.4, 8.6, '#c8955a'); g.ell(12, 17, 4.4, 7.2, '#e2b87a'); g.ell(12, 17, 2.8, 4.6, '#c8955a'); g.ell(12, 17, 1.6, 2.6, '#8a5a30');
  const q = f * Math.PI / 2; g.line(12, 17, 12 + Math.cos(q) * 5.6, 17 + Math.sin(q) * 9.4, '#8a5a30'); g.line(12, 17, 12 + Math.cos(q + 2.4) * 4.6, 17 + Math.sin(q + 2.4) * 7.6, '#a8754a');
}
function drawNipah(g) {
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.22, len = 40 + (i % 3) * 8, ex = 20 + Math.cos(a) * len * 0.55, ey = 55 + Math.sin(a) * len;
    g.line(20, 55, ex, ey, i % 2 ? '#4a8a3a' : '#3a7030');
    for (let k = 6; k < len; k += 4) { const t = k / len, x = 20 + (ex - 20) * t, y = 55 + (ey - 55) * t; g.px(x - 2, y + 1, '#5aa048'); g.px(x + 2, y + 1, '#3a7030'); }
  }
}
function drawBakau(g) {
  for (const [x0, x1] of [[6, 16], [12, 18], [34, 24], [28, 22], [20, 20]]) { g.line(x0, 43, x1, 26, '#5a4030'); }
  g.rect(18, 14, 5, 14, '#5a4030');
  for (const [x, y, r, c] of [[20, 12, 12, '#2a5a30'], [9, 16, 7, '#24502a'], [31, 16, 7, '#24502a'], [20, 5, 7, '#33703a']]) g.circ(x, y, r, c);
}
function drawPondok(g) {
  // pondok lemang beratap zink (tempat bakar lemang waktu hujan)
  g.poly([[0, 10], [40, 6], [40, 9], [0, 13]], '#9aa4ae'); for (let x = 2; x < 40; x += 4) g.px(x, 9, '#6d7782');
  for (const x of [3, 36]) g.vline(x, 12, 35, '#5a3a22');
  for (let i = 0; i < 5; i++) { const x = 11 + i * 4; g.line(x, 34, x + 3, 17, '#9ab84a'); g.px(x, 33, '#2a2018'); g.px(x + 3, 17, '#3f8a3e'); }
  g.rect(8, 33, 24, 2, '#3a2a1a');
  for (const [x, c] of [[12, '#ff7a2a'], [17, '#ffd447'], [22, '#ff4a1a'], [27, '#ff7a2a']]) g.px(x, 32, c);
}
function drawSampan(g) { g.poly([[0, 2], [31, 2], [27, 7], [4, 7]], '#7a4a2a'); g.hline(1, 30, 2, '#a8693e'); g.hline(4, 27, 6, '#5a3018'); g.vline(14, 0, 2, '#5a3018'); }
function drawKhemah(g) {
  for (let x = 0; x < 42; x++) { const h = 2 + Math.round(Math.sin((x / 41) * Math.PI) * 4); g.vline(x, 6 - h, 7, Math.floor(x / 6) % 2 ? '#ffffff' : '#d93a3a'); }
  for (let x = 0; x < 42; x += 3) g.px(x, 8, '#d93a3a');
  for (const x of [1, 40]) g.vline(x, 8, 25, '#c7ccd6');
  for (const [x, c] of [[8, '#8a4fbf'], [15, '#2f7ac0'], [22, '#e0a040'], [29, '#2f9e6a']]) { g.rect(x, 16, 4, 9, c); g.circ(x + 1.5, 14, 1.8, PAL.skin); }
  g.rect(5, 19, 32, 2, '#e8dcc0');
}

// ---------------- Orang kampung menunggu balang ----------------
function drawCustomer(g, v, f) {
  const P = PAL, up = f === 1;
  if (v === 0) {           // makcik: tudung + baju kurung
    g.rect(3, 18, 9, 6, '#5a2f8a'); for (const [x, y] of [[5, 20], [9, 21], [7, 22]]) g.px(x, y, '#f2c14e');
    g.rect(3, 23, 3, 1, '#7a4a22'); g.rect(8, 23, 3, 1, '#7a4a22');
    g.rect(3, 10, 9, 9, '#8a4fbf'); g.vline(11, 11, 18, '#6a3a9a'); g.hline(3, 11, 18, '#6a3a9a');
    g.poly([[1, 6], [13, 6], [13, 12], [1, 12]], '#f3c6dc'); g.hline(2, 12, 11, '#d9a0bd');
    g.ell(7, 4, 4, 4, '#f3c6dc'); g.rect(3, 3, 4, 4, P.skin);
    g.rect(0, up ? 4 : 7, 2, 5, '#8a4fbf'); g.rect(0, up ? 2 : 5, 2, 2, P.skin);
  } else if (v === 1) {    // pakcik: kopiah + baju Melayu + kain pelikat
    g.rect(3, 17, 9, 7, '#3a6fc0'); for (let y = 17; y < 24; y += 2) g.hline(3, 11, y, '#2a4f90'); for (let x = 4; x < 12; x += 3) g.vline(x, 17, 23, '#e8eef8');
    g.rect(3, 23, 3, 1, '#7a4a22'); g.rect(8, 23, 3, 1, '#7a4a22');
    g.rect(3, 9, 9, 9, '#8a6a3a'); g.vline(11, 10, 17, '#6a4e28'); g.px(6, 11, P.gold); g.px(6, 13, P.gold);
    g.ell(7, 5, 3.6, 3.6, P.skin); g.rect(4, 1, 7, 2, '#f6f2e4'); g.hline(4, 10, 1, '#ffffff');
    g.rect(4, 7, 3, 2, '#d8d0c8'); g.px(5, 8, '#b8b0a8');
    g.rect(0, up ? 4 : 8, 2, 5, '#8a6a3a'); g.rect(0, up ? 2 : 6, 2, 2, P.skin);
  } else {                 // adik: songkok kecil + baju Melayu merah
    g.rect(4, 19, 7, 5, '#d94f4f'); g.vline(10, 19, 23, '#a83434');
    g.rect(4, 23, 2, 1, '#7a4a22'); g.rect(8, 23, 2, 1, '#7a4a22');
    g.rect(4, 12, 7, 8, '#d94f4f'); g.vline(10, 13, 19, '#a83434'); g.rect(4, 17, 7, 2, '#2c6a3f'); g.px(6, 17, P.gold); g.px(8, 18, P.gold);
    g.ell(7, 8, 3.4, 3.4, P.skin); g.rect(4, 4, 7, 2, '#1a1626'); g.hline(4, 10, 4, '#3e3856');
    g.rect(1, up ? 7 : 11, 2, 4, '#d94f4f'); g.rect(1, up ? 5 : 9, 2, 2, P.skin);
  }
}

// ---------------- Pokok tumbang ----------------
function drawTreeFall(g) {
  g.rect(18, 30, 6, 49, '#6e4a2e'); g.vline(18, 30, 78, '#8a6038'); g.vline(23, 30, 78, '#4a3020');
  for (let y = 36; y < 78; y += 7) g.px(20, y, '#4a3020');
  g.poly([[14, 79], [18, 72], [24, 72], [28, 79]], '#6e4a2e');
  for (const [x, y, r, col] of [[21, 16, 14, '#1f5a30'], [10, 22, 9, '#246638'], [32, 22, 9, '#246638'], [21, 8, 9, '#2c7a40'], [14, 13, 7, '#2c7a40'], [28, 12, 7, '#358a48']]) g.circ(x, y, r, col);
  for (const [x, y] of [[16, 6], [24, 4], [10, 18], [30, 15], [20, 12]]) g.px(x, y, '#58b060');
}
// ---------------- Motor cruiser besar (generik, tanpa logo) ----------------
function drawChopper(g, f) {
  const P = PAL, BLK = '#1a1626', CH = '#c7ccd6', CHH = '#eef2f8', CHD = '#7c8494';
  const wheel = (cx, cy, r) => {
    g.circ(cx, cy, r, P.tyre); g.circ(cx, cy, r - 2.2, CHD); g.circ(cx, cy, r - 3.2, '#3a3646');
    for (let k = 0; k < 6; k++) { const a = f * 0.5 + k * Math.PI / 3; g.line(cx, cy, cx + Math.cos(a) * (r - 2.5), cy + Math.sin(a) * (r - 2.5), CH); }
    g.circ(cx, cy, 1.2, CHH);
  };
  wheel(12, 26, 7); wheel(54, 27, 6);
  g.ell(12, 20, 7.5, 3, BLK); g.hline(6, 18, 18, '#3e3856');                         // fender belakang
  g.line(1, 26, 22, 25, CH); g.line(2, 28, 24, 27, CH); g.hline(0, 3, 26, CHH); g.hline(0, 3, 28, CHD); // ekzos berkembar
  g.line(12, 26, 30, 22, BLK); g.line(20, 16, 44, 12, BLK);                            // rangka
  g.rect(27, 18, 8, 6, CH); g.rect(28, 15, 3, 4, CH); g.rect(32, 15, 3, 4, CH);       // enjin V-twin
  for (let y = 15; y < 24; y += 2) { g.px(27, y, CHD); g.px(35, y, CHD); } g.px(29, 16, CHH); g.px(33, 16, CHH);
  g.ell(36, 13, 7, 3.4, BLK); g.hline(31, 40, 11, '#3e3856');                         // tangki titisan air mata
  for (const [x, y, c] of [[32, 13, '#ff7a2a'], [33, 14, '#ffd447'], [34, 13, '#ff7a2a'], [35, 14, '#ffd447'], [36, 13, '#ff7a2a'], [37, 14, '#ff7a2a']]) g.px(x, y, c);
  g.rect(18, 13, 10, 3, '#5a3a2a'); g.hline(18, 27, 13, '#7a5232');                   // tempat duduk kulit
  g.vline(16, 5, 15, CH); g.hline(16, 18, 5, CH);                                    // sissy bar
  g.line(45, 10, 54, 27, CH); g.line(46, 10, 55, 27, CHD);                           // fork panjang
  g.circ(49, 11, 2.2, CH); g.px(50, 11, '#fff2a8'); g.px(51, 11, '#ffffff');          // lampu
  g.line(45, 10, 43, 2, CH); g.hline(40, 43, 2, CH); g.px(40, 3, BLK);                // hendal ape-hanger
  // tiada penunggang: kunci bergoyang di tangki, motor terlepas sendiri dari tempat letak
  g.px(40, 9 + f, PAL.gold); g.px(41, 10 + f, PAL.gold);
}

// ---------------- Hiasan hutan ----------------
function drawBamboo(g) {
  const C = ['#7aa33e', '#8cb84a', '#6a9032'];
  for (let i = 0; i < 6; i++) {
    const x = 4 + i * 4.6, top = 6 + (i * 13) % 14, lean = (i % 3) - 1;
    for (let y = 79; y > top; y--) { const xx = x + lean * (79 - y) / 30; g.px(xx, y, C[i % 3]); g.px(xx + 1, y, C[(i + 1) % 3]); if (y % 9 === 0) { g.px(xx, y, '#4a6a22'); g.px(xx + 1, y, '#4a6a22'); } }
    const tx = x + lean * (79 - top) / 30;
    for (let k = 0; k < 4; k++) g.line(tx, top + 2 + k * 2, tx - 5 + k * 3 - lean * 2, top - 2 + k * 3, '#5a9a3a');
  }
}
// rumpun buluh besar: batang beruas, daun runcing berlapis
function drawRumpun(g, seed = 1, far = false) {
  const r = mulberry32(seed * 97), W0 = 66, H0 = 124, N = far ? 8 : 12;
  const C = far ? [['#7f9c5e', '#5d7a4c', '#a3ba78'], ['#6f8f5a', '#527048', '#94ae70']] : [['#8fbf3f', '#5c8a2a', '#d3ea80'], ['#7bab38', '#4e7a26', '#bcd968'], ['#b5bf4a', '#7f8a30', '#e8ee9a']];
  const LF = far ? ['#41684a', '#527c52', '#6b9660'] : ['#2f7a34', '#4fa03e', '#86cf56'];
  const culms = Array.from({ length: N }, (_, i) => { const u = (i + 0.5) / N - 0.5; return { x: 33 + u * 26 + (r() - 0.5) * 2, lean: u * 46 + (r() - 0.5) * 9, top: 5 + Math.abs(u) * 34 + r() * 16, c: C[i % C.length], back: i % 3 === 0 }; }).sort((p, q) => q.back - p.back);
  const at = (b, y) => b.x + b.lean * Math.pow((H0 - y) / H0, 2.4);
  // daun buluh: gugusan 3 helai runcing yang melentur ke bawah
  const leaf = (x, y, d, len, drop, col) => { for (let k = 0; k < len; k++) { const xx = Math.round(x + d * k), yy = Math.round(y + (k * k * drop) / len); g.px(xx, yy, LF[col]); if (k > 0 && k < len - 2) g.px(xx, yy + 1, LF[Math.max(0, col - 1)]); } };
  const tuft = (x, y, d, col) => { leaf(x, y, d, 7, 0.35, col); leaf(x, y + 1, d, 6, 0.95, (col + 1) % 3); leaf(x, y, -d, 5, 0.7, (col + 2) % 3); };
  for (const b of culms) {
    for (let y = H0 - 1; y > b.top; y--) {
      const x = Math.round(at(b, y)), thin = y < b.top + 20, k = (y + Math.round(b.x) * 5) % 12;
      const node = k === 0;
      if (!thin) g.px(x - 1, y, node ? '#f4f6c0' : b.c[2]);
      g.px(x, y, node && !far ? '#e6ecac' : b.c[0]); if (!thin || !far) g.px(x + 1, y, b.c[1]);
      if (k === 1) { g.px(x, y, b.c[1]); if (!thin) g.px(x - 1, y, b.c[1]); }
    }
    // hujung melentur
    const d = b.lean < 0 ? -1 : 1, tx = at(b, b.top); for (let k = 0; k < 6; k++) g.px(Math.round(tx + d * k), Math.round(b.top + k * k * 0.14), b.c[0]);
    tuft(tx + d * 5, b.top + 4, d, 2);
    for (let y = b.top + 7; y < b.top + 58; y += 9 + r() * 6) tuft(at(b, y) + (r() < 0.5 ? 1 : -1), y, r() < 0.5 ? 1 : -1, Math.floor(r() * 3));
  }
  if (!far) {
    for (const x of [14, 50, 56]) { const h = 9 + r() * 6; for (let y = 0; y < h; y++) { const w = Math.round((1 - y / h) * 2.4); g.hline(x - w, x + w, H0 - 1 - y, y % 3 ? '#a8784a' : '#7a5230'); } }   // rebung
    for (let x = 10; x < 58; x += 2) g.line(x, H0 - 1, x + (r() - 0.5) * 5, H0 - 3 - r() * 5, LF[x % 3]);
  }
}
// pokok palas: rumpun rendah, daun kipas bulat berlipat
function drawPalas(g, seed = 1) {
  const r = mulberry32(seed * 53), F = [[9, 17, -2.5], [33, 16, -0.6], [21, 11, -1.57], [6, 30, -2.9], [37, 29, -0.2], [15, 24, -2.0], [28, 23, -1.1]];
  for (const [x, y] of F) g.line(21, 48, x, y + 3, '#6f8a3a');
  F.forEach(([x, y, a], i) => {
    const R0 = 8 + (r() * 2 | 0);
    for (let q = -R0; q <= R0; q++) for (let p = -R0; p <= R0; p++) {
      const d = Math.hypot(p, q * 1.15), an = Math.atan2(q, p), rel = Math.atan2(Math.sin(an - a), Math.cos(an - a)); if (Math.abs(rel) > 2.45) continue;
      const seg = Math.floor((rel + 2.45) / 0.38), fr = ((rel + 2.45) / 0.38) % 1; if (d > R0 - (fr < 0.2 || fr > 0.85 ? 2.6 : 0)) continue;
      g.px(x + p, y + q, d < 1.5 ? '#c8dc6a' : fr < 0.18 ? '#1f6a2e' : seg % 2 ? (i % 2 ? '#4fae3a' : '#3f9a36') : (i % 2 ? '#7fd04e' : '#66bb44'));
    }
  });
  for (let x = 14; x < 29; x += 2) g.line(x, 49, x + (r() - 0.5) * 4, 45 - r() * 3, '#3f8a34');
}
function drawRockMoss(g) { drawRock(g); g.hline(3, 9, 2, '#4a9a48'); g.px(2, 3, '#3a7a3a'); g.px(10, 3, '#4a9a48'); g.px(5, 1, '#58b060'); }
function drawSimpang(g) {
  g.rect(19, 8, 3, 50, '#6e4a2e'); g.vline(19, 8, 57, '#8a6038');
  for (const [y, r] of [[1, 1], [15, 0], [29, 1]]) {
    g.poly(r ? [[2, y], [32, y], [38, y + 5.5], [32, y + 11], [2, y + 11]] : [[38, y], [8, y], [2, y + 5.5], [8, y + 11], [38, y + 11]], '#1f7a46');
    g.hline(r ? 3 : 8, r ? 32 : 37, y + 1, '#ffffff'); g.hline(r ? 3 : 8, r ? 32 : 37, y + 10, '#ffffff');
  }
}

// ============================================================
// Sprite registry
// ============================================================
// ---------------- Bandar KL ----------------
const TERES = [
  { wall: ['#f0dcb8', '#d2b98c', '#fff3d8'], trim: '#ffffff', roof: ['#a8492f', '#7f3220', '#cf6a48'], pagar: '#3a4a5a' },
  { wall: ['#9fd0c8', '#74aaa2', '#c8ece6'], trim: '#ffffff', roof: ['#5a6270', '#424955', '#7c8696'], pagar: '#2f5a56' },
  { wall: ['#f2b8a0', '#cc8c74', '#ffd8c8'], trim: '#fff3d0', roof: ['#6b5a52', '#4c3f3a', '#8e7a70'], pagar: '#5a3a3a' },
  { wall: ['#b8c4e8', '#8c9ac4', '#dce4fa'], trim: '#ffffff', roof: ['#a8492f', '#7f3220', '#cf6a48'], pagar: '#3a3f6a' },
];
function drawTeres(g, v) {                                  // rumah teres dua tingkat: balkoni, anjung kereta kosong, pagar besi
  const P = PAL, V = TERES[v];
  g.rect(4, 9, 71, 60, V.wall[0]); g.vline(74, 9, 68, V.wall[1]); g.vline(39, 9, 68, V.wall[1]); g.rect(4, 9, 71, 2, V.wall[2]);
  g.poly([[-1, 10], [79, 10], [73, 0], [5, 0]], V.roof[0]); g.hline(5, 73, 0, V.roof[2]); for (let y = 3; y < 10; y += 3) g.hline(Math.round(5 - y * 0.6), Math.round(73 + y * 0.6), y, V.roof[1]);
  for (const x of [9, 47]) {                                                                 // tingkat atas: gelangsar + balkoni
    g.rect(x, 13, 22, 13, V.trim); g.rect(x + 1, 14, 20, 12, '#35506a'); g.vline(x + 11, 14, 25, V.trim); g.line(x + 3, 23, x + 8, 15, '#6f98b8'); g.line(x + 14, 23, x + 19, 15, '#6f98b8');
    g.hline(x - 2, x + 23, 22, V.pagar); for (let k = x - 2; k <= x + 23; k += 3) g.vline(k, 22, 27, V.pagar);
  }
  g.rect(2, 28, 75, 4, V.trim); g.hline(2, 76, 31, V.wall[1]);                                 // bumbung anjung
  const win = (x) => { g.rect(x, 34, 11, 11, V.trim); g.rect(x + 1, 35, 9, 9, '#33241c'); g.vline(x + 5, 35, 43, V.trim); g.hline(x + 1, x + 9, 39, V.trim); };
  win(11); win(56);
  g.rect(32, 36, 15, 33, V.trim); g.rect(33, 37, 13, 32, '#7a4a2a'); g.vline(39, 37, 68, '#5a3218'); g.px(37, 53, P.gold); g.px(41, 53, P.gold); g.rect(35, 40, 3, 7, '#c89058'); g.rect(41, 40, 3, 7, '#c89058');
  for (const a of [4, 49]) { g.hline(a, a + 25, 52, V.pagar); g.hline(a, a + 25, 66, V.pagar); for (let k = a; k <= a + 25; k += 3) g.vline(k, 50, 68, V.pagar); }   // pagar
  for (const x of [2, 30, 47, 74]) { g.rect(x, 48, 3, 21, V.wall[2]); g.vline(x + 2, 48, 68, V.wall[1]); g.hline(x, x + 2, 47, V.trim); }
  g.rect(22, 59, 6, 5, '#b5653a'); g.circ(25, 56, 4, '#3f9a4a'); g.px(23, 54, '#ff7ab0'); g.px(26, 55, '#ff7ab0'); g.px(25, 58, '#ffd447');             // pasu bunga
}
function drawBlok(g) {                                      // blok pangsapuri tinggi dengan balkoni berpasu
  g.rect(3, 4, 38, 100, '#d8d0c0'); g.rect(36, 4, 5, 100, '#b0a694'); g.rect(1, 1, 42, 4, '#8a8478'); g.rect(16, -1, 8, 3, '#9aa4b4');
  for (let k = 0; k < 5; k++) {
    const y = 9 + k * 19; g.rect(7, y, 11, 10, '#35506a'); g.rect(22, y, 11, 10, '#35506a'); g.vline(12, y, y + 9, '#eee8da'); g.vline(27, y, y + 9, '#eee8da'); g.line(8, y + 8, 11, y + 2, '#6f98b8');
    g.rect(4, y + 11, 34, 2, '#f2ecdc'); g.hline(4, 37, y + 7, '#6a7280'); for (let x = 4; x < 38; x += 3) g.vline(x, y + 7, y + 11, '#6a7280');
    g.rect(24 - (k % 2) * 14, y + 7, 5, 4, '#b5653a'); g.circ(26 - (k % 2) * 14, y + 5, 2.4, '#3f9a4a'); g.px(26 - (k % 2) * 14, y + 4, '#ff7ab0');
  }
}
function drawLampu(g) {                                     // lampu jalan + sepanduk ketupat
  g.vline(9, 6, 70, '#4a5464'); g.vline(10, 6, 70, '#7c8898'); g.rect(7, 68, 6, 3, '#4a5464'); g.line(10, 6, 20, 3, '#7c8898'); g.rect(17, 3, 7, 2, '#4a5464'); g.hline(18, 23, 5, '#fff0b0');
  g.rect(0, 18, 8, 20, '#1f8a4a'); g.hline(0, 8, 17, '#7c8898'); g.poly([[4, 21], [7, 25], [4, 29], [1, 25]], '#ffd447'); g.px(4, 25, '#1f8a4a'); g.px(3, 24, '#b8860b'); g.px(5, 26, '#b8860b'); g.vline(4, 30, 33, '#ffd447');
}
function drawHentian(g) {                                   // hentian bas kosong
  g.rect(0, 0, 48, 4, '#2f6fa8'); g.hline(0, 47, 0, '#6fb0e0'); for (const x of [3, 43]) { g.vline(x, 4, 37, '#8a94a4'); g.vline(x + 1, 4, 37, '#5a6474'); }
  g.rect(6, 7, 24, 18, '#bfe0ee'); g.line(9, 22, 17, 9, '#ffffff'); g.rect(32, 6, 10, 22, '#fff6dc'); g.rect(33, 8, 8, 8, '#e8b04a'); g.circ(37, 12, 2, '#fff0c0'); g.hline(34, 40, 19, '#8a6a3a'); g.hline(34, 38, 22, '#8a6a3a');
  g.rect(8, 28, 22, 2, '#c08a54'); g.vline(10, 30, 37, '#5a6474'); g.vline(27, 30, 37, '#5a6474');
}
function drawTong3(g) { for (const [x, a, b] of [[0, '#2f78c8', '#1f5490'], [10, '#e08a2a', '#a8621a'], [20, '#8a5a34', '#5e3a1e']]) { g.rect(x, 5, 8, 13, a); g.vline(x + 7, 5, 17, b); g.poly([[x, 5], [x + 8, 5], [x + 6, 0], [x + 2, 0]], b); g.rect(x + 2, 9, 4, 4, '#ffffff'); g.px(x + 3, 10, a); g.px(x + 4, 11, a); } }
function drawHujanHujan(g) {                                // pokok hujan-hujan rendang di tepi jalan
  g.rect(20, 34, 5, 32, '#6e4a2e'); g.vline(20, 34, 65, '#8f6640'); g.line(22, 38, 12, 26, '#6e4a2e'); g.line(23, 38, 34, 25, '#6e4a2e');
  for (const [x, y, a, b, c] of [[22, 17, 21, 10, '#2c7a40'], [12, 22, 12, 7, '#246638'], [34, 21, 11, 7, '#246638'], [22, 12, 16, 8, '#3a9450'], [16, 10, 8, 4, '#58b060']]) g.ell(x, y, a, b, c);
  for (let k = 0; k < 16; k++) g.px(6 + (k * 11) % 34, 7 + (k * 7) % 16, k % 3 ? '#7ccc70' : '#1f5a30'); g.rect(13, 64, 19, 5, '#a09a90'); g.hline(13, 31, 64, '#d0cac0');
}
function drawGerai(g) {                                     // gerai air balang & kuih
  for (let k = 0; k < 6; k++) { g.rect(k * 8, 0, 8, 7, k % 2 ? '#ffffff' : '#1f9a5a'); g.rect(k * 8 + 1, 7, 6, 2, k % 2 ? '#e0e0e0' : '#157a44'); }
  g.vline(3, 9, 36, '#8a94a4'); g.vline(44, 9, 36, '#8a94a4'); g.rect(0, 25, 48, 13, '#e8b04a'); g.hline(0, 47, 25, '#fff0b8'); g.rect(4, 29, 40, 6, '#b8782a');
  for (const [x, a] of [[6, '#ff9ac0'], [16, '#ffb03a'], [26, '#7ad060'], [36, '#b07ae0']]) { g.rect(x, 15, 7, 10, '#e8f6fa'); g.rect(x + 1, 18, 5, 7, a); g.hline(x + 1, x + 5, 14, '#8a94a4'); }
}
function drawTiangTren(g) { g.rect(0, 0, 14, 38, '#1f3f7a'); g.vline(13, 0, 37, '#142a54'); g.rect(2, 2, 10, 8, '#ffffff'); g.rect(4, 3, 6, 4, '#2f78c8'); g.hline(4, 9, 8, '#1a1626'); g.poly([[7, 14], [11, 19], [3, 19]], '#ffd447'); g.rect(6, 19, 3, 5, '#ffd447'); g.hline(3, 10, 28, '#ffffff'); g.hline(3, 8, 31, '#8fb0e0'); }
function drawKon(g) { g.rect(0, 7, 14, 2, '#c85a1a'); g.poly([[2, 8], [12, 8], [8, 0], [6, 0]], '#ff8a2a'); g.rect(4, 3, 6, 2, '#ffffff'); g.hline(3, 10, 6, '#ffffff'); }
function drawBomba(g) {                                     // pili air kuning yang bocor
  g.rect(4, 5, 8, 11, '#f0b428'); g.vline(11, 5, 15, '#b8801a'); g.vline(5, 6, 14, '#ffe08a'); g.rect(3, 3, 10, 2, '#d09820'); g.rect(6, 0, 4, 3, '#f0b428'); g.rect(1, 8, 3, 4, '#d09820'); g.rect(12, 8, 5, 4, '#d09820'); g.rect(2, 16, 12, 2, '#8a94a4'); g.rect(17, 8, 2, 4, '#8a94a4');
}
function drawAkhbar(g, f) { g.poly(f ? [[0, 2], [15, 5], [16, 10], [1, 8]] : [[0, 5], [15, 1], [16, 8], [2, 10]], '#f6f2e4'); for (let k = 0; k < 3; k++) g.line(3, (f ? 4 : 6) + k * 1.6, 8, (f ? 5 : 5) + k * 1.6, '#8a8678'); g.rect(10, f ? 5 : 3, 4, 3, '#8a98a8'); }
function drawPasu(g) { g.poly([[2, 7], [12, 7], [10, 13], [4, 13]], '#b5653a'); g.rect(1, 6, 13, 2, '#d8855a'); g.circ(7, 3, 3.4, '#3f9a4a'); g.px(5, 2, '#ff7ab0'); g.px(8, 1, '#ff7ab0'); g.px(9, 4, '#ffd447'); g.px(6, 4, '#7ccc70'); }
function drawPaip(g, f) {                                   // paip konkrit besar bergolek
  const R = 14;
  for (let x = 12; x < 58; x++) for (let y = -R; y <= R; y++) {
    const e = x > 54 ? (x - 54) * 0.6 : 0; if (Math.abs(y) > R - e) continue;
    const u = Math.floor((Math.asin(clamp(y / R, -1, 1)) + Math.PI / 2) * 7 + f * 1.75);
    let col = ['#a8a8a4', '#b8b8b2', '#a0a09c', '#b0b0aa'][((u % 4) + 4) % 4]; if (((x * 5 + u * 11) % 29) < 2) col = '#84847e'; if (y < -R + 3) col = '#dcdcd4'; else if (y > R - 4) col = '#6c6c68'; if (x > 48 && x < 52) col = y < -R + 3 ? '#fff0a0' : '#e8b428';
    g.px(x, 15 + y, col);
  }
  g.ell(12, 15, 9, 14, '#84847e'); g.ell(12, 15, 8, 13, '#ccccc4'); g.ell(12, 15, 5.6, 9.6, '#3a3a40'); g.ell(13, 16, 4, 7.6, '#24242a'); const q = f * Math.PI / 2; g.px(12 + Math.cos(q) * 7, 15 + Math.sin(q) * 11.4, '#e8b428'); g.px(12 - Math.cos(q) * 7, 15 - Math.sin(q) * 11.4, '#e8b428');
}
// kenderaan bandar: rekaan sendiri, tiada jenama sebenar; semua menghadap kanan
function roda(g, x, y) { g.circ(x, y, 3.4, '#1a1626'); g.circ(x, y, 1.6, '#aab4c4'); }
function drawKereta(g, a, b, hi, teksi) {
  g.poly([[8, 6], [12, 0], [25, 0], [31, 6]], b); g.poly([[10, 6], [13, 1], [18, 1], [18, 6]], '#a8d8ee'); g.poly([[20, 6], [20, 1], [25, 1], [29, 6]], '#a8d8ee'); g.line(14, 5, 16, 2, '#ffffff'); g.line(23, 5, 24, 2, '#ffffff');
  g.rect(0, 6, 38, 7, a); g.hline(1, 36, 6, hi); g.rect(0, 11, 38, 2, b); g.vline(19, 7, 11, b); g.hline(14, 16, 8, b); g.hline(22, 24, 8, b); g.rect(36, 7, 2, 2, '#fff0b0'); g.rect(0, 7, 2, 2, '#ff7a3a'); if (teksi) { g.rect(16, -3, 7, 3, '#fff6dc'); g.hline(17, 21, -2, '#1a1626'); for (let x = 3; x < 35; x += 4) { g.px(x, 9, '#1a1626'); g.px(x + 1, 10, '#1a1626'); } }
  roda(g, 8, 13); roda(g, 29, 13);
}
function drawBas(g) {
  g.rect(0, 0, 72, 25, '#f2f4f6'); g.hline(1, 70, 0, '#ffffff'); g.rect(0, 15, 72, 8, '#1f8a5a'); g.rect(0, 13, 72, 2, '#ffd447'); g.rect(0, 23, 72, 2, '#3a4454');
  for (const x of [3, 14, 25, 36]) { g.rect(x, 3, 9, 8, '#35506a'); g.line(x + 1, 9, x + 5, 4, '#7fa8c4'); } g.rect(48, 3, 9, 19, '#35506a'); g.vline(52, 3, 21, '#f2f4f6'); g.rect(61, 3, 11, 10, '#a8d8ee'); g.line(63, 11, 67, 4, '#ffffff'); g.rect(70, 17, 2, 3, '#fff0b0'); g.rect(0, 17, 2, 3, '#ff7a3a'); g.rect(58, -2, 12, 3, '#1a1626'); g.hline(60, 67, -1, '#ffd447');
  roda(g, 14, 25); roda(g, 60, 25);
}
function drawLori(g) { g.rect(0, 0, 32, 18, '#e8b04a'); g.hline(0, 31, 0, '#ffe08a'); for (let x = 4; x < 32; x += 5) g.vline(x, 2, 17, '#c08a2a'); g.poly([[33, 5], [42, 5], [47, 12], [47, 19], [33, 19]], '#3f78c0'); g.poly([[36, 7], [41, 7], [44, 12], [36, 12]], '#a8d8ee'); g.rect(0, 18, 47, 3, '#3a4454'); g.rect(45, 14, 2, 2, '#fff0b0'); roda(g, 9, 21); roda(g, 38, 21); }
function drawVan(g) { g.poly([[0, 0], [28, 0], [35, 7], [38, 8], [38, 16], [0, 16]], '#eef2f6'); g.poly([[24, 2], [28, 2], [33, 7], [24, 7]], '#a8d8ee'); g.rect(13, 2, 9, 5, '#35506a'); g.rect(2, 2, 9, 5, '#35506a'); g.rect(0, 10, 38, 2, '#7a5ab0'); g.rect(0, 15, 38, 2, '#8a94a4'); g.rect(36, 11, 2, 2, '#fff0b0'); roda(g, 8, 16); roda(g, 29, 16); }
function drawKapcai(g, a, b) {                              // penunggang bertopi keledar, berbaju lengan panjang
  roda(g, 4, 17); roda(g, 19, 17); g.line(5, 16, 11, 12, '#5a6474'); g.poly([[3, 11], [12, 11], [16, 15], [7, 15]], a); g.line(15, 9, 19, 16, a); g.hline(14, 17, 8, '#1a1626'); g.rect(1, 8, 8, 3, '#1a1626');
  g.poly([[5, 9], [7, 3], [12, 3], [12, 9]], b); g.line(11, 5, 15, 8, b); g.line(12, 6, 15, 9, b); g.line(8, 10, 13, 10, '#3a3f5a'); g.line(13, 10, 12, 15, '#3a3f5a'); g.circ(10, 0, 3.6, '#ffd447'); g.rect(11, 0, 4, 2, '#35506a');
}
// latar bandar: jalur berulang dilukis sekali sahaja; `lit` = lapisan lampu malam
function jalur(w, h, fn) { const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, day = mk(), lit = mk(); fn(day.getContext('2d'), lit.getContext('2d')); return { day, lit, w, h }; }
const h01 = (n) => hash(n) * 0.5 + 0.5;
function jalurJauh(a, l) {                                  // menara di kejauhan (rekaan sendiri, bukan tiruan tepat bangunan sebenar)
  const H0 = 134, B = (x, w, h, c, hi) => { a.fillStyle = c; a.fillRect(x, H0 - h, w, h); a.fillStyle = hi; a.fillRect(x, H0 - h, Math.max(1, w >> 3), h); };
  const tk = (x, w, h, k) => { for (let yy = H0 - h + 3; yy < H0 - 2; yy += 3) for (let xx = x + 2; xx < x + w - 1; xx += 3) { a.fillStyle = 'rgba(60,96,130,0.35)'; a.fillRect(xx, yy, 1, 2); if (h01(xx * 13 + yy * 7 + k) > 0.5) { l.fillStyle = h01(xx + yy * 3) > 0.25 ? '#ffe08a' : '#a8e4ff'; l.fillRect(xx, yy, 1, 2); } } };
  for (let x = -4, k = 0; x < 640; k++) { const w = 12 + Math.floor(h01(k * 7 + 1) * 13), h = 18 + Math.floor(h01(k * 11 + 4) * 38); B(x, w, h, k % 2 ? '#8fb0c6' : '#9cbccc', '#b8d2de'); tk(x, w, h, k); if (k % 4 === 0) { a.fillStyle = '#8fb0c6'; a.fillRect(x + (w >> 1), H0 - h - 7, 1, 7); } x += w - 1; }
  for (const x of [148, 178]) {                                                                // menara berkembar bertingkat-tingkat
    for (const [w, h] of [[17, 62], [15, 80], [12, 92], [8, 100], [4, 106]]) B(x + 9 - (w >> 1), w, h, '#7898b2', '#c4dce8'); tk(x + 1, 16, 92, x);
    a.fillStyle = '#d8e8f0'; for (const h of [62, 80, 92, 100]) a.fillRect(x + 3, H0 - h, 12, 1); a.fillRect(x + 9, H0 - 122, 1, 17); l.fillStyle = '#fff6d0'; for (const h of [62, 80, 92, 100]) l.fillRect(x + 3, H0 - h, 12, 1); l.fillRect(x + 9, H0 - 122, 1, 17);
  }
  a.fillStyle = '#7898b2'; a.fillRect(165, H0 - 50, 14, 4); a.fillStyle = '#d8e8f0'; a.fillRect(165, H0 - 51, 14, 1); l.fillStyle = '#fff6d0'; l.fillRect(165, H0 - 49, 14, 2);
  a.fillStyle = '#a4b8c4'; a.fillRect(338, H0 - 84, 4, 84); a.fillStyle = '#c8d8e0'; a.fillRect(338, H0 - 84, 1, 84);        // menara tinjau
  for (const [y, w] of [[96, 6], [94, 14], [92, 18], [89, 16], [86, 10], [84, 6]]) { a.fillStyle = '#8aa6b8'; a.fillRect(340 - (w >> 1), H0 - y, w, 3); } a.fillStyle = '#d8e8f0'; a.fillRect(331, H0 - 91, 18, 1); a.fillStyle = '#a4b8c4'; a.fillRect(339, H0 - 116, 2, 20);
  l.fillStyle = '#ffb0e0'; l.fillRect(331, H0 - 91, 18, 2); l.fillStyle = '#b8a0ff'; for (let y = 82; y > 2; y -= 6) l.fillRect(338, H0 - y, 4, 2); l.fillStyle = '#ff6a6a'; l.fillRect(339, H0 - 116, 2, 2);
  for (let y = 0; y < 118; y++) { const w = Math.round(22 - y * 0.12 - (y > 96 ? (y - 96) * 0.45 : 0)); if (w < 1) break; const x = 520 - (w >> 1); a.fillStyle = '#7f9fba'; a.fillRect(x, H0 - y - 1, w, 1); a.fillStyle = '#b4d0e0'; a.fillRect(x + Math.round(w * (0.2 + (y % 40) / 80)), H0 - y - 1, 2, 1); if (y % 5 === 0 && y < 100) { l.fillStyle = '#bfe8ff'; l.fillRect(x + 1, H0 - y - 1, w - 2, 1); } }
  a.fillStyle = '#b4d0e0'; a.fillRect(520, H0 - 132, 1, 24); l.fillStyle = '#ffffff'; l.fillRect(520, H0 - 132, 1, 24);
}
function jalurTengah(a, l) {                                // pejabat & pangsapuri di belakang landasan
  const H0 = 74, C = [['#d8c8a8', '#b8a482', '#5f7f98'], ['#9ab4c4', '#7894a6', '#3f6480'], ['#c8d4d0', '#a0b0ac', '#58808a'], ['#e0b49a', '#ba8a70', '#6a7488'], ['#b0b8d0', '#8a94b0', '#4a5f8a']];
  for (let x = 0, k = 0; x < 520; k++) {
    const w = Math.min(520 - x, 20 + Math.floor(h01(k * 5 + 2) * 18)), h = 30 + Math.floor(h01(k * 9 + 8) * 40), [c1, c2, c3] = C[k % 5]; if (w < 8) break;
    a.fillStyle = c1; a.fillRect(x, H0 - h, w, h); a.fillStyle = c2; a.fillRect(x + w - 4, H0 - h, 4, h); a.fillStyle = '#f2eee2'; a.fillRect(x, H0 - h, w, 1); if (k % 3 === 0) { a.fillStyle = c2; a.fillRect(x + 4, H0 - h - 4, 8, 4); }
    for (let yy = H0 - h + 4; yy < H0 - 3; yy += 5) for (let xx = x + 3; xx < x + w - 6; xx += 5) { a.fillStyle = c3; a.fillRect(xx, yy, 3, 3); if (h01(xx * 3 + yy * 17 + k) > 0.42) { l.fillStyle = h01(xx + yy) > 0.2 ? '#ffd870' : '#c8f0ff'; l.fillRect(xx, yy, 3, 3); } }
    x += w + (k % 4 === 3 ? 5 : 0);
  }
}
const KEDAI = ['KOPI', 'ROTI', 'BUKU', 'BUTIK', 'KUIH', 'JAHIT', 'SATAY', 'BATIK'];
function jalurKedai(a, l) {                                 // deretan rumah kedai lama
  const H0 = 52, C = [['#f0d8a0', '#2f8a7a'], ['#a8d8d0', '#c86a3a'], ['#f4c0b0', '#3a6aa8'], ['#d0dca0', '#7a4a8a'], ['#f6ecd4', '#2f7a4a'], ['#b8cce8', '#b8782a'], ['#f0c890', '#3a7a8a'], ['#e4c8e0', '#5a6a2a']];
  for (let k = 0; k < 8; k++) {
    const x = k * 44 + (k > 3 ? 56 : 0), [w1, s1] = C[k];
    a.fillStyle = w1; a.fillRect(x, 6, 44, 46); a.fillStyle = 'rgba(60,40,40,0.25)'; a.fillRect(x + 43, 6, 1, 46); a.fillStyle = '#a8583c'; a.fillRect(x, 3, 44, 5); a.fillStyle = '#7f3a28'; for (let q = 0; q < 44; q += 3) a.fillRect(x + q, 4, 1, 4); a.fillStyle = '#ffffff'; a.fillRect(x, 8, 44, 1);
    if (k % 2) { a.fillStyle = w1; a.fillRect(x + 12, 0, 20, 7); a.fillStyle = '#ffffff'; a.fillRect(x + 12, 0, 20, 1); a.fillRect(x + 20, 2, 4, 3); }
    for (const q of [5, 18, 31]) { a.fillStyle = '#ffffff'; a.fillRect(x + q - 1, 11, 10, 13); a.fillStyle = s1; a.fillRect(x + q, 12, 8, 11); a.fillStyle = 'rgba(255,255,255,0.4)'; for (let y = 13; y < 23; y += 2) a.fillRect(x + q, y, 8, 1); a.fillStyle = '#ffffff'; a.fillRect(x + q + 4, 12, 1, 11); l.fillStyle = 'rgba(255,214,110,0.8)'; if ((k + q) % 3) l.fillRect(x + q, 12, 8, 11); }
    a.fillStyle = s1; a.fillRect(x + 1, 25, 42, 8); a.fillStyle = '#3a2c30'; a.fillRect(x + 3, 35, 38, 17); l.fillStyle = '#ffd870'; l.fillRect(x + 5, 36, 34, 15); a.fillStyle = '#8a7a70'; for (let q = 6; q < 38; q += 7) a.fillRect(x + q, 40, 5, 9); a.fillStyle = w1; for (const q of [0, 20, 40]) a.fillRect(x + q, 33, 4, 19);
  }
  for (const x of [178, 206, 410, 436, 464]) { a.fillStyle = '#6e4a2e'; a.fillRect(x + 12, 34, 3, 18); for (const [dx, dy, r, q] of [[13, 24, 13, '#2c7a40'], [7, 28, 8, '#246638'], [20, 27, 8, '#246638'], [12, 19, 9, '#3f9a50']]) { a.fillStyle = q; pixCircle(a, x + dx, dy, r); } }
}

const S = {};
function buildSprites() {
  S.vespa = [0, 1].map((f) => sprite(50, 44, (g) => { g.ox = 7; g.oy = 5; drawVespa(g, f, true); }));
  S.pecah = sprite(26, 9, (g) => { g.ell(12, 6, 11, 1.6, '#d99a4a'); for (const [x, y, c] of [[2, 5, '#f2cf86'], [7, 4, '#f4c271'], [16, 5, '#f2cf86'], [20, 6, '#f4c271'], [11, 6, '#fbf3e4']]) g.rect(x, y, 2, 2, c); g.poly([[4, 5], [6, 0], [9, 5]], PAL.jar); g.poly([[13, 5], [17, 1], [18, 5]], PAL.jar); g.vline(6, 1, 4, PAL.white); g.rect(20, 2, 4, 2, PAL.lid); });
  S.vespaHurt = sprite(50, 44, (g) => { g.ox = 7; g.oy = 5; drawVespa(g, 0, true, 'hurt'); });
  S.vespaRain = [0, 1].map((f) => sprite(50, 44, (g) => { g.ox = 7; g.oy = 5; drawVespa(g, f, true, 'ride', true); }));
  S.vespaRainHurt = sprite(50, 44, (g) => { g.ox = 7; g.oy = 5; drawVespa(g, 0, true, 'hurt', true); });
  S.vespaBare = sprite(50, 44, (g) => { g.ox = 7; g.oy = 5; drawVespa(g, 0, false); });
  S.ratap = [0, 1, 2].map((f) => sprite(33, 36, (g) => { g.ox = 3; drawRatap(g, f); }));
  S.puff = {}; for (const col of ['smoke', 'dust', 'dark']) S.puff[col] = [0, 1, 2, 3, 4].map((k) => sprite(23, 23, (g) => drawPuff(g, k, col), PUFF_COL[col][3]));
  S.explo = [0, 1, 2, 3, 4].map((k) => sprite(31, 31, (g) => drawExplo(g, k), k >= 3 ? '#26232f' : '#7a2a12'));
  S.chips = { rock: sprite(8, 7, (g) => drawChip(g, PAL.rock)), dung: sprite(8, 7, (g) => drawChip(g, PAL.dung)), coco: sprite(8, 7, (g) => drawChip(g, PAL.coconut)), wood: sprite(8, 7, (g) => drawChip(g, PAL.wood)), leaf: sprite(8, 7, (g) => drawChip(g, '#3f8a3e')), poop: sprite(8, 7, (g) => drawChip(g, '#ecece4')) };
  S.bolt = sprite(5, 5, drawBolt);
  S.jemuran = sprite(42, 29, drawJemuran);
  S.tempayan = sprite(16, 18, drawTempayan);
  S.fgGrass = sprite(28, 33, drawFgGrass, '#10261a');
  S.fgRock = sprite(22, 17, drawFgRock);
  S.fgPost = sprite(21, 36, drawFgPost);
  S.tayar = [0, 1, 2, 3].map((f) => sprite(28, 28, (g) => drawTayar(g, f)));
  S.house = [0, 1, 2, 3].map((v) => sprite(82, 72, (g) => { g.oy = 2; drawHouse(g, v); }));
  S.houseFar = sprite(28, 23, drawHouseFar, '#5a3a2a');
  S.palm = sprite(48, 90, drawPalm);
  S.palmFar = sprite(48, 90, drawPalm, null);
  S.banana = sprite(32, 46, drawBanana);
  S.bush = sprite(27, 15, drawBush);
  S.rock = sprite(18, 13, drawRock);
  S.dung = sprite(16, 9, drawDung);
  S.coconut = sprite(12, 12, drawCoconut);
  S.warn = sprite(16, 15, drawWarn);
  S.kuih = [sprite(11, 11, drawSemperit), sprite(11, 11, drawTart), sprite(11, 11, drawBangkit), sprite(12, 10, drawKekLapis)];
  S.jar = sprite(15, 18, drawJar);
  S.ketupat = sprite(15, 18, (g) => { g.oy = 5; drawKetupat(g); });
  S.gift = sprite(10, 10, drawGift);
  S.pelita = sprite(8, 23, drawPelita);
  S.cloud = [sprite(42, 18, (g) => drawCloud(g, 40), '#c7d3f2'), sprite(28, 13, (g) => drawCloud(g, 26), '#c7d3f2')];
  S.orangJerami = sprite(23, 28, drawOrangJerami);
  S.sign = sprite(23, 36, drawSign);
  S.awas = sprite(23, 36, drawAwas);
  // Laluan bersama, Kampung A (Ketupat), Kampung B (Lemang, bukit & buluh), Rumah Tok
  S.warga = {};
  S.orang = [0, 1, 2].map((v) => [0, 1].map((f) => sprite(16, 26, (g) => drawCustomer(g, v, f))));
  S.treeFall = sprite(44, 81, drawTreeFall);
  S.chopper = [0, 1].map((f) => sprite(64, 36, (g) => { g.oy = 2; drawChopper(g, f); }));
  S.bamboo = sprite(36, 82, drawBamboo);
  S.rumpun = [1, 2, 3].map((k) => sprite(66, 124, (g) => drawRumpun(g, k), '#1c3324'));
  S.palas = [1, 2].map((k) => sprite(46, 50, (g) => drawPalas(g, k)));
  S.rumpunFar = [4, 5].map((k) => sprite(66, 124, (g) => drawRumpun(g, k, true), null));
  S.rockMoss = sprite(18, 13, drawRockMoss);
  S.simpang = sprite(42, 60, drawSimpang);
  S.houseK = [0, 1, 2, 3].map((v) => sprite(82, 72, (g) => { g.oy = 2; drawKutai(g, v); }));
  S.houseB = [0, 1, 2, 3].map((v) => sprite(82, 72, (g) => { g.oy = 2; drawTeres(g, v); }));
  S.blok = sprite(46, 108, (g) => { g.oy = 3; drawBlok(g); }); S.lampu = sprite(27, 74, drawLampu); S.hentian = sprite(50, 40, drawHentian); S.tong3 = sprite(31, 21, drawTong3); S.hujan2 = sprite(47, 72, drawHujanHujan);
  S.gerai = sprite(50, 41, drawGerai); S.tiangTren = sprite(17, 41, drawTiangTren); S.kon = sprite(16, 11, drawKon); S.bomba = sprite(22, 21, drawBomba); S.akhbar = [0, 1].map((f) => sprite(19, 13, (g) => drawAkhbar(g, f))); S.pasu = sprite(17, 16, (g) => { g.oy = 2; drawPasu(g); });
  S.paip = [0, 1, 2, 3].map((f) => sprite(62, 32, (g) => drawPaip(g, f)));
  S.kereta = [['#f4f4f0', '#b8bcc4', '#ffffff'], ['#3f8ad0', '#2a5f98', '#8fc4f4'], ['#9aa4b4', '#6a7484', '#d0d8e4'], ['#3fa070', '#2a7450', '#8ad8b0'], ['#ffc83a', '#d09018', '#ffe890', true]].map(([a, b, h, tx]) => sprite(40, 23, (g) => { g.oy = 4; drawKereta(g, a, b, h, tx); }));
  S.bas = sprite(74, 33, (g) => { g.oy = 3; drawBas(g); }); S.lori = sprite(49, 27, drawLori); S.van = sprite(40, 22, drawVan); S.kapcai = [['#3f8ad0', '#f0e4c8'], ['#3fa070', '#7a5ab0']].map(([a, b]) => sprite(25, 26, (g) => { g.oy = 5; drawKapcai(g, a, b); }));
  S.kotaJauh = jalur(640, 134, jalurJauh); S.kotaTengah = jalur(520, 74, jalurTengah); S.kedai = jalur(492, 52, jalurKedai);
  S.opahHouse = sprite(154, 102, (g) => { g.oy = 2; drawOpahHouse(g); });
  S.oven = sprite(48, 50, drawOven);
  S.billboard = sprite(66, 44, drawBillboard);
  S.opah = [0, 1].map((f) => sprite(16, 27, (g) => drawOpahLady(g, f)));
  S.tong = [0, 1, 2].map((f) => sprite(16, 15, (g) => drawTong(g, f)));
  S.tempurung = [0, 1].map((f) => sprite(9, 9, (g) => drawTempurung(g, f)));
  S.booster = sprite(17, 17, (g) => { g.circ(8, 8, 8, '#c8862a'); g.circ(8, 8, 7, '#ffd447'); g.circ(8, 8, 5.4, '#fff3b0'); g.poly([[9, 2], [4, 9], [8, 9], [7, 14], [12, 7], [8.6, 7], [11, 2]], '#e8640a'); });
  S.duit = sprite(11, 14, drawDuit);
  S.mercun = sprite(16, 13, (g) => { g.oy = 3; drawMercun(g); });
  S.guni = [0, 1].map((f) => sprite(40, 24, (g) => drawGuni(g, f)));
  S.durianTree = sprite(48, 90, drawDurianTree);
  S.durian = sprite(14, 15, (g) => { g.oy = 2; drawDurian(g); });
  S.meriam = sprite(42, 22, drawMeriam);
  S.wau = [0, 1].map((f) => sprite(16, 15, (g) => drawWau(g, f)));
  S.batang = sprite(16, 11, drawBatang);
  S.dahan = sprite(28, 12, drawDahan);
  S.payung = [0, 1].map((f) => sprite(19, 14, (g) => drawPayung(g, f)));
  S.kayu = [0, 1, 2, 3].map((f) => sprite(64, 32, (g) => drawKayu(g, f)));
  S.nipah = sprite(42, 58, drawNipah);
  S.bakau = sprite(42, 46, drawBakau);
  S.pondok = sprite(42, 38, drawPondok);
  S.sampan = sprite(34, 10, drawSampan);
  S.khemah = sprite(44, 28, drawKhemah);
  // bulan sabit (anak bulan Syawal)
  const m = document.createElement('canvas'); m.width = 24; m.height = 24; const mg = m.getContext('2d');
  mg.fillStyle = '#fff4c2'; pixCircle(mg, 12, 12, 10); mg.globalCompositeOperation = 'destination-out'; pixCircle(mg, 17, 9, 9);
  S.moon = m;
  // ikon untuk HTML
  const root = document.documentElement.style;
  root.setProperty('--heart-full', `url(${balangURI(true)})`);
  root.setProperty('--heart-empty', `url(${balangURI(false)})`);
  root.setProperty('--gift', `url(${S.gift.toDataURL()})`);
}
function pixCircle(c, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); c.fillRect(cx - w, cy + y, w * 2, 1); } }
function balangURI(ada) {                                                      // ikon nyawa: balang kuih penuh / balang pecah
  const g = new PG(11, 12); g.ox = 1; g.oy = 1;
  if (ada) { g.rect(1, 0, 7, 2, PAL.lid); g.hline(1, 7, 1, PAL.lidS); g.rect(0, 2, 9, 8, PAL.jar); g.rect(1, 6, 7, 3, '#f2b860'); g.px(2, 5, '#f2cf86'); g.px(5, 5, '#f2cf86'); g.rect(2, 4, 5, 2, '#e3141f'); g.vline(0, 3, 8, PAL.white); g.outline(PAL.ink); }
  else { for (const [x, y] of [[0, 6], [1, 7], [2, 5], [3, 7], [4, 6], [5, 7], [6, 5], [7, 7], [8, 6]]) g.vline(x, y, 9, '#4d5a66'); g.outline('#2c2438'); }
  return g.canvas().toDataURL();
}

// ============================================================
// Audio — gamelan Melayu & zapin raya (gubahan asal, disintesis WebAudio)
//   menu   : gamelan Melayu (saron, keromong, gambang, kenong, gong agung, gendang ibu/anak)
//   permainan : zapin ronggeng raya (rakaman, lihat LAGU); tinggal satu balang = naik satu semiton + degup jantung
//   pening : lagu "pening-pening" untuk skrin ALAHAI OPPS
// ============================================================
const MIDI = (n) => { const m = n.match(/^([A-G])(b|#)?(\d)$/); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
const noteF = (n) => mf(MIDI(n));

// [nota, panjang dalam 1/16]. '-' = rehat
function seqToSong(bars, roots, barLen = 16) {
  const len = bars.length * barLen, onset = new Array(len).fill(null), held = new Array(len).fill(0);
  let s = 0;
  for (const bar of bars) for (const [n, l] of bar) { if (n !== '-') onset[s] = { m: MIDI(n), len: l }; for (let k = 0; k < l; k++) held[s + k] = n === '-' ? -1 : MIDI(n); s += l; }
  for (let i = 0; i < len; i++) if (held[i] < 0) held[i] = held[(i + len - 1) % len] > 0 ? held[(i + len - 1) % len] : MIDI('D4');
  return { len, bars: bars.length, onset, held, roots: (roots || []).map(MIDI) };
}
// Menu: gamelan Melayu (gaya Terengganu) — pentatonik major D E F# A B, satu not balungan setiap ketukan
const MENU_TUNE = ('A4 B4 A4 F#4  E4 F#4 A4 A4  B4 D5 B4 A4  F#4 E4 D4 D4  ' +
  'F#4 A4 B4 D5  E5 D5 B4 A4  B4 A4 F#4 E4  F#4 E4 D4 D4  ' +
  'D5 E5 D5 B4  A4 B4 D5 D5  E5 D5 B4 A4  B4 A4 F#4 F#4  ' +
  'A4 F#4 E4 D4  E4 F#4 A4 B4  A4 F#4 E4 F#4  E4 D4 D4 D4').trim().split(/\s+/);
const SONG_MENU = { beats: MENU_TUNE.map(MIDI), len: MENU_TUNE.length * 4 };
const PENTA = []; for (let o = 3; o <= 7; o++) for (const n of [2, 4, 6, 9, 11]) PENTA.push(o * 12 + n);
const pentaIdx = (m) => { let best = 0; for (let i = 0; i < PENTA.length; i++) if (Math.abs(PENTA[i] - m) < Math.abs(PENTA[best] - m)) best = i; return best; };
const GENDANG_IBU = 'D..T.DT.', GENDANG_ANAK = '.t.t..t.';
// ---- Lagu dalam permainan ----
// Zapin ronggeng raya (rakaman The Baker): satu lagu untuk semua kampung, main dari mula hingga tamat.
// `len` = tempoh satu pusingan (75 bar 4/4, 99 BPM); `denyut` = panjang satu 1/8, untuk degup jantung bila tinggal satu balang.
const LAGU = { src: 'assets/lagu-raya.mp3', len: 181.8182, denyut: 60 / 198 };


const Sfx = {
  ctx: null, master: null, musicGain: null, muted: store.get('vrtb_muted', false),
  musicOn: false, timer: null, step: 0, nextT: 0, track: 'menu', level: 1, tense: false, ksCache: {},
  init() {
    if (FRAME) return;
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { const AC = window.AudioContext || window.webkitAudioContext; this.attach(new AC()); this.loadSongs(); } catch (e) { this.ctx = null; }
  },
  attach(ctx, forceOn) {
    this.ctx = ctx; this.ksCache = {};
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2; comp.connect(ctx.destination);
    this.master = ctx.createGain(); this.master.gain.value = (this.muted && !forceOn) ? 0 : 0.7; this.master.connect(comp);
    this.musicGain = ctx.createGain(); this.musicGain.gain.value = 0.6; this.duckG = ctx.createGain(); this.musicGain.connect(this.duckG); this.duckG.connect(this.master);
    const len = Math.floor(ctx.sampleRate * 0.6); this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  setMuted(m) { this.muted = m; store.set('vrtb_muted', m); if (this.master) this.master.gain.value = m ? 0 : 0.7; },
  now() { return this.ctx ? this.ctx.currentTime : 0; },

  // ---------- blok binaan bunyi ----------
  env(type, f, t, decay, vol, dest, o = {}) {
    const c = this.ctx, osc = c.createOscillator(), g = c.createGain();
    osc.type = type; osc.frequency.setValueAtTime(o.f0 || f, t);
    if (o.f0) osc.frequency.exponentialRampToValueAtTime(f, t + (o.glide || 0.02));
    if (o.fEnd) osc.frequency.exponentialRampToValueAtTime(o.fEnd, t + (o.glide || decay));
    if (o.wob) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.wob; lg.gain.value = f * (o.wobDepth || 0.03); l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + decay + 0.05); }
    const a = o.attack || 0.002;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + decay);
    osc.connect(g); g.connect(dest || this.master); osc.start(t); osc.stop(t + a + decay + 0.05);
  },
  noiseHit(t, decay, vol, ftype, freq, q, dest) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = ftype; f.frequency.value = freq; if (q) f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    s.connect(f); f.connect(g); g.connect(dest || this.master); s.start(t, Math.random() * 0.3); s.stop(t + decay + 0.02);
  },
  // gambus: tali dipetik (Karplus-Strong)
  ks(f) {
    const sr = this.ctx.sampleRate, N = Math.max(2, Math.round(sr / f));
    if (this.ksCache[N]) return this.ksCache[N];
    const len = Math.floor(sr * 1.3), buf = this.ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), line = new Float32Array(N);
    let prev = 0; for (let i = 0; i < N; i++) { prev = prev * 0.35 + (Math.random() * 2 - 1) * 0.65; line[i] = prev; }
    let idx = 0, mx = 0;
    for (let i = 0; i < len; i++) { const a = line[idx], b = line[(idx + 1) % N]; d[i] = a; line[idx] = (a + b) * 0.5 * 0.9968; idx = (idx + 1) % N; if (Math.abs(a) > mx) mx = Math.abs(a); }
    for (let i = 0; i < len; i++) d[i] /= (mx || 1);
    return (this.ksCache[N] = { buf, N });
  },
  gambus(f, t, vol, dur, o = {}) {
    const c = this.ctx, k = this.ks(f), s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(), pk = c.createBiquadFilter();
    s.buffer = k.buf; const rate = f * k.N / c.sampleRate; s.playbackRate.setValueAtTime(rate, t);
    if (o.bend) s.playbackRate.exponentialRampToValueAtTime(rate * o.bend, t + (o.bendT || 0.3));
    lp.type = 'lowpass'; lp.frequency.value = o.dark ? 1100 : 3800;
    pk.type = 'peaking'; pk.frequency.value = 750; pk.Q.value = 1.2; pk.gain.value = 5;
    const end = t + Math.max(0.12, dur) + 0.22;
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, end - 0.22); g.gain.exponentialRampToValueAtTime(0.0001, end);
    s.connect(lp); lp.connect(pk); pk.connect(g); g.connect(o.dest || this.musicGain); s.start(t); s.stop(end + 0.02);
  },
  metal(f, t, vol, decay, parts, beat, dest, o) {
    for (const [r, a, dk] of parts) this.env('sine', f * r, t, decay * dk, vol * a, dest, o);
    if (beat) this.env('sine', f + beat, t, decay, vol * 0.45, dest, o);
  },
  saron(f, t, vol, decay = 1.1, dest) { this.metal(f, t, vol, decay, [[1, 1, 1], [2.76, 0.32, 0.25], [5.4, 0.12, 0.1]], 2.4, dest || this.musicGain); },
  bonang(f, t, vol, dest, o) { this.metal(f, t, vol, 0.65, [[1, 1, 1], [2.42, 0.28, 0.3], [4.1, 0.09, 0.12]], 1.7, dest || this.musicGain, { f0: f * 1.015, glide: 0.025, ...(o || {}) }); },
  kenong(f, t, vol, dest) { this.metal(f, t, vol, 1.4, [[1, 1, 1], [2.01, 0.22, 0.35], [3.1, 0.08, 0.15]], 1.3, dest || this.musicGain, { attack: 0.006 }); },
  gong(t, vol, dest) {
    const d = dest || this.musicGain, f = 68;
    this.env('sine', f, t, 4.2, vol, d, { attack: 0.025, f0: f * 1.04, glide: 0.25 });
    this.env('sine', f + 0.7, t, 4.2, vol * 0.8, d, { attack: 0.025 });
    this.env('sine', f * 2.01, t, 1.6, vol * 0.25, d, { attack: 0.02 });
    this.env('sine', f * 2.93, t, 0.7, vol * 0.1, d, { attack: 0.01 });
    this.noiseHit(t, 0.12, vol * 0.25, 'lowpass', 220, 0, d);
  },
  dung(t, vol, dest) { this.env('sine', 88, t, 0.2, vol, dest || this.musicGain, { f0: 170, glide: 0.09 }); this.noiseHit(t, 0.03, vol * 0.3, 'lowpass', 900, 0, dest || this.musicGain); },
  tak(t, vol, bp = 2600, dest) { this.noiseHit(t, 0.07, vol, 'bandpass', bp, 1.3, dest || this.musicGain); this.env('triangle', 540, t, 0.04, vol * 0.35, dest || this.musicGain); },
  dok(t, vol, dest) { this.env('sine', 54, t, 0.36, vol, dest || this.musicGain, { f0: 100, glide: 0.18 }); },
  kesi(t, vol, dest) { this.noiseHit(t, 0.1, vol, 'highpass', 6500, 0, dest || this.musicGain); },

  // biola: dua gergaji sedikit sumbang + vibrato lambat masuk
  violin(f, t, dur, vol, dest) {
    const c = this.ctx, g = c.createGain(), lp = c.createBiquadFilter(), pk = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 3000; lp.Q.value = 0.7;
    pk.type = 'peaking'; pk.frequency.value = 1600; pk.Q.value = 1.4; pk.gain.value = 5;
    const end = t + Math.max(0.07, dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol * 0.85, Math.max(t + 0.031, end - 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.09);
    lfo.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.007, t + Math.min(0.25, dur + 0.05)); lfo.connect(lg);
    for (const det of [-5, 5]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; lg.connect(o.frequency); o.connect(lp); o.start(t); o.stop(end + 0.12); }
    lp.connect(pk); pk.connect(g); g.connect(dest || this.musicGain); lfo.start(t); lfo.stop(end + 0.12);
  },
  // akordion: buluh berganda (musette)
  accNote(f, t, dur, vol, dark, dest) {
    const c = this.ctx, g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = dark ? 800 : 2300;
    const end = t + Math.max(0.05, dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.setValueAtTime(vol, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.06);
    for (const det of [-9, 9]) { const o = c.createOscillator(); o.type = dark ? 'sawtooth' : 'square'; o.frequency.value = f; o.detune.value = det; o.connect(lp); o.start(t); o.stop(end + 0.08); }
    lp.connect(g); g.connect(dest || this.musicGain);
  },
  accChord(root, t, dur, vol) { const r = 62 + (((root - 62) % 12) + 12) % 12; for (const m of [r, r + 4, r + 7]) this.accNote(mf(m), t, dur, vol); },
  keromong(f, t, vol, dest) { this.metal(f, t, vol, 0.95, [[1, 1, 1], [2.0, 0.16, 0.3], [3.0, 0.06, 0.12]], 1.1, dest || this.musicGain, { f0: f * 1.01, glide: 0.02, attack: 0.004 }); },
  gambang(f, t, vol, dest) { const d = dest || this.musicGain; this.env('sine', f, t, 0.22, vol, d); this.env('sine', f * 3.98, t, 0.04, vol * 0.3, d); this.noiseHit(t, 0.015, vol * 0.4, 'bandpass', 2500, 1, d); },
  kompang(t, vol, open, dest) {
    const d = dest || this.musicGain;
    if (open) { this.env('sine', 185, t, 0.12, vol * 0.8, d, { f0: 250, glide: 0.04 }); this.noiseHit(t, 0.05, vol * 0.45, 'bandpass', 900, 1, d); }
    else { this.noiseHit(t, 0.045, vol, 'bandpass', 1500, 1.5, d); this.env('triangle', 330, t, 0.03, vol * 0.45, d); }
  },
  gDung(t, vol, dest) { this.env('sine', 108, t, 0.28, vol, dest || this.musicGain, { f0: 150, glide: 0.05 }); this.noiseHit(t, 0.04, vol * 0.25, 'lowpass', 600, 0, dest || this.musicGain); },
  gTak(t, vol, dest) { this.noiseHit(t, 0.06, vol, 'bandpass', 2000, 2, dest || this.musicGain); this.env('triangle', 410, t, 0.05, vol * 0.4, dest || this.musicGain); },
  ching(t, vol, dest) { this.env('sine', 3900, t, 0.22, vol, dest || this.musicGain); this.env('sine', 5300, t, 0.16, vol * 0.6, dest || this.musicGain); this.noiseHit(t, 0.04, vol * 0.5, 'highpass', 7000, 0, dest || this.musicGain); },

  // seruling buluh: sinus lembut + nafas + vibrato
  flute(f, t, dur, vol, dest) {
    const c = this.ctx, g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), end = t + Math.max(0.08, dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.04); g.gain.setValueAtTime(vol * 0.85, Math.max(t + 0.041, end - 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.1);
    lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.3, dur + 0.05)); lfo.connect(lg);
    const o1 = c.createOscillator(); o1.type = 'sine'; o1.frequency.value = f; lg.connect(o1.frequency); o1.connect(g);
    const o2 = c.createOscillator(), g2 = c.createGain(); o2.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = 0.12; lg.connect(o2.frequency); o2.connect(g2); g2.connect(g);
    o1.start(t); o2.start(t); lfo.start(t); o1.stop(end + 0.12); o2.stop(end + 0.12); lfo.stop(end + 0.12);
    g.connect(dest || this.musicGain);
    this.noiseHit(t, 0.06, vol * 0.25, 'bandpass', f * 2, 2, dest || this.musicGain);
  },
  tamb(t, vol) { this.noiseHit(t, 0.09, vol, 'highpass', 7500); this.env('sine', 6100, t, 0.06, vol * 0.25, this.musicGain); },
  accChordQ(ch, t, dur, vol) { const r = 62 + (((ch.root - 62) % 12) + 12) % 12; for (const iv of ch.iv) this.accNote(mf(r + iv - (iv > 9 ? 12 : 0)), t, dur, vol); },

  // ---------- kesan bunyi ----------
  at(delay = 0) { return this.now() + delay; },
  jump() { if (!this.ctx) return; this.env('square', 620, this.at(), 0.12, 0.05, this.master, { f0: 300, glide: 0.1 }); },
  coin() { if (!this.ctx) return; const t = this.at(); this.bonang(noteF('A5'), t, 0.1, this.master); this.bonang(noteF('D6'), t + 0.06, 0.09, this.master); },
  jar() { if (!this.ctx) return; const t = this.at(); ['D5', 'F#5', 'A5', 'D6'].forEach((n, i) => this.bonang(noteF(n), t + i * 0.05, 0.1, this.master)); },
  life() { if (!this.ctx) return; const t = this.at(); ['D5', 'F#5', 'A5', 'C6', 'D6'].forEach((n, i) => this.saron(noteF(n), t + i * 0.07, 0.11, 0.8, this.master)); this.kenong(noteF('D5'), t + 0.38, 0.12, this.master); },
  deliver(perfect) {
    if (!this.ctx) return; const t = this.at();
    const ns = perfect ? ['D5', 'F#5', 'A5', 'Bb5', 'D6'] : ['D5', 'F#5', 'A5', 'D6'];
    ns.forEach((n, i) => this.bonang(noteF(n), t + i * 0.055, 0.1, this.master));
    this.kenong(noteF(perfect ? 'D5' : 'A4'), t + ns.length * 0.055, 0.14, this.master);
  },
  throwIt() { if (!this.ctx) return; this.env('triangle', 1100, this.at(), 0.15, 0.06, this.master, { f0: 500, glide: 0.14 }); },
  nope() { if (!this.ctx) return; this.tak(this.at(), 0.12, 1800, this.master); },
  hit() { if (!this.ctx) return; const t = this.at(); this.noiseHit(t, 0.25, 0.3, 'lowpass', 900); this.env('sawtooth', 70, t, 0.3, 0.12, this.master, { f0: 170, glide: 0.25 }); this.gambus(noteF('Eb3'), t, 0.35, 0.3, { bend: 0.75, dest: this.master }); },
  golek() { if (!this.ctx) return; const t = this.at(); for (let i = 0; i < 5; i++) { this.dok(t + i * 0.13, 0.22 + i * 0.03, this.master); this.env('sine', 95, t + i * 0.13, 0.1, 0.12, this.master, { f0: 170, glide: 0.08 }); } },
  splash() { if (!this.ctx) return; const t = this.at(); this.noiseHit(t, 0.5, 0.3, 'lowpass', 2000); this.env('sine', 120, t, 0.3, 0.1, this.master, { f0: 400, glide: 0.3 }); },
  thud() { if (!this.ctx) return; const t = this.at(); this.dok(t, 0.4, this.master); this.noiseHit(t, 0.12, 0.15, 'lowpass', 500); },
  whistle() { if (!this.ctx) return; this.env('sine', 500, this.at(), 0.6, 0.04, this.master, { f0: 1400, glide: 0.6 }); },
  miss() { if (!this.ctx) return; const t = this.at(); ['A4', 'F#4', 'Eb4'].forEach((n, i) => this.gambus(noteF(n), t + i * 0.13, 0.4, 0.15, { dest: this.master })); },
  phase() { if (!this.ctx) return; const t = this.at(); this.gong(t, 0.35, this.master); ['D5', 'Eb5', 'F#5', 'A5', 'D6'].forEach((n, i) => this.bonang(noteF(n), t + 0.05 + i * 0.07, 0.08, this.master)); },
  horn() { if (!this.ctx) return; const t = this.at(); const [a, b] = [392, 494]; for (const [f, d] of [[a, 0], [b, 0], [a, 0.26], [b, 0.26]]) this.env('square', f, t + d, 0.2, 0.06, this.master, { attack: 0.01 }); },
  engine() { if (!this.ctx) return; const t = this.at(); this.env('sawtooth', 58, t, 2.6, 0.1, this.master, { attack: 0.3, fEnd: 90, glide: 2.4, wob: 18, wobDepth: 0.12 }); this.noiseHit(t + 1.2, 1.2, 0.08, 'lowpass', 300); },
  // Amaran dari belakang: kuat, nada 400-2500 Hz (speaker telefon tak keluarkan bass), lagu diperlahankan, makin mendesak sehingga sampai (~1.55 s)
  tekan(fs, t, d, vol, type = 'square', f1 = 1) {                            // nada rata (bukan pudar) seperti hon sebenar
    const c = this.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.setValueAtTime(vol, t + d - 0.03); g.gain.linearRampToValueAtTime(0, t + d); lp.connect(g); g.connect(this.master);
    for (const f of fs) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1 !== 1) o.frequency.exponentialRampToValueAtTime(f * f1, t + d); o.connect(lp); o.start(t); o.stop(t + d + 0.02); }
  },
  amaran(k, tayar = false) {
    if (!this.ctx) return; const t = this.at(); this.duck(0.22, tayar ? 2 : 2.3);
    if (k === 'teksi') for (const d of [0, 0.2, 0.4, 0.75, 0.92, 1.09, 1.26]) this.tekan([523, 659], t + d, 0.13, 0.17);               // PIN PIN PIN!
    else if (k === 'bas') { this.tekan([311, 392, 466], t, 0.62, 0.15); this.tekan([311, 392, 466], t + 0.76, 0.8, 0.17); }               // PONNN! PONNNNN!
    else if (k === 'motor') {                                                                                                             // VROOM VROOM + pin pin
      [[0, 0.34], [0.38, 0.34], [0.76, 0.8]].forEach(([d, l], i) => { this.tekan([170, 257, 345], t + d, l, 0.15 + i * 0.02, 'sawtooth', 2.3); this.noiseHit(t + d, l, 0.12, 'bandpass', 1300, 0.8); });
      for (const d of [0.1, 0.24, 0.86, 1.0, 1.14]) this.tekan([740, 932], t + d, 0.09, 0.12);
    } else {                                                                                                                              // kayu / paip / tayar: ketukan golek makin laju + loceng amaran
      const akhir = tayar ? 1.2 : 1.55; let d = 0, j = 0.17;
      while (d < akhir) { const v = 0.3 + 0.25 * d / akhir; this.tak(t + d, v, tayar ? 1500 : 820, this.master); this.noiseHit(t + d, 0.09, v * 0.8, 'bandpass', tayar ? 1100 : 650, 0.9); this.dok(t + d, v, this.master); d += j; j = Math.max(0.065, j * 0.9); }
      for (let i = 0; i < (tayar ? 4 : 5); i++) this.tekan([i % 2 ? 784 : 988], t + i * 0.28, 0.16, 0.15);
    }
  },
  lalu() { if (!this.ctx) return; const t = this.at(); this.tekan([659, 830], t, 0.4, 0.07, 'square', 0.72); this.noiseHit(t, 0.4, 0.16, 'bandpass', 1100, 0.8); },   // melintas: nada menurun
  gemuruh() { if (!this.ctx) return; const t = this.at(); for (let i = 0; i < 16; i++) { const v = 0.1 + Math.min(i, 11) * 0.02; this.env('sine', 52, t + i * 0.15, 0.13, v, this.master, { f0: 92, glide: 0.09 }); this.noiseHit(t + i * 0.15, 0.09, v * 0.5, 'lowpass', 420); } },
  kaca() { if (!this.ctx) return; const t = this.at(); this.noiseHit(t, 0.16, 0.16, 'highpass', 4200); [2637, 3520, 4186, 3136].forEach((f, i) => this.env('triangle', f, t + i * 0.035, 0.16, 0.045, this.master)); },
  klang() { if (!this.ctx) return; const t = this.at(); for (const [f, v] of [[310, 0.09], [523, 0.06], [811, 0.04]]) this.env('triangle', f, t, 0.5, v, this.master, { f0: f * 1.04, glide: 0.1 }); this.noiseHit(t, 0.08, 0.2, 'bandpass', 1600, 1); },
  thunder() { if (!this.ctx) return; const t = this.at(); this.noiseHit(t, 1.6, 0.3, 'lowpass', 180); this.noiseHit(t + 0.05, 0.4, 0.22, 'lowpass', 900); this.env('sine', 48, t, 1.3, 0.2, this.master, { f0: 80, glide: 1.1 }); },
  zap() { if (!this.ctx) return; const t = this.at(); this.noiseHit(t, 0.25, 0.25, 'highpass', 2500); this.env('square', 120, t, 0.25, 0.06, this.master, { wob: 40, wobDepth: 0.3 }); },
  dum() { if (!this.ctx) return; const t = this.at(); this.noiseHit(t, 0.5, 0.35, 'lowpass', 500); this.env('sine', 45, t, 0.5, 0.3, this.master, { f0: 120, glide: 0.25 }); },
  pom() { if (!this.ctx) return; const t = this.at(); this.noiseHit(t, 0.12, 0.3, 'bandpass', 1800, 1); this.noiseHit(t + 0.08, 0.1, 0.25, 'bandpass', 2400, 1); },
  tuk() { if (!this.ctx) return; const t = this.at(); this.tak(t, 0.3, 1200, this.master); this.tak(t + 0.09, 0.22, 900, this.master); },
  steal() { if (!this.ctx) return; const t = this.at(); this.env('square', 900, t, 0.22, 0.05, this.master, { f0: 300, glide: 0.2 }); this.env('triangle', 200, t + 0.2, 0.3, 0.08, this.master, { f0: 600, glide: 0.25 }); },
  whoosh() { if (!this.ctx) return; this.noiseHit(this.at(), 0.4, 0.12, 'bandpass', 900, 0.8); },
  rain(on) {
    if (!this.ctx) return;
    if (on && !this.rainNode) {
      const c = this.ctx, s = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noiseBuf; s.loop = true; hp.type = 'highpass'; hp.frequency.value = 500; lp.type = 'lowpass'; lp.frequency.value = 3200;
      g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.linearRampToValueAtTime(0.07, c.currentTime + 1.2);
      s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(this.master); s.start(); this.rainNode = { s, g };
    } else if (!on && this.rainNode) {
      const { s, g } = this.rainNode, t = this.ctx.currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + 1); s.stop(t + 1.05); this.rainNode = null;
    }
  },
  chirp() { if (!this.ctx) return; const t = this.at(); this.env('sine', 2400, t, 0.08, 0.075, this.master, { f0: 1800, glide: 0.06 }); this.env('sine', 2700, t + 0.11, 0.08, 0.065, this.master, { f0: 2000, glide: 0.06 }); },
  krak() { if (!this.ctx) return; const t = this.at(); for (let i = 0; i < 4; i++) this.noiseHit(t + i * 0.05, 0.05, 0.22, 'bandpass', 900 + i * 300, 2); this.env('sawtooth', 120, t, 0.3, 0.06, this.master, { f0: 220, glide: 0.25 }); },
  splatS() { if (!this.ctx) return; this.noiseHit(this.at(), 0.08, 0.12, 'lowpass', 1200); },
  tick() { if (!this.ctx) return; this.kenong(noteF('A4'), this.at(), 0.16, this.master); },
  go() { if (!this.ctx) return; const t = this.at(); this.gong(t, 0.45, this.master); this.tak(t, 0.3, 2600, this.master); this.bonang(noteF('D6'), t, 0.1, this.master); },
  win() {
    if (!this.ctx) return; const t = this.at();
    // larian gambus + "tahtim" marwas + gong penutup
    ['D4', 'Eb4', 'F#4', 'G4', 'A4', 'Bb4', 'C5', 'D5'].forEach((n, i) => this.gambus(noteF(n), t + i * 0.07, 0.4, 0.1, { dest: this.master }));
    for (let i = 0; i < 8; i++) this.tak(t + 0.6 + i * 0.06, 0.25 + i * 0.02, 2600, this.master);
    this.dung(t + 1.1, 0.6, this.master); this.gong(t + 1.1, 0.6, this.master);
    ['D5', 'F#5', 'A5', 'D6'].forEach((n, i) => this.saron(noteF(n), t + 1.1 + i * 0.12, 0.12, 1.2, this.master));
  },
  trombone(f, t, dur, vol, wobble) {
    const c = this.ctx, g = c.createGain(), bp = c.createBiquadFilter(), end = t + dur;
    bp.type = 'lowpass'; bp.Q.value = 4; bp.frequency.setValueAtTime(380, t); bp.frequency.linearRampToValueAtTime(1500, t + 0.09); bp.frequency.linearRampToValueAtTime(650, end);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.04); g.gain.setValueAtTime(vol, end - 0.06); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.05);
    for (const [type, det] of [['sawtooth', 0], ['square', 6]]) {
      const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.frequency.linearRampToValueAtTime(f * 0.97, end);
      if (wobble) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 6.5; lg.gain.value = f * 0.035; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(end + 0.1); }
      o.connect(bp); o.start(t); o.stop(end + 0.1);
    }
    bp.connect(g); g.connect(this.master);
  },
  crash() {
    if (!this.ctx) return; const t = this.at();
    // "wah-wah-wah-waaah" — trombon sedih
    ['D4', 'C#4', 'C4'].forEach((n, i) => this.trombone(noteF(n), t + 0.3 + i * 0.36, 0.3, 0.19));
    this.trombone(noteF('B3'), t + 1.38, 1.1, 0.2, true);
    // meratap kuih raya, lepas tu ba-dum-tss
    this.tangis(t + 2.5);
    this.dok(t + 4.15, 0.5, this.master); this.dok(t + 4.3, 0.45, this.master);
    this.noiseHit(t + 4.48, 0.6, 0.12, 'highpass', 6000);
  },
  tuba(f, t, dur, vol) { this.env('triangle', f, t, dur, vol, this.musicGain, { attack: 0.02 }); this.env('sine', f * 2, t, dur * 0.6, vol * 0.25, this.musicGain, { attack: 0.02 }); },
  kazoo(f, t, dur, vol) {
    const c = this.ctx, g = c.createGain(), bp = c.createBiquadFilter(), end = t + Math.max(0.08, dur), lfo = c.createOscillator(), lg = c.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 1.6;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol * 0.85, end - 0.03); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.05);
    lfo.frequency.value = 6; lg.gain.value = f * 0.02; lfo.connect(lg);
    for (const det of [-12, 12]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.96, t); o.frequency.linearRampToValueAtTime(f, t + 0.05); o.detune.value = det; lg.connect(o.frequency); o.connect(bp); o.start(t); o.stop(end + 0.1); }
    lfo.start(t); lfo.stop(end + 0.1); bp.connect(g); g.connect(this.musicGain);
  },

  // ---------- muzik latar ----------
  play(track, level) {
    if (!this.ctx) return;
    const changed = track !== this.track || !this.musicOn;
    this.track = track; if (level != null) this.level = level;
    if (!changed) return;
    this.stopMusic(); this.musicOn = true; this.sstep = 0; this.nextT = this.ctx.currentTime + 0.08;
    this.timer = setInterval(() => this.pump(), 25); this.pump();
  },
  setLevel(l) { this.level = l; },
  setTense(on) { this.tense = on; },
  stopMusic() { this.musicOn = false; clearInterval(this.timer); this.timer = null; if (this.ctx) this.stopSong(); },
  pump() {
    if (!this.musicOn || !this.ctx) return;
    if (this.track !== 'menu' && this.track !== 'dizzy' && this.syncSong()) { this.nextT = this.ctx.currentTime + 0.05; return; }
    while (this.nextT < this.ctx.currentTime + 0.15) this.nextT += this.playStep(this.nextT);
  },
  // satu langkah muzik; pulangkan tempoh langkah (saat)
  playStep(t) {
    if (this.track === 'menu') { this.stepMenu(this.sstep++, t); return 60 / 92 / 4; }
    if (this.track === 'dizzy') { this.stepDizzy(this.sstep++, t); return 60 / 104 / 4; }
    this.stepMenu(this.sstep++, t); return 60 / 112 / 4;            // sandaran jika rakaman gagal dimuat
  },
  // ---------- lagu rakaman (permainan) ----------
  async loadSongs() {
    if (this.songsAsked) return; this.songsAsked = true;
    try {
      const src = (window.VRTB_SONGS && window.VRTB_SONGS.raya) || LAGU.src; let ab;
      if (src.startsWith('data:')) { const bin = atob(src.slice(src.indexOf(',') + 1)), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); ab = u.buffer; }
      else { const r = await fetch(src); if (!r.ok) throw new Error(r.status); ab = await r.arrayBuffer(); }
      LAGU.buf = await new Promise((ok, no) => { const p = this.ctx.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });
    } catch (e) { LAGU.failed = true; }
  },
  songPos: 0,                                                               // saat dalam lagu: disimpan supaya sambung di tempat sama selepas jeda
  posNow(t) { const c = this.cur; return c ? c.p0 + (t - c.t0) * c.rate : this.songPos; },
  stopSong(fade = 0.12) {
    const c = this.cur; if (!c) return; const t = this.ctx.currentTime; this.songPos = this.posNow(t) % LAGU.len; this.cur = null;
    c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0, t + fade); c.s.stop(t + fade + 0.05);
  },
  // main lagu & ikut keadaan (makin malam makin laju sikit, tegang = naik semiton). Pulangkan false jika rakaman gagal dimuat.
  syncSong() {
    if (!LAGU.buf) return !LAGU.failed;
    const rate = (1 + 0.012 * ((this.level || 1) - 1)) * (this.tense ? 1.06 : 1), t = this.ctx.currentTime;
    if (!this.cur) {
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), p0 = this.songPos;
      s.buffer = LAGU.buf; s.loop = true; s.loopStart = 0; s.loopEnd = Math.min(LAGU.len, LAGU.buf.duration); s.playbackRate.setValueAtTime(rate, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.7, t + (p0 ? 0.3 : 0.04)); s.connect(g); g.connect(this.musicGain); s.start(t, p0);
      this.cur = { s, g, rate, p0, t0: t }; this.degup = -1;
    } else if (this.cur.rate !== rate) { const c = this.cur; c.p0 = this.posNow(t); c.t0 = t; c.rate = rate; c.s.playbackRate.setValueAtTime(rate, t); }
    if (this.tense) {                                                       // degup jantung ikut rentak lagu: "dup-dap" dua kali sebar
      const c = this.cur, k = Math.floor((this.posNow(t) + 0.14) / (LAGU.denyut * 4)); 
      if (k !== this.degup) { this.degup = k; const at = c.t0 + (k * LAGU.denyut * 4 - c.p0) / c.rate; if (at >= t - 0.02) { const a = Math.max(t, at); this.jantung(a, 0.34); this.jantung(a + LAGU.denyut * 0.8, 0.22); } }
    }
    return true;
  },
  jantung(t, v) { this.env('sine', 62, t, 0.16, v, this.master, { f0: 105, glide: 0.05 }); this.env('triangle', 124, t, 0.09, v * 0.35, this.master, { f0: 190, glide: 0.04 }); },
  // rendahkan lagu sekejap supaya kesan bunyi penting jelas
  duck(to = 0.4, dur = 0.7) {
    if (!this.ctx) return; const g = this.duckG.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + 0.03); g.setValueAtTime(to, t + dur * 0.5); g.linearRampToValueAtTime(1, t + dur);
  },
  // enjin motor: perlahan di belakang lagu, ikut kelajuan
  enjin(on, sp = 0, udara = false) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    if (!on) { const m = this.motor; if (m) { this.motor = null; m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(0, t, 0.08); m.os.forEach((o) => o.stop(t + 0.5)); } return; }
    if (!this.motor) {
      const c = this.ctx, g = c.createGain(), lp = c.createBiquadFilter(), am = c.createGain(), a = c.createOscillator(), b = c.createOscillator(), l = c.createOscillator(), lg = c.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 620; a.type = 'sawtooth'; b.type = 'square'; l.type = 'square'; am.gain.value = 0.62; lg.gain.value = 0.38; l.connect(lg); lg.connect(am.gain);
      a.connect(lp); b.connect(lp); lp.connect(am); am.connect(g); g.connect(this.master); g.gain.value = 0; [a, b, l].forEach((o) => o.start()); this.motor = { g, lp, a, b, l, os: [a, b, l] };
    }
    const m = this.motor, f = 76 * (0.75 + sp / 260) * (udara ? 1.18 : 1);
    m.a.frequency.setTargetAtTime(f, t, 0.09); m.b.frequency.setTargetAtTime(f * 1.5, t, 0.09); m.l.frequency.setTargetAtTime(f / 4.5, t, 0.09); m.lp.frequency.setTargetAtTime(620, t, 0.2); m.g.gain.setTargetAtTime(0.03, t, 0.12);
  },
  land() { if (!this.ctx) return; const t = this.at(); this.env('sine', 80, t, 0.09, 0.26, this.master, { f0: 150, glide: 0.05 }); this.noiseHit(t, 0.06, 0.15, 'lowpass', 1100); },
  klik() { if (!this.ctx) return; this.kompang(this.at(), 0.4, false, this.master); },
  combo() { if (!this.ctx) return; const t = this.at(0.3); [0, 0.1, 0.2, 0.3, 0.4].forEach((d, i) => this.kompang(t + d, 0.2 + i * 0.05, i === 0 || i === 4, this.master)); },
  laju() { if (!this.ctx) return; const t = this.at(); this.env('sawtooth', 520, t, 0.4, 0.035, this.master, { f0: 130, glide: 0.38, attack: 0.05 }); this.noiseHit(t, 0.45, 0.08, 'bandpass', 1500, 0.8); ['A5', 'D6'].forEach((n, i) => this.bonang(noteF(n), t + 0.3 + i * 0.07, 0.09, this.master)); },
  voucher() {                                                               // capai tahap voucher: paluan kompang + tangga keromong
    if (!this.ctx) return; const t = this.at(0.35); this.duck(0.4, 1.7);
    [0, 0.12, 0.24, 0.36, 0.42, 0.48].forEach((d, i) => this.kompang(t + d, 0.34, i % 3 === 0, this.master));
    ['D5', 'F#5', 'A5', 'D6', 'F#6'].forEach((n, i) => this.bonang(noteF(n), t + 0.1 + i * 0.1, 0.12, this.master)); this.kenong(noteF('D5'), t + 0.62, 0.16, this.master);
  },
  tangis(t) {                                                               // "huu... huu... huuuu" meratap kuih
    [[560, 430, 0.3], [600, 440, 0.32], [640, 330, 0.75]].reduce((d, [a, b, l]) => { this.env('triangle', a, t + d, l, 0.12, this.master, { f0: a * 0.8, glide: 0.06, attack: 0.05, wob: 8.5, wobDepth: 0.05 }); this.env('sine', b, t + d + 0.04, l, 0.1, this.master, { f0: a, glide: l * 0.8, attack: 0.05, wob: 8.5, wobDepth: 0.05 }); return d + l + 0.1; }, 0);
  },
  cengkerik() { if (!this.ctx) return; const t = this.at(); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) this.env('sine', 4300, t + r * 0.42 + i * 0.045, 0.025, 0.04, this.master, { attack: 0.006 }); },
  katak() { if (!this.ctx) return; const t = this.at(), f = 150 + Math.random() * 60; for (const d of [0, 0.26]) { this.env('sawtooth', f, t + d, 0.15, 0.055, this.master, { f0: f * 1.35, glide: 0.12, wob: 38, wobDepth: 0.3, attack: 0.02 }); this.noiseHit(t + d, 0.1, 0.05, 'bandpass', 750, 3); } },
  trafik() {                                                                // deru kenderaan lalu
    if (!this.ctx) return; const c = this.ctx, t = this.at(), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(620, t + 0.7); f.frequency.linearRampToValueAtTime(220, t + 1.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.7); g.gain.linearRampToValueAtTime(0, t + 1.6); s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + 1.7);
  },
  hon(k) { if (!this.ctx) return; const t = this.at(), [a, b, d] = [[415, 523, 0.12], [311, 392, 0.34], [523, 659, 0.08]][k]; for (let i = 0; i < (k === 1 ? 1 : 2); i++) for (const f of [a, b]) this.env('square', f, t + i * (d + 0.07), d, 0.022, this.master, { attack: 0.01 }); },
  tren() {                                                                  // tren lalu di landasan
    if (!this.ctx) return; const c = this.ctx, t = this.at(), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(350, t); f.frequency.linearRampToValueAtTime(850, t + 1.1); f.frequency.linearRampToValueAtTime(300, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13, t + 1.1); g.gain.linearRampToValueAtTime(0, t + 2.4); s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + 2.5); },
  stepMenu(step, t) {
    const M = SONG_MENU, s = step % M.len, beat = s >> 2, sub = s & 3, n = M.beats[beat], nx = M.beats[(beat + 1) % M.beats.length], inP = beat % 16;
    const ni = pentaIdx(n), xi = pentaIdx(nx), dir = xi > ni ? 1 : xi < ni ? -1 : 1;
    if (sub === 0) {
      this.saron(mf(n + 12), t, 0.08, 1.1);                       // saron: balungan
      if (inP === 15) this.gong(t, 0.6);                           // gong agung
      else if (inP === 7) this.kenong(mf(n - 12), t, 0.14);        // gong suwukan / kenong besar
      else if (inP % 4 === 3) this.kenong(mf(n), t, 0.07);
      this.keromong(mf(n + 12), t, 0.06);
    }
    if (sub === 2) this.keromong(mf(PENTA[ni + dir] + 12), t, 0.045);   // keromong: not lalu ke not seterusnya
    if (beat % 8 >= 4 && beat % 8 < 7) this.gambang(mf(PENTA[clamp(ni + dir * sub, 0, PENTA.length - 1)] + 24), t, 0.035);
    const k = s % 8;                                                // gendang ibu & anak
    if (GENDANG_IBU[k] === 'D') this.gDung(t, 0.42); else if (GENDANG_IBU[k] === 'T') this.gTak(t, 0.24);
    if (GENDANG_ANAK[k] === 't') this.gTak(t, 0.1);
  },
  // lagu "pening-pening": nada beralun, wisel jatuh, burung bercicip
  stepDizzy(step, t) {
    const s = step % 64, b = s % 16, bar = (s / 16) | 0, d = 60 / 104 / 4;
    const r = noteF(['C3', 'G2', 'C3', 'G2'][bar]);
    if (b === 0 || b === 8) this.tuba(b === 0 ? r : r * 1.5, t, d * 3, 0.24);
    if (b === 4 || b === 12) for (const k of [1, 1.26, 1.5]) this.env('square', r * 2 * k, t, 0.08, 0.018, this.musicGain);
    const MEL = { 0: 'G4', 4: 'F#4', 8: 'F4', 12: 'E4', 16: 'D#4', 18: 'E4', 20: 'C4', 28: 'G3', 32: 'C4', 34: 'D4', 36: 'E4', 38: 'G4', 40: 'A4', 44: 'G4', 48: 'E4', 50: 'C4', 52: 'D4', 56: 'B3', 60: 'C4' };
    if (MEL[s]) this.kazoo(noteF(MEL[s]), t, d * (s === 20 || s === 60 ? 6 : 3.4), 0.11);
    if (s === 26 || s === 58) this.env('sine', 300, t, 0.45, 0.08, this.musicGain, { f0: 90, glide: 0.06, wob: 14, wobDepth: 0.12 });
    if (s === 30) this.env('sine', 1600, t, 0.45, 0.04, this.musicGain, { f0: 500, glide: 0.45 });
    if (s === 63) this.env('sawtooth', 300, t, 0.18, 0.05, this.musicGain, { f0: 340 });
    if (b === 6 || b === 14) this.tak(t, 0.06, 2200);
  },
};
function vibrate(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* tiada */ } }

// ============================================================
// Penjana tahap
// ============================================================
function phaseOfIdx(i) { return i < 7 ? 0 : i < 12 ? 1 : i < 17 ? 2 : 3; }

// ============================================================
// Laluan: 2 rumah latihan -> jalan bersama (hantaran 1-6) -> SIMPANG (pilih dalam 5 saat) -> Jalan A / B / C (7-19) -> Rumah Tok (20)
// Kedua-dua kampung guna benih rawak yang SAMA untuk susunan halangan; cuma "kulit" halangan berbeza,
// jadi kesukaran (bilangan, jarak, masa reaksi) sentiasa sama.
// ============================================================
const SHARED_STOPS = TUTOR + 6;
const GILA = (/[?&]debug=1/.test(location.search) && /[?&]tahap=(\w+)/.exec(location.search) || [0, CFG.tahap])[1] === 'gila';   // versi cubaan: ~1% sahaja sampai Rumah Tok
const CHASERS = GILA ? { 9: 1, 10: 0, 12: 1, 14: 0, 15: 1, 17: 0, 19: 1, 20: 0, 21: 1 } : { 13: 1, 16: 0, 18: 1, 20: 0 };                          // hentian yang ada pengejar dari belakang (sahaja)
const SUSAH_DARI = TUTOR + 10;                               // 10 rumah pertama mudah; dari sini makin susah sampai Rumah Tok
const BOOSTER = new Set([4, 9, 13, 18]);                    // hentian yang ada booster (pilihan) sebelum halangannya
function letakBooster(L, x) { L.items.push({ type: 'booster', x: x + 74, y: GY - 52, taken: false }); return x + 140; }   // jalan kosong: ruang lompat & mendarat tanpa halangan
// Halangan BONUS: hanya muncul selepas booster diambil, di antara halangan biasa. Jalan dilonggarkan supaya jarak masih adil pada laju booster.
const BONUS_JARAK = 128, BONUS_HAD = 600;                                    // jarak tepi ke tepi (px); paling jauh dari booster
function letakBonus(L, bx, hx, village) {
  const H = L.obs.filter((o) => o.x > bx).map((o) => ({ x: o.x, w: o.w, steal: o.role === 'steal' })).concat(L.crossings.filter((c) => c.x > bx).map((c) => ({ x: c.x, w: c.len }))).sort((a, b) => a.x - b.x);
  const geser = (x0, d) => { for (const k of ['obs', 'items', 'crossings']) for (const o of L[k]) if (o.x >= x0) { o.x += d; if (o.gap) o.gap = [o.gap[0] + d, o.gap[1] + d]; } for (const q of H) if (q.x >= x0) q.x += d; hx += d; };
  let n = 0;
  for (let k = 0; k < H.length && n < 2; k++) {
    if (H[k + 1] && H[k + 1].x - H[k].x - H[k].w < 2) continue;                // pasangan berkembar: jangan selit di tengah
    const a = H[k], b = H[k + 1], x = Math.max(bx + 200, a.x + a.w + BONUS_JARAK);
    const type = n % 2 ? 'batu' : village ? ROLE_TYPE[village].tap : 'lubang', w = type === 'lubang' ? 20 : type === 'batu' ? 15 : 14, h = type === 'lubang' ? 3 : type === 'batu' ? 11 : 8;
    if (x - bx > BONUS_HAD) break;
    const perlu = x + w + (b ? BONUS_JARAK + (b.steal ? 70 : 0) : 110), ada = b ? b.x : hx;
    if (ada < perlu) geser(b ? b.x - 12 : hx - 60, perlu - ada);
    L.obs.push({ type, role: 'basic', bonus: bx, off: true, x, w, h, hit: false, state: 'wait', fy: 0, vy: 0, t: 0, ph: 0, cyc: -1 }); n++;
    for (let q = 0; q < 5; q++) L.items.push({ type: 'kuih', k: (q + n) % 4, x: x + w / 2 + (q - 2) * 15, y: GY - 34 - [0, 9, 12, 9, 0][q], taken: false });   // lengkung kuih: semua pemain nampak, magnet tarik semua
  }
  return hx;
}
const ROLE_TYPE = {
  ketupat: { tap: 'mercun', hold: 'guni', drop: 'durian', rhythm: 'meriam', steal: 'wau', chaser: 'motor' },
  lemang: { tap: 'batang', hold: 'banjir', drop: 'dahan', rhythm: 'petir', steal: 'payung', chaser: 'kayu' },
  bandar: { tap: 'kon', hold: 'berlubang', drop: 'pasu', rhythm: 'bomba', steal: 'akhbar', chaser: 'paip' },
};
const ROLE_DIM = { bonggol: [18, 5], tong: [34, 9], batu: [15, 11], tap: [14, 8], hold: [32, 12], drop: [16, 10], rhythm: [26, 10], steal: [14, 12] };
const RHYTHM_PERIOD = 1.5, RHYTHM_ON = 0.4;
function shuffleWith(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function makeStop(kind, x, i, name, deco, style) {
  const idx = i + 1 - TUTOR, st = deco ? 'deco' : 'pending', tutor = !deco && i < TUTOR;
  if (kind === 'orang') return { kind, x, w: 14, idx, name, state: st, v: ri(0, 2), zone: [x - 32, x + 40], thanks: 0, style };
  if (kind === 'opah') return { kind, x, w: 154, idx, name: 'Rumah Tok', state: st, v: 0, zone: [x + 18, x + 136], thanks: 0, style };
  return { kind: 'house', x, w: 78, idx, name, state: st, v: ri(0, 3), zone: [x - 4, x + 82], thanks: 0, tutor, style };
}
function sortLevel(L) { for (const k of ['decor', 'obs', 'items', 'tayar', 'crossings', 'chasers']) L[k].sort((a, b) => a.x - b.x); }

function buildLevel(seed, decorOnly = false) {
  rand = mulberry32(seed);
  const L = { seed, houses: [], obs: [], items: [], crossings: [], decor: [], tayar: [], chasers: [], signs: [], endX: 0, extended: false };
  L.names = shuffle(NAMES);
  let x = 300;
  const n = decorOnly ? STOPS : SHARED_STOPS;
  for (let i = 0; i < n; i++) {
    const ph = phaseOfIdx(i), sp = SPEED;
    const bx = x + 74; if (!decorOnly && BOOSTER.has(i)) x = letakBooster(L, x);
    const tutor = !decorOnly && i < TUTOR; let hx = tutor ? x + (i ? 330 : 40) : x + Math.round(lerp(GILA ? 400 : 340, GILA ? 580 : 480, i / (STOPS - 1))) + ri(-15, 15);
    const orang = !decorOnly && i === 5;
    if (tutor) { if (i) L.obs.push({ type: 'lubang', role: 'basic', tutor: true, x: x + 120, w: 22, h: 3, hit: false, state: 'wait', fy: 0, vy: 0, t: 0, ph: 0, cyc: -1 }); }
    else if (!decorOnly) fillHazards(L, x + 20, hx - 70, i, ph, sp, 'shared');
    else if (rand() < 0.4) L.crossings.push({ x: x + 120, len: 60, broken: false });
    if (!decorOnly && BOOSTER.has(i)) hx = letakBonus(L, bx, hx);
    L.houses.push(makeStop(orang ? 'orang' : 'house', hx, i, L.names[i], decorOnly, 'ketupat'));
    if (!decorOnly && !tutor && !orang && rand() < 0.5) for (let k = 0; k < 3; k++) L.items.push({ type: 'kuih', k: ri(0, 3), x: hx + 26 + k * 12, y: GY - 12, taken: false });
    x = hx + (orang ? 54 : 102);
  }
  if (decorOnly) {
    L.endX = x + 60; L.lastHouseX = L.houses[n - 1].x;
    placeBillboards(L, [154], [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27]);
    addDecor(L, 0, L.endX + 400, 'ketupat'); sortLevel(L); return L;
  }
  L.mulaX = L.houses[TUTOR - 1].x + 104;                      // latihan tamat di sini
  L.forkX = x + 170; L.endX = L.forkX + 700; L.lastHouseX = L.forkX + 6000;
  placeBillboards(L, [124], [2, 5]);
  addDecor(L, 0, L.forkX + 520, 'ketupat');
  for (const c of L.crossings) if (c.broken) L.signs.push({ x: c.x - 30 });
  sortLevel(L);
  return L;
}

// Papan iklan The Baker: di kedudukan tetap (xs) dan di tengah antara rumah i & i+1
function placeBillboards(L, xs, afterIdx) {
  const BW = 66;
  const spots = xs.slice();
  for (const i of afterIdx) {
    const a = L.houses[i], b = L.houses[i + 1]; if (!a || !b) continue;
    const endA = a.x + a.w + 8;
    if (b.x - 16 - endA > BW + 8) spots.push(Math.round((endA + b.x - 16) / 2 - BW / 2));
  }
  for (let x of spots) {
    for (const c of L.crossings) if (overlap(x - 6, x + BW + 6, c.x - 10, c.x + c.len + 10)) x = c.x + c.len + 12;
    if (L.houses.some((h) => overlap(x, x + BW, h.x - 18, h.x + h.w + 6))) continue;
    if (L.forkX && overlap(x, x + BW, L.forkX - 30, L.forkX + 70)) continue;
    L.decor.push({ type: 'baker', x, fixed: true });
  }
}

function extendLevel(L, village) {
  if (L.extended) return;
  L.extended = true; L.village = village;
  rand = mulberry32(L.seed * 31 + 7);                                   // sama untuk A & B
  const nrng = mulberry32(L.seed * 13 + (village === 'lemang' ? 2 : 1));
  const names = shuffleWith(village === 'lemang' ? NAMES_ORANG.concat(NAMES.slice(15)) : NAMES.slice(10).concat(NAMES_ORANG.slice(0, 6)), nrng);
  const style = village === 'lemang' ? 'kutai' : village;
  const kets = new Set(GILA ? [] : [12, 15, 18]);
  let x = L.forkX + 260;
  for (let i = SHARED_STOPS; i < STOPS; i++) {
    const ph = phaseOfIdx(i), sp = SPEED, j = i - SHARED_STOPS + 1, last = i === STOPS - 1;
    const bx = x + 74; if (BOOSTER.has(i)) x = letakBooster(L, x);
    const kind = last ? 'opah' : (j % 3 === 0 ? 'orang' : 'house');
    let hx = x + Math.round(lerp(GILA ? 400 : 340, GILA ? 580 : 480, i / (STOPS - 1))) + ri(-15, 15) + (last ? 160 : 0) + (!GILA && i in CHASERS ? 100 : 0);      // ruang untuk halangan selepas pengejar
    fillHazards(L, x + 20, hx - 70 - (last ? 190 : 0), i, ph, sp, 'kampung', village);
    if (BOOSTER.has(i)) hx = letakBonus(L, bx, hx, village);
    if (kets.has(i)) L.items.push({ type: 'ketupat', x: hx - 40, y: GY - 46, taken: false });
    if (last) L.joinX = hx - 160;
    L.houses.push(makeStop(kind, hx, i, last ? 'Tok' : names[(i - SHARED_STOPS) % names.length], false, style));
    if (kind === 'house' && rand() < 0.5) for (let k = 0; k < 3; k++) L.items.push({ type: 'kuih', k: ri(0, 3), x: hx + 26 + k * 12, y: GY - 12, taken: false });
    x = hx + (kind === 'orang' ? 54 : kind === 'opah' ? 214 : 102);
  }
  L.lastHouseX = L.houses[STOPS - 1].x; L.endX = L.lastHouseX + 420;
  // pokok untuk halangan dari atas
  for (const o of L.obs) if (o.role === 'drop' && o.x > L.forkX) L.decor.push({ type: { lemang: 'pokokpetir', bandar: 'blok' }[village] || 'durian', x: o.x - 16, fixed: true });
  placeBillboards(L, [L.houses[STOPS - 1].x - 104], [9, 13, 17]);
  addDecor(L, L.forkX + 520, L.endX + 400, village);
  for (const c of L.crossings) if (c.broken && c.x > L.forkX && !L.signs.some((s) => s.x === c.x - 30)) L.signs.push({ x: c.x - 30 });
  sortLevel(L);
}

function addDecor(L, from, to, village) {
  const blocked = (a, b) => L.houses.some((h) => overlap(a, b, h.x - (h.kind === 'orang' ? 10 : 18), h.x + h.w + (h.kind === 'opah' ? 70 : 6)))
    || L.crossings.some((c) => overlap(a, b, c.x - 30, c.x + c.len + 6)) || (L.forkX && overlap(a, b, L.forkX - 20, L.forkX + 60))
    || L.decor.some((d) => d.fixed && overlap(a, b, d.x - 4, d.x + (d.type === 'baker' ? 72 : 48))) || L.obs.some((o) => o.role === 'rhythm' && overlap(a, b, o.x - 40, o.x + o.w));
  const types = village === 'lemang' ? ['rumpun', 'rumpun', 'rumpun', 'buluh', 'rumpun', 'pondok', 'banana'] : village === 'bandar' ? ['lampu', 'hujan2', 'gerai', 'lampu', 'hentian', 'palm', 'tong3', 'lampu', 'tiangTren', 'hujan2'] : ['palas', 'palas', 'palas', 'palm', 'palas', 'bush', 'pagar', 'jemuran', 'durianDeco'];
  const width = { palm: 34, banana: 30, bush: 26, pagar: 40, jemuran: 42, durianDeco: 40, nipah: 38, bakau: 40, buluh: 34, pondok: 42, rumpun: 50, palas: 36, lampu: 27, hentian: 50, tong3: 31, hujan2: 47, gerai: 50, tiangTren: 17 };
  let d = from + 10;
  while (d < to) {
    const type = pick(types), w = width[type];
    if (!blocked(d, d + w)) L.decor.push({ type, x: d });
    d += w + (village === 'lemang' ? ri(-14, 12) : ri(10, 60));
  }
  const pelStart = Math.max(from, L.houses[Math.min(12, L.houses.length - 1)].x - 60);
  if (L.houses.length > 12) for (let p = pelStart; p < to; p += 46) if (!L.crossings.some((c) => overlap(p - 4, p + 8, c.x - 4, c.x + c.len + 4))) L.decor.push({ type: 'pelita', x: p });
}

const KEMBAR_DARI = GILA ? 0 : 18;                                      // hentian mula halangan berkembar
function fillHazards(L, a, b, i, ph, sp, seg, village) {
  const minGap = GILA ? sp * lerp(0.72, 0.6, clamp((i - 2) / 8, 0, 1)) + 20 : sp * (i < SUSAH_DARI ? 1.05 : lerp(0.9, 0.64, (i - SUSAH_DARI) / (STOPS - 1 - SUSAH_DARI))) + 20;              // makin rapat menjelang malam
  let cur = a + rr(26, 60);
  const W0 = seg === 'shared'
    ? { basic: 3, bonggol: 2.4, tong: i >= 4 ? 1.4 : 0, tayar: i >= 5 ? 1 : 0, bridge: 1, kuih: 1, duit: 0.4 }
    : !GILA && i < SUSAH_DARI ? { basic: 3, tap: 2, hold: 0.8, drop: 0.8, rhythm: 0.4, steal: 0.8, broken: 0.3, kuih: 1.2, duit: 0.4 }
    : { basic: 1.6, tap: 2, hold: 1.4, drop: 1.6, rhythm: 1.2, steal: 1, broken: 0.8, kuih: 0.8, duit: 0.4 };
  const count = GILA ? (i < 3 ? 2 : seg === 'shared' ? 3 : 4) : i < TUTOR + 5 ? 1 : i < SUSAH_DARI + 3 ? 2 : 3;                        // rumah 1-5 satu, 6-13 dua, 14-20 tiga
  let placed = 0, guard = 0;
  if (seg === 'kampung' && i in CHASERS) { L.chasers.push({ x: cur + 30 - PX - Math.round(sp * 1.7), type: village === 'bandar' ? ['teksi', 'bas'][CHASERS[i]] : ROLE_TYPE[village].chaser }); cur += 30 + minGap * 1.6; placed = count - 2; }
  while (cur < b - 16 && guard++ < 20) {
    let total = 0; for (const k in W0) total += W0[k];
    let r = rand() * total, role = 'basic';
    for (const k in W0) { r -= W0[k]; if (r <= 0) { role = k; break; } }
    if (placed >= count && role !== 'kuih' && role !== 'duit') role = 'kuih';
    if (role === 'bridge' || role === 'broken') {
      const broken = role === 'broken', len = broken ? ri(74, 88) : ri(54, 66);
      if (cur + len > b) { cur += 20; continue; }
      const gw = broken ? Math.round(lerp(28, 36, i / STOPS)) : 0;
      const cr = { x: cur, len, broken, gap: broken ? [cur + Math.round((len - gw) / 2), cur + Math.round((len + gw) / 2)] : null };
      L.crossings.push(cr);
      if (broken) { for (let k = 0; k < 3; k++) L.items.push({ type: 'kuih', k: ri(0, 3), x: cr.gap[0] - 6 + k * ((gw + 12) / 2), y: GY - 30 - (k === 1 ? 14 : 0), taken: false }); placed++; }
      cur += len + minGap;
    } else if (role === 'kuih' || role === 'duit') {
      const n = ri(3, 5), high = rand() < 0.35;
      for (let k = 0; k < n; k++) L.items.push({ type: 'kuih', k: ri(0, 3), x: cur + k * 13, y: high ? GY - 40 : GY - 12, taken: false });
      if (role === 'duit') L.items.push({ type: 'duit', x: cur + n * 13 + 10, y: GY - 48, taken: false });
      else if (high && rand() < 0.5) L.items.push({ type: 'jar', x: cur + n * 13 + 10, y: GY - 62, taken: false });
      cur += n * 13 + 30;
    } else if (role === 'tayar') {
      L.tayar.push({ x: cur - PX - Math.round(sp * 1.3), fired: false });
      cur += minGap * 1.4; placed++;
    } else {
      const type = role === 'basic' ? (rand() < 0.5 ? 'lubang' : 'batu') : (seg === 'shared' ? role : village === 'bandar' && role === 'hold' && Math.floor(cur) % 2 ? 'kereta' : ROLE_TYPE[village][role]);
      const dim = role === 'basic' ? (type === 'lubang' ? [ri(18, 24), 3] : ROLE_DIM.batu) : ROLE_DIM[role];
      const o = { type, role, x: cur, w: dim[0], h: dim[1], hit: false, state: 'wait', fy: 0, vy: 0, t: 0, ph: rand() * RHYTHM_PERIOD, cyc: -1 };
      L.obs.push(o); placed++;
      if (role !== 'drop' && role !== 'rhythm' && rand() < 0.45) for (let k = 0; k < 3; k++) L.items.push({ type: 'kuih', k: ri(0, 3), x: cur + o.w / 2 - 14 + k * 14, y: GY - 34 - (k === 1 ? 8 : 0), taken: false });
      if ((GILA || seg === 'kampung') && i >= KEMBAR_DARI && (role === 'tap' || type === 'batu')) { L.obs.push({ ...o, x: cur + o.w, kembar: true }); cur += o.w; }   // dua rapat: satu lompatan, masa mesti tepat
      cur += o.w + minGap * rr(role === 'hold' || role === 'tong' ? 1.25 : 1, 1.5);
    }
  }
}

// ============================================================
// Keadaan permainan
// ============================================================
const G = {
  state: 'menu', village: 'ketupat', lastVillage: store.get('vrtb_village', 'ketupat'), chaser: null, chaserIdx: 0, route: null, lightning: 0, wipe: 0, level: null, cam: 0, speed: 0, tod: 0.06, todForced: null, anim: 0,
  score: 0, delivered: 0, processed: 0, lives: 3, combo: 0, bestCombo: 0, kuih: 0, time: 0, perfects: 0,
  player: null, tayar: null, fx: [], hitstop: 0, particles: [], popups: [], packages: [], confetti: [],
  shake: 0, flash: 0, phaseIdx: 0, banner: null, countdown: 0, doneT: 0, tutor: false, henti: null, tapT: -9, antri: 0,
  paused: false, menuScale: 1, lights: [], jumps: 0, playerName: store.get('vrtb_name', ''), consent: store.get('vrtb_consent', false) === CFG.policyVersion, profile: store.get('vrtb_profile', {}), recorded: true,
  avoided: 0, faced: 0, par: 0, turboT: 0, slowT: 0, jatuh: [], tayarIdx: 0,
};
function newPlayer() { return { y: GY, vy: 0, grounded: true, coyote: 0, buffer: 0, holding: false, inv: 0, falling: false, splashT: 0, ghost: 0, wheelT: 0, crashT: 0, rot: 0, dropIn: 0 }; }
G.player = newPlayer();

// ============================================================
// Kanvas
// ============================================================
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const worldCv = document.createElement('canvas');
const wctx = worldCv.getContext('2d');
const darkCv = document.createElement('canvas'); darkCv.width = W; darkCv.height = H;
const dctx = darkCv.getContext('2d');
let SC = 3;
// sprite cahaya siap-lukis (malam lebih ringan)
const LIGHT = {};
function buildLights() {
  const radial = (rgb, inner) => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); const gr = g.createRadialGradient(32, 32, inner, 32, 32, 32); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return cv; };
  LIGHT.hole = radial('0,0,0', 1); LIGHT.glow = radial('255,170,60', 0);
  const cone = (rgb, mid, k) => {
    const cv = document.createElement('canvas'); cv.width = 160 * k; cv.height = 100 * k; const g = cv.getContext('2d'); g.scale(k, k);
    g.beginPath(); g.moveTo(2, 48); g.lineTo(156, 4); g.lineTo(156, 94); g.lineTo(2, 53); g.closePath(); g.clip();
    const gr = g.createRadialGradient(4, 50, 2, 4, 50, 150); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.6, `rgba(${rgb},${mid})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 160, 100); return cv;
  };
  LIGHT.coneHole = cone('0,0,0', 0.75, 1); LIGHT.coneGlow = cone('255,236,150', 0.35, 1);
}

function resize() {
  const fit = document.getElementById('fit'), fr = document.getElementById('frame');
  const r = fit.getBoundingClientRect();
  const scale = Math.max(0.5, Math.min(r.width / W, r.height / H));
  const cw = Math.floor(W * scale), ch = Math.floor(H * scale);
  fr.style.width = cw + 'px'; fr.style.height = ch + 'px';
  fr.style.setProperty('--px', scale + 'px');
  const dpr = window.devicePixelRatio || 1;
  SC = clamp(Math.round(scale * dpr), 1, 3);
  cv.width = W * SC; cv.height = H * SC; worldCv.width = W * SC; worldCv.height = H * SC;
  if (FRAME) render();
}

// ============================================================
// Langit & masa
// ============================================================
const SKY_KETUPAT = [
  { t: 0.00, c: ['#3f9be8', '#7cc4f5', '#c9ecff'], tint: [0, 0, 0, 0], dark: 0 },
  { t: 0.21, c: ['#3f9be8', '#7cc4f5', '#c9ecff'], tint: [0, 0, 0, 0], dark: 0 },
  { t: 0.29, c: ['#ee8f3c', '#f7bd5a', '#ffe6a6'], tint: [255, 150, 40, 0.13], dark: 0 },
  { t: 0.49, c: ['#ee8f3c', '#f7bd5a', '#ffe6a6'], tint: [255, 150, 40, 0.13], dark: 0 },
  { t: 0.56, c: ['#4a2f7a', '#d55a78', '#ffa552'], tint: [190, 70, 120, 0.24], dark: 0.04 },
  { t: 0.71, c: ['#41286e', '#c94f74', '#ff9a4e'], tint: [190, 70, 120, 0.28], dark: 0.12 },
  { t: 0.79, c: ['#152058', '#2b3b86', '#5561a8'], tint: [40, 50, 120, 0.2], dark: 0.34 },
  { t: 1.00, c: ['#152058', '#2b3b86', '#5561a8'], tint: [40, 50, 120, 0.2], dark: 0.34 },
].map((k) => ({ ...k, rgb: k.c.map(hex2rgb) }));
// Kampung Lemang: hutan lebat — tengah hari sudah redup macam senja, kebiruan (bukan kekuningan)
// Kampung B: hujan lebat di bukit buluh — kelabu kebiruan, bukan kekuningan
const SKY_LEMANG = [
  { t: 0.00, c: ['#5f7c90', '#8aa3b0', '#b4c6ca'], tint: [40, 70, 90, 0.1], dark: 0.06 },
  { t: 0.29, c: ['#4f687c', '#76909e', '#a0b4ba'], tint: [40, 70, 90, 0.14], dark: 0.14 },
  { t: 0.49, c: ['#465c70', '#687f90', '#8fa2ac'], tint: [40, 60, 95, 0.18], dark: 0.2 },
  { t: 0.56, c: ['#33435c', '#4c5e78', '#6a7d94'], tint: [40, 55, 110, 0.22], dark: 0.24 },
  { t: 0.71, c: ['#2a3752', '#42526f', '#61738f'], tint: [40, 55, 110, 0.22], dark: 0.28 },
  { t: 0.79, c: ['#18264a', '#2c4068', '#4c648c'], tint: [40, 55, 115, 0.2], dark: 0.34 },
  { t: 1.00, c: ['#18264a', '#2c4068', '#4c648c'], tint: [40, 55, 115, 0.2], dark: 0.34 },
].map((k) => ({ ...k, rgb: k.c.map(hex2rgb) }));
// Bandar KL: siang biru, petang pic, senja merah jambu, malam cerah oleh lampu kota
const SKY_BANDAR = [
  { t: 0.00, c: ['#2f9fd6', '#86d6ee', '#e2f8f2'], tint: [0, 0, 0, 0], dark: 0 },
  { t: 0.29, c: ['#3f9fd2', '#a4dcea', '#fff0cc'], tint: [255, 210, 140, 0.05], dark: 0 },
  { t: 0.47, c: ['#4a8fcb', '#c8d8dc', '#ffdca4'], tint: [255, 190, 120, 0.08], dark: 0 },
  { t: 0.56, c: ['#43409a', '#e07aa6', '#ffc489'], tint: [220, 90, 140, 0.17], dark: 0.03 },
  { t: 0.71, c: ['#2f2f7e', '#c65f9a', '#ffae78'], tint: [190, 70, 140, 0.22], dark: 0.12 },
  { t: 0.79, c: ['#050f2c', '#10305e', '#2a6488'], tint: [40, 40, 100, 0.2], dark: 0.46 },
  { t: 1.00, c: ['#050f2c', '#10305e', '#2a6488'], tint: [40, 40, 100, 0.2], dark: 0.46 },
].map((k) => ({ ...k, rgb: k.c.map(hex2rgb) }));
const VILLAGES = {
  shared: { id: 'shared', name: 'Jalan Kampung', short: 'Jalan Kampung', sky: SKY_KETUPAT, phases: PHASES, clock: [[0, 8], [0.27, 14.5], [0.53, 18.4], [0.77, 19.9], [1, 22.5]] },
  ketupat: { id: 'ketupat', name: 'Kampung Ketupat', short: 'Kg. Ketupat', sky: SKY_KETUPAT, phases: PHASES, clock: [[0, 8], [0.27, 14.5], [0.53, 18.4], [0.77, 19.9], [1, 22.5]] },
  lemang: { id: 'lemang', name: 'Kampung Lemang', short: 'Kg. Lemang', sky: SKY_LEMANG, phases: PHASES_LEMANG, clock: [[0, 8], [0.27, 14.5], [0.53, 18.4], [0.77, 19.9], [1, 22.5]] },
  bandar: { id: 'bandar', name: 'Bandar Kuala Lumpur', short: 'Kuala Lumpur', sky: SKY_BANDAR, phases: PHASES_BANDAR, clock: [[0, 8], [0.27, 14.5], [0.53, 18.4], [0.77, 19.9], [1, 22.5]] },
};
const isBandar = () => G.village === 'bandar';
const VIL = () => VILLAGES[G.village] || VILLAGES.ketupat;
const isLemang = () => G.village === 'lemang';
function skyAt(t) {
  const SKY = VIL().sky;
  let i = 0; while (i < SKY.length - 2 && t > SKY[i + 1].t) i++;
  const a = SKY[i], b = SKY[i + 1], f = clamp((t - a.t) / (b.t - a.t || 1), 0, 1);
  return {
    c: a.rgb.map((c, k) => mixRgb(c, b.rgb[k], f)),
    tint: [lerp(a.tint[0], b.tint[0], f), lerp(a.tint[1], b.tint[1], f), lerp(a.tint[2], b.tint[2], f), lerp(a.tint[3], b.tint[3], f)],
    dark: lerp(a.dark, b.dark, f),
  };
}
function todAt(cam) {
  const L = G.level; if (!L || G.state === 'menu') return 0.06;
  const pxw = cam + PX + 20, hs = L.houses;
  if (pxw <= hs[0].x) return clamp(pxw / hs[0].x, 0, 1) * (0.5 / STOPS);
  for (let i = 0; i < hs.length - 1; i++) if (pxw < hs[i + 1].x) return (i + 0.5 + (pxw - hs[i].x) / (hs[i + 1].x - hs[i].x)) / STOPS;
  const n = hs.length;
  if (n < STOPS) return clamp((n - 0.5 + Math.min(0.9, (pxw - hs[n - 1].x) / 500)) / STOPS, 0, 1);
  return clamp((STOPS - 0.5 + (pxw - hs[STOPS - 1].x) / 300) / STOPS, 0, 1);
}
const phaseOfTod = (t) => (t < PHASE_AT[1] ? 0 : t < PHASE_AT[2] ? 1 : t < PHASE_AT[3] ? 2 : 3);
function clockAt(t) {
  const K = VIL().clock;
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const h = lerp(K[i][1], K[i + 1][1], clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1));
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

// latar: banjaran gunung & bukit
const MT_FAR = new Int16Array(512), MT_NEAR = new Int16Array(512);
for (let i = 0; i < 512; i++) {
  const a = (i / 512) * Math.PI * 2;
  MT_FAR[i] = Math.round(40 + 16 * Math.sin(a * 2) + 9 * Math.sin(a * 5 + 1) + 4 * Math.sin(a * 13 + 2));
  MT_NEAR[i] = Math.round(18 + 7 * Math.sin(a * 3 + 0.5) + 5 * Math.sin(a * 7 + 1.3) + 2 * Math.sin(a * 17));
}
const STARS = Array.from({ length: 70 }, (_, i) => ({ x: (hash(i * 3 + 1) * 0.5 + 0.5) * W, y: (hash(i * 7 + 2) * 0.5 + 0.5) * 170, p: hash(i * 11) * 6 }));
const CLOUDS = [{ x: 20, y: 64, s: 0, v: 3 }, { x: 140, y: 40, s: 1, v: 5 }, { x: 250, y: 92, s: 0, v: 2 }, { x: 330, y: 120, s: 1, v: 4 }];
const FAR_ITEMS = (() => { const r = mulberry32(99); const out = []; let x = 0; while (x < 640) { out.push({ x, t: r() < 0.55 ? 'house' : 'palm', f: r() < 0.5 }); x += 22 + Math.floor(r() * 40); } return out; })();

// ============================================================
// Lukisan
// ============================================================
// ============================================================
// Halangan: kemas kini, perlanggaran, curi kuih
// ============================================================
function rhythmState(o) {
  const v = G.time + o.ph, ph = ((v % RHYTHM_PERIOD) + RHYTHM_PERIOD) % RHYTHM_PERIOD;
  return { on: ph > RHYTHM_PERIOD - RHYTHM_ON, warn: ph > RHYTHM_PERIOD - RHYTHM_ON - 0.5, cyc: Math.floor(v / RHYTHM_PERIOD) };
}
const LONGGAR = GILA ? [0, 0, 0] : [9, 6, 0];                  // piksel kelonggaran di tepi halangan bila tinggal 1, 2, 3+ nyawa (peluang kedua, sama untuk semua)
const longgar = () => LONGGAR[clamp(G.lives - 1, 0, 2)];
function updateObstacles(dt) {
  const L = G.level, p = G.player, camL = G.cam - 60, camR = G.cam + W + 60, MAAF = longgar();
  for (const o of L.obs) {
    if (o.x > camR) break; if (o.off || o.x + o.w < camL) continue;
    const sx = o.x - G.cam;
    if (o.type === 'tong') { if (sx < W + 20 && !o.hit) o.x -= 16 * dt; }
    else if (o.role === 'steal') {
      if (o.state === 'wait' && sx < W + 10) { o.state = 'go'; Sfx.whoosh(); }
      if (o.state === 'go') o.x -= 48 * dt;
      else if (o.state === 'flee') { o.x += (G.speed + 70) * dt; o.fy -= 30 * dt; }
    } else if (o.type === 'guni') {
      if (o.state === 'wait' && sx < 150) { o.state = 'up'; Sfx.thud(); fx('puff', sx + 14, GY - 14, { col: 'dust', dur: 0.4, sc: 0.6 }); popup('GEDEBUK!', sx + 20, GY - 36, '#fff6dc', 6, 0.8); }
    } else if (o.role === 'drop') {
      const lead = o.type === 'dahan' ? 0.25 : 0;
      if (o.state === 'wait' && sx < Math.min(W + 30, 128 + G.speed * (0.35 + lead))) {
        if (o.type === 'dahan') { o.state = 'strike'; o.t = 0; G.lightning = 1; Sfx.thunder(); popup('PRAK!', sx + 8, ROAD_TOP - 86, '#fff6b0', 7, 0.7); }
        else { o.state = 'fall'; o.fy = ROAD_TOP - 72; o.vy = 0; Sfx.whistle(); }
      } else if (o.state === 'strike') { o.t += dt; if (o.t >= lead) { o.state = 'fall'; o.fy = ROAD_TOP - 72; o.vy = 0; } }
      else if (o.state === 'fall') {
        o.vy += 1400 * dt; o.fy += o.vy * dt;
        if (o.fy >= GY - 6) { o.fy = GY - 6; o.state = 'ground'; G.shake = Math.max(G.shake, 0.12); Sfx.thud(); fx('puff', sx + 8, GY - 4, { col: isLemang() ? 'smoke' : 'dust', dur: 0.45, sc: 0.7 }); }
      }
    } else if (o.role === 'rhythm') {
      const r = rhythmState(o);
      if (r.on && r.cyc !== o.cyc && sx > -30 && sx < W + 10) {
        o.cyc = r.cyc;
        if (o.type === 'meriam') { fx('explo', sx + o.w / 2, GY - 8, { dur: 0.38, sc: 0.85 }); fx('puff', sx + o.w / 2, GY - 16, { col: 'smoke', dur: 0.7, vy: -20, sc: 0.9 }); Sfx.dum(); }
        else if (o.type === 'bomba') Sfx.splash();
        else { G.lightning = Math.max(G.lightning, 0.75); Sfx.zap(); }
      }
    }
    if (!o.passed && o.x + o.w < G.cam + PX + 10) { o.passed = true; if (!o.tutor && !o.bonus && !o.kembar) dodge(!o.hit && p.inv <= 0 && p.splashT <= 0); }
    if (o.hit || o.tutor || p.inv > 0 || p.splashT > 0) continue;
    const osx = o.x - G.cam;
    let hit = false;
    if (o.type === 'lubang' || o.type === 'banjir' || o.type === 'berlubang') hit = p.grounded && overlap(PX + 13, PX + 29, osx + 5 + MAAF, osx + o.w - 5 - MAAF);
    else if (o.role === 'drop') hit = o.state === 'ground' ? (overlap(PX + 13, PX + 30, osx + 3 + MAAF, osx + o.w - 3 - MAAF) && p.y > GY - o.h + 3) : o.state === 'fall' ? (overlap(PX + 10, PX + 32, osx + 2 + MAAF, osx + o.w - 2 - MAAF) && o.fy + 5 > p.y - 30 && o.fy - 5 < p.y) : false;
    else if (o.role === 'rhythm') hit = rhythmState(o).on && p.y > GY - 10 && overlap(PX + 13, PX + 30, osx + 2 + MAAF, osx + o.w - 2 - MAAF);
    else if (o.role === 'steal') hit = o.state === 'go' && overlap(PX + 13, PX + 30, osx + 2 + MAAF, osx + o.w - 2 - MAAF) && p.y > GY - o.h + 3;
    else hit = overlap(PX + 13, PX + 30, osx + 3 + MAAF, osx + o.w - 3 - MAAF) && p.y > GY - o.h + 3;
    if (!hit) continue;
    if (o.role === 'steal') stealKuih(o); else hurt(o.type, o);
  }
}
function updateGaps() {                                          // jambatan patah juga dikira halangan
  const p = G.player;
  for (const c of G.level.crossings) { if (!c.broken || c.passed || G.cam + PX + 10 < c.gap[1]) continue; c.passed = true; dodge(p.inv <= 0 && p.splashT <= 0 && !p.falling); }
}
function stealKuih(o) {
  // wau / payung: tak hilang nyawa, tapi markah & kuih berkurang
  o.hit = true; o.state = 'flee';
  const loss = Math.min(G.kuih, 3); G.kuih -= loss; G.combo = 0;
  Sfx.steal(); G.shake = 0.15; vibrate(40);
  popup(o.type === 'wau' ? 'EH, WAU! KUIH KENA SAMBAR!' : o.type === 'akhbar' ? 'SURAT KHABAR TERBANG! KUIH TERCAMPAK!' : 'PAYUNG MAKCIK! KUIH TERCAMPAK!', PX + 60, GY - 58, '#ffb070', 5, 1.3);
  popup('-' + loss + ' KUIH', PX + 30, GY - 46, '#ff7b7b', 7, 1);
  debris(PX + 6, G.player.y - 26, 4, S.kuih, { vx0: -40, vx1: 60, up0: 60, up1: 120 });
  updateHud();
}
const KENDERAAN = { motor: ['VROOM!', 'MOTOR TERLEPAS! LOMPAT', 'ELAK MOTOR!'], teksi: ['PIN! PIN!', 'TEKSI LAJU! LOMPAT', 'ELAK TEKSI!'], bas: ['PONNN!', 'BAS MINI! LOMPAT', 'ELAK BAS!'] };
const KEJAR = GILA ? { laju: 150, tepi: 6 } : { laju: 180, tepi: 12 };      // lebih laju melintas & kotak langgar lebih kecil = ruang masa lompat lebih adil
function updateChasers(dt) {
  const L = G.level, p = G.player;
  while (G.chaserIdx < L.chasers.length && L.chasers[G.chaserIdx].x <= G.cam) {
    if (!G.chaser) { const tp = L.chasers[G.chaserIdx].type; G.chaser = { type: tp, x: -74, warn: 1.15, hit: false, passed: false, hitT: 0, ex: 0, honk2: false }; Sfx.amaran(tp); if (KENDERAAN[tp]) Sfx.engine(); else { Sfx.krak(); Sfx.gemuruh(); } vibrate([70, 50, 70, 50, 120]); }
    G.chaserIdx++;
  }
  const m = G.chaser; if (!m) return;
  if (m.warn > 0) { m.warn -= dt; return; }
  m.x += KEJAR.laju * dt; if (m.hitT > 0) m.hitT += dt;
  if (!m.honk2 && m.x > PX + 30) { m.honk2 = true; if (KENDERAAN[m.type]) Sfx.lalu(); else Sfx.golek(); }
  m.ex -= dt;
  if (m.ex <= 0) {
    m.ex = 0.07;
    if (KENDERAAN[m.type]) fx('puff', m.x + 1, GY - 7, { col: 'dark', dur: 0.4, vx: -50, vy: -12, sc: 0.35, world: false });
    else for (let k = 0; k < 2; k++) G.particles.push({ x: m.x + 6 + rr(0, 40), y: GY - 3, vx: rr(-60, 10), vy: -rr(40, 100), g: 380, life: 0.5, max: 0.5, color: pick(['#8a5a34', '#6b4226', '#5a9a40', '#b9ccd6']), size: 2, world: false });
  }
  if (!m.hit && p.inv <= 0 && p.splashT <= 0 && overlap(m.x + KEJAR.tepi + longgar(), m.x + 62 - KEJAR.tepi - longgar(), PX + 13, PX + 30) && p.y > GY - 14) { m.hit = true; m.hitT = 0.01; hurt(m.type, null); }
  if (!m.passed && m.x + 6 > PX + 30) { m.passed = true; dodge(!m.hit && p.inv <= 0, KENDERAAN[m.type] ? KENDERAAN[m.type][2] : m.type === 'paip' ? 'ELAK PAIP!' : 'ELAK KAYU!', PX + 56); }
  if (m.x > W + 90) G.chaser = null;
}

// ============================================================
// Simpang: pilih Kampung A atau B dalam 5 saat
// ============================================================
function checkFork() {
  const L = G.level;
  if (G.state === 'play' && !L.extended && L.forkX && G.cam + PX + 40 >= L.forkX - 34) {
    G.state = 'fork'; G.forkT = 5; G.forkTick = 5;
    $('fork-count').textContent = '5'; showScreens('scr-fork'); $('controls').hidden = true; $('tapzone').hidden = true;
    Sfx.phase();
  }
}
function chooseRoad(v) {
  if (G.state !== 'fork') return;
  const auto = v == null;
  if (auto) v = ['ketupat', 'lemang', 'bandar'][Math.floor(Math.random() * 3)];
  extendLevel(G.level, v);
  G.village = v; G.route = v; G.lastVillage = v; 
  G.state = 'play'; showScreens(); setHud(true); G.wipe = 0.7;
  G.banner = { mission: { ketupat: 'JALAN A', lemang: 'JALAN B', bandar: 'JALAN C' }[v] + (auto ? ' (RAWAK)' : ''), title: VILLAGES[v].name.toUpperCase(), sub: v === 'lemang' ? 'Jalan berbukit & hutan buluh!' : v === 'bandar' ? 'Jalan sibuk, awas kenderaan!' : 'Cerah di kampung sawah!', t: 0, dur: 2.6 };
  if (v === 'lemang') { G.lightning = 1; Sfx.thunder(); Sfx.rain(true); }
  hudCache = {}; updateHud();
}

// ============================================================
// Kampung B: hujan lebat; latar sungai hanya digunakan sebelum bukit bermula
// ============================================================
const RAIN = Array.from({ length: 120 }, (_, i) => ({ x: (hash(i * 7 + 1) * 0.5 + 0.5) * (W + 60), y: (hash(i * 11 + 3) * 0.5 + 0.5) * H, s: 0.6 + (hash(i * 5 + 9) * 0.5 + 0.5) * 0.8 }));
// ============================================================
// Kampung Lemang: bukit. Fizik kekal pada garis rata GY; bukit hanya anjakan
// lukisan, jadi kesukaran kedua-dua kampung tetap sama.
// ============================================================
function hillAt(x) {
  const L = G.level; if (!L || !L.forkX || !L.joinX) return 0;
  const a = L.forkX + 150, b = L.joinX - 420, sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const env = sm((x - a) / 260) * sm((b + 260 - x) / 260);
  return env * (21 * Math.sin((x - a) / 88) + 6 * Math.sin((x - a) / 39 + 1)) + 0.07 * clamp(x - a, 0, Math.max(0, b - a));
}
function hillOn() { return isLemang() && G.state !== 'menu'; }
function hillDy(sx) { return hillOn() ? Math.round(hillAt(G.cam + PX + 20) - hillAt(G.cam + sx)) : 0; }
function hillAngle(sx = PX + 20) { if (!hillOn()) return 0; const x = G.cam + sx; return -Math.atan((hillAt(x + 14) - hillAt(x - 14)) / 28); }
function onHill(c, d, fn) {                                 // lukis fn beranjak d, termasuk lampunya
  if (!d) { fn(); return; }
  const n = G.lights.length; c.translate(0, d); fn(); c.translate(0, -d);
  for (let i = n; i < G.lights.length; i++) G.lights[i].y += d;
}
const hillCv = document.createElement('canvas'), hctx = hillCv.getContext('2d');
function warpHill(c, y0, y1, fn) {                          // lapisan tanah: lukis rata, kemudian anjak ikut lajur
  if (!hillOn()) { fn(c); return; }
  if (hillCv.width !== W * SC || hillCv.height !== H * SC) { hillCv.width = W * SC; hillCv.height = H * SC; }
  hctx.setTransform(1, 0, 0, 1, 0, 0); hctx.clearRect(0, 0, hillCv.width, hillCv.height); hctx.setTransform(SC, 0, 0, SC, 0, 0); hctx.imageSmoothingEnabled = false;
  fn(hctx);
  for (let x = 0; x < W;) { const d = hillDy(x); let e = x + 1; while (e < W && hillDy(e) === d) e++; c.drawImage(hillCv, x * SC, y0 * SC, (e - x) * SC, (y1 - y0) * SC, x, y0 + d, e - x, y1 - y0); x = e; }
}
const BULUH_JAUH = (() => { const r = mulberry32(41), o = []; for (let x = 0; x < 620; x += 13 + r() * 11) o.push({ x, v: (r() * 2) | 0, dy: r() * 12, s: 0.72 + r() * 0.3 }); return o; })();
function ridge(c, k, par, base, amp, col, edge, trees) {
  const o = G.cam * par;
  for (let x = 0; x < W; x++) {
    const u = x + Math.floor(o), t = trees ? Math.abs(((u * 7 + k * 13) % 11) - 5) * 0.55 + (hash((u >> 2) * 17 + k) + 1) * 1.4 : 0;
    const y = Math.round(base - amp * (0.5 + 0.32 * Math.sin(u / 61 + k) + 0.18 * Math.sin(u / 23 + k * 2)) - t);
    c.fillStyle = col; c.fillRect(x, y, 1, H - y); c.fillStyle = edge; c.fillRect(x, y, 1, trees ? 2 : 1);
    if (trees && (u * 5 + k) % 7 === 0) { c.fillRect(x, y + 9, 1, 2); c.fillRect(x, y + 21 + (u % 5), 1, 2); }
  }
}
const ridgeY = (u, k, base, amp) => base - amp * (0.5 + 0.32 * Math.sin(u / 61 + k) + 0.18 * Math.sin(u / 23 + k * 2));
function mistBand(c, y, h, a) { for (let i = 0; i < h; i++) { c.fillStyle = `rgba(205,220,226,${a * Math.sin(Math.PI * (i + 0.5) / h)})`; c.fillRect(0, y + i, W, 1); } }
function drawHillBack(c, t) {
  const cam = G.cam, rk = rainK();
  for (let k = 0; k < 10; k++) {
    const x = ((k * 53 - cam * 0.03 - G.anim * 4) % (W + 80) + W + 80) % (W + 80) - 40, y = 38 + (k % 3) * 13;
    c.globalAlpha = 0.85 * rk; c.fillStyle = '#323d4e'; pixCircle(c, Math.round(x), y, 20 + (k % 4) * 3); c.fillStyle = '#46546a'; pixCircle(c, Math.round(x) - 4, y - 5, 11 + (k % 3) * 3);
  }
  c.globalAlpha = 1;
  ridge(c, 1, 0.04, 196, 104, '#6d8792', '#8299a2', false); mistBand(c, 128, 46, 0.42);
  ridge(c, 4, 0.09, 214, 92, '#4d7068', '#648a7c', true); mistBand(c, 160, 40, 0.36);
  // lereng tengah: jalan berliku naik bukit & rumah bertiang tinggi
  ridge(c, 7, 0.17, 236, 78, '#3a6450', '#4f8062', true);
  const o = cam * 0.17;
  for (let x = 0; x < W; x++) { const u = x + Math.floor(o), y = ridgeY(u, 7, 236, 78) + 30 + 9 * Math.sin(u / 17); c.fillStyle = '#2c4e40'; c.fillRect(x, Math.round(y) - 1, 1, 6); c.fillStyle = '#8d9aa0'; c.fillRect(x, Math.round(y), 1, 4); if (u % 7 < 3) { c.fillStyle = '#e4d06a'; c.fillRect(x, Math.round(y) + 1, 1, 1); } }
  for (let k = 0; k < 7; k++) {
    let x = Math.round(k * 97 - (o % 679)); if (x < -50) x += 679; if (x > W) continue;
    const y = Math.round(ridgeY(x + 18 + Math.floor(o), 7, 236, 78)) + 14, st = 12 + (k % 3) * 5;
    c.fillStyle = '#4a3426'; for (const p of [4, 13, 23, 32]) c.fillRect(x + p, y - st - 2, 2, st + 8);
    c.drawImage(S.houseK[k % 4], x, y - st - 32, 37, 33);
    if (skyAt(t).dark > 0.05) { G.lights.push({ x: x + 11, y: y - st - 14, r: 9, i: 0.8 }); c.fillStyle = '#ffd66e'; c.fillRect(x + 6, y - st - 15, 4, 4); c.fillRect(x + 27, y - st - 15, 4, 4); }
  }
  mistBand(c, 196, 34, 0.3);
  // hutan buluh jauh
  const b0 = cam * 0.34;
  ridge(c, 9, 0.34, 262, 26, '#2c5240', '#3a6a4e', true);
  for (const b of BULUH_JAUH) { let x = Math.round(b.x - (b0 % 620)); if (x < -60) x += 620; if (x > W) continue; const w = Math.round(68 * b.s), h = Math.round(126 * b.s); c.drawImage(S.rumpunFar[b.v], x, Math.round(258 + b.dy - h), w, h); }
  mistBand(c, 226, 30, 0.2);
  // lereng dekat
  const near = cam * 0.7;
  for (let x = 0; x < W; x++) { const u = x + Math.floor(near), y = Math.round(246 + hillDy(x) * 0.8 + 4 * Math.sin(u / 21)); c.fillStyle = '#2b5a36'; c.fillRect(x, y, 1, H - y); c.fillStyle = '#4c8a48'; c.fillRect(x, y - ((u * 5) % 7 < 2 ? 3 : 0), 1, 2 + ((u * 5) % 7 < 2 ? 2 : 0)); }
}
function drawFrontHill(c) {                                 // tebing depan: rumput, paku-pakis & batu, tiada parit
  c.fillStyle = '#4f8f3e'; c.fillRect(0, ROAD_BOT, W, 3); c.fillStyle = '#356e36'; c.fillRect(0, ROAD_BOT + 3, W, 9);
  c.fillStyle = '#6b4630'; c.fillRect(0, ROAD_BOT + 12, W, 9); c.fillStyle = '#573725'; c.fillRect(0, ROAD_BOT + 21, W, H);
  c.fillStyle = '#285a30'; c.fillRect(0, ROAD_BOT + 32, W, H);
  const o = Math.floor(G.cam);
  for (let x = 0; x < W; x++) {
    const u = x + o, a = (u * 7) % 13, b = (u * 5) % 17;
    if (a < 4) { c.fillStyle = '#6fb84c'; c.fillRect(x, ROAD_BOT - 2 + (a % 2), 1, 3); }
    c.fillStyle = '#356e36'; c.fillRect(x, ROAD_BOT + 12, 1, 1 + (a % 5));
    if (b < 5) { c.fillStyle = '#3f7f3c'; c.fillRect(x, ROAD_BOT + 30 - (b % 3) * 2, 1, 6); }
    if (u % 29 < 5) { c.fillStyle = '#9a8a78'; c.fillRect(x, ROAD_BOT + 15 + ((u / 29) | 0) % 3, 1, 3); }
    if (u % 61 < 9) { const q = Math.abs((u % 61) - 4); c.fillStyle = '#58a848'; c.fillRect(x, ROAD_BOT + 36 + q, 1, 2); c.fillStyle = '#7cc454'; c.fillRect(x, ROAD_BOT + 36 + q, 1, 1); }
  }
}
function drawRumahBukit(c, h, sx) {                         // tiang & tangga dipanjangkan sampai ke tanah bukit
  const up = houseLift(h, sx), y0 = ROAD_TOP + up - 2;
  const post = (px, w) => { const y1 = ROAD_TOP + hillDy(px) + 3; c.fillStyle = PAL.ink; c.fillRect(px - 1, y0, w + 2, y1 - y0 + 1); c.fillStyle = PAL.woodS; c.fillRect(px, y0, w, y1 - y0); c.fillStyle = PAL.wood; c.fillRect(px, y0, 1, y1 - y0); c.fillStyle = '#8a8478'; c.fillRect(px - 1, y1 - 3, w + 2, 3); };
  for (const p of [4, 22, 51, 69]) post(sx + p, 3);
  const g1 = ROAD_TOP + hillDy(sx + 39) + 2; c.fillStyle = PAL.woodS; c.fillRect(sx + 33, y0, 1, g1 - y0); c.fillRect(sx + 45, y0, 1, g1 - y0);
  for (let y = y0 + 1; y < g1; y += 4) { c.fillStyle = PAL.woodH; c.fillRect(sx + 34, y, 11, 1); c.fillStyle = PAL.woodS; c.fillRect(sx + 34, y + 1, 11, 1); }
}
function houseLift(h, sx) { if (!hillOn() || h.style !== 'kutai' || h.kind !== 'house') return hillDy(sx + 38); let m = 99; for (const p of [4, 22, 38, 51, 72]) m = Math.min(m, hillDy(sx + p)); return m - Math.round(15 * clamp(hillAt(h.x) / 30, 0, 1)); }
function rainK() { const L = G.level; if (!isLemang() || !L) return 0; return L.joinX ? 1 - clamp((G.cam - (L.joinX - 420)) / 300, 0, 1) : 1; }
function drawRiverBack(c, t) {
  const cam = G.cam, rk = rainK();
  // awan hujan tebal
  for (let k = 0; k < 10; k++) {
    let x = ((k * 53 - cam * 0.03 - G.anim * 4) % (W + 80) + W + 80) % (W + 80) - 40, y = 44 + (k % 3) * 16;
    c.globalAlpha = 0.85 * rk; c.fillStyle = '#323d4e'; pixCircle(c, Math.round(x), y, 22 + (k % 4) * 3); c.fillStyle = '#46546a'; pixCircle(c, Math.round(x) - 4, y - 5, 12 + (k % 3) * 3);
  }
  c.globalAlpha = 1;
  // tebing seberang: nipah & bakau, rumah kampung jauh
  let o = Math.floor(cam * 0.08);
  c.fillStyle = '#2f4a48'; for (let x = 0; x < W; x++) { const h = Math.round(MT_NEAR[(x + o) & 511] * 0.7 + 6); c.fillRect(x, 194 - h, 1, h); }
  c.fillStyle = '#3d5c58'; for (let x = 0; x < W; x++) { const h = Math.round(MT_NEAR[(x + o) & 511] * 0.7 + 6); c.fillRect(x, 194 - h, 1, 1); }
  const off = cam * 0.2;
  for (const it of FAR_ITEMS) {
    if (it.t !== 'house') continue;
    let x = Math.round(it.x - (off % 640)); if (x < -45) x += 640; if (x > W) continue;
    c.globalAlpha = 0.7; c.drawImage(S.houseK[(it.x | 0) % 4], x, 160, 37, 33); c.globalAlpha = 1;
  }
  // sungai
  c.fillStyle = '#35596a'; c.fillRect(0, 194, W, 42);
  c.fillStyle = '#2a4a5a'; c.fillRect(0, 194, W, 2);
  c.fillStyle = '#5a8494';
  const so = (cam * 0.35 + G.anim * 10) % 48;
  for (let y = 199; y < 234; y += 6) for (let x = -so - (y % 12); x < W; x += 48) c.fillRect(Math.round(x), y, 9, 1);
  c.fillStyle = 'rgba(190,220,235,0.6)';                     // titisan hujan di sungai
  for (let i = 0; i < 18 * rk; i++) { const ph = (G.anim * 2 + i * 0.31) % 1, cx = ((hash(i * 13 + Math.floor(G.anim * 2 + i * 0.31)) * 0.5 + 0.5) * W) | 0, cy = 198 + ((i * 11) % 34), r = Math.round(ph * 3); if (ph < 0.6) { c.fillRect(cx - r, cy, 1, 1); c.fillRect(cx + r, cy, 1, 1); } }
  const bo = cam * 0.45;                                       // sampan
  for (const bx of [80, 390]) { let x = Math.round(bx - (bo % 600)); if (x < -40) x += 600; if (x < W) c.drawImage(S.sampan, x, 214 + Math.round(Math.sin(G.anim * 1.6 + bx) * 1)); }
  // tebing dekat: rumput paya
  c.fillStyle = '#2f5a3a'; c.fillRect(0, 236, W, 18);
  c.fillStyle = '#4a8a4a';
  const ro = (cam * 0.8) % 7;
  for (let x = -ro; x < W; x += 7) { c.fillRect(Math.round(x), 232 + ((x | 0) % 3), 1, 6); c.fillRect(Math.round(x) + 2, 234, 1, 4); }
  c.fillStyle = 'rgba(170,190,205,0.16)'; c.fillRect(0, 186, W, 30);
  // kelip-kelip di tepi sungai (senja & malam)
  if (skyAt(t).dark > 0.3) {
    let n = 0;
    for (let i = 0; i < 16; i++) {
      const fx0 = (((hash(i * 5 + 3) * 0.5 + 0.5) * W - cam * 0.5 + Math.sin(G.anim * 0.6 + i) * 12) % W + W) % W, fy0 = 200 + ((i * 17) % 50) + Math.sin(G.anim * 1.3 + i) * 5;
      if (Math.sin(G.anim * 2.5 + i * 3) < 0.2) continue;
      c.fillStyle = '#d8ff7a'; c.fillRect(Math.round(fx0), Math.round(fy0), 1, 1);
      if (n++ < 10) G.lights.push({ x: fx0, y: fy0, r: 7, i: 0.6 });
    }
  }
}
// ============================================================
// Bandar Kuala Lumpur: menara, landasan tren, rumah kedai & trafik sibuk
// ============================================================
function ulangJalur(c, J, y, off, malam) { const o = ((Math.floor(off) % J.w) + J.w) % J.w; for (let x = -o; x < W; x += J.w) { c.drawImage(J.day, x, y); if (malam > 0) { c.globalAlpha = malam; c.drawImage(J.lit, x, y); c.globalAlpha = 1; } } }
function drawBandarBack(c, t) {
  const cam = G.cam, sk = skyAt(t), hz = sk.c[2], malam = clamp((t - 0.6) * 5, 0, 1), hor = 206;
  drawClouds(c, t);
  ulangJalur(c, S.kotaJauh, hor - 134, cam * 0.04 + 150, malam);
  for (let i = 0; i < 40; i++) { c.fillStyle = rgbStr(hz, 0.62 * i / 40 * (1 - malam * 0.6)); c.fillRect(0, hor - 40 + i, W, 1); }                       // jerebu bandar
  c.fillStyle = rgbStr(mixRgb([120, 150, 140], hz, 0.3)); c.fillRect(0, hor, W, VERGE_TOP - hor);
  ulangJalur(c, S.kotaTengah, 224 - 74, cam * 0.12, malam);
  for (let x = -((cam * 0.2) % 17) - 17; x < W + 17; x += 17) { c.fillStyle = '#2f7a4a'; pixCircle(c, Math.round(x) + 8, 226, 8); c.fillStyle = '#4a9a5a'; pixCircle(c, Math.round(x) + 6, 223, 4); }
  // landasan tren tinggi + tren lalu
  const o = cam * 0.32; for (let x = -(o % 74); x < W + 10; x += 74) { c.fillStyle = '#9aa0a4'; c.fillRect(Math.round(x) + 6, 207, 6, 47); c.fillStyle = '#c4c8ca'; c.fillRect(Math.round(x) + 6, 207, 2, 47); c.fillStyle = '#aab0b4'; c.fillRect(Math.round(x), 205, 18, 3); }
  const tx = Math.round((((G.anim * 58 - cam * 0.32) % 620) + 620) % 620 - 130);
  if (tx < W) for (let k = 0; k < 3; k++) { const x = tx + k * 41; c.fillStyle = '#e8eef4'; c.fillRect(x, 186, 40, 13); c.fillStyle = '#2f78c8'; c.fillRect(x, 194, 40, 3); c.fillStyle = '#ffd447'; c.fillRect(x, 193, 40, 1); c.fillStyle = malam > 0.3 ? '#ffe9a0' : '#35506a'; for (const q of [3, 11, 25, 33]) c.fillRect(x + q, 188, 5, 4); c.fillStyle = '#b8c4d0'; c.fillRect(x + 18, 188, 5, 10); c.fillStyle = '#1a1626'; c.fillRect(x + 40, 188, 1, 10); }
  c.fillStyle = '#c4c8ca'; c.fillRect(0, 199, W, 2); c.fillStyle = '#9aa0a4'; c.fillRect(0, 201, W, 5); c.fillStyle = '#7c8288'; c.fillRect(0, 205, W, 1);
  // rumah kedai
  const J = S.kedai, ko = cam * 0.6, w0 = ((Math.floor(ko) % J.w) + J.w) % J.w; ulangJalur(c, J, VERGE_TOP - 52, ko, malam);
  for (let b = -w0; b < W; b += J.w) for (let k = 0; k < 8; k++) { const x = b + k * 44 + (k > 3 ? 56 : 0) + 22; if (x > -24 && x < W + 24) text(c, KEDAI[k], x, VERGE_TOP - 22.6, { size: 4.6, color: '#fff6dc', outline: null }); }
  c.fillStyle = rgbStr(hz, 0.16 * (1 - malam)); c.fillRect(0, 202, W, 52);
  c.fillStyle = '#5a5864'; c.fillRect(0, 246, W, 8); c.fillStyle = '#8a8792'; c.fillRect(0, 246, W, 1);
  drawTrafik(c, LORONG.belakang, malam);
  if (malam > 0) { for (const x of [20, 108, 196]) G.lights.push({ x, y: 150, r: 78, i: 0.62 * malam }); for (const x of [36, 108, 180]) G.lights.push({ x, y: 236, r: 44, i: 0.5 * malam }); }
}
// trafik latar: setiap lorong ada susunan kenderaan sendiri; hanya hiasan, tidak langgar pemain
const LORONG = {
  belakang: { y: 254, par: 0.68, v: 34, arah: 1, span: 520, isi: [['kereta', 1, 0], ['kapcai', 0, 52], ['bas', 0, 120], ['kereta', 4, 220], ['van', 0, 282], ['kapcai', 1, 350], ['kereta', 2, 392], ['lori', 0, 454]] },
  lawan: { y: 320, par: 1.03, v: 62, arah: -1, span: 560, isi: [['kereta', 4, 0], ['kereta', 0, 58], ['kapcai', 1, 122], ['bas', 0, 176], ['kereta', 3, 284], ['kapcai', 0, 342], ['lori', 0, 396], ['kereta', 1, 480]] },
  dekat: { y: 341, par: 1.08, v: 128, arah: 1, span: 600, isi: [['kapcai', 0, 0], ['kereta', 2, 60], ['van', 0, 132], ['kapcai', 1, 214], ['kereta', 3, 262], ['bas', 0, 340], ['kereta', 0, 470], ['kapcai', 0, 540]] },
};
function drawTrafik(c, L, malam) {
  for (const [jenis, v, x0] of L.isi) {
    const spr = Array.isArray(S[jenis]) ? S[jenis][v] : S[jenis], x = Math.round((((x0 + L.arah * L.v * G.anim - G.cam * L.par) % L.span) + L.span) % L.span) - 80; if (x > W) continue;
    const y = L.y - spr.height + (Math.floor(G.anim * 9 + x0) % 5 === 0 ? 1 : 0), w = spr.width;
    c.fillStyle = 'rgba(20,16,30,0.3)'; c.fillRect(x + 2, L.y - 2, w - 4, 2);
    if (L.arah > 0) c.drawImage(spr, x, y); else { c.save(); c.translate(x + w, y); c.scale(-1, 1); c.drawImage(spr, 0, 0); c.restore(); }
    if (malam > 0) { const f = L.arah > 0 ? x + w : x; G.lights.push({ x: f + L.arah * 6, y: L.y - 8, r: 15, i: 0.85 * malam }); c.fillStyle = `rgba(255,240,170,${0.3 * malam})`; for (let k = 0; k < 14; k++) c.fillRect(f + L.arah * k - (L.arah < 0 ? 1 : 0), L.y - 9 - (k >> 2) + 2, 1, 4 + (k >> 1)); }
  }
}
function drawVergeK(c) {                                    // kaki lima berjubin + bebendul kuning hitam
  c.fillStyle = '#8f8a84'; c.fillRect(0, VERGE_TOP - 1, W, 1); c.fillStyle = '#c4beb4'; c.fillRect(0, VERGE_TOP, W, ROAD_TOP - VERGE_TOP);
  c.fillStyle = '#a8a298'; c.fillRect(0, VERGE_TOP + 4, W, 1); for (let x = -(G.cam % 12); x < W; x += 12) { const r = Math.round(x); c.fillRect(r, VERGE_TOP, 1, 4); c.fillRect(r + 6, VERGE_TOP + 5, 1, 4); }
  for (let x = -(G.cam % 24); x < W; x += 12) { c.fillStyle = Math.round((x + G.cam) / 12) % 2 ? '#2a2630' : '#f0b428'; c.fillRect(Math.round(x), ROAD_TOP - 3, 12, 3); }
}
function drawRoadK(c) {                                     // jalan raya bandar
  c.fillStyle = '#6a6670'; c.fillRect(0, ROAD_TOP, W, 2); c.fillStyle = '#4c4a56'; c.fillRect(0, ROAD_TOP + 2, W, ROAD_BOT - ROAD_TOP - 4); c.fillStyle = '#625f6c'; c.fillRect(0, ROAD_TOP + 2, W, 1);
  c.fillStyle = '#e8b428'; c.fillRect(0, ROAD_TOP + 4, W, 1); c.fillRect(0, ROAD_BOT - 5, W, 1); c.fillStyle = '#f2eee4'; for (let x = -(G.cam % 30); x < W; x += 30) c.fillRect(Math.round(x), 278, 15, 2);
  const t0 = Math.floor(G.cam / 90) - 1; for (let k = t0; k < t0 + 5; k++) { const x = Math.round(k * 90 - G.cam + hash(k * 13) * 24); c.fillStyle = '#35333e'; if (k % 2) { c.fillRect(x, 283, 11, 4); c.fillStyle = '#6a6876'; c.fillRect(x + 2, 284, 7, 1); c.fillRect(x + 2, 286, 7, 1); } else { c.fillRect(x, 271, 20, 4); c.fillRect(x + 4, 270, 11, 1); } }
  c.fillStyle = '#a8a298'; c.fillRect(0, ROAD_BOT - 2, W, 2);
}
function drawFrontK(c, t) {                                 // jalan bertentangan yang sibuk + taman tepi jalan
  const malam = clamp((t - 0.6) * 5, 0, 1), o = G.cam;
  c.fillStyle = '#c4beb4'; c.fillRect(0, ROAD_BOT, W, 3); c.fillStyle = '#9a948a'; c.fillRect(0, ROAD_BOT + 3, W, CANAL_TOP - ROAD_BOT - 3); const wb = 344;
  c.fillStyle = '#4c4a56'; c.fillRect(0, CANAL_TOP, W, wb - CANAL_TOP); c.fillStyle = '#625f6c'; c.fillRect(0, CANAL_TOP, W, 1);
  c.fillStyle = '#f2eee4'; for (let x = -((o * 1.05) % 28); x < W; x += 28) c.fillRect(Math.round(x), 322, 14, 1); c.fillStyle = '#e8b428'; c.fillRect(0, CANAL_TOP + 2, W, 1); c.fillRect(0, wb - 2, W, 1);
  drawTrafik(c, LORONG.lawan, malam); drawTrafik(c, LORONG.dekat, malam);
  c.fillStyle = '#8f8a84'; c.fillRect(0, wb, W, 3); c.fillStyle = '#d0cac0'; c.fillRect(0, wb + 3, W, H - wb - 3); c.fillStyle = '#b4aea4'; for (let y = wb + 10; y < H; y += 9) c.fillRect(0, y, W, 1); for (let x = -((o * 1.12) % 18); x < W; x += 18) for (let q = 0; q < 5; q++) c.fillRect(Math.round(x) + (q % 2) * 9, wb + 4 + q * 9, 1, 8);
  for (let k = Math.floor(o * 1.12 / 31) - 1, e = k + 10; k < e; k++) { const x = Math.round(k * 31 - o * 1.12 + hash(k * 9) * 6); c.fillStyle = '#246638'; pixCircle(c, x + 9, wb + 8, 8); pixCircle(c, x + 19, wb + 10, 6); c.fillStyle = '#3f9a50'; pixCircle(c, x + 7, wb + 5, 4); for (const [dx, dy] of [[4, 6], [11, 3], [15, 9], [21, 8]]) { c.fillStyle = k % 2 ? '#ff5a8a' : '#ffb03a'; c.fillRect(x + dx, wb + dy, 3, 3); c.fillStyle = '#ffe890'; c.fillRect(x + dx + 1, wb + dy + 1, 1, 1); } }
}
function drawVergeR(c) {
  c.fillStyle = '#244f2c'; c.fillRect(0, VERGE_TOP - 1, W, 1);
  c.fillStyle = '#2f5a3a'; c.fillRect(0, VERGE_TOP, W, ROAD_TOP - VERGE_TOP);
  const o = G.cam % 23;
  for (let x = -o; x < W; x += 23) { c.fillStyle = '#3a6a78'; c.fillRect(Math.round(x) + 6, VERGE_TOP + 7, 8, 2); c.fillStyle = '#4a8a4a'; c.fillRect(Math.round(x), VERGE_TOP + 2, 1, 6); c.fillRect(Math.round(x) + 2, VERGE_TOP + 1, 1, 7); }
}
function drawRoadR(c) {
  c.fillStyle = '#3f7a3e'; c.fillRect(0, ROAD_TOP, W, 2);
  c.fillStyle = '#8e4c34'; c.fillRect(0, ROAD_TOP + 2, W, ROAD_BOT - ROAD_TOP - 4);
  c.fillStyle = '#b46a4a'; c.fillRect(0, ROAD_TOP + 2, W, 1);
  c.fillStyle = '#6e3624'; c.fillRect(0, 273, W, 1); c.fillRect(0, 287, W, 1);
  c.fillStyle = '#3f7a3e'; c.fillRect(0, ROAD_BOT - 2, W, 2);
  const t0 = Math.floor(G.cam / 44);
  for (let k = t0; k < t0 + 7; k++) {                          // lopak berkilat
    const h = hash(k * 29 + 3), x = Math.round(k * 44 - G.cam + h * 20);
    c.fillStyle = '#6a7a8c'; c.fillRect(x, 279 + Math.round(h * 6), 10, 2); c.fillStyle = '#9ab0c4'; c.fillRect(x + 2, 279 + Math.round(h * 6), 4, 1);
  }
}
function drawFrontR(c) {
  c.fillStyle = '#244f2c'; c.fillRect(0, ROAD_BOT, W, CANAL_TOP - ROAD_BOT);
  c.fillStyle = '#2f5a3a'; c.fillRect(0, ROAD_BOT, W, 2);
  c.fillStyle = '#2a4f4c'; c.fillRect(0, CANAL_TOP, W, CANAL_BOT - CANAL_TOP);
  c.fillStyle = '#34605a'; c.fillRect(0, CANAL_TOP + 2, W, CANAL_BOT - CANAL_TOP - 4);
  const lo = (G.cam * 1.05) % 52;
  for (let x = -lo; x < W + 52; x += 52) {                     // daun & bunga teratai
    const lx = Math.round(x + 10);
    c.fillStyle = '#3f8a4a'; c.fillRect(lx, CANAL_TOP + 10, 9, 3); c.fillRect(lx + 1, CANAL_TOP + 9, 7, 1); c.fillStyle = '#2a4f4c'; c.fillRect(lx + 4, CANAL_TOP + 10, 1, 2);
    c.fillStyle = '#3f8a4a'; c.fillRect(lx + 26, CANAL_TOP + 17, 7, 2);
    c.fillStyle = '#ff8fb0'; c.fillRect(lx + 2, CANAL_TOP + 7, 3, 2); c.fillStyle = '#ffd0e0'; c.fillRect(lx + 3, CANAL_TOP + 6, 1, 1);
  }
  c.fillStyle = '#21462a'; c.fillRect(0, CANAL_BOT, W, H - CANAL_BOT);
  c.fillStyle = '#1a3a22'; c.fillRect(0, CANAL_BOT, W, 2);
  const o2 = (G.cam * 1.15) % 17;
  for (let x = -o2; x < W; x += 17) { c.fillStyle = '#3f8a3e'; c.fillRect(Math.round(x), CANAL_BOT + 6, 1, 8); c.fillRect(Math.round(x) + 2, CANAL_BOT + 4, 1, 10); c.fillStyle = '#6e5232'; c.fillRect(Math.round(x) + 2, CANAL_BOT + 3, 1, 2); }
}
function drawRain(c, k) {
  if (k <= 0.02) return;
  const n = Math.floor(RAIN.length * k), span = W + 60;
  c.fillStyle = 'rgba(205,222,255,0.55)';
  for (let i = 0; i < n; i++) {
    const r = RAIN[i], x = (((r.x - G.anim * 70 * r.s - G.cam * 0.25) % span) + span) % span - 30, y = (r.y + G.anim * 430 * r.s) % H;
    c.fillRect(Math.round(x), Math.round(y), 1, 3); c.fillRect(Math.round(x) - 1, Math.round(y) + 3, 1, 3);
  }
  c.fillStyle = 'rgba(225,236,255,0.75)';
  for (let i = 0; i < 16 * k; i++) {
    const ph = (G.anim * 3 + i * 0.37) % 1; if (ph > 0.3) continue;
    const x = ((hash(i * 17 + Math.floor(G.anim * 3 + i * 0.37)) * 0.5 + 0.5) * W) | 0, y = 268 + ((i * 7) % 24) + hillDy(x);
    c.fillRect(x - 1, y, 1, 1); c.fillRect(x + 1, y, 1, 1); c.fillRect(x, y - 1, 1, 1);
  }
}
function drawLightning(c, x, y0, y1, col = '#fff6b0') {
  let px = x, py = y0;
  c.fillStyle = col;
  while (py < y1) { const nx = px + Math.round((hash(Math.floor(py) * 7 + Math.floor(G.anim * 20)) * 4)), ny = py + 6; c.fillRect(Math.min(px, nx), py, Math.abs(nx - px) + 2, 7); px = nx; py = ny; }
  c.fillStyle = '#ffffff'; c.fillRect(px - 2, y1 - 2, 5, 2);
}

// ============================================================
// Lukisan halangan, pengejar, simpang & Rumah Tok
// ============================================================
function drawObstacles(c) {
  const L = G.level; if (!L || G.state === 'menu') return;
  const lem = isLemang();
  for (const o of L.obs) {
    const sx = Math.round(o.x - G.cam);
    if (sx > W + 30) break; if (o.off || sx < -40) continue;
    const f = Math.floor(G.anim * 8 + o.x) % 2;
    onHill(c, hillDy(sx + o.w / 2), () => { drawObsOne(c, o, sx, f, lem); });
  }
}
function drawObsOne(c, o, sx, f, lem) {
    switch (o.type) {
      case 'lubang': {
        const w = o.w;
        if (lem) { c.fillStyle = '#5a3420'; c.fillRect(sx + 2, GY - 3, w - 4, 1); c.fillRect(sx, GY - 2, w, 4); c.fillRect(sx + 2, GY + 2, w - 4, 1); c.fillStyle = '#6e5a5a'; c.fillRect(sx + 2, GY - 2, w - 4, 3); c.fillStyle = '#9ab8c0'; c.fillRect(sx + 4, GY - 2, 4, 1); }
        else { c.fillStyle = '#3d3a48'; c.fillRect(sx + 3, GY - 3, w - 6, 1); c.fillRect(sx + 1, GY - 2, w - 2, 3); c.fillRect(sx + 3, GY + 1, w - 6, 1); c.fillStyle = '#17141f'; c.fillRect(sx + 4, GY - 2, w - 8, 3); c.fillRect(sx + 2, GY - 1, w - 4, 1); c.fillStyle = PAL.roadH; c.fillRect(sx + 3, GY + 2, w - 6, 1); }
        break;
      }
      case 'batu': {
        const spr = lem ? S.rockMoss : S.rock;
        c.drawImage(spr, sx - 1, GY - 12);
        break;
      }
      case 'bonggol':
        for (let x = 0; x < o.w; x++) { const h = Math.max(1, Math.round(Math.sin(Math.PI * (x + 0.5) / o.w) * 5)); c.fillStyle = Math.floor(x / 3) % 2 ? '#ffd23f' : '#1d1530'; c.fillRect(sx + x, GY - h, 1, h); }
        c.fillStyle = '#1d1530'; c.fillRect(sx, GY, o.w, 1);
        break;
      case 'tong':
        c.drawImage(S.tong[Math.floor(G.anim * 9) % 3], sx, GY - 14);
        for (let k = 0; k < 3; k++) c.drawImage(S.tempurung[(f + k) % 2], sx + 15 + k * 6, GY - 8 - ((Math.floor(G.anim * 10) + k) % 2));
        break;
      case 'mercun':
        c.drawImage(S.mercun, sx, GY - 12);
        if (f) { c.fillStyle = '#ffd447'; c.fillRect(sx + 11, GY - 15, 1, 1); c.fillRect(sx + 12, GY - 14, 1, 1); c.fillStyle = '#ff7a2a'; c.fillRect(sx + 10, GY - 14, 1, 1); }
        break;
      case 'kon': c.drawImage(S.kon, sx - 1, GY - 10); break;
      case 'berlubang': {                                                   // jalan berlubang: satu lubang besar, dua kecil, tar retak
        const L1 = (cx, cy, rx, ry) => {                                    // lubang tepi bergerigi, dasar gelap berbatu
          for (let y = -ry; y <= ry; y++) {
            const t = y / (ry + 0.6), w = rx * Math.sqrt(1 - t * t), a = Math.round(cx - w + hash(cx - sx + y * 5) * 1.6), b = Math.round(cx + w + hash(cx - sx + y * 9 + 3) * 1.6), yy = cy + y;
            c.fillStyle = '#a39cb0'; c.fillRect(a - 1, yy, b - a + 2, 1);
            if (Math.abs(y) < ry) { c.fillStyle = y < -ry + 3 ? '#0f0d16' : '#241f2e'; c.fillRect(a + 1, yy, b - a - 2, 1); }
          }
        };
        const x = sx, y = GY; c.fillStyle = '#2f2a3a';                       // retak
        for (const [a, b, dx, dy, n] of [[1, -4, -1, -1, 5], [0, 3, -1, 1, 4], [31, -4, 1, -1, 5], [32, 2, 1, 1, 5], [14, -10, 1, -1, 4]]) for (let k = 0; k < n; k++) c.fillRect(x + a + dx * k, y + b + dy * (k >> 1), 1, 1);
        L1(x + 16, y - 1, 15, 7); L1(x + 36, y + 5, 4, 2); L1(x - 5, y - 9, 4, 2);
        c.fillStyle = '#6a6278'; for (const [a, b] of [[10, 2], [17, 3], [23, 1]]) c.fillRect(x + a, y + b, 3, 2); c.fillStyle = '#8f87a0'; for (const [a, b] of [[10, 2], [17, 3], [23, 1]]) c.fillRect(x + a, y + b, 2, 1);
        c.fillStyle = PAL.ink; for (const [a, b] of [[-3, 1], [33, -8], [6, 7]]) c.fillRect(x + a - 1, y + b - 1, 5, 4); c.fillStyle = '#8f87a0'; for (const [a, b] of [[-3, 1], [33, -8], [6, 7]]) c.fillRect(x + a, y + b, 3, 2); c.fillStyle = '#c4bdd0'; for (const [a, b] of [[-3, 1], [33, -8], [6, 7]]) c.fillRect(x + a, y + b, 2, 1);   // serpihan tar
        G.lights.push({ x: x + 16, y: y - 1, r: 30, i: 0.55 }); break;
      }
      case 'kereta': {                                                      // kereta rosak: lampu kecemasan & asap
        c.fillStyle = 'rgba(20,10,30,0.3)'; c.fillRect(sx - 2, GY - 1, o.w + 4, 2); c.drawImage(S.kereta[1], sx - 4, GY - 22);
        if (Math.floor(G.anim * 4) % 2) { c.fillStyle = '#ffb01a'; c.fillRect(sx - 4, GY - 12, 3, 3); c.fillRect(sx + o.w + 1, GY - 12, 3, 3); G.lights.push({ x: sx - 2, y: GY - 10, r: 14, i: 0.8 }); G.lights.push({ x: sx + o.w, y: GY - 10, r: 14, i: 0.8 }); }
        for (let k = 0; k < 4; k++) { const q = (G.anim * 0.7 + k * 0.25) % 1; c.fillStyle = `rgba(236,236,240,${0.75 * (1 - q)})`; pixCircle(c, sx + 27 + Math.round(Math.sin(k * 3 + G.anim * 2) * 2), GY - 15 - Math.round(q * 16), 1 + Math.round(q * 3)); }
        break;
      }
      case 'bomba': {
        c.drawImage(S.bomba, sx - 18, ROAD_TOP - 18);
        const r = rhythmState(o); c.fillStyle = 'rgba(70,130,160,0.55)'; c.fillRect(sx + 2, GY - 1, o.w - 4, 3);
        if (r.on) { for (let k = 0; k < 46; k++) { const q = (k * 0.137 + G.anim * 3) % 1, x = sx + 3 + q * (o.w - 4) + Math.sin(k * 2.3) * 2, y = ROAD_TOP - 7 - Math.sin(q * Math.PI * 0.85 + 0.35) * 13 + q * 29 + (k % 5); c.fillStyle = k % 3 ? '#8fdcf6' : '#ffffff'; c.fillRect(Math.round(x), Math.round(y), 2, 2); } c.fillStyle = '#ffffff'; for (let k = 0; k < 7; k++) c.fillRect(sx + 4 + k * 3, GY - 4 - ((k * 5 + Math.floor(G.anim * 20)) % 9), 1, 3); }
        else if (r.warn && Math.floor(G.anim * 10) % 2 === 0) { c.fillStyle = '#8fdcf6'; c.fillRect(sx + 2, ROAD_TOP - 8, 3, 3); text(c, '!', sx + o.w / 2, GY - 14, { size: 6, color: '#8fdcf6' }); }
        break;
      }
      case 'akhbar': { const y = GY - 15 + Math.round(o.fy) + (o.state === 'go' ? Math.round(Math.sin(G.anim * 9) * 2) : 0); c.drawImage(S.akhbar[f], sx - 2, y); if (o.state === 'flee') c.drawImage(S.kuih[0], sx + 4, y - 8); break; }
      case 'batang': c.drawImage(S.batang, sx - 1, GY - 10); break;
      case 'guni':
        c.drawImage(S.guni[o.state === 'up' ? 1 : 0], sx - 3, GY - 23);
        break;
      case 'banjir': {
        const d0 = hillDy(sx + o.w / 2);                          // air ikut lengkung jalan
        for (let x = -2; x < o.w + 2; x++) {
          const y = hillDy(sx + x) - d0, e = Math.max(0, 3 - Math.min(x + 2, o.w + 1 - x));
          c.fillStyle = '#5a3420'; c.fillRect(sx + x, ROAD_TOP + 3 + y + e, 1, ROAD_BOT - ROAD_TOP - 6 - e * 2);
          if (x < 0 || x >= o.w) continue;
          c.fillStyle = '#4a7a90'; c.fillRect(sx + x, ROAD_TOP + 5 + y + e, 1, ROAD_BOT - ROAD_TOP - 10 - e * 2);
          for (let k = 0; k < 4; k++) if ((x + k * 5 + Math.floor(G.anim * 8)) % 11 < 5 && e === 0) { c.fillStyle = '#8fc0d4'; c.fillRect(sx + x, ROAD_TOP + 7 + k * 5 + y, 1, 1); }
        }
        c.drawImage(S.dahan, sx + 4 + Math.round(Math.sin(G.anim * 2 + o.x) * 2), GY - 8 + Math.round(Math.sin(G.anim * 3) * 1), 22, 9);
        break;
      }
      case 'durian': case 'dahan': case 'pasu': {
        const spr = o.type === 'durian' ? S.durian : o.type === 'pasu' ? S.pasu : S.dahan, ox = o.type === 'dahan' ? -6 : 1;
        if (o.state === 'wait' || o.state === 'strike' || o.state === 'fall') {
          if (Math.floor(G.anim * 6) % 2 === 0) c.drawImage(S.warn, sx, GY - 16);
          const k = o.state === 'fall' ? clamp((o.fy - (ROAD_TOP - 72)) / (GY - ROAD_TOP + 66), 0, 1) : 0;
          c.fillStyle = `rgba(20,10,30,${0.15 + k * 0.3})`; c.fillRect(sx + 7 - Math.round(k * 5), GY - 1, 2 + Math.round(k * 10), 2);
          if (o.state === 'strike') drawLightning(c, sx + 6, 40, ROAD_TOP - 76);
          if (o.state === 'fall') c.drawImage(spr, sx + ox, Math.round(o.fy) - 6);
        } else c.drawImage(spr, sx + ox, GY - (o.type === 'durian' ? 13 : 11));
        break;
      }
      case 'meriam': {
        c.drawImage(S.meriam, sx - 30, ROAD_TOP - 19);
        const r = rhythmState(o);
        if (r.on) { const k = (((G.time + o.ph) % RHYTHM_PERIOD) - (RHYTHM_PERIOD - RHYTHM_ON)) / RHYTHM_ON; c.strokeStyle = `rgba(255,220,120,${1 - k})`; c.lineWidth = 1; c.beginPath(); c.ellipse(sx + o.w / 2, GY - 3, 6 + k * 16, 2 + k * 5, 0, 0, 7); c.stroke(); }
        else if (r.warn && Math.floor(G.anim * 10) % 2 === 0) { c.fillStyle = 'rgba(255,140,40,0.5)'; c.fillRect(sx, GY - 2, o.w, 3); text(c, '!', sx + o.w / 2, GY - 14, { size: 6, color: '#ff8a1e' }); }
        break;
      }
      case 'petir': {
        c.fillStyle = '#5a7a90'; c.fillRect(sx + 1, GY - 2, o.w - 2, 3); c.fillStyle = '#8fb8d0'; c.fillRect(sx + 4, GY - 2, 5, 1);
        const r = rhythmState(o);
        if (r.on) {
          drawLightning(c, sx + o.w / 2 - 1, 36, GY - 2);
          c.fillStyle = '#8ff0ff';
          for (let k = 0; k < 5; k++) { const ax = sx + 2 + ((k * 5 + Math.floor(G.anim * 30)) % (o.w - 2)); c.fillRect(ax, GY - 3 - (k % 2) * 2, 1, 2); c.fillRect(ax + 1, GY - 5 + (k % 2), 1, 2); }
          G.lights.push({ x: sx + o.w / 2, y: GY - 10, r: 36, i: 1 });
        } else if (r.warn) { c.fillStyle = 'rgba(255,240,160,0.35)'; pixCircle(c, sx + o.w / 2, 44, 10); if (Math.floor(G.anim * 10) % 2 === 0) text(c, '+', sx + o.w / 2, GY - 6, { size: 6, color: '#fff6b0' }); }
        break;
      }
      case 'wau': {
        const y = GY - 15 + Math.round(o.fy) + (o.state === 'go' ? Math.round(Math.sin(G.anim * 7) * 2) : 0);
        c.drawImage(S.wau[f], sx, y);
        if (o.state === 'flee') c.drawImage(S.kuih[0], sx + 4, y - 8);
        break;
      }
      case 'payung': {
        const y = GY - 15 + Math.round(o.fy) + (o.state === 'go' ? Math.round(Math.sin(G.anim * 9) * 2) : 0);
        c.drawImage(S.payung[f], sx - 2, y);
        break;
      }
    }
}

function drawChaser(c) {
  const m = G.chaser; if (!m || m.warn > 0) return;
  const dark = skyAt(G.tod).dark > 0.05;
  if (m.type === 'motor') {
    c.fillStyle = 'rgba(20,10,30,0.28)'; c.fillRect(Math.round(m.x) + 4, GY - 1, 52, 2);
    const y = m.hit ? GY - 35 - Math.round(Math.sin(clamp(m.hitT, 0, 1) * Math.PI) * 10) : GY - 35;
    c.drawImage(S.chopper[Math.floor(G.anim * 14) % 2], Math.round(m.x), y + (Math.floor(G.anim * 20) % 2));
    if (dark) G.lights.push({ x: m.x + 52, y: GY - 24, r: 30, i: 1, cone: true });
  } else if (KENDERAAN[m.type]) {
    const spr = m.type === 'bas' ? S.bas : S.kereta[4], w = m.type === 'bas' ? spr.width : 54, h = m.type === 'bas' ? spr.height : 31, x = Math.round(m.x) + (m.type === 'bas' ? -6 : 4);
    c.fillStyle = 'rgba(20,10,30,0.3)'; c.fillRect(x + 3, GY - 1, w - 6, 2); c.drawImage(spr, x, GY + 1 - h + (Math.floor(G.anim * 20) % 2), w, h);
    if (dark) G.lights.push({ x: m.x + 56, y: GY - 12, r: 30, i: 1, cone: true });
  } else {
    const bump = Math.floor(G.anim * 9) % 4 === 0 ? 2 : 0;
    c.fillStyle = `rgba(20,10,30,${bump ? 0.2 : 0.32})`; c.fillRect(Math.round(m.x) + 6, GY - 1, 52, 3);
    c.drawImage((m.type === 'paip' ? S.paip : S.kayu)[Math.floor(G.anim * 12) % 4], Math.round(m.x), GY - 30 - bump);
    if (dark) G.lights.push({ x: m.x + 32, y: GY - 16, r: 34, i: 0.7 });
  }
}
function drawForkSigns(c, dark) {
  const L = G.level; if (!L || !L.forkX) return;
  const fx0 = Math.round(L.forkX - G.cam);
  if (fx0 > -140 && fx0 < W + 40) {
    // cabang jalan ke atas (Kampung A) & jalan terus (Kampung B)
    if (!isLemang() || fx0 > -60) { c.fillStyle = '#b48a5a'; c.beginPath(); c.moveTo(fx0 + 30, ROAD_TOP + 1); c.lineTo(fx0 + 66, ROAD_TOP + 1); c.lineTo(fx0 + 130, 236); c.lineTo(fx0 + 104, 236); c.closePath(); c.fill(); c.fillStyle = '#8e6640'; c.fillRect(fx0 + 44, ROAD_TOP - 6, 2, 2); c.fillRect(fx0 + 70, 250, 2, 2); }
    c.drawImage(S.simpang, fx0, ROAD_TOP - 59);
    [['ketupat', 'A', 'KETUPAT'], ['lemang', 'B', 'LEMANG'], ['bandar', 'C', 'K. LUMPUR']].forEach(([id, k, n], q) => text(c, L.extended ? (L.village === id ? (k === 'C' ? n : 'KG.' + n) : 'JALAN ' + k) : `JALAN ${k} ?`, fx0 + (q === 1 ? 22 : 18), ROAD_TOP - 51.5 + q * 14, { size: 3.6, color: '#ffffff', outline: null }));
    if (dark > 0.02) G.lights.push({ x: fx0 + 20, y: ROAD_TOP - 30, r: 26, i: 0.8 });
  }
  if (L.joinX) {
    const jx = Math.round(L.joinX - G.cam);
    if (jx > -40 && jx < W + 10) {
      c.drawImage(S.awas, jx, ROAD_TOP - 35);
      text(c, 'RUMAH', jx + 11.5, ROAD_TOP - 30.6, { size: 3.8, color: PAL.ink, outline: null });
      text(c, 'TOK >', jx + 11.5, ROAD_TOP - 25.4, { size: 3.6, color: '#b0261e', outline: null });
      if (dark > 0.02) G.lights.push({ x: jx + 11, y: ROAD_TOP - 28, r: 24, i: 0.8 });
    }
  }
}
function drawOpahEnt(c, h, sx, dark) {
  const top = ROAD_TOP - 100;
  c.drawImage(S.opahHouse, sx - 2, top);
  const glowA = clamp(dark * 1.4 + (h.state === 'done' ? 0.5 : 0), 0, 1);
  if (glowA > 0.04) { c.fillStyle = `rgba(255,214,110,${glowA})`; for (const wx of [14, 40, 104, 130]) { c.fillRect(sx + wx + 1, top + 46, 4, 15); c.fillRect(sx + wx + 7, top + 46, 4, 15); } }
  if (dark > 0.04) for (const wx of [20, 46, 110, 136]) G.lights.push({ x: sx + wx, y: top + 54, r: 22, i: glowA });
  for (let k = 0; k < 26; k++) { const on = (Math.floor(G.anim * 3) + k) % 3; c.fillStyle = ['#ff5a6a', '#ffd447', '#5ae0ff'][on]; c.fillRect(sx + 2 + k * 6, top + 40 + (k % 2), 2, 2); }
  text(c, 'RUMAH TOK', sx + 76, top + 9, { size: 3.6, color: '#7a2a12', outline: null });
  // ketuhar The Baker
  const ox = sx + 156, oy = ROAD_TOP - 48;
  c.drawImage(S.oven, ox, oy);
  drawLogo(c, ox + 5.5, oy + 2.6, 35);
  const fl = Math.floor(G.anim * 12) % 2;
  c.fillStyle = fl ? '#ffd447' : '#ff7a2a'; c.fillRect(ox + 20, oy + 40 - fl, 7, 2);
  G.lights.push({ x: ox + 24, y: oy + 42, r: 34, i: 1 });
  for (let k = 0; k < 3; k++) { const ph = (G.anim * 0.5 + k / 3) % 1, spr = S.puff.smoke[Math.min(4, Math.floor(ph * 5))], z = Math.round(10 + ph * 14); c.globalAlpha = clamp(0.75 - ph * 0.75, 0, 1); c.drawImage(spr, Math.round(ox + 37 + Math.sin(ph * 6 + k) * 3 - z / 2), Math.round(oy + 10 - ph * 46 - z / 2), z, z); }
  c.globalAlpha = 1;
  // Tok & tetamu
  const wave = Math.floor(G.anim * 3) % 2;
  c.drawImage(S.opah[wave], sx + 64, ROAD_TOP - 26);
  c.drawImage(S.orang[0][1 - wave], sx + 18, top + 42);
  c.drawImage(S.orang[2][wave], sx + 116, top + 42);
}

// ---------- skrin utama: suasana malam raya (kamera tetap) ----------
const MENU_LIFT = 22;                                                      // naikkan pemandangan supaya butang tidak menutup motor
const apiMenu = [];
function drawApi(c, x, y, k = 0, r = 26) {                                 // api pelita
  const fl = Math.sin(G.anim * 18 + k) > 0 ? 1 : 0;
  apiMenu.push([x, y - MENU_LIFT, fl]);                                     // dilukis selepas cahaya malam supaya terang
  G.lights.push({ x: x + 2, y: y + 2, r, i: 1 });
}
function drawMenuRaya(c, dark) {
  c.drawImage(S.palm, -14, ROAD_TOP - 104); c.drawImage(S.palm, 186, ROAD_TOP - 96);
  drawOpahEnt(c, { state: 'pending' }, 63, dark);
  // gerbang buluh dengan pelita di kiri
  c.fillStyle = PAL.ink; c.fillRect(3, ROAD_TOP - 53, 5, 53); c.fillRect(43, ROAD_TOP - 53, 5, 53); c.fillRect(0, ROAD_TOP - 55, 51, 5);
  c.fillStyle = PAL.bamboo; c.fillRect(4, ROAD_TOP - 52, 3, 52); c.fillRect(44, ROAD_TOP - 52, 3, 52); c.fillRect(1, ROAD_TOP - 54, 49, 3);
  c.fillStyle = PAL.bambooS; for (const y of [10, 22, 34, 46]) { c.fillRect(4, ROAD_TOP - y, 3, 1); c.fillRect(44, ROAD_TOP - y, 3, 1); }
  for (let k = 0; k < 5; k++) { c.fillStyle = '#6b4b2a'; c.fillRect(3 + k * 10, ROAD_TOP - 57, 5, 3); drawApi(c, 3 + k * 10, ROAD_TOP - 62, k * 2, 20); }
  // meja kuih raya
  c.fillStyle = PAL.ink; c.fillRect(173, ROAD_TOP - 14, 41, 15); c.fillStyle = '#ffffff'; c.fillRect(174, ROAD_TOP - 13, 39, 5); c.fillStyle = RAYA.red; c.fillRect(174, ROAD_TOP - 8, 39, 8); c.fillStyle = '#ffd447'; for (let x = 176; x < 212; x += 5) c.fillRect(x, ROAD_TOP - 6, 2, 2);
  for (let k = 0; k < 3; k++) c.drawImage(S.jar, 173 + k * 13, ROAD_TOP - 30);
  // barisan pelita di tepi jalan
  for (let k = 0; k < 9; k++) { const x = 6 + k * 25; if ((x > 100 && x < 112) || (x > 25 && x < 78)) continue; c.drawImage(S.pelita, x - 2, ROAD_TOP - 12); drawApi(c, x, ROAD_TOP - 16, k * 3); }
}
function drawBungaApiKecil(c) {                                            // Tok Wan bermain bunga api di halaman
  c.fillStyle = 'rgba(20,10,30,0.25)'; c.fillRect(101, ROAD_TOP - 3, 13, 2);
  c.drawImage(wargaOf('Tok Wan')[1], 98, ROAD_TOP - 30);
  const x = 100, y = ROAD_TOP - 27;
  for (let k = 0; k < 14; k++) { const a = hash(k * 7 + Math.floor(G.anim * 14)) * Math.PI, r = 1 + (k % 5) * 1.2; c.fillStyle = k % 3 ? '#ffe890' : '#ffffff'; c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1, 1); }
  G.lights.push({ x, y, r: 18, i: 1 });
}
function drawPantulan(c) {                                                 // cahaya pelita pada air parit
  for (let k = 0; k < 9; k++) { const x = 6 + k * 25; for (let j = 0; j < 5; j++) { const w = 5 - j * 0.7, o = Math.round(Math.sin(G.anim * 3 + k + j * 1.7)); c.fillStyle = `rgba(255,190,80,${0.95 - j * 0.14})`; c.fillRect(Math.round(x + o + (5 - w) / 2), CANAL_TOP + 3 + j * 4, Math.round(w), 1); } }
}
function drawHiasan(c) {                                                   // lampu kelip & ketupat bergantung
  for (const [x, y, fl] of apiMenu) { c.fillStyle = 'rgba(255,190,70,0.3)'; pixCircle(c, x + 2, y + 1, 6); c.fillStyle = '#ff8a2a'; c.fillRect(x, y - 1 - fl, 4, 5 + fl); c.fillStyle = '#fff0a0'; c.fillRect(x + 1, y + 1 - fl, 2, 3); }
  apiMenu.length = 0;
  const tali = (x0, x1, y, sag) => { const at = (x) => y + sag * 4 * ((x - x0) / (x1 - x0)) * (1 - (x - x0) / (x1 - x0)); c.fillStyle = PAL.ink; for (let x = x0; x <= x1; x++) c.fillRect(x, Math.round(at(x)), 1, 1); return at; };
  for (const [x0, x1] of [[-6, 108], [108, 222]]) {
    const at = tali(x0, x1, 118, 13);
    for (let k = 1; k < 12; k++) { const x = Math.round(x0 + (x1 - x0) * k / 12); if (k % 4 === 2) continue; const on = (Math.floor(G.anim * 2.5) + k) % 3, col = ['#ff5a6a', '#ffd447', '#5ae0ff', '#8cff6a'][k % 4], y = Math.round(at(x)); c.globalAlpha = on ? 1 : 0.45; c.fillStyle = PAL.ink; c.fillRect(x - 2, y, 5, 6); c.fillStyle = col; c.fillRect(x - 1, y + 1, 3, 4); if (on) { c.globalAlpha = 0.25; c.fillRect(x - 4, y - 1, 9, 8); } c.globalAlpha = 1; }
    for (const k of [2, 6, 10]) { const x = x0 + (x1 - x0) * k / 12, y = at(x); c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(Math.sin(G.anim * 1.6 + k + x0) * 0.1); c.drawImage(S.ketupat, -7, 0); c.fillStyle = '#ffd447'; c.fillRect(-1, 17, 1, 5); c.fillRect(1, 17, 1, 6); c.restore(); }
  }
}
function drawSky(c, t) {
  const sk = skyAt(t);
  const g = c.createLinearGradient(0, 0, 0, 210);
  g.addColorStop(0, rgbStr(sk.c[0])); g.addColorStop(0.55, rgbStr(sk.c[1])); g.addColorStop(1, rgbStr(sk.c[2]));
  c.fillStyle = g; c.fillRect(0, 0, W, 215);
  // bintang
  const night = clamp((t - 0.7) / 0.1, 0, 1) * (1 - rainK());
  if (night > 0) {
    for (const s of STARS) {
      const a = night * (0.5 + 0.5 * Math.sin(G.anim * 2 + s.p));
      c.fillStyle = `rgba(255,248,220,${a})`; c.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
    }
  }
  // matahari
  if (t < 0.74 && G.state !== 'menu' && !isLemang()) {
    const k = clamp(t / 0.72, 0, 1);
    const sx = lerp(168, 112, k), sy = lerp(46, 196, k * k);
    const col = mixRgb([255, 236, 120], [255, 110, 60], clamp((t - 0.25) / 0.45, 0, 1));
    const r = lerp(10, 15, k);
    c.fillStyle = rgbStr(col, 0.25); pixCircle(c, Math.round(sx), Math.round(sy), Math.round(r + 5));
    c.fillStyle = rgbStr(col, 1); pixCircle(c, Math.round(sx), Math.round(sy), Math.round(r));
  }
  // bulan sabit
  if (G.state === 'menu') c.drawImage(S.moon, 188, 66);
  else if (night > 0) { c.globalAlpha = night; c.drawImage(S.moon, 158, Math.round(lerp(70, 44, night))); c.globalAlpha = 1; }
}

function drawClouds(c, t) {
  for (const cl of CLOUDS) {
    const span = W + 90;
    let x = (cl.x - G.cam * 0.04 - G.anim * cl.v) % span; if (x < -45) x += span;
    c.drawImage(S.cloud[cl.s], Math.round(x), cl.y);
  }
}

function drawFarLayers(c, t) {
  const cam = G.cam;
  // gunung jauh
  let o = Math.floor(cam * 0.05);
  c.fillStyle = '#8db7d9';
  for (let x = 0; x < W; x++) { const h = MT_FAR[(x + o) & 511]; c.fillRect(x, 202 - h, 1, h); }
  c.fillStyle = '#b1d0ea';
  for (let x = 0; x < W; x++) { const h = MT_FAR[(x + o) & 511]; c.fillRect(x, 202 - h, 1, 1); }
  // bukit dekat
  o = Math.floor(cam * 0.12);
  c.fillStyle = '#5d9e5e';
  for (let x = 0; x < W; x++) { const h = MT_NEAR[(x + o) & 511]; c.fillRect(x, 203 - h, 1, h); }
  c.fillStyle = '#79ba6e';
  for (let x = 0; x < W; x++) { const h = MT_NEAR[(x + o) & 511]; c.fillRect(x, 203 - h, 1, 1); }
  // kampung jauh
  o = cam * 0.28;
  for (const it of FAR_ITEMS) {
    let x = Math.round(it.x - (o % 640)); if (x < -30) x += 640; if (x > W) continue;
    if (it.t === 'house') c.drawImage(S.houseFar, x, 180);
    else c.drawImage(S.palmFar, x, 165, 24, 45);
  }
  // kabus jarak
  const sk = skyAt(t);
  c.fillStyle = rgbStr(sk.c[2], 0.28); c.fillRect(0, 150, W, 55);
}

function paddyColors(t) {
  const gold = clamp((t - 0.2) / 0.12, 0, 1) * (1 - clamp((t - 0.55) / 0.1, 0, 0.4));
  return [mixRgb([143, 207, 78], [226, 192, 80], gold), mixRgb([94, 163, 59], [196, 158, 54], gold), mixRgb([180, 232, 110], [247, 222, 120], gold)];
}
function drawSawah(c, t) {
  const [base, dark, light] = paddyColors(t);
  const rows = [5, 5, 6, 7, 8, 9, 10, 10];
  let y = 200;
  c.fillStyle = rgbStr(dark); c.fillRect(0, 199, W, 1);
  for (let j = 0; j < rows.length; j++) {
    const h = rows[j], f = 0.32 + j * 0.085, off = G.cam * f, sp = 4 + j;
    c.fillStyle = rgbStr(j % 2 ? base : mixRgb(base, dark, 0.35)); c.fillRect(0, y, W, h);
    c.fillStyle = rgbStr(dark);
    for (let x = -(off % sp); x < W; x += sp) c.fillRect(Math.round(x), y + 1, 1, h - 1);
    c.fillStyle = rgbStr(light);
    for (let x = -(off % sp) + 2; x < W; x += sp * 2) c.fillRect(Math.round(x), y, 1, 2);
    // air sawah berkilau
    if (j === 2 || j === 5) { c.fillStyle = 'rgba(190,235,255,0.35)'; for (let x = -((off * 1.0) % 37); x < W; x += 37) c.fillRect(Math.round(x), y + h - 2, 9, 1); }
    // orang-orang jerami di sawah
    if (j === 3) {
      const period = 900; let cx = 300 - (off % period); if (cx < -30) cx += period;
      if (cx < W) c.drawImage(S.orangJerami, Math.round(cx), y - 22);
    }
    y += h;
  }
}

function drawVerge(c) {
  c.fillStyle = PAL.grassS; c.fillRect(0, VERGE_TOP - 1, W, 1);
  c.fillStyle = PAL.grass; c.fillRect(0, VERGE_TOP, W, ROAD_TOP - VERGE_TOP);
  c.fillStyle = PAL.grassH;
  const o = G.cam % 9;
  for (let x = -o; x < W; x += 9) { c.fillRect(Math.round(x), VERGE_TOP + 3, 1, 2); c.fillRect(Math.round(x + 4), VERGE_TOP + 7, 1, 2); }
}

function drawRoad(c) {
  c.fillStyle = PAL.dirt; c.fillRect(0, ROAD_TOP, W, 2);
  c.fillStyle = PAL.road; c.fillRect(0, ROAD_TOP + 2, W, ROAD_BOT - ROAD_TOP - 4);
  c.fillStyle = PAL.roadH; c.fillRect(0, ROAD_TOP + 2, W, 1);
  c.fillStyle = PAL.dirtS; c.fillRect(0, ROAD_BOT - 2, W, 2);
  // garis tengah putus-putus
  c.fillStyle = PAL.roadLine;
  for (let x = -(G.cam % 28); x < W; x += 28) c.fillRect(Math.round(x), 276, 12, 1);
  // tampalan & rekahan
  const t0 = Math.floor(G.cam / 40);
  for (let k = t0; k < t0 + 8; k++) {
    const h = hash(k * 17);
    if (h > 0.3) { const x = Math.round(k * 40 - G.cam + (h * 20)); c.fillStyle = PAL.roadS; c.fillRect(x, 286 + Math.round(h * 3), 6, 1); c.fillRect(x + 2, 287 + Math.round(h * 3), 3, 1); }
  }
}

function drawCrossing(c, cr) {
  const sx = Math.round(cr.x - G.cam), len = cr.len;
  if (sx > W + 10 || sx + len < -10) return;
  // air parit melintang
  c.fillStyle = PAL.waterS; c.fillRect(sx, VERGE_TOP - 1, len, CANAL_TOP - VERGE_TOP + 2);
  c.fillStyle = PAL.water; c.fillRect(sx + 2, VERGE_TOP, len - 4, CANAL_TOP - VERGE_TOP);
  c.fillStyle = PAL.waterH;
  for (let y = VERGE_TOP + 3; y < CANAL_TOP; y += 6) { const ox = Math.round((G.anim * 8 + y * 3) % 14); c.fillRect(sx + 3 + ox, y, 5, 1); if (len > 40) c.fillRect(sx + 25 + ox, y + 3, 4, 1); }
  c.fillStyle = PAL.dirtS; c.fillRect(sx - 2, VERGE_TOP - 1, 2, CANAL_TOP - VERGE_TOP + 2); c.fillRect(sx + len, VERGE_TOP - 1, 2, CANAL_TOP - VERGE_TOP + 2);
  // jambatan kayu
  const deck = (x0, x1) => {
    if (x1 <= x0) return;
    c.fillStyle = PAL.woodS; c.fillRect(x0, GY, x1 - x0, 6);
    c.fillStyle = PAL.wood; c.fillRect(x0, GY, x1 - x0, 4);
    c.fillStyle = PAL.woodH; c.fillRect(x0, GY, x1 - x0, 1);
    c.fillStyle = PAL.woodS; for (let x = x0 + 3; x < x1; x += 4) c.fillRect(x, GY + 1, 1, 3);
    // pagar belakang
    for (let x = x0 + 2; x < x1 - 1; x += 10) { c.fillStyle = PAL.woodS; c.fillRect(x, GY - 11, 2, 11); }
    c.fillStyle = PAL.wood; c.fillRect(x0, GY - 11, x1 - x0, 2); c.fillStyle = PAL.woodH; c.fillRect(x0, GY - 11, x1 - x0, 1);
  };
  const posts = (x) => { c.fillStyle = PAL.woodS; c.fillRect(x, GY + 6, 3, 16); c.fillStyle = PAL.waterH; c.fillRect(x - 1, GY + 16, 5, 1); };
  if (!cr.broken) { deck(sx - 3, sx + len + 3); posts(sx + 4); posts(sx + len - 7); posts(sx + (len >> 1) - 1); }
  else {
    const g0 = Math.round(cr.gap[0] - G.cam), g1 = Math.round(cr.gap[1] - G.cam);
    deck(sx - 3, g0); deck(g1, sx + len + 3);
    // hujung papan patah
    c.fillStyle = PAL.wood; c.fillRect(g0, GY + 1, 2, 2); c.fillRect(g0 + 2, GY + 3, 2, 2); c.fillRect(g1 - 2, GY + 2, 2, 2); c.fillRect(g1 - 4, GY + 4, 2, 1);
    posts(sx + 4); posts(sx + len - 7);
    // papan terapung
    c.fillStyle = PAL.wood; c.fillRect(g0 + 6 + Math.round(Math.sin(G.anim * 2) * 2), CANAL_TOP - 8, 8, 2);
  }
}

function drawFrontCanal(c) {
  c.fillStyle = PAL.grassS; c.fillRect(0, ROAD_BOT, W, CANAL_TOP - ROAD_BOT);
  c.fillStyle = PAL.grass; c.fillRect(0, ROAD_BOT, W, 2);
  c.fillStyle = PAL.waterS; c.fillRect(0, CANAL_TOP, W, CANAL_BOT - CANAL_TOP);
  c.fillStyle = PAL.water; c.fillRect(0, CANAL_TOP + 2, W, CANAL_BOT - CANAL_TOP - 4);
  c.fillStyle = PAL.waterH;
  const o = (G.cam * 1.05 + G.anim * 6) % 40;
  for (let x = -o; x < W; x += 40) { c.fillRect(Math.round(x), CANAL_TOP + 6, 8, 1); c.fillRect(Math.round(x + 18), CANAL_TOP + 13, 6, 1); c.fillRect(Math.round(x + 30), CANAL_TOP + 18, 5, 1); }
  // tebing hadapan & rumput
  c.fillStyle = PAL.grass; c.fillRect(0, CANAL_BOT, W, H - CANAL_BOT);
  c.fillStyle = PAL.grassS; c.fillRect(0, CANAL_BOT, W, 2);
  const o2 = (G.cam * 1.15) % 23;
  for (let x = -o2; x < W; x += 23) {
    c.fillStyle = PAL.grassH; c.fillRect(Math.round(x), CANAL_BOT + 8, 1, 3); c.fillRect(Math.round(x + 2), CANAL_BOT + 7, 1, 4);
    c.fillStyle = PAL.grassD; c.fillRect(Math.round(x + 11), CANAL_BOT + 20, 1, 3); c.fillRect(Math.round(x + 13), CANAL_BOT + 21, 1, 2);
  }
  const o3 = (G.cam * 1.15) % 61;
  for (let x = -o3; x < W; x += 61) { c.fillStyle = '#ffe066'; c.fillRect(Math.round(x + 30), CANAL_BOT + 14, 2, 2); c.fillStyle = '#ff8fb0'; c.fillRect(Math.round(x + 7), CANAL_BOT + 34, 2, 2); }
}

function drawDecor(c) {
  const L = G.level; if (!L) return;
  const dark = skyAt(G.tod).dark;
  for (const d of L.decor) {
    const sx = Math.round(d.x - G.cam);
    if (sx > W + 10) break; if (sx < -60) continue;
    onHill(c, hillDy(sx + (d.type === 'rumpun' ? 32 : 18)), () => drawDecorOne(c, d, sx, dark));
  }
  drawForkSigns(c, dark);
  for (const s of L.signs) {
    const sx = Math.round(s.x - G.cam); if (sx < -30 || sx > W + 10) continue;
    onHill(c, hillDy(sx + 11), () => {
      c.drawImage(S.awas, sx, ROAD_TOP - 35);
      text(c, 'AWAS', sx + 11.5, ROAD_TOP - 30, { size: 4, color: PAL.ink, outline: null });
      text(c, 'PATAH', sx + 11.5, ROAD_TOP - 25, { size: 3, color: '#b0261e', outline: null });
    });
  }
}
function drawDecorOne(c, d, sx, dark) {
    if (d.type === 'lampu') { c.drawImage(S.lampu, sx, ROAD_TOP - 72); if (dark > 0.05) { G.lights.push({ x: sx + 21, y: ROAD_TOP - 60, r: 22, i: 0.95 }); G.lights.push({ x: sx + 21, y: ROAD_TOP - 14, r: 30, i: 0.6 }); } }
    else if (d.type === 'hentian') { c.drawImage(S.hentian, sx, ROAD_TOP - 39); if (dark > 0.05) G.lights.push({ x: sx + 25, y: ROAD_TOP - 22, r: 26, i: 0.8 }); }
    else if (d.type === 'tong3') c.drawImage(S.tong3, sx, ROAD_TOP - 20);
    else if (d.type === 'hujan2') c.drawImage(S.hujan2, sx, ROAD_TOP - 70);
    else if (d.type === 'gerai') { c.drawImage(S.gerai, sx, ROAD_TOP - 40); if (dark > 0.05) G.lights.push({ x: sx + 25, y: ROAD_TOP - 24, r: 28, i: 0.9 }); }
    else if (d.type === 'tiangTren') { c.drawImage(S.tiangTren, sx, ROAD_TOP - 40); if (dark > 0.05) G.lights.push({ x: sx + 8, y: ROAD_TOP - 32, r: 14, i: 0.7 }); }
    else if (d.type === 'blok') c.drawImage(S.blok, sx - 4, ROAD_TOP - 105);
    else if (d.type === 'palm') c.drawImage(S.palm, sx - 6, ROAD_TOP - 88);
    else if (d.type === 'rumpun') c.drawImage(S.rumpun[Math.abs(Math.round(d.x)) % 3], sx - 4, ROAD_TOP - 121);
    else if (d.type === 'banana') c.drawImage(S.banana, sx, ROAD_TOP - 45);
    else if (d.type === 'bush') c.drawImage(S.bush, sx, ROAD_TOP - 14);
    else if (d.type === 'jemuran') c.drawImage(S.jemuran, sx, ROAD_TOP - 28);
    else if (d.type === 'baker') {
      const by = ROAD_TOP - 45;
      c.drawImage(S.billboard, sx, by);
      drawLogo(c, sx + 6.5, by + 3.6, 55);
      text(c, 'KUIH RAYA SEDAP!', sx + 34, by + 21.4, { size: 3.6, color: '#fff', outline: null });
      if (dark > 0.02) { G.lights.push({ x: sx + 34, y: by + 12, r: 30, i: 0.9 }); c.fillStyle = 'rgba(255,240,200,0.5)'; c.fillRect(sx + 17, by + 1, 3, 2); c.fillRect(sx + 45, by + 1, 3, 2); }
    }
    else if (d.type === 'pagar') {
      c.fillStyle = PAL.ink; c.fillRect(sx - 1, ROAD_TOP - 13, 42, 1);
      for (let x = 0; x < 40; x += 6) { c.fillStyle = PAL.ink; c.fillRect(sx + x - 1, ROAD_TOP - 13, 4, 13); c.fillStyle = '#e8dcc0'; c.fillRect(sx + x, ROAD_TOP - 12, 2, 12); }
      c.fillStyle = '#e8dcc0'; c.fillRect(sx, ROAD_TOP - 9, 40, 2);
    } else if (d.type === 'durian' || d.type === 'durianDeco') c.drawImage(S.durianTree, sx - 4, ROAD_TOP - 88);
    else if (d.type === 'pokokpetir') c.drawImage(S.treeFall, sx - 2, ROAD_TOP - 79);
    else if (d.type === 'buluh') c.drawImage(S.rumpun[1], sx - 4, ROAD_TOP - 87, 47, 88);
    else if (d.type === 'palas') c.drawImage(S.palas[Math.abs(Math.round(d.x)) % 2], sx - 2, ROAD_TOP - 49);
    else if (d.type === 'nipah') c.drawImage(S.nipah, sx, ROAD_TOP - 56);
    else if (d.type === 'bakau') c.drawImage(S.bakau, sx, ROAD_TOP - 44);
    else if (d.type === 'pondok') {
      // pondok lemang: lemang dibakar di bawah atap zink walaupun hujan
      c.drawImage(S.pondok, sx, ROAD_TOP - 36);
      for (let k = 0; k < 3; k++) { const fl = Math.sin(G.anim * 16 + k * 2 + d.x) > 0 ? 1 : 0; c.fillStyle = PAL.flameO; c.fillRect(sx + 12 + k * 5, ROAD_TOP - 7 - fl, 3, 3 + fl); c.fillStyle = PAL.flame; c.fillRect(sx + 13 + k * 5, ROAD_TOP - 6 - fl, 1, 2); }
      for (let k = 0; k < 2; k++) { const ph = (G.anim * 0.45 + k / 2 + d.x * 0.01) % 1, spr = S.puff.smoke[Math.min(4, Math.floor(ph * 5))], z = Math.round(8 + ph * 12); c.globalAlpha = clamp(0.6 - ph * 0.6, 0, 1); c.drawImage(spr, Math.round(sx + 20 + Math.sin(ph * 6 + k) * 3 - z / 2), Math.round(ROAD_TOP - 34 - ph * 30 - z / 2), z, z); }
      c.globalAlpha = 1;
      if (dark > 0.02) G.lights.push({ x: sx + 20, y: ROAD_TOP - 8, r: 34, i: 1 });
    } else if (d.type === 'pelita' && G.tod > 0.5) {
      c.drawImage(S.pelita, sx, ROAD_TOP - 22);
      const fl = Math.sin(G.anim * 18 + d.x) > 0 ? 1 : 0;
      c.fillStyle = PAL.flameO; c.fillRect(sx + 2, ROAD_TOP - 26 - fl, 4, 4 + fl);
      c.fillStyle = PAL.flame; c.fillRect(sx + 3, ROAD_TOP - 25 - fl, 2, 3);
      if (dark > 0.02) G.lights.push({ x: sx + 4, y: ROAD_TOP - 24, r: 26, i: 0.95 });
    }
}

function drawHouses(c) {
  const L = G.level; if (!L) return;
  const dark = skyAt(G.tod).dark;
  for (const h of L.houses) {
    const sx = Math.round(h.x - G.cam);
    if (sx > W + 30) break; if (sx < -100) continue;
    if (h.kind === 'orang') { onHill(c, hillDy(sx + 7), () => drawCustomerEnt(c, h, sx, dark)); continue; }
    if (h.kind === 'opah') { drawOpahEnt(c, h, sx, dark); continue; }
    if (hillOn() && h.style === 'kutai') drawRumahBukit(c, h, sx);
    onHill(c, houseLift(h, sx), () => drawHouseOne(c, h, sx, dark));
    if (h.state !== 'deco') onHill(c, hillDy(sx + 58), () => {                // tuan rumah menunggu di halaman
      const tunggu = h.state === 'pending'; c.fillStyle = 'rgba(20,10,30,0.25)'; c.fillRect(sx + 54, ROAD_TOP - 1, 13, 2);
      c.drawImage(wargaOf(h.name)[h.state === 'done' ? 1 : tunggu ? Math.floor(G.anim * 4 + h.x) % 2 : 0], sx + 52, ROAD_TOP - 28);
      if (h.state === 'done') c.drawImage(S.jar, sx + 48, ROAD_TOP - 40, 10, 12);
      if (tunggu && dark > 0.2) G.lights.push({ x: sx + 60, y: ROAD_TOP - 14, r: 16, i: 0.7 });
    });
    if (h.state !== 'deco') onHill(c, hillDy(sx - 3), () => {
      c.drawImage(S.sign, sx - 14, ROAD_TOP - 35);
      if (h.idx > 0) text(c, String(h.idx), sx - 2.5, ROAD_TOP - 28.5, { size: 6, color: '#fff', outline: null });
    });
  }
}
function drawHouseOne(c, h, sx, dark) {
    const kutai = h.style === 'kutai';
    c.drawImage((kutai ? S.houseK : h.style === 'bandar' ? S.houseB : S.house)[h.v], sx - 2, ROAD_TOP - 70);
    if (!kutai && h.v % 2 === 0) c.drawImage(S.tempayan, sx + 62, ROAD_TOP - 17);
    if (kutai && rainK() > 0.2) { c.fillStyle = 'rgba(200,225,255,0.7)'; for (let k = 0; k < 6; k++) { const dx = 4 + k * 13, ph = (G.anim * 1.6 + k * 0.37) % 1; c.fillRect(sx + dx, ROAD_TOP - 38 + Math.round(ph * 22), 1, 2); } }
    // tingkap & pintu menyala waktu malam
    if (dark > 0.05 || h.state === 'done') {
      const glowA = h.state === 'done' ? 0.95 : clamp(dark * 1.4, 0, 0.9);
      c.fillStyle = `rgba(255,214,110,${glowA})`;
      for (const wx of [13, 58]) { c.fillRect(sx + wx, ROAD_TOP - 68 + 37, 4, 4); c.fillRect(sx + wx + 5, ROAD_TOP - 68 + 37, 4, 4); c.fillRect(sx + wx, ROAD_TOP - 68 + 42, 4, 3); c.fillRect(sx + wx + 5, ROAD_TOP - 68 + 42, 4, 3); }
      if (dark > 0.05) { G.lights.push({ x: sx + 18, y: ROAD_TOP - 28, r: 20, i: glowA }); G.lights.push({ x: sx + 63, y: ROAD_TOP - 28, r: 20, i: glowA }); }
    }
    // lampu lip-lap raya (malam)
    if (G.tod > 0.7) {
      for (let k = 0; k < 13; k++) {
        const lx = sx + 2 + k * 6, ly = ROAD_TOP - 40 + (k % 2);
        const on = (Math.floor(G.anim * 3) + k) % 3;
        c.fillStyle = ['#ff5a6a', '#ffd447', '#5ae0ff'][on]; c.fillRect(lx, ly, 2, 2);
      }
    }
}

// semua pelanggan Muslim & menutup aurat (wanita sentiasa ada `t` = tudung). Setiap nama ada rupa sendiri: w = wanita (baju, tudung, kain), l = lelaki (baju, kepala, kain)
const WARGA = {
  'Mak Cik Kiah': { w: 1, b: '#d83f7a', t: '#ffd447', k: '#a8285a', c: 2, p: 'kipas', tua: 0, gelang: 1 },
  'Pak Abu': { b: '#8a6a3a', h: 'kopiah', k: '#3a6fc0', p: 'cawan' },
  'Tok Wan': { b: '#e9e2d0', h: 'kopiah', k: '#7a5a9a', m: 'janggut', p: 'tongkat', tua: 1 },
  'Kak Long': { w: 1, b: '#2f9e9a', t: '#ffb35a', k: '#1f716f', c: 2, p: 'beg' },
  'Abang Man': { b: '#2f6fd0', h: 'songkok', k: '#1d3a7a', sm: 1, p: 'telefon' },
  'Cikgu Rahim': { b: '#5a6a7a', h: 'rambut', k: '#2a2d3a', p: 'buku' },
  'Mak Teh': { w: 1, b: '#e08a3a', t: '#7a3f17', k: '#b5651d', c: 0, p: 'periuk' },
  'Pak Long Hassan': { b: '#14814a', h: 'songkok', k: '#0b5a33', sm: 1, gemuk: 1 },
  'Nek Som': { w: 1, b: '#9a7ab8', t: '#e8e0f0', k: '#6a4a8a', c: 0, p: 'tongkat', tua: 1 },
  'Pak Cik Salim': { b: '#ffffff', h: 'kopiah', k: '#2a8a5a', kk: '#d9e8c0', kulit: '#8a5636', p: 'cawan' },
  'Mak Cik Limah': { w: 1, b: '#d42a3a', t: '#f6e6c8', k: '#9a1a28', c: 2, kulit: '#eec39a', p: 'limau' },
  'Kak Yah': { w: 1, b: '#7ac04a', t: '#2f6a2a', k: '#4f8a2a', c: 2 , p: 'sudip' },
  'Pak Mat': { b: '#c0392b', h: 'topi', k: '#3a3a4a', p: 'cangkul' },
  'Mak Lang': { w: 1, b: '#3a4fa8', t: '#9ab8f0', k: '#26357a', c: 0, gelang: 1 },
  'Cikgu Ani': { w: 1, b: '#f0a0b8', t: '#8a2f52', k: '#c86a88', c: 1, p: 'buku' },
  'Tok Penghulu': { b: '#1c1a2a', h: 'tengkolok', k: '#1c1a2a', sm: 1, p: 'tongkat', tua: 1 },
  'Abang Jai': { b: '#f08a24', h: 'rambut', k: '#2f3f6a', p: 'gitar' },
  'Kak Ngah': { w: 1, b: '#b04fc0', t: '#ffb8e0', k: '#7a2f8a', c: 2, p: 'telefon' },
  'Pak Su': { b: '#5ab0d8', h: 'songkok', k: '#2a6a8a', sm: 1 },
  'Mak Uda': { w: 1, b: '#8a1f3a', t: '#e8c890', k: '#5e1226', c: 0, p: 'kipas' },
  'Mak Ngah': { w: 1, b: '#c86a9a', t: '#fff0d8', k: '#8a3a6a', c: 1, p: 'dulang' },
  Tok: { w: 1, b: '#3f9a5a', t: '#f6f2e4', k: '#2f7a4a', c: 0, tua: 1, p: 'periuk' },
  'Atuk Din': { b: '#b8a888', h: 'rambut', rambut: '#e8e4dc', k: '#8a3a3a', kk: '#e8d0d0', p: 'tongkat', tua: 1 },
  'Bang Leh': { b: '#2a2a34', h: 'topi', topi: '#2f86e0', k: '#5a5f70', p: 'bola' },
  'Kak Ida': { w: 1, b: '#f4d03a', t: '#3a3a4a', k: '#c89a1a', c: 1, p: 'beg' },
  'Mak Andak': { w: 1, b: '#2f7f5a', t: '#ff9a7a', k: '#1f5a3e', c: 3, gemuk: 1 },
  'Pak Ngah': { b: '#7a3fa0', h: 'songkok', k: '#4a2068', sm: 1, m: 'janggut' },
  'Cik Siti': { w: 1, b: '#9ae0d8', t: '#ff7aa8', k: '#5ab0a8', c: 2, p: 'bunga' },
  'Encik Ahmad': { b: '#e8eef8', h: 'rambut', k: '#2a2d52', tali: 1, p: 'beg' },
  'Kak Maryam': { w: 1, b: '#3f86e8', t: '#1f3f7a', k: '#22509f', c: 0, kulit: '#a86a48', p: 'bunga' },
  'Imam Kassim': { b: '#fbf8f0', h: 'serban', k: '#e4decc', m: 'janggut', labuh: 1, p: 'tasbih' },
  'Mak Jah': { w: 1, b: '#c86a2a', t: '#ffe6b0', k: '#8a4214', c: 0, p: 'periuk' },
  'Pak Wahab': { b: '#4a7a3a', h: 'topi', topi: '#d8b46a', k: '#4a3a2a', p: 'cangkul' },
  'Adik Mira': { w: 1, b: '#ff8ac0', t: '#ffffff', k: '#e0609a', c: 3, kecil: 1, p: 'belon' },
  'Tok Ngah': { b: '#6a8a9a', h: 'kopiah', k: '#9a4a3a', kk: '#f0d8c8', m: 'janggut', tua: 1, p: 'tongkat' },
  'Kak Ani': { w: 1, b: '#4aa0f0', t: '#ffe066', k: '#2a68b0', c: 3, p: 'sudip' },
  'Abang Lan': { b: '#e0b030', h: 'songkok', k: '#8a6410', sm: 1, p: 'gitar' },
  'Nenek Esah': { w: 1, b: '#8a5a3a', t: '#d8d0e8', k: '#5e3a22', c: 0, tua: 1, p: 'tongkat' },
  'Pak Hamid': { b: '#d06a4a', h: 'kopiah', k: '#4a6a3a', kk: '#d8e8c8', gemuk: 1, p: 'cawan' },
  'Adik Danish': { b: '#2fb0a0', h: 'songkok', k: '#1a6a60', sm: 1, kecil: 1, p: 'belon', belon: '#ffd447' },
  'Mak Su Ros': { w: 1, b: '#ff6a5a', t: '#5a1f2a', k: '#c03a30', c: 2, p: 'bunga' },
  'Pak Cik Rahman': { b: '#8a94a8', h: 'rambut', rambut: '#8a8a94', k: '#3a3f50', p: 'buku' },
  'Kak Zura': { w: 1, b: '#4a3a8a', t: '#c0a8ff', k: '#2f2460', c: 3, p: 'telefon' },
  'Atok Yusof': { b: '#f0dca0', h: 'songkok', k: '#a86a1a', m: 'janggut', tua: 1, p: 'tasbih' },
  'Adik Aiman': { b: '#f05a3a', h: 'rambut', k: '#8a2a1a', kecil: 1, p: 'bola' },
  'Mak Long Senah': { w: 1, b: '#1f8a9a', t: '#f0a030', k: '#12606c', c: 0, gemuk: 1, gelang: 1, p: 'kipas' },
};
function gelap(hex, f = 0.74) { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f).toString(16).padStart(2, '0')).join(''); }
function drawWarga(g, q, f) {
  const P = PAL, up = f === 1, d = q.kecil ? 4 : 0, sk = q.kulit || P.skin, x0 = q.gemuk ? 2 : 3, w = q.gemuk ? 11 : 9, bs = gelap(q.b), ks = gelap(q.k), kaki = q.labuh ? 24 : 23;
  g.rect(x0, 17, w, 7, q.k); g.vline(x0 + w - 1, 17, 23, ks);
  if (q.w && q.c !== 3) for (const [x, y] of [[5, 19], [9, 21], [6, 22]]) g.px(x, y, P.gold);
  if (!q.w && !q.sm && !q.labuh) for (let y = 18; y < 24; y += 2) g.hline(x0, x0 + w - 2, y, q.kk || ks);
  g.rect(x0, kaki, 3, 1, '#7a4a22'); g.rect(x0 + w - 4, kaki, 3, 1, '#7a4a22');
  g.rect(x0, 9 + d, w, (q.labuh ? 14 : q.w ? 10 : 9) - d, q.b); g.vline(x0 + w - 1, 10 + d, 17, bs);
  if (q.w && q.c === 2) for (const [x, y] of [[5, 14], [8, 16], [10, 13]]) { g.px(x, y, '#ffffff'); g.px(x, y + 1, P.gold); }
  if (q.w && q.c === 1) for (let x = x0 + 1; x < x0 + w - 1; x += 3) g.vline(x, 13, 17, bs);
  if (!q.w) { g.px(6, 11 + d, P.gold); g.px(6, 13 + d, P.gold); }
  if (q.sm) { g.rect(x0, 16, w, 4, '#2c2438'); for (let x = x0 + 1; x < x0 + w; x += 2) g.px(x, 17 + (x % 4 ? 0 : 1), P.gold); g.hline(x0, x0 + w - 1, 19, P.gold); }
  if (q.tali) { g.vline(6, 10, 15, '#c0392b'); g.px(6, 11, '#c0392b'); g.px(6, 13, '#c0392b'); }
  const hy = 5 + d;                                                        // kepala
  if (q.w && q.t) {
    const ts = gelap(q.t, 0.84);
    if (q.c === 3) { g.poly([[2, hy + 1], [13, hy + 1], [13, hy + 5], [8, hy + 8], [2, hy + 6]], q.t); g.line(8, hy + 7, 12, hy + 4, ts); } else if (q.c === 1) { g.poly([[1, hy + 1], [13, hy + 1], [12, hy + 5], [7, hy + 8], [2, hy + 5]], q.t); g.px(4, hy + 4, P.gold); } else { g.poly([[1, hy + 1], [13, hy + 1], [13, hy + 7], [1, hy + 7]], q.t); g.hline(2, 12, hy + 6, ts); }
    g.ell(7, hy - 1, 4, 4, q.t); g.vline(11, hy - 2, hy + 3, ts); if (q.c === 2) g.rect(11, hy + 1, 2, 8, ts);
    g.rect(3, hy - 2, 4, 4, sk);
  } else {
    const r = q.rambut || '#1a1626';
    g.ell(7, hy, 3.6, 3.6, sk);
    if (q.h === 'kopiah') { g.rect(4, hy - 4, 7, 2, '#f6f2e4'); g.hline(4, 10, hy - 4, '#ffffff'); g.rect(9, hy - 2, 2, 2, q.tua ? '#d8d0c8' : r); }
    if (q.h === 'songkok') { g.rect(4, hy - 5, 7, 3, '#15121f'); g.hline(4, 10, hy - 5, '#3e3856'); g.rect(9, hy - 2, 2, 2, r); }
    if (q.h === 'rambut') { g.rect(4, hy - 4, 7, 2, r); g.rect(9, hy - 3, 2, 5, r); g.px(3, hy - 3, r); }
    if (q.h === 'topi') { const t = q.topi || '#2f7a4a'; g.rect(4, hy - 5, 7, 3, t); g.rect(1, hy - 3, 5, 1, gelap(t)); g.rect(9, hy - 2, 2, 2, r); }
    if (q.h === 'serban') { g.ell(7, hy - 3, 4.4, 2.6, '#ffffff'); g.hline(4, 10, hy - 3, '#d8d4c8'); g.hline(4, 9, hy - 1, '#e8e4d8'); g.rect(10, hy - 1, 2, 6, '#f0ece0'); }
    if (q.h === 'tengkolok') { g.rect(4, hy - 4, 7, 2, '#c8961e'); g.poly([[5, hy - 4], [8, hy - 8], [11, hy - 4]], '#ffd447'); g.px(7, hy - 3, '#fff0a0'); g.rect(9, hy - 2, 2, 2, r); }
    if (q.m === 'janggut') { g.rect(4, hy + 2, 4, 3, '#e8e2d8'); g.px(5, hy + 5, '#e8e2d8'); }
  }
  g.rect(0, (up ? 4 : 8) + d, 2, 5, q.b); g.rect(0, (up ? 2 : 6) + d, 2, 2, sk); if (q.gelang) g.hline(0, 1, (up ? 4 : 8) + d, P.gold);
  const X = q.gemuk ? 13 : 12, T = { rect: (x, y, a, b, c) => g.rect(X + x, y, a, b, c) };
  switch (q.p) {
    case 'tongkat': T.rect(1, 13, 1, 11, '#7a4a22'); T.rect(0, 12, 2, 1, '#9a6432'); break;
    case 'kipas': T.rect(0, 11, 4, 4, '#ffd447'); T.rect(1, 12, 2, 2, '#e0503a'); T.rect(0, 15, 1, 3, '#7a4a22'); break;
    case 'buku': T.rect(0, 13, 3, 5, '#3a6fd0'); T.rect(0, 14, 1, 3, '#ffffff'); break;
    case 'cawan': T.rect(0, 13, 3, 3, '#ffffff'); T.rect(0, 13, 3, 1, '#7a4a22'); T.rect(1, 10 + f, 1, 2, '#e8e8f0'); break;
    case 'beg': T.rect(0, 15, 4, 4, '#a03a5a'); T.rect(1, 13, 1, 2, '#6a2038'); break;
    case 'telefon': T.rect(0, 11, 2, 4, '#1a1626'); T.rect(0, 12, 1, 2, '#8fe0ff'); break;
    case 'periuk': T.rect(0, 14, 5, 4, '#9aa2b3'); T.rect(0, 13, 5, 1, '#d3d8e2'); T.rect(2, 12, 1, 1, '#5a6070'); break;
    case 'sudip': T.rect(1, 9, 1, 8, '#a8703a'); T.rect(0, 7, 3, 3, '#d3d8e2'); break;
    case 'cangkul': T.rect(1, 5, 1, 18, '#8a5a2a'); T.rect(0, 5, 4, 2, '#9aa2b3'); break;
    case 'gitar': T.rect(-1, 14, 5, 5, '#c8742a'); T.rect(1, 6, 1, 8, '#5a3418'); T.rect(1, 16, 1, 1, '#2a1a10'); break;
    case 'bunga': T.rect(1, 13, 1, 5, '#3a8a3a'); T.rect(0, 10, 3, 3, '#ff5a8a'); T.rect(1, 11, 1, 1, '#ffe066'); break;
    case 'limau': T.rect(0, 13, 3, 3, '#ff9a24'); T.rect(1, 12, 1, 1, '#3a8a3a'); break;
    case 'bola': T.rect(0, 19, 4, 4, '#ffffff'); T.rect(1, 20, 2, 2, '#1a1626'); break;
    case 'belon': T.rect(1, 6, 1, 11, '#d8d8e0'); T.rect(0, 1, 4, 5, q.belon || '#ff4a6a'); T.rect(1, 2, 1, 1, '#ffffff'); break;
    case 'tasbih': T.rect(0, 14, 1, 5, '#8a5a2a'); T.rect(2, 14, 1, 5, '#8a5a2a'); T.rect(1, 19, 1, 2, '#ffd447'); break;
  }
}
const wargaOf = (name) => { const q = WARGA[name] ? name : 'Pak Abu'; return S.warga[q] || (S.warga[q] = [0, 1].map((f) => sprite(20, 28, (g) => { g.ox = 2; g.oy = 3; drawWarga(g, WARGA[q], f); }))); };
function drawCustomerEnt(c, h, sx, dark) {
  const wave = h.state === 'pending' ? Math.floor(G.anim * 4 + h.x) % 2 : 0;
  c.fillStyle = 'rgba(20,10,30,0.25)'; c.fillRect(sx + 2, ROAD_TOP + 1, 12, 2);
  c.drawImage(wargaOf(h.name)[h.state === 'done' ? 1 : wave], sx - 1, ROAD_TOP - 26);
  if (rainK() > 0.2) c.drawImage(S.payung[0], sx - 2, ROAD_TOP - 34);
  if (h.state === 'done') c.drawImage(S.jar, sx - 4, ROAD_TOP - 38, 10, 12);
  if (h.state === 'pending' && dark > 0.2) G.lights.push({ x: sx + 7, y: ROAD_TOP - 12, r: 16, i: 0.7 });
}

function drawZones(c) {
  const L = G.level; if (!L || G.state === 'menu') return;
  for (const h of L.houses) {
    if (h.state !== 'pending') continue;
    const x0 = Math.round(h.zone[0] - G.cam), x1 = Math.round(h.zone[1] - G.cam);
    if (x0 > W || x1 < 0) continue;
    const pulse = 0.55 + 0.45 * Math.sin(G.anim * 8);
    c.fillStyle = `rgba(255,212,71,${0.16 + pulse * 0.1})`; c.fillRect(x0, ROAD_TOP + 3, x1 - x0, ROAD_BOT - ROAD_TOP - 6);
    const m0 = Math.round(lerp(x0, x1, 0.32)), m1 = Math.round(lerp(x0, x1, 0.68));
    c.fillStyle = `rgba(255,236,140,${0.22 + pulse * 0.12})`; c.fillRect(m0, ROAD_TOP + 3, m1 - m0, ROAD_BOT - ROAD_TOP - 6);
    c.fillStyle = `rgba(255,212,71,${0.7 + pulse * 0.3})`;
    for (let x = x0; x < x1; x += 6) { c.fillRect(x, ROAD_TOP + 3, 3, 1); c.fillRect(x, ROAD_BOT - 4, 3, 1); }
    c.fillRect(x0, ROAD_TOP + 3, 1, ROAD_BOT - ROAD_TOP - 6); c.fillRect(x1 - 1, ROAD_TOP + 3, 1, ROAD_BOT - ROAD_TOP - 6);
  }
}

function drawItems(c) {
  const L = G.level; if (!L || G.state === 'menu') return;
  for (const it of L.items) {
    if (it.taken) continue;
    const sx = Math.round(it.x - G.cam); if (sx > W + 20) break; if (sx < -20) continue;
    const by = hillDy(sx) + Math.round(it.y + Math.sin(G.anim * 4 + it.x * 0.1) * 1.5);
    if (it.type === 'booster') {                                             // cincin kilat + anak panah lompat di jalan
      const dy = hillDy(sx), k = Math.floor(G.anim * 6) % 3; G.lights.push({ x: sx, y: by, r: 26, i: 0.9 });
      c.fillStyle = `rgba(255,212,71,${0.25 + 0.15 * Math.sin(G.anim * 8)})`; pixCircle(c, sx, by, 13); c.drawImage(S.booster, sx - 9, by - 9);
      for (let q = 0; q < 3; q++) { c.fillStyle = q === k ? '#ffd447' : 'rgba(255,212,71,0.35)'; const yy = GY - 8 - q * 9 + dy; for (let w = 0; w < 5; w++) { c.fillRect(sx - w - 1, yy + w, 2, 2); c.fillRect(sx + w, yy + w, 2, 2); } }
      text(c, 'BOOSTER', clamp(sx, 34, W - 34), by - 24, { size: 6, color: '#ffd447' }); text(c, 'LAJU + MAGNET KUIH!', clamp(sx, 50, W - 50), by - 15.5, { size: 8, font: FONT_BODY, color: '#ffffff', ow: 2 });
      continue;
    }
    let spr = it.type === 'jar' ? S.jar : it.type === 'ketupat' ? S.ketupat : it.type === 'duit' ? S.duit : S.kuih[it.k];
    c.drawImage(spr, sx - (spr.width >> 1), by - (spr.height >> 1));
    if ((it.type !== 'kuih' || (Math.floor(G.anim * 2 + it.x) % 5 === 0)) && Math.sin(G.anim * 6 + it.x) > 0.7) {
      c.fillStyle = '#fff'; c.fillRect(sx + 3, by - 6, 1, 3); c.fillRect(sx + 2, by - 5, 3, 1);
    }
  }
}

function drawTayarEnt(c) {
  const gs = G.tayar; if (!gs || gs.warn > 0) return;
  const y = gs.hitT > 0 ? GY - 26 - Math.round(gs.hitT * 40) : GY - 26;
  c.drawImage(S.tayar[Math.floor(G.anim * 16) % 4], Math.round(gs.x), y - (Math.floor(G.anim * 8) % 3 === 0 ? 2 : 0));
  c.fillStyle = 'rgba(20,10,30,0.25)'; c.fillRect(Math.round(gs.x) + 5, GY - 1, 16, 2);
}

// air menitik dari songkok, lengan baju, samping & peti; percikan kecil bila hujan kena badan
const TITIS = [[2, -33, 9], [-13, -19, 12], [-2, -19, 13], [11, -23, 14], [8, -28, 8], [3, -15, 9], [-7, -19, 11]];
function drawBasah(c, k) {
  TITIS.forEach(([x, y, d], i) => { const ph = (G.anim * 1.7 + i * 0.37) % 1; c.fillStyle = i % 2 ? '#bfe8ff' : '#e6f7ff'; c.fillRect(Math.round((x - ph * 3) * k), Math.round((y + ph * ph * d) * k), k, 2 * k); });
  for (let i = 0; i < 5; i++) { const n = Math.floor(G.anim * 7 + i * 0.7), ph = (G.anim * 7 + i * 0.7) % 1, hx = [4, -10, -5, 1, 8][(n + i) % 5], hy = [-41, -37, -37, -41, -31][(n + i) % 5]; c.fillStyle = `rgba(225,244,255,${0.9 - ph * 0.8})`; const e = Math.round(1 + ph * 2); c.fillRect((hx - e) * k, (hy - Math.round(ph * 2)) * k, k, k); c.fillRect((hx + e) * k, (hy - Math.round(ph * 2)) * k, k, k); }
}
function drawPlayer(c, scale = 1, cx = null) {
  const p = G.player;
  if (p.splashT > 0) return;
  const crashing = G.state === 'crashing';
  const hurtFace = (p.inv > 1.15 && G.state === 'play') || crashing;
  if (p.inv > 0 && G.state === 'play' && !hurtFace && Math.floor(p.inv * 14) % 2 === 0) return;
  const rainy = isLemang(), Q = S;
  const spr = hurtFace ? (rainy ? Q.vespaRainHurt : Q.vespaHurt) : (rainy ? Q.vespaRain : Q.vespa)[Math.floor(p.wheelT) % 2];
  const vib = p.grounded && G.state !== 'done' && !crashing ? (Math.floor(G.anim * 12) % 2) : 0;
  const x = cx == null ? PX : cx;
  const hgt = clamp((GY - p.y) / 70, 0, 1);
  if (!p.falling) { c.fillStyle = `rgba(20,10,30,${0.28 - hgt * 0.15})`; const sw = Math.round((34 - hgt * 12) * scale); c.fillRect(Math.round(x + (40 * scale - sw) / 2), GY - 1, sw, 2); }
  c.save();
  {
    const ang = (p.grounded ? 0 : clamp(p.vy * 0.00045, -0.16, 0.16)) + (cx == null ? hillAngle() * (p.grounded ? 1 : 0.6) : 0);
    c.translate(x + 11 * scale, Math.round(p.y) - vib); c.rotate(ang);
    c.drawImage(spr, -17 * scale, -41 * scale, spr.width * scale, spr.height * scale); drawBoxLogo(c, -16 * scale, -34 * scale, scale);
    if (rainy && rainK() > 0.1) drawBasah(c, scale);
  }
  c.restore();
  if (skyAt(G.tod).dark > 0.05 && !crashing) G.lights.push({ x: x + 39 * scale, y: Math.round(p.y) - 26 * scale, r: 30, i: 1, cone: true });
}

// ---------------- kesan khas (asap, debu, letupan) ----------------
function fx(kind, x, y, o = {}) { G.fx.push({ kind, x, y, t: 0, dur: o.dur || 0.5, vx: o.vx || 0, vy: o.vy || 0, sc: o.sc || 1, col: o.col || 'smoke', world: o.world !== false }); }
function updateFx(dt, scroll) {
  for (let i = G.fx.length - 1; i >= 0; i--) {
    const f = G.fx[i]; f.t += dt; if (f.t >= f.dur) { G.fx.splice(i, 1); continue; }
    f.x += f.vx * dt - (f.world ? scroll * dt : 0); f.y += f.vy * dt; f.vx *= 0.97; f.vy *= 0.97;
  }
}
function drawFx(c) {
  for (const f of G.fx) {
    const frames = f.kind === 'explo' ? S.explo : S.puff[f.col];
    const k = Math.min(frames.length - 1, Math.floor((f.t / f.dur) * frames.length));
    const spr = frames[k], w = Math.round(spr.width * f.sc), h = Math.round(spr.height * f.sc);
    c.globalAlpha = f.kind === 'puff' ? clamp(1.7 - (f.t / f.dur) * 1.7, 0, 1) : 1;
    c.drawImage(spr, Math.round(f.x - w / 2), Math.round(f.y - h / 2) + hillDy(f.x), w, h);
    if (f.kind === 'explo' && f.t < 0.3) G.lights.push({ x: f.x, y: f.y, r: 40 * f.sc, i: 1 });
  }
  c.globalAlpha = 1;
}
function debris(x, y, n, sprs, o = {}) {
  for (let i = 0; i < n; i++) G.particles.push({ x: x + rr(-4, 4), y, vx: rr(o.vx0 == null ? -50 : o.vx0, o.vx1 == null ? 60 : o.vx1), vy: -rr(o.up0 || 70, o.up1 || 150), g: 460, life: rr(0.8, 1.2), max: 1.2, spr: pick(sprs), rot: rr(0, 6), vr: rr(-14, 14), bounce: o.bounce == null ? GY - 2 : o.bounce, world: true });
}
function drawForeground(c) {
  const off = G.cam * 1.3, T = 74, k0 = Math.floor(off / T) - 1;
  for (let k = k0; k < k0 + 6; k++) {
    const h = hash(k * 31 + 7) * 0.5 + 0.5; if (h < 0.3) continue;
    const sx = Math.round(k * T - off + (hash(k * 13) * 0.5 + 0.5) * 30);
    const spr = h > 0.78 ? S.fgRock : S.fgGrass;
    c.drawImage(spr, sx, H - spr.height + 3);
  }
}

function drawPackages(c) {
  for (const pk of G.packages) {
    const k = clamp(pk.t / pk.dur, 0, 1);
    const tx = pk.tx - G.cam;
    const x = lerp(pk.sx, tx, k), y = lerp(pk.sy, pk.ty + hillDy(tx), k) - Math.sin(k * Math.PI) * 42;
    const spr = pk.spr || S.gift; c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(Math.round(k * 7 / (Math.PI / 4)) * (Math.PI / 4)); c.drawImage(spr, -(spr.width >> 1), -(spr.height >> 1)); c.restore();
  }
}

function drawParticles(c, list, ground = false) {
  for (const p of list) {
    c.globalAlpha = p.fade === false ? 1 : clamp((p.life / p.max) * 1.6, 0, 1);
    if (p.spr) { c.save(); c.translate(Math.round(p.x), Math.round(p.y) + (ground ? hillDy(p.x) : 0)); c.rotate(Math.round((p.rot || 0) / (Math.PI / 4)) * (Math.PI / 4)); c.drawImage(p.spr, -(p.spr.width >> 1), -(p.spr.height >> 1)); c.restore(); }
    else { c.fillStyle = p.color; const s = p.size || 1; c.fillRect(Math.round(p.x), Math.round(p.y) + (ground ? hillDy(p.x) : 0), s, s); }
  }
  c.globalAlpha = 1;
}

function text(c, str, x, y, o = {}) {
  const size = o.size || 8;
  c.font = `${size}px ${o.font || FONT_PIX}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  const ow = o.ow || Math.max(2, size * 0.32);
  if (o.shadow) { c.lineWidth = ow; c.strokeStyle = o.shadow; c.lineJoin = 'round'; c.strokeText(str, x + 1, y + 1.5); c.fillStyle = o.shadow; c.fillText(str, x + 1, y + 1.5); }
  if (o.outline !== null) { c.lineWidth = ow; c.strokeStyle = o.outline || PAL.ink; c.lineJoin = 'round'; c.strokeText(str, x, y); }
  if (o.grad) { const g = c.createLinearGradient(0, y - size / 2, 0, y + size / 2); o.grad.forEach((col, i) => g.addColorStop(i / (o.grad.length - 1), col)); c.fillStyle = g; }
  else c.fillStyle = o.color || '#fff';
  c.fillText(str, x, y);
}

function drawMarkers(c) {
  const L = G.level; if (!L || G.state === 'menu' || G.state === 'done') return;
  for (const h of L.houses) {
    const sx = Math.round(h.x - G.cam);
    if (sx > W + 30 || sx < -100) continue;
    const orang = h.kind === 'orang', opah = h.kind === 'opah', cx = orang ? sx + 7 : opah ? sx + 76 : sx + 38;
    if (opah && h.state === 'pending') {
      const by = 128 + Math.round(Math.sin(G.anim * 5) * 2), lx = clamp(cx, 52, W - 52);
      c.fillStyle = PAL.ink; c.fillRect(lx - 47, by - 14, 94, 26); c.fillStyle = '#fff6dc'; c.fillRect(lx - 46, by - 13, 92, 24);
      text(c, 'RUMAH TOK', lx, by - 6, { size: 6, color: RAYA.redS, outline: null });
      text(c, 'RUMAH TERAKHIR!', lx, by + 5, { size: 4.5, color: PAL.ink, outline: null });
      continue;
    }
    if (orang && h.state === 'pending') {
      const by = ROAD_TOP - 46 + hillDy(cx) + Math.round(Math.sin(G.anim * 6) * 1.5);
      c.font = `7px ${FONT_BODY}`; const tw = Math.ceil(c.measureText(h.name).width) + 8;
      const lx = clamp(cx, (tw >> 1) + 3, W - (tw >> 1) - 3);
      c.fillStyle = PAL.ink; c.fillRect(lx - (tw >> 1) - 1, by - 22, tw + 2, 10);
      c.fillStyle = '#fff6dc'; c.fillRect(lx - (tw >> 1), by - 21, tw, 8);
      text(c, h.name, lx, by - 17, { size: 6.5, font: FONT_BODY, color: PAL.ink, outline: null });
      c.fillStyle = PAL.ink; c.fillRect(cx - 8, by - 11, 17, 15); c.fillStyle = '#ffffff'; c.fillRect(cx - 7, by - 10, 15, 13); c.fillRect(cx - 1, by + 3, 3, 2);
      c.drawImage(S.jar, cx - 5, by - 10, 9, 11);
      text(c, '!', cx + 6, by - 8, { size: 5, color: '#e33a3a', outline: null });
      continue;
    }
    if (h.state === 'pending') {
      const by = Math.max(104, 166 + (hillOn() ? houseLift(h, sx) : 0)) + Math.round(Math.sin(G.anim * 5) * 2);
      // label nama
      c.font = `7px ${FONT_BODY}`; const tw = Math.ceil(c.measureText(h.name).width) + 10;
      const lx = clamp(cx, (tw >> 1) + 3, W - (tw >> 1) - 3);
      c.fillStyle = PAL.ink; c.fillRect(lx - (tw >> 1) - 1, by - 13, tw + 2, 11);
      c.fillStyle = '#fff6dc'; c.fillRect(lx - (tw >> 1), by - 12, tw, 9);
      text(c, h.name, lx, by - 7.5, { size: 7, font: FONT_BODY, color: PAL.ink, outline: null });
      // hadiah & anak panah
      c.drawImage(S.gift, cx - 5, by + 1);
      c.fillStyle = PAL.ink; c.fillRect(cx - 4, by + 12, 9, 1); c.fillRect(cx - 3, by + 13, 7, 1); c.fillRect(cx - 2, by + 14, 5, 1); c.fillRect(cx - 1, by + 15, 3, 1);
      c.fillStyle = '#ffd447'; c.fillRect(cx - 3, by + 12, 7, 1); c.fillRect(cx - 2, by + 13, 5, 1); c.fillRect(cx - 1, by + 14, 3, 1);
    } else if (h.state === 'done' && h.thanks > 0) {
      const a = clamp(h.thanks, 0, 1), by = Math.max(100, (orang ? ROAD_TOP - 52 : 172) + (hillOn() ? houseLift(h, sx) : 0)) - Math.round((1.6 - h.thanks) * 6);
      c.globalAlpha = a;
      c.fillStyle = PAL.ink; c.fillRect(cx - 34, by - 9, 68, 18);
      c.fillStyle = '#fff'; c.fillRect(cx - 33, by - 8, 66, 16); c.fillRect(cx - 3, by + 8, 5, 3);
      c.fillStyle = PAL.ink; c.fillRect(cx - 4, by + 9, 1, 2); c.fillRect(cx + 2, by + 9, 1, 2); c.fillRect(cx - 3, by + 11, 5, 1);
      text(c, 'Terima kasih!', cx, by - 2.5, { size: 7, font: FONT_BODY, color: PAL.ink, outline: null });
      text(c, h.name, cx, by + 4.5, { size: 5.5, font: FONT_BODY, color: '#7a3b1d', outline: null });
      c.globalAlpha = 1;
    } else if (h.state === 'missed' && h.thanks > 0) {
      c.globalAlpha = clamp(h.thanks, 0, 1);
      text(c, '?', cx, (orang ? ROAD_TOP - 40 : 172) + hillDy(cx), { size: 12, color: '#ff6b6b' });
      c.globalAlpha = 1;
    }
  }
}

function drawLighting(t) {
  const sk = skyAt(t), w = wctx;
  w.globalCompositeOperation = 'source-atop';
  let dark = sk.dark * (1 - (G.lightning || 0) * 0.5);
  if (dark <= 0.01 && sk.tint[3] > 0.005) { w.fillStyle = rgbStr(sk.tint, sk.tint[3]); w.fillRect(0, 0, W, H); }
  if (dark > 0.01) {
    const d = dctx;
    d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
    if (sk.tint[3] > 0.005) { d.fillStyle = rgbStr(sk.tint, sk.tint[3]); d.fillRect(0, 0, W, H); }
    d.fillStyle = `rgba(4,8,32,${dark})`; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-out';
    for (const l of G.lights) {
      if (l.cone) { d.globalAlpha = 1; d.drawImage(LIGHT.coneHole, l.x - 4, l.y - 50, 160, 100); d.globalAlpha = 0.7; d.drawImage(LIGHT.hole, l.x - 54, l.y - 26, 68, 68); }
      else { d.globalAlpha = l.i; d.drawImage(LIGHT.hole, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); }
    }
    d.globalAlpha = 1;
    w.imageSmoothingEnabled = true; w.drawImage(darkCv, 0, 0, W, H); w.imageSmoothingEnabled = false;
  }
  w.globalCompositeOperation = 'source-over';
  return dark;
}

function drawGlows(c, dark) {
  if (dark < 0.05) return;
  c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true;
  for (const l of G.lights) {
    if (l.cone) { c.globalAlpha = 0.32 * dark; c.drawImage(LIGHT.coneGlow, l.x - 4, l.y - 50, 160, 100); }
    else { c.globalAlpha = 0.28 * dark * l.i; c.drawImage(LIGHT.glow, l.x - l.r * 0.6, l.y - l.r * 0.6, l.r * 1.2, l.r * 1.2); }
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false;
}


function drawUIfx(c) {
  // popup teks
  for (const p of G.popups) {
    const a = clamp(p.life / 0.35, 0, 1);
    c.globalAlpha = a; text(c, p.text, Math.round(p.x), Math.round(p.y), { size: p.size || 7, color: p.color || '#fff' }); c.globalAlpha = 1;
  }
  // amaran tayar
  const gs = G.tayar;
  if (gs && gs.warn > 0 && Math.floor(gs.warn * 8) % 2 === 0) {
    c.fillStyle = PAL.ink; pixCircle(c, 9, GY - 30, 7); c.fillStyle = '#e33a3a'; pixCircle(c, 9, GY - 30, 6);
    text(c, '!', 9.5, GY - 29.5, { size: 8, color: '#fff', outline: null });
    text(c, 'TAYAR!', 36, GY - 42, { size: 5, color: '#ffd447' });
  }
  // amaran pengejar dari belakang (motor / kayu golek) — lebih terang supaya adil waktu hujan
  const mt = G.chaser;
  if (mt && mt.warn > 0 && Math.floor(mt.warn * 8) % 2 === 0) {
    c.fillStyle = PAL.ink; pixCircle(c, 11, GY - 34, 9); c.fillStyle = '#ff8a1e'; pixCircle(c, 11, GY - 34, 8);
    text(c, '!', 11.5, GY - 33.5, { size: 9, color: '#fff', outline: null });
    text(c, KENDERAAN[mt.type] ? KENDERAAN[mt.type][0] : mt.type === 'paip' ? 'PAIP GOLEK!' : 'KAYU GOLEK!', 50, GY - 50, { size: 6, color: '#ffd447' });
    text(c, KENDERAAN[mt.type] ? KENDERAAN[mt.type][1] : 'CEPAT LOMPAT!', 66, GY - 40, { size: 4, color: '#ff9a9a' });
  }
  drawTutor(c);
  // sepanduk fasa
  if (G.banner) {
    const b = G.banner, t = b.t;
    const inX = t < 0.35 ? lerp(W, 0, easeOut(t / 0.35)) : t > b.dur - 0.35 ? lerp(0, -W, easeIn((t - (b.dur - 0.35)) / 0.35)) : 0;
    const y = 120, bx = Math.round(inX);
    c.fillStyle = 'rgba(255,246,234,0.95)'; c.fillRect(bx, y - 24, W, 48);
    for (let x = -8; x < W + 8; x += 8) {                    // jalur merah-putih The Baker
      for (const yy of [y - 24, y + 21]) { c.fillStyle = RAYA.red; c.fillRect(bx + x, yy, 4, 3); c.fillStyle = '#ffffff'; c.fillRect(bx + x + 4, yy, 4, 3); }
    }
    c.fillStyle = PAL.ink; c.fillRect(bx, y - 25, W, 1); c.fillRect(bx, y + 24, W, 1);
    drawLogo(c, bx + 5, y - 19.5, 30);
    text(c, b.mission || '', bx + W / 2, y - 13, { size: 6, color: RAYA.redS, outline: null });
    text(c, b.title, bx + W / 2, y + 1, { size: b.title.length > 10 ? 10 : 16, grad: ['#6fd69a', RAYA.red, RAYA.redS], shadow: RAYA.redD, ow: b.title.length > 10 ? 4 : 5 });
    text(c, b.sub, bx + W / 2, y + 14, { size: 7, font: FONT_BODY, color: '#3a1418', outline: null });
  }
  // kiraan mula
  if (G.state === 'play' && G.countdown > 0) {
    const n = Math.ceil(G.countdown / 0.6);
    const label = n > 3 ? '' : n >= 1 ? String(n) : '';
    if (label) text(c, label, W / 2, 150, { size: 26, grad: ['#6fd69a', RAYA.red, RAYA.redS], shadow: RAYA.redD, ow: 6 });
  }
  if (G.state === 'play' && G.goTimer > 0) text(c, 'JOM!', W / 2, 150, { size: 22, grad: ['#ffffff', '#ffe3e3', '#ffb3b3'], shadow: RAYA.red, ow: 6 });
  // combo
  if (G.state === 'play' && G.combo >= 3) {
    const mult = comboMult();
    text(c, `COMBO x${mult}`, W - 8, 62, { size: 6, color: '#ffd447', align: 'right' });
  }
  if (G.state === 'play' && !G.tutor && G.level.houses.some((h) => h.state === 'pending' && G.cam + PX + 20 >= h.zone[0] && G.cam + PX + 20 <= h.zone[1])) text(c, 'TAP 2x!', PX + 24, G.player.y - 54 + Math.round(Math.sin(G.anim * 14)), { size: 7, color: Math.floor(G.anim * 8) % 2 ? '#ffd447' : '#ffffff' });
  // nyawa tinggal satu: degupan merah di tepi skrin
  if (G.state === 'play' && G.lives === 1) {
    const beat = Math.pow(Math.max(0, Math.sin(G.anim * 7)), 6);
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.62);
    g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(1, `rgba(255,40,60,${0.18 + beat * 0.25})`);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  if (G.wipe > 0) { c.fillStyle = `rgba(255,250,235,${clamp(G.wipe / 0.7, 0, 1)})`; c.fillRect(0, 0, W, H); }
  // kilat merah bila cedera
  if (G.flash > 0) { c.fillStyle = `rgba(255,60,60,${G.flash * 0.9})`; c.fillRect(0, 0, W, H); }
}
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeIn = (t) => Math.pow(clamp(t, 0, 1), 3);

function render() {
  ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.imageSmoothingEnabled = false;
  if (G.state === 'crash') { drawCrashScene(ctx); return; }
  if (G.state === 'aset') { drawAssetSheet(ctx); return; }
  if (G.state === 'aset2') { drawAssetSheet2(ctx); return; }
  const t = G.todForced != null ? G.todForced : G.tod;
  G.tod = t;
  G.lights.length = 0;
  drawSky(ctx, t);
  // dunia
  const sk0 = skyAt(t), useWorld = sk0.tint[3] > 0.005 || sk0.dark > 0.01;
  if (G.lightning > 0) sk0.dark *= 1 - G.lightning * 0.5;
  const wc = useWorld ? wctx : ctx;
  if (useWorld) {
    wctx.setTransform(1, 0, 0, 1, 0, 0); wctx.clearRect(0, 0, worldCv.width, worldCv.height);
    wctx.setTransform(SC, 0, 0, SC, 0, 0); wctx.imageSmoothingEnabled = false;
  } else ctx.save();
  const shx = G.shake > 0 ? Math.round((Math.random() - 0.5) * 4 * (G.shake / 0.35)) : 0;
  const shy = G.shake > 0 ? Math.round((Math.random() - 0.5) * 3 * (G.shake / 0.35)) : 0;
  wc.translate(shx, shy);
  const lem = isLemang(), ben = isBandar(), menu = G.state === 'menu';
  if (menu) wc.translate(0, -MENU_LIFT);
  if (lem && hillOn()) { drawHillBack(wc, t); warpHill(wc, VERGE_TOP - 2, H, (c) => { drawVergeR(c); }); }
  else if (lem) { drawRiverBack(wc, t); drawVergeR(wc); }
  else if (ben) { drawBandarBack(wc, t); drawVergeK(wc); }
  else { drawClouds(wc, t); drawFarLayers(wc, t); drawSawah(wc, t); drawVerge(wc); }
  if (menu) drawMenuRaya(wc, sk0.dark); else { drawDecor(wc); drawHouses(wc); }
  warpHill(wc, 250, H, (c) => {
    if (lem) drawRoadR(c); else if (ben) drawRoadK(c); else drawRoad(c);
    if (G.level && !menu) for (const cr of G.level.crossings) { if (cr.x - G.cam > W + 10) break; drawCrossing(c, cr); }
    if (!menu) drawZones(c);
  });
  if (menu) drawBungaApiKecil(wc); else { drawObstacles(wc); drawItems(wc); }
  onHill(wc, G.tayar ? hillDy(G.tayar.x + 13) : 0, () => drawTayarEnt(wc));
  onHill(wc, G.chaser ? hillDy(G.chaser.x + 30) : 0, () => {
    const cx = G.chaser ? G.chaser.x + 30 : 0; wc.save(); wc.translate(cx, GY); wc.rotate(hillAngle(cx)); wc.translate(-cx, -GY); drawChaser(wc); wc.restore();
  });
  if (menu) drawPlayer(wc, G.menuScale, 30);
  else drawPlayer(wc);
  drawPackages(wc);
  if (!menu) drawBooster(wc); drawJatuh(wc); drawFx(wc);
  if (hillOn()) { wc.fillStyle = '#285a30'; wc.fillRect(0, H - 34, W, 34); warpHill(wc, ROAD_BOT - 3, H, drawFrontHill); } else if (lem) drawFrontR(wc); else if (ben) drawFrontK(wc, t); else drawFrontCanal(wc);
  drawParticles(wc, G.particles, true);
  if (menu) { drawPantulan(wc); wc.fillStyle = PAL.grass; wc.fillRect(0, H, W, MENU_LIFT); G.lights.forEach((l) => { l.y -= MENU_LIFT; }); wc.translate(0, MENU_LIFT); } else if (!ben) drawForeground(wc);
  let dark = 0;
  if (useWorld) { dark = drawLighting(t); ctx.drawImage(worldCv, 0, 0, W, H); } else ctx.restore();
  if (lem) drawRain(ctx, rainK());
  drawGlows(ctx, dark);
  if (G.lightning > 0) { ctx.fillStyle = `rgba(232,240,255,${G.lightning * 0.42})`; ctx.fillRect(0, 0, W, H); }
  if (menu) drawHiasan(ctx); else drawMarkers(ctx);
  drawParticles(ctx, G.confetti);
  drawUIfx(ctx);
}

// ---------------- Skrin gagal: rider melutut meratap kuih yang pecah ----------------
function drawRatap(g, f) {                                                 // f0 = tangan ke langit, f1 = tangan di kepala, f2 = menepuk tanah
  const P = PAL, G1 = RAYA.red, GH = RAYA.redH, GS = RAYA.redS, SAMP = '#2a2230', SONG = '#1a1626', y = f === 2 ? 4 : 0, x = f === 2 ? 3 : 0;
  g.rect(5, 29, 15, 4, G1); g.hline(5, 19, 32, GS); g.rect(2, 30, 4, 3, P.skin); g.rect(1, 32, 5, 1, '#7a4a22'); g.rect(17, 27, 4, 5, G1); g.vline(20, 27, 31, GS);
  g.rect(6, 23, 12, 7, SAMP); g.hline(6, 17, 23, P.gold); g.hline(6, 17, 29, P.goldS); for (const [a, b] of [[8, 25], [11, 25], [14, 25], [9, 27], [12, 27], [15, 27]]) g.px(a, b, P.gold);
  g.poly([[7, 24], [8 + x, 14 + y], [17 + x, 14 + y], [17, 24]], G1); g.line(8, 23, 9 + x, 15 + y, GH); g.line(16, 23, 16 + x, 16 + y, GS); g.px(14 + x, 17 + y, P.gold); g.px(14 + x, 20, P.gold);
  const hx = 13 + x * 1.6, hy = 9 + y * 1.4;                                // kepala mendongak / tunduk
  const X = (a) => Math.round(hx + a), Y = (b) => Math.round(hy + b);
  g.ell(X(0), Y(0), 5, 4.4, P.skin); g.rect(X(-5), Y(-2), 3, 3, '#2b2033');
  g.rect(X(-5), Y(-6), 10, 4, SONG); g.hline(X(-5), X(4), Y(-6), '#3e3856'); g.hline(X(-5), X(4), Y(-3), '#0e0b16');
  if (f === 0) { for (const [a, b, q] of [[8, 1, -1], [17, 24, 1]]) { for (let k = 0; k < 3; k++) g.line(a + k * -q, 16, b + k * -q, 6, k === 1 ? G1 : k ? GS : G1); g.rect(b - 1, 2, 3, 4, P.skin); g.px(b - 1, 1, P.skin); g.px(b + 1, 1, P.skin); } }
  else if (f === 1) { g.line(8, 16, 5, 11, G1); g.line(9, 16, 6, 11, G1); g.rect(6, 6, 3, 4, P.skin); g.line(17, 16, 21, 11, G1); g.line(16, 17, 20, 12, G1); g.line(17, 17, 21, 12, GS); g.rect(17, 5, 3, 4, P.skin); }
  else { g.line(18, 20, 24, 28, G1); g.line(19, 20, 25, 28, G1); g.line(20, 20, 26, 28, GS); g.rect(25, 29, 4, 3, P.skin); }
}
function drawTangis(c, x, y, k = 2) {                                      // air mata berjurai (x,y = mata)
  for (const [dx, dir] of [[-2, -1], [4, 1]]) for (let i = 0; i < 6; i++) { const ph = (G.anim * 1.7 + i / 6) % 1, a = x + (dx + dir * ph * 9) * k, b = y + (-Math.sin(ph * Math.PI * 0.8) * 5 + ph * ph * 22) * k; c.fillStyle = i % 2 ? '#8fdcff' : '#d8f4ff'; c.fillRect(Math.round(a), Math.round(b), k, ph > 0.5 ? k * 2 : k); }
}
function drawBalangTumpah(c, x, y, k = 2) {                                // balang pecah & kuih bersepah
  c.drawImage(S.pecah, x, y - 8 * k, 26 * k, 9 * k);
  for (const [dx, dy, q] of [[-10, -1, 0], [24, -7, 1], [31, -1, 2], [-3, 3, 3], [17, 4, 1]]) c.drawImage(S.kuih[q], Math.round(x + dx * k), Math.round(y + (dy - 4) * k), S.kuih[q].width * k * 0.75, S.kuih[q].height * k * 0.75);
}
function drawCrashScene(c) {
  const g = c.createRadialGradient(W / 2, 150, 20, W / 2, 170, 260);
  g.addColorStop(0, '#3a52b8'); g.addColorStop(1, '#0b1640');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // corak
  c.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 0; y < H; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < W; x += 12) c.fillRect(x, y, 2, 2);
  for (let i = 0; i < 18; i++) {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(G.anim * 2 + i));
    c.fillStyle = `rgba(255,236,160,${a})`;
    const x = Math.round((hash(i * 5) * 0.5 + 0.5) * W), y = Math.round((hash(i * 9) * 0.5 + 0.5) * 110) + 8;
    c.fillRect(x, y, 1, 3); c.fillRect(x - 1, y + 1, 3, 1);
  }
  // lampu sorot drama
  c.fillStyle = 'rgba(255,240,180,0.13)'; c.beginPath(); c.moveTo(92, -6); c.lineTo(136, -6); c.lineTo(212, 132); c.lineTo(44, 132); c.fill();
  c.fillStyle = 'rgba(255,240,180,0.2)'; c.beginPath(); c.ellipse(128, 131, 84, 9, 0, 0, 7); c.fill();
  // motor diparkir elok di belakang
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(12, 125, 66, 3);
  c.drawImage(S.vespaBare, 4, 60, 75, 66); drawBoxLogo(c, 5.5, 70.5, 1.5);
  // rider meratap: tangan ke langit, pegang kepala, tepuk tanah
  const fr = [0, 0, 1, 1, 2, 1][Math.floor(G.anim * 1.6) % 6], esak = Math.floor(G.anim * 9) % 2;
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(88, 131, 50, 3);
  c.drawImage(S.ratap[fr], 84, 62 + esak, 66, 72);
  drawTangis(c, fr === 2 ? 126 : 116, (fr === 2 ? 91 : 80) + esak);
  drawBalangTumpah(c, 156, 133, 1.7);
}

// ---------------- Helaian aset ----------------
// latar helaian aset: kertas krim bergrid merah + jalur atas berlogo The Baker
function assetPaper(c, title) {
  c.fillStyle = '#fff6ea'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(227,20,31,0.13)'; c.lineWidth = 0.5;
  for (let x = 0; x < W; x += 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = RAYA.red; c.fillRect(0, 0, W, 20); c.fillStyle = RAYA.redS; c.fillRect(0, 19, W, 1);
  text(c, title, W / 2, 10.5, { size: 6.5, color: '#ffffff', outline: RAYA.redD });
  return (x, y, label) => text(c, label, x, y, { size: 6.5, font: FONT_BODY, color: '#3a1418', outline: null });
}
function drawAssetSheet(c) {
  const cell = assetPaper(c, 'JALAN & KAMPUNG A');
  c.drawImage(S.vespa[0], 6, 24, 75, 66); drawBoxLogo(c, 7.5, 34.5, 1.5); cell(44, 96, 'Busana Melayu');
  c.drawImage(S.tong[0], 112, 46, 30, 28); for (let k = 0; k < 3; k++) c.drawImage(S.tempurung[k % 2], 146 + k * 14, 60, 16, 16);
  for (let x = 0; x < 30; x++) { const h = Math.max(1, Math.round(Math.sin(Math.PI * (x + 0.5) / 30) * 8)); c.fillStyle = Math.floor(x / 5) % 2 ? '#ffd23f' : '#1d1530'; c.fillRect(120 + x, 90 - h, 1, h); }
  c.drawImage(S.duit, 166, 76, 14, 18); cell(155, 100, 'Tong, Bonggol, Duit Raya');
  c.drawImage(S.house[0], 4, 104, 74, 65); c.drawImage(S.khemah, 76, 140, 33, 21); cell(52, 176, 'Rumah & Rumah Terbuka');
  c.drawImage(S.durianTree, 118, 104, 38, 72); c.drawImage(S.durian, 162, 150, 20, 21); cell(160, 186, 'Durian Runtuh');
  c.drawImage(S.guni[0], 8, 196, 48, 29); c.drawImage(S.guni[1], 56, 192, 48, 29); cell(56, 232, 'Guni Beras & Kon');
  c.drawImage(S.mercun, 118, 206, 24, 19); c.drawImage(S.wau[1], 152, 206, 26, 24); cell(160, 236, 'Mercun & Wau');
  c.drawImage(S.meriam, 6, 250, 76, 40); cell(44, 300, 'Meriam Buluh');
  c.drawImage(S.chopper[0], 104, 246, 100, 56); cell(155, 308, 'Motor Terlepas (-2)');
  c.drawImage(S.jar, 30, 318, 22, 26); c.drawImage(S.ketupat, 60, 318, 22, 26); c.drawImage(S.kuih[0], 90, 326, 16, 16); c.drawImage(S.kuih[1], 108, 326, 16, 16);
  c.drawImage(S.tayar[1], 140, 312, 40, 40); cell(W / 2, 364, 'Balang, Ketupat, Kuih & Tayar');
}

function drawAssetSheet2(c) {
  const cell = assetPaper(c, 'KAMPUNG B & RUMAH TOK');
  c.drawImage(S.vespaRain[0], 6, 24, 75, 66); drawBoxLogo(c, 7.5, 34.5, 1.5); cell(40, 96, 'Basah Lencun');
  c.drawImage(S.houseK[0], 112, 26, 82, 72); cell(155, 104, 'Rumah Kutai (kelarai)');
  c.drawImage(S.batang, 12, 108, 36, 25); c.drawImage(S.payung[0], 64, 112, 30, 22); cell(50, 142, 'Batang Buluh & Payung');
  c.drawImage(S.treeFall, 108, 104, 26, 48); c.drawImage(S.dahan, 140, 132, 40, 17); cell(150, 160, 'Petir & Dahan Patah');
  c.drawImage(S.kayu[0], 12, 152, 86, 43); cell(54, 204, 'Kayu Golek (-2)');
  c.drawImage(S.nipah, 112, 166, 30, 41); c.drawImage(S.bakau, 144, 170, 34, 37); c.drawImage(S.sampan, 178, 196, 34, 10); cell(160, 214, 'Nipah, Bakau, Sampan');
  c.drawImage(S.pondok, 6, 214, 52, 47); cell(32, 268, 'Pondok Lemang');
  c.drawImage(S.opahHouse, 64, 224, 110, 73); c.drawImage(S.oven, 172, 262, 36, 37); drawLogo(c, 176, 264.2, 27); c.drawImage(S.opah[1], 104, 278, 16, 27); cell(132, 312, 'Rumah Tok & Ketuhar The Baker');
  c.drawImage(S.billboard, 72, 320); drawLogo(c, 78.5, 323.6, 55); text(c, 'KUIH RAYA SEDAP!', 106, 341.4, { size: 3.6, color: '#fff', outline: null });
  cell(W / 2, 374, 'Papan Iklan The Baker');
}

// ============================================================
// Logik
// ============================================================
// ---- Peraturan menang: 100 mata = hantaran 30 + elak 25 + nyawa 15 + masa 15 + kuih 15 ----
const MATA = { hantar: 30, elak: 25, nyawa: 15, masa: 15, kuih: 15 };
const KUIH_PENUH = 0.8;                                    // kutip 80% kuih = mata penuh (ada kuih yang bertindih dengan laluan elak)
const MASA_LAJU = 5, MASA_LAMBAT = -4;                     // saat lebih awal / lewat daripada masa sasaran untuk 15 / 0 mata
const KUIH_VAL = { kuih: 1, jar: 5, duit: 5 };
// jumlah halangan & kuih sepanjang jalan (sama untuk Kampung A & B)
function courseTotals(seed) {
  const L = buildLevel(seed); extendLevel(L, 'ketupat');
  return {
    obs: L.obs.filter((o) => !o.tutor && !o.bonus && !o.kembar).length + L.tayar.length + L.chasers.length + L.crossings.filter((c) => c.broken).length,
    kuih: L.items.reduce((a, it) => a + (KUIH_VAL[it.type] || 0), 0),
  };
}
const r1 = (v) => Math.round(v * 10) / 10;
function mataParts() {
  const T = G.tot, end = G.state === 'done' || G.state === 'result';
  return {
    hantar: r1(MATA.hantar * G.delivered / TOTAL), elak: r1(MATA.elak * Math.min(1, G.avoided / T.obs)), kuih: r1(MATA.kuih * Math.min(1, G.kuih / (T.kuih * KUIH_PENUH))),
    nyawa: end ? r1(MATA.nyawa * G.lives / 3) : 0,
    masa: end ? r1(MATA.masa * clamp((G.par - G.time - MASA_LAMBAT) / (MASA_LAJU - MASA_LAMBAT), 0, 1)) : 0,
  };
}
function syncScore() { if (!G.tot) return; const m = mataParts(); G.parts = m; G.score = r1(m.hantar + m.elak + m.kuih + m.nyawa + m.masa); }
const TURBO_T = 4, TURBO_K = 0.5, SLOW_T = 2, SLOW_K = 0.5;                  // booster = laju 4 saat (tamat jika terlanggar); kena halangan = perlahan
function dodge(ok, msg, x) {
  G.faced++; if (!ok) return;
  G.avoided++; popup(msg || 'ELAK!', x == null ? PX + 10 : x, GY - 50, '#8cff6a', msg ? 6 : 4.5, msg ? 1 : 0.6); updateHud();
}
function comboMult() { return 1 + Math.min(3, Math.floor(Math.max(0, G.combo - 1) / 2)); }
function popup(textS, x, y, color, size = 7, life = 1.0) { G.popups.push({ text: textS, x: clamp(x, 30, W - 30), y, color, size, life, vy: -20 }); }
function burst(x, y, n, colors, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = o.ang != null ? o.ang + rr(-o.spread, o.spread) : rr(0, Math.PI * 2), s = rr(o.min || 20, o.max || 70);
    G.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: o.g == null ? 160 : o.g, life: rr(0.3, o.life || 0.7), max: o.life || 0.7, color: pick(colors), size: o.size || 1, world: o.world !== false });
  }
}

function updateParticles(dt, list, scroll) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life -= dt; if (p.life <= 0) { list.splice(i, 1); continue; }
    p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.world && scroll) p.x -= scroll * dt;
    if (p.sway) p.x += Math.sin(G.anim * 6 + p.sway) * 0.4;
    if (p.vr) p.rot += p.vr * dt;
    if (p.bounce != null && p.y > p.bounce && p.vy > 0) { p.y = p.bounce; p.vy *= -0.4; p.vx *= 0.65; if (p.vr) p.vr *= 0.5; if (Math.abs(p.vy) < 25) { p.vy = 0; p.g = 0; p.vx *= 0.4; p.vr = 0; } }
  }
}


function supported() {
  const L = G.level; if (!L) return true;
  if (G.player.ghost > 0) return true;
  const r = G.cam + PX + 9, f = G.cam + PX + 33;
  for (const c of L.crossings) {
    if (!c.broken) continue;
    if (c.x > f + 10) break;
    if (r > c.gap[0] && r < c.gap[1] && f > c.gap[0] && f < c.gap[1]) return false;
    if (r > c.gap[0] + 2 && r < c.gap[1] && f > c.gap[1] && false) return false;
  }
  return true;
}

function doJump() {
  const p = G.player;
  p.vy = -JUMP_V; p.grounded = false; p.coyote = 0; p.buffer = 0;
  Sfx.jump(); G.jumps++;
  fx('puff', PX + 9, GY - 4, { col: 'dust', dur: 0.4, vx: -25, sc: 0.55 }); fx('puff', PX + 33, GY - 4, { col: 'dust', dur: 0.35, vx: -10, sc: 0.45 });
}

function updatePlayer(dt) {
  const p = G.player;
  p.wheelT += dt * G.speed / 10;
  if (p.inv > 0) p.inv -= dt;
  if (p.ghost > 0) p.ghost -= dt;
  if (p.buffer > 0) p.buffer -= dt;
  if (p.coyote > 0) p.coyote -= dt;
  if (p.splashT > 0) { p.splashT -= dt; if (p.splashT <= 0) respawn(); return; }
  if (p.buffer > 0 && (p.grounded || p.coyote > 0) && !p.falling) doJump();
  if (!p.grounded) {
    const g = (p.holding && p.vy < 0) ? GRAV * HOLD_G : GRAV;
    p.vy += g * dt; p.y += p.vy * dt;
    const sup = supported();
    if (p.vy >= 0 && p.y >= GY && !p.falling) {
      if (sup) {
        if (p.vy > 90) Sfx.land(); p.y = GY; p.vy = 0; p.grounded = true;
        fx('puff', PX + 10, GY - 4, { col: 'dust', dur: 0.4, vx: -30, sc: 0.6 }); fx('puff', PX + 33, GY - 4, { col: 'dust', dur: 0.4, vx: 12, sc: 0.5 });
      } else if (p.y > GY + 3) p.falling = true;
    }
    if (p.falling && p.y > GY + 30) splash();
  } else if (!supported()) { p.grounded = false; p.coyote = 0.08; p.vy = 0; }
  // asap ekzos
  G.exT = (G.exT || 0) - dt;
  if (p.grounded && G.exT <= 0) { G.exT = 0.12; fx('puff', PX, GY - 8, { col: 'smoke', dur: 0.45, vx: -28, vy: -14, sc: 0.32 }); }
  if (p.grounded && G.speed > 115 && Math.random() < dt * 6) fx('puff', PX + 6, GY - 3, { col: 'dust', dur: 0.35, vx: -40, sc: 0.35 });
}

function splash() {
  const p = G.player;
  burst(PX + 20, CANAL_TOP - 2, 16, [PAL.waterH, '#ffffff', PAL.water], { ang: -Math.PI / 2, spread: 0.9, min: 50, max: 110, g: 300, life: 0.7, size: 2 });
  Sfx.splash(); p.splashT = 0.6; p.falling = false;
  hurt('parit', null, true);
}
function respawn() {
  const p = G.player; if (G.state !== 'play') return;
  p.y = GY - 130; p.vy = 0; p.grounded = false; p.ghost = 1.2; p.inv = Math.max(p.inv, 1.6); p.falling = false;
}

function hurt(kind, o, force) {
  const p = G.player;
  if (!force && p.inv > 0) return;
  if (o) o.hit = true;
  G.jatuh.push({ x: PX - 2, y: p.y - 38, vx: 118, vy: -125, r: 0, pecah: false });
  G.lives = Math.max(0, G.lives - 1); G.combo = 0; p.inv = 1.7; G.slowT = SLOW_T; G.turboT = 0; G.shake = 0.35; G.flash = 0.22;
  Sfx.duck(0.35, 0.9); Sfx.hit(); vibrate(90);
  if (kind === 'guni') Sfx.thud(); else if (kind === 'mercun') Sfx.pom(); else if (kind === 'batang') Sfx.tuk(); else if (kind === 'banjir' || kind === 'bomba') Sfx.splash(); else if (kind === 'kon') Sfx.tuk(); else if (kind === 'pasu') Sfx.kaca(); else if (kind === 'berlubang' || kind === 'paip') Sfx.thud(); else if (kind === 'kereta' || kind === 'teksi' || kind === 'bas') { Sfx.horn(); Sfx.klang(); } else if (kind === 'kayu') { Sfx.thud(); Sfx.krak(); } else if (kind === 'petir') Sfx.zap(); else if (kind === 'tong') Sfx.klang(); else if (kind === 'tayar') Sfx.golek();
  const msg = (isLemang() && HURT_LEMANG[kind]) || HURT_TEXT[kind] || 'ADUH!';
  popup(msg, PX + 50, GY - 56, '#ff7b7b', 6.5, 1.2);
  G.hitstop = 0.08;
  if (kind !== 'parit') {
    const hx = PX + 40, hy = GY - 12;
    if (['batu', 'tayar', 'motor', 'kayu', 'mercun', 'guni', 'tong', 'batang', 'durian', 'dahan', 'meriam', 'bonggol'].includes(kind)) fx('explo', hx, hy - 4, { dur: 0.42, sc: kind === 'motor' || kind === 'kayu' ? 1.5 : 1.1 });
    if (kind === 'petir') { G.lightning = 1; for (let k = 0; k < 6; k++) G.particles.push({ x: hx + rr(-10, 10), y: hy + rr(-10, 4), vx: rr(-60, 60), vy: -rr(20, 80), g: 200, life: 0.4, max: 0.4, color: pick(['#8ff0ff', '#ffffff', '#fff6b0']), size: 2, world: true }); }
    if (kind === 'kayu') { debris(hx, GY - 10, 8, [S.chips.wood, S.chips.leaf]); G.shake = 0.55; }
    if (kind === 'kon' || kind === 'paip' || kind === 'pasu') { burst(hx, GY - 8, 18, { kon: ['#ff8a2a', '#ffffff', '#c85a1a'], paip: ['#ccccc4', '#a8a8a4', '#84847e'], pasu: ['#b5653a', '#3f9a4a', '#ff7ab0'] }[kind], { ang: -Math.PI / 2, spread: 1.3, min: 40, max: 130, g: 260, life: 0.8, size: 2 }); if (kind === 'paip') G.shake = 0.55; }
    if (kind === 'berlubang') burst(hx - 8, GY - 4, 14, ['#8f87a0', '#4a4458', '#c4bdd0'], { ang: -Math.PI / 2, spread: 1, min: 50, max: 120, g: 320, life: 0.6, size: 2 });
    if (kind === 'banjir' || kind === 'bomba') burst(hx - 8, GY - 4, 14, ['#bfe6ff', '#ffffff', '#7fb8d8'], { ang: -Math.PI / 2, spread: 1, min: 50, max: 120, g: 320, life: 0.6, size: 2 });
    if (kind === 'tong') debris(hx, GY - 8, 5, [S.bolt, S.chips.coco]);
    if (kind === 'motor' || kind === 'kereta' || kind === 'teksi' || kind === 'bas') { fx('explo', hx - 16, hy + 2, { dur: 0.5, sc: 1 }); debris(hx, GY - 10, 5, [S.bolt]); G.shake = 0.55; }
    if (kind === 'guni') burst(hx, GY - 8, 16, ['#ffffff', '#f3e0b4', '#e8dcc0'], { ang: -Math.PI / 2, spread: 1.2, min: 40, max: 110, g: 300, life: 0.7, size: 1 });
    if (kind === 'dahan' || kind === 'batang') debris(hx, GY - 8, 5, [S.chips.wood, S.chips.leaf]);
    if (kind === 'durian') debris(hx, GY - 8, 5, [S.chips.leaf, S.chips.coco]);
    fx('puff', hx - 4, hy, { col: kind === 'tahi' || kind === 'lubang' ? 'dust' : 'smoke', dur: 0.6, vy: -18, vx: -30, sc: 0.9 });
    fx('puff', hx + 6, hy - 4, { col: 'smoke', dur: 0.7, vy: -26, vx: -15, sc: 0.7 });
    if (kind === 'batu' || kind === 'lubang') debris(hx, GY - 4, 5, [S.chips.rock]);
    if (kind === 'tahi') debris(hx, GY - 4, 5, [S.chips.dung]);
    if (kind === 'kelapa') debris(hx, GY - 8, 5, [S.chips.coco]);
    if (kind === 'tayar') debris(PX + 10, GY - 14, 5, [S.bolt]);
  }
  updateHud(true);
  if (G.lives === 1) Sfx.setTense(true);
  if (G.lives <= 0) startCrash();
}

function updateJatuh(dt, scroll) {                                          // balang terjatuh dari peti lalu pecah di jalan
  for (let i = G.jatuh.length - 1; i >= 0; i--) {
    const j = G.jatuh[i];
    if (j.pecah) { j.x -= scroll * dt; if (j.x < -30) G.jatuh.splice(i, 1); continue; }
    j.vy += 420 * dt; j.y += j.vy * dt; j.x += j.vx * dt; j.r += dt * 9;
    if (j.vy > 0 && j.y >= GY - 6) {
      j.pecah = true; j.y = GY; G.shake = Math.max(G.shake, 0.12); Sfx.kaca();
      burst(j.x, GY - 4, 14, ['#d8eef6', '#ffffff', '#9fd0e4'], { ang: -Math.PI / 2, spread: 1.3, min: 40, max: 110, g: 320, life: 0.6, size: 2 }); debris(j.x, GY - 6, 5, S.kuih, { vx0: -50, vx1: 40, up0: 60, up1: 130 });
    }
  }
}
function drawBooster(c) {                                                    // api ekzos, garis laju & baki masa
  if (G.turboT <= 0 || G.state !== 'play') return;
  const y = G.player.y - 9, a = Math.min(1, G.turboT * 2);
  c.save(); c.strokeStyle = '#ffd447'; c.lineWidth = 1;
  for (let k = 0; k < 2; k++) { const u = 1 - (G.anim * 1.6 + k / 2) % 1; c.globalAlpha = a * 0.55 * (1 - u) + 0.05; c.beginPath(); c.arc(PX + 22, G.player.y - 18, 16 + u * (MAGNET_R - 20), 0, 7); c.stroke(); }
  c.globalAlpha = a; const f = 9 + Math.floor(G.anim * 20) % 3 * 4;
  for (const [col, l, h] of [['#e8640a', f + 6, 7], ['#ffb01a', f, 5], ['#fff3b0', f - 5, 3]]) { c.fillStyle = col; for (let x = 0; x < l; x += 2) { const q = Math.max(1, Math.round(h * (1 - x / l))); c.fillRect(PX - 1 - x, Math.round(y - q / 2), 2, q); } }
  c.fillStyle = 'rgba(255,255,255,0.65)'; for (let k = 0; k < 14; k++) { const u = (G.anim * 2.6 + k * 0.37) % 1; c.fillRect(Math.round(W + 20 - u * (W + 80)), 96 + (k * 47) % 184, 26, 1); }
  c.fillStyle = PAL.ink; c.fillRect(PX - 1, G.player.y - 50, 44, 6); c.fillStyle = '#ffd447'; c.fillRect(PX, G.player.y - 49, Math.round(42 * G.turboT / TURBO_T), 4);
  c.restore(); G.lights.push({ x: PX - 6, y, r: 24, i: 0.9 });
}
function drawJatuh(c) {
  for (const j of G.jatuh) {
    if (j.pecah) { c.drawImage(S.pecah, Math.round(j.x - 13), GY - 5 + hillDy(j.x)); continue; }
    c.save(); c.translate(Math.round(j.x), Math.round(j.y)); c.rotate(-Math.round(j.r / (Math.PI / 4)) * (Math.PI / 4)); c.drawImage(S.jar, -7, -9); c.restore();
  }
}
const MAGNET_R = 82;                                                         // jarak magnet kuih (px)
function collect(it) {
  it.taken = true;
  const x = it.x - G.cam;
  if (it.type === 'booster') { G.turboT = TURBO_T; G.slowT = 0; for (const o of G.level.obs) if (o.bonus && Math.abs(o.bonus - it.x) < 2) o.off = false; Sfx.laju(); vibrate(40); popup('BOOSTER! MAGNET KUIH!', W / 2, GY - 100, '#ffd447', 7, 1.4); popup('AWAS, HALANGAN LEBIH!', W / 2, GY - 88, '#ff9b7b', 6, 1.6); }
  else if (it.type === 'kuih') { G.kuih++; Sfx.coin(); popup('+1', x, it.y - 10, '#fff6dc', 5, 0.6); }
  else if (it.type === 'duit') { G.kuih += KUIH_VAL.duit; Sfx.jar(); popup('DUIT RAYA! +5 KUIH', x, it.y - 12, '#7dff8a', 6); }
  else if (it.type === 'jar') { G.kuih += KUIH_VAL.jar; Sfx.jar(); popup('BALANG! +5 KUIH', x, it.y - 12, '#ffd447', 6); }
  else if (it.type === 'ketupat') {
    if (G.lives < 3) { G.lives++; Sfx.life(); if (G.lives > 1) Sfx.setTense(false); popup('+1 NYAWA!', x, it.y - 12, '#7dff8a', 6.5); updateHud(true, true); }
    else { G.kuih += 5; Sfx.jar(); popup('KETUPAT! +5 KUIH', x, it.y - 12, '#7dff8a', 6); }
  }
  burst(x, it.y, 6, ['#ffd447', '#ffffff'], { min: 20, max: 50, g: 0, life: 0.35 });
  updateHud();
}

// Tap sekali = lompat, tap dua kali = hantar. Tap pertama terus melompat, jadi kawalan tidak pernah lengah.
const TAP2 = 0.36, TAP2_LATIHAN = 0.7;                                      // jarak masa (saat) antara dua tap
function tap() {
  if (G.state !== 'play' || G.paused) return;
  const p = G.player, dua = G.anim - G.tapT < (G.henti === 'hantar' ? TAP2_LATIHAN : TAP2);
  p.holding = true;
  if (dua && G.countdown <= 0 && deliver()) { G.tapT = -9; p.buffer = 0; return; }
  G.tapT = G.anim; p.buffer = 0.13;
}
const AWAL = 46;                                                            // tap awal sedikit: balang dibaling sebaik masuk zon
function deliver() {                                                        // true jika kuih dihantar (atau akan dihantar sebaik masuk zon)
  if (G.state !== 'play' || G.countdown > 0 || G.paused) return false;
  const c = G.cam + PX + 20, h = G.level.houses.find((hh) => hh.state === 'pending' && c <= hh.zone[1]);
  if (!h || h.zone[0] - c > AWAL) return false;
  if (c < h.zone[0]) { G.antri = 0.8; return true; }
  G.antri = 0;
  if (h.kind === 'orang') G.packages.push({ sx: PX + 8, sy: G.player.y - 26, tx: h.x + 6, ty: ROAD_TOP - 18, t: 0, dur: 0.36, house: h, spr: S.jar });
  else if (h.kind === 'opah') G.packages.push({ sx: PX + 8, sy: G.player.y - 26, tx: h.x + 76, ty: ROAD_TOP - 50, t: 0, dur: 0.5, house: h, spr: S.jar });
  else G.packages.push({ sx: PX + 8, sy: G.player.y - 26, tx: h.x + 40, ty: ROAD_TOP - 26, t: 0, dur: 0.45, house: h });
  Sfx.throwIt();
  if (h.tutor) {
    h.state = 'done'; h.thanks = 1.8; setTimeout(() => Sfx.deliver(true), 260);
    popup(h.idx < 0 ? 'PANDAI!' : 'DAH TERER!', PX + 40, GY - 64, '#7dff8a', 8, 1.3); return true;
  }
  const mid = (h.zone[0] + h.zone[1]) / 2, half = (h.zone[1] - h.zone[0]) / 2;
  const acc = 1 - Math.abs(c - mid) / half;
  h.state = 'done'; h.thanks = 1.8;
  G.delivered++; G.processed++; G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
  const mult = comboMult(), perfect = acc > 0.62;
  if (perfect) G.perfects++;
  setTimeout(() => Sfx.deliver(perfect), 260);
  popup(`${G.delivered}/${TOTAL}`, PX + 30, GY - 60, '#ffd447', 8, 1.1);
  popup(perfect ? 'SEMPURNA!' : 'BAGUS!', PX + 30, GY - 74, perfect ? '#7dff8a' : '#ffffff', 6.5, 1.1);
  if (CABAR && G.delivered === CABAR + 1) popup('SYABAS! LEPASI REKOD KAWAN!', W / 2, 112, '#8ff0b0', 6, 2);
  const tw = TIERS.find((t) => t.min === G.delivered); if (tw) { popup(`VOUCHER ${tw.no} DICAPAI!`, W / 2, 130, '#ffd447', 7, 2); Sfx.voucher(); }
  else if (G.combo % 5 === 0) Sfx.combo();
  if (h.kind === 'opah') popup('TOK GEMBIRA SANGAT!', PX + 50, GY - 88, '#7dff8a', 6, 1.4);
  else if (mult > 1) popup('COMBO ' + G.combo + '!', PX + 30, GY - 86, '#ff9a3c', 6, 1.1);
  updateHud(true); return true;
}

function startCrash() {
  G.state = 'crashing'; G.player.crashT = 0; Sfx.stopMusic(); Sfx.setTense(false); Sfx.rain(false); Sfx.crash(); vibrate([60, 40, 120]);
  setHud(false);
  for (let i = 0; i < 3; i++) fx('puff', PX + 4 + i * 5, GY - 4, { col: 'dust', dur: 0.6, vx: -20, sc: 0.6 });   // brek: motor berhenti, balang terakhir pecah di depan
  popup('ALAMAK... KUIH RAYA!', PX + 62, GY - 72, '#ffd447', 6, 1.4);
}

function finish() {
  G.state = 'done'; G.doneT = 0; Sfx.stopMusic(); Sfx.setTense(false); Sfx.rain(false); Sfx.win();
  syncScore();
  setHud(false); recordGame('selesai');
  const good = G.delivered >= 13;
  document.getElementById('done-title').textContent = good ? 'BERJAYA!' : 'SELESAI!';
  document.getElementById('done-sub').textContent = `${G.delivered}/${TOTAL} hantaran · Sampai Rumah Tok!`;
  showScreens('scr-done');
  for (let i = 0; i < 70; i++) G.confetti.push({ x: rr(0, W), y: rr(-120, -5), vx: rr(-15, 15), vy: rr(30, 70), g: 10, life: rr(2.5, 4), max: 4, color: pick(['#ff4a4a', '#e3141f', '#ffffff', '#ffb8b8']), size: 2, sway: rr(0, 6), fade: false });
}

function suasanaBandar() {                                                  // hiruk-pikuk kota: deru, hon jauh, tren
  const r = Math.random(); G.alamT = rr(0.9, 1.9); Sfx.trafik(); if (r < 0.45) Sfx.hon(Math.floor(r / 0.15)); else if (r > 0.86) Sfx.tren();
}
function suasana(dt) {                                                      // bunyi alam: burung siang, cengkerik & katak malam
  G.alamT = (G.alamT == null ? 3 : G.alamT) - dt; if (G.alamT > 0) return;
  if (isBandar()) { suasanaBandar(); return; }
  const malam = G.tod > 0.6, r = Math.random(); G.alamT = malam ? rr(1.6, 3.2) : rr(3, 6);
  if (malam) { if (isLemang() ? r < 0.5 : r < 0.15) Sfx.katak(); else Sfx.cengkerik(); }
  else if (!(isLemang() && !G.rainStopped)) Sfx.chirp();
}
// latihan: dunia berhenti sehingga pemain buat tap yang betul, jadi tiada siapa boleh gagal
function tutorHenti() {
  const L = G.level, c = G.cam + PX + 20;
  for (const h of L.houses) if (h.tutor && h.state === 'pending' && c >= (h.zone[0] + h.zone[1]) / 2) return 'hantar';
  for (const o of L.obs) if (o.tutor && !o.passed) { const d = o.x - G.cam - PX - 30; if (d <= 8 && d > -12 && G.player.grounded) return 'lompat'; }
  return null;
}
function tutorNext() {                                                      // apa yang diajar sekarang
  const L = G.level, h = L.houses.find((q) => q.tutor && q.state === 'pending'), o = L.obs.find((q) => q.tutor && !q.passed);
  return !h ? null : h === L.houses[0] || !o ? 'hantar' : 'lompat';
}
function drawTutor(c) {
  const k = G.state === 'play' && G.tutor && tutorNext(); if (!k) return;
  const dua = k === 'hantar', y = 74, siap = G.henti === k, L = G.level, no = L.houses[0].state === 'pending' ? 1 : 2;
  const p = siap ? Math.round(Math.abs(Math.sin(G.anim * 6))) : 0;
  c.fillStyle = PAL.ink; c.fillRect(13 - p, y - p, 190 + p * 2, 52 + p * 2); c.fillStyle = siap ? '#ffd447' : '#c98f22'; c.fillRect(14 - p, y + 1 - p, 188 + p * 2, 50 + p * 2);
  c.fillStyle = '#fff6dc'; c.fillRect(16, y + 3, 184, 46); c.fillStyle = RAYA.red; c.fillRect(16, y + 3, 184, 11);
  text(c, `LATIHAN ${no}/2`, W / 2, y + 9, { size: 5.5, color: '#ffffff', outline: null });
  text(c, dua ? 'TAP SKRIN 2 KALI' : 'TAP SKRIN 1 KALI', W / 2, y + 25, { size: 10, color: RAYA.redS, outline: null });
  text(c, dua ? (siap ? 'Sekarang! Tap tap untuk hantar kuih' : 'untuk hantar kuih di zon kuning') : (siap ? 'Sekarang! Tap untuk lompat lubang' : 'untuk lompat halangan'), W / 2, y + 40, { size: 8, font: FONT_BODY, color: PAL.ink, outline: null });
  // jari menunjuk rentak tap
  const cyc = dua ? 1.3 : 1.1, t = G.anim % cyc, tekan = t < 0.14 || (dua && t > 0.28 && t < 0.42), fx0 = W / 2, fy = 318;
  for (const s0 of dua ? [0, 0.28] : [0]) { const u = (t - s0) / 0.45; if (u >= 0 && u < 1) { c.strokeStyle = `rgba(255,212,71,${1 - u})`; c.lineWidth = 2; c.beginPath(); c.arc(fx0, fy, 5 + u * 17, 0, 7); c.stroke(); } }
  const by = fy + (tekan ? 0 : 5);
  c.fillStyle = PAL.ink; c.fillRect(fx0 - 4, by - 2, 8, 18); c.fillRect(fx0 - 8, by + 10, 21, 15); c.fillRect(fx0 - 5, by + 24, 16, 5);
  c.fillStyle = '#ffffff'; c.fillRect(fx0 - 3, by - 1, 6, 20); c.fillRect(fx0 - 7, by + 13, 19, 11); c.fillRect(fx0 + 3, by + 11, 9, 4); c.fillStyle = RAYA.red; c.fillRect(fx0 - 4, by + 25, 14, 3);
  c.fillStyle = '#c9c4d8'; for (const x of [3, 7]) c.fillRect(fx0 + x, by + 12, 1, 6);
  if (dua) { const n = G.anim - G.tapT < TAP2_LATIHAN ? 1 : 0; for (let i = 0; i < 2; i++) { const x = fx0 - 34 + i * 68; c.fillStyle = PAL.ink; pixCircle(c, x, fy + 12, 9); c.fillStyle = i < n ? '#5fd06f' : '#fff6dc'; pixCircle(c, x, fy + 12, 8); text(c, String(i + 1), x + 0.5, fy + 12.5, { size: 8, color: i < n ? '#ffffff' : PAL.ink, outline: null }); } }
}
function updatePlay(dt) {
  const L = G.level, p = G.player;
  if (G.countdown > 0) {
    const before = Math.ceil(G.countdown / 0.6);
    G.countdown -= dt;
    const after = Math.ceil(G.countdown / 0.6);
    if (after !== before && after >= 1 && after <= 3) Sfx.tick();
    if (G.countdown <= 0) { G.goTimer = 0.6; Sfx.go(); }
    return;
  }
  if (G.hitstop > 0) { G.hitstop -= dt; return; }
  if (G.goTimer > 0) G.goTimer -= dt;
  suasana(dt);
  if (G.tutor && G.cam + PX > L.mulaX) {
    G.tutor = false; $('jump-hint').classList.remove('fade'); Sfx.phase();
    G.banner = { mission: 'LATIHAN TAMAT', title: 'JOM MULA!', sub: `Hantar ${TOTAL} balang kuih raya!`, t: 0, dur: 2.2 };
  }
  G.henti = G.tutor ? tutorHenti() : null;
  if (!G.tutor) G.time += dt;
  if (G.turboT > 0) G.turboT -= dt; if (G.slowT > 0) G.slowT -= dt;
  // jangan perlahankan pemain betul-betul sebelum jambatan patah, supaya masih boleh dilompat
  const gapNear = L.crossings.some((c) => c.broken && c.gap[1] > G.cam + PX && c.gap[0] < G.cam + PX + 130);
  const pace = G.slowT > 0 && !gapNear ? 1 - SLOW_K * (G.slowT / SLOW_T) : G.turboT > 0 ? 1 + TURBO_K : 1;
  if (!G.tutor) G.par += dt * pace;                                                       // masa sasaran = masa jika laju biasa sepanjang jalan
  G.speed = SPEED * (G.henti ? 0 : pace);
  G.cam += G.speed * dt;
  G.tod = todAt(G.cam);
  const ph = phaseOfTod(G.tod);
  if (ph !== G.phaseIdx) { G.phaseIdx = ph; G.banner = { mission: `MISI ${ph + 1}`, title: VIL().phases[ph].name, sub: VIL().phases[ph].sub, t: 0, dur: 2.4 }; Sfx.phase(); Sfx.setLevel(ph + 1); }
  updatePlayer(dt);
  updateObstacles(dt); updateGaps();
  // booster tamat / terlanggar: halangan bonus yang belum dilepasi hilang
  if (G.turboT <= 0) for (const o of L.obs) if (o.bonus && !o.off && !o.passed && !o.hit) { o.off = true; const sx = o.x - G.cam; if (sx < W) fx('puff', sx + o.w / 2, GY - 6, { col: 'dust', dur: 0.4, sc: 0.8 }); }
  // magnet: kuih biasa yang dekat terbang ke motor semasa booster
  for (const it of L.items) {
    if (it.taken || it.type !== 'kuih') continue; const sx = it.x - G.cam; if (sx > W) break; if (sx < -30) continue;
    const dx = PX + 22 - sx, dy = p.y - 18 - it.y, d = Math.hypot(dx, dy);
    if (!it.mag && G.turboT > 0 && p.splashT <= 0 && d < MAGNET_R) it.mag = true;
    if (it.mag) { const v = Math.min(d, 300 * dt); it.x += G.speed * dt + dx / (d || 1) * v; it.y += dy / (d || 1) * v; }
  }
  // item
  for (const it of L.items) {
    if (it.taken) continue; const sx = it.x - G.cam; if (sx > W + 10) break; if (sx < -20) continue;
    if (overlap(PX + 4, PX + 38, sx - 5, sx + 5) && it.y > p.y - 38 && it.y < p.y + 3) collect(it);
  }
  // tayar bergolek
  while (G.tayarIdx < L.tayar.length && L.tayar[G.tayarIdx].x <= G.cam) {
    if (!G.tayar) { G.tayar = { x: -34, warn: 0.95, hitT: 0, hit: false, passed: false }; Sfx.amaran('tayar', true); vibrate([60, 50, 60]); }
    G.tayarIdx++;
  }
  const gs = G.tayar;
  if (gs) {
    if (gs.warn > 0) gs.warn -= dt;
    else {
      gs.x += 110 * dt;
      if (gs.hitT > 0) gs.hitT += dt;
      if (!gs.hit && p.inv <= 0 && p.splashT <= 0 && overlap(gs.x + 6, gs.x + 23, PX + 13, PX + 30) && p.y > GY - 16) { gs.hit = true; gs.hitT = 0.01; Sfx.golek(); hurt('tayar', null); }
      if (!gs.passed && gs.x > PX + 30) { gs.passed = true; dodge(!gs.hit && p.inv <= 0, 'ELAK TAYAR!', PX + 40); }
      if (gs.x > W + 40) G.tayar = null;
    }
  }
  updateChasers(dt);
  checkFork();
  // kilat & hujan di Kampung B
  if (isLemang()) {
    const rk = rainK(); G.ltT = (G.ltT == null ? 4 : G.ltT) - dt;
    if (rk > 0.5 && G.ltT <= 0) { G.ltT = rr(5, 10); G.lightning = 0.8; setTimeout(() => Sfx.thunder(), 250); }
    if (!G.rainStopped && rk < 0.5) { G.rainStopped = true; popup('HUJAN DAH BERHENTI!', W / 2, 140, '#bfe6ff', 6, 1.6); Sfx.rain(false); }
  }
  if (G.antri > 0) { G.antri -= dt; const c = G.cam + PX + 20; if (L.houses.some((h) => h.state === 'pending' && c >= h.zone[0] && c <= h.zone[1])) deliver(); }
  // rumah terlepas
  for (const h of L.houses) {
    if (h.state !== 'pending') { if (h.thanks > 0) h.thanks -= dt; continue; }
    if (h.zone[0] > G.cam + W) break;
    if (G.cam + PX + 20 > h.zone[1]) {
      h.state = 'missed'; h.thanks = 1.2; G.processed++; G.combo = 0;
      Sfx.miss(); popup(h.kind === 'house' ? `TERLEPAS! No.${h.idx}` : `TERLEPAS! ${h.name}`, PX + 60, GY - 60, '#ff7b7b', 6, 1.1);
      updateHud(true);
    }
  }
  // bungkusan
  for (let i = G.packages.length - 1; i >= 0; i--) {
    const pk = G.packages[i]; pk.t += dt;
    if (pk.t >= pk.dur) { G.packages.splice(i, 1); fx('puff', pk.tx - G.cam, pk.ty, { col: 'smoke', dur: 0.45, sc: 0.7 }); burst(pk.tx - G.cam, pk.ty, 12, ['#ffd447', '#ffffff', '#ff5a8a'], { min: 20, max: 60, g: 40, life: 0.6 }); }
  }
  if (L.extended && G.processed >= TOTAL && G.cam + PX > L.lastHouseX + 200 && !G.packages.length) finish();
}

function update(dt) {
  G.anim += dt;
  Sfx.enjin(G.state === 'play' && !G.paused && G.countdown < 1.2, G.speed, !G.player.grounded);
  if (G.shake > 0) G.shake -= dt;
  if (G.flash > 0) G.flash -= dt;
  if (G.banner) { G.banner.t += dt; if (G.banner.t > G.banner.dur) G.banner = null; }
  for (let i = G.popups.length - 1; i >= 0; i--) { const p = G.popups[i]; p.life -= dt; p.y += p.vy * dt; p.vy *= 0.96; if (p.life <= 0) G.popups.splice(i, 1); }
  updateParticles(dt, G.confetti, 0);
  if (G.lightning > 0) G.lightning = Math.max(0, G.lightning - dt * 3);
  if (G.wipe > 0) G.wipe -= dt;
  const st = G.state;
  if (st === 'fork') {
    // simpang: dunia berhenti, kira detik 5 saat
    G.forkT -= dt;
    const n = Math.ceil(G.forkT);
    if (n !== G.forkTick && n >= 1) { G.forkTick = n; $('fork-count').textContent = String(n); Sfx.tick(); }
    if (G.forkT <= 0) { popup('MASA TAMAT! JALAN DIPILIH RAWAK', W / 2, 150, '#ffd447', 5, 1.8); chooseRoad(null); }
    updateHud(); return;
  }
  if (st === 'menu') {
    updateParticles(dt, G.particles, 0); updateFx(dt, 0);
    G.exT = (G.exT || 0) - dt; if (G.exT <= 0) { G.exT = 0.14; fx('puff', 24, GY - 6, { col: 'smoke', dur: 0.55, vx: -30, vy: -16, sc: 0.6 }); }
    return;
  }
  if (st === 'play') { updatePlay(dt); const sc = G.countdown > 0 || G.hitstop > 0 ? 0 : G.speed; updateParticles(dt, G.particles, sc); updateFx(dt, sc); updateJatuh(dt, sc); }
  else if (st === 'crashing') {
    const p = G.player; p.crashT += dt; if (p.splashT <= 0 && p.y < GY) { p.vy += GRAV * dt; p.y = Math.min(GY, p.y + p.vy * dt); p.grounded = p.y >= GY; } G.speed = Math.max(0, G.speed - 110 * dt); G.cam += G.speed * dt; p.wheelT += dt * G.speed / 10;
    updateParticles(dt, G.particles, G.speed); updateFx(dt, G.speed); updateJatuh(dt, G.speed);
    if (p.crashT > 1.3) showCrash();
  } else if (st === 'done') {
    G.speed = Math.max(0, G.speed - 90 * dt); G.cam += G.speed * dt; G.player.wheelT += dt * G.speed / 10; G.doneT += dt;
    updateParticles(dt, G.particles, G.speed); updateFx(dt, G.speed); updateJatuh(dt, G.speed);
  } else if (st === 'result' || st === 'crash') updateParticles(dt, G.particles, 0);
  updateHud();
}

// ============================================================
// UI
// ============================================================
const $ = (id) => document.getElementById(id);
const SCREENS = ['scr-menu', 'scr-fork', 'scr-pdpa', 'scr-howto', 'scr-hadiah', 'scr-koleksi', 'scr-kirim', 'scr-terima', 'scr-pause', 'scr-crash', 'scr-done', 'scr-result'];
function showScreens(...ids) { for (const s of SCREENS) $(s).hidden = !ids.includes(s); }
function setHud(on) { $('hud').hidden = !on; $('controls').hidden = !on; $('tapzone').hidden = !on; }

let hudCache = {};
function buildHearts() { const el = $('h-lives'); el.innerHTML = ''; for (let i = 0; i < 3; i++) { const s = document.createElement('span'); s.className = 'heart'; el.appendChild(s); } }
function updateHud(bump = false, gained = false) {
  if (!G.level) return;
  syncScore();
  const sc = G.score.toFixed(1), dl = String(G.delivered).padStart(2, '0') + '/' + TOTAL;
  if (hudCache.sc !== sc) { $('h-score').textContent = sc; hudCache.sc = sc; }
  if (hudCache.dl !== dl) { $('h-del').textContent = dl; hudCache.dl = dl; if (bump) { const e = $('h-del'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } }
  if (hudCache.lv !== G.lives) {
    const hs = $('h-lives').children;
    for (let i = 0; i < hs.length; i++) { hs[i].classList.toggle('lost', i >= G.lives); }
    if (gained && hs[G.lives - 1]) { hs[G.lives - 1].classList.remove('pop'); void hs[0].offsetWidth; hs[G.lives - 1].classList.add('pop'); }
    hudCache.lv = G.lives;
  }
  const prog = clamp(G.tod, 0, 1) * 100;
  const pr = prog.toFixed(1);
  if (hudCache.pr !== pr) { $('h-prog').style.width = pr + '%'; $('h-marker').style.left = pr + '%'; hudCache.pr = pr; }
  const ck = clockAt(G.tod); if (hudCache.ck !== ck) { $('h-clock').textContent = ck; hudCache.ck = ck; }
}

function soundLabel() { const t = Sfx.muted ? 'BUNYI: OFF' : 'BUNYI: ON'; $('btn-sound').textContent = t; $('btn-sound2').textContent = t; }
function playerLabel() {
  const b = $('btn-player');
  if (G.consent && G.playerName) { b.hidden = false; b.textContent = `Pemain: ${G.playerName} (tukar)`; } else b.hidden = true;
}

// ---------- pendaftaran (PDPA) ----------
function profileOk() {
  const p = G.profile || {};
  if (!G.consent || !G.playerName) return false;
  return CFG.negeri.includes(p.negeri) && CFG.umur.includes(p.umur);
}
// Nombor Malaysia: 012-345 6789 / +60 12-345 6789 -> +60123456789. Nombor luar negara mesti bermula dengan +.
function normPhone(v) {
  const raw = String(v || '').trim(); if (!raw) return '';
  let d = raw.replace(/[^0-9]/g, '');
  if (raw.startsWith('+') && !d.startsWith('60')) return d.length >= 8 && d.length <= 15 ? '+' + d : null;
  if (d.startsWith('60')) d = '0' + d.slice(2);
  return /^0\d{8,10}$/.test(d) ? '+60' + d.slice(1) : null;
}
function showPhone(p) { return p && p.startsWith('+60') ? '0' + p.slice(3) : (p || ''); }
function applyConfig() {
  for (const [id, list] of [['in-negeri', CFG.negeri], ['in-umur', CFG.umur]]) list.forEach((v) => $(id).add(new Option(v, v)));
  document.querySelectorAll('[data-cfg]').forEach((el) => { const v = CFG[el.dataset.cfg]; if (v) el.textContent = v; });
  const ct = CFG.contest || {}, on = !!ct.on; $('btn-hadiah').hidden = !on;
  if (on) {
    TIERS.forEach((t, i) => { const li = document.createElement('li'), b = document.createElement('b'), sp = document.createElement('span'); b.textContent = i === 0 ? `${t.min} BALANG KE ATAS` : `${t.min}-${TIERS[i - 1].min - 1} BALANG`; sp.textContent = t.prize; li.append(b, sp); $('prize-list').append(li); });
    const d = [ct.start, ct.end].filter(Boolean).join(' hingga '); $('prize-date').textContent = d ? 'Tempoh: ' + d : 'Tarikh pertandingan akan diumumkan';
  }
  document.querySelectorAll('.policy-local').forEach((el) => (el.hidden = Net.on));
}
let pdpaAsal = 'scr-menu', pdpaSiap = null;                                    // skrin asal & tindakan selepas borang diisi
function openPdpa(asal, siap) {
  pdpaAsal = typeof asal === 'string' ? asal : 'scr-menu'; pdpaSiap = siap || null;
  const p = G.profile || {};
  $('in-name').value = G.playerName; $('in-negeri').value = p.negeri || ''; $('in-umur').value = p.umur || '';
  $('in-agree').checked = G.consent; $('in-mkt').checked = !!p.mkt; $('in-phone').value = showPhone(p.phone);
  $('btn-continue').textContent = siap === startGame ? 'MULA MAIN' : 'SIMPAN';
  pdpaError(''); validatePdpa(); showScreens('scr-pdpa');
}
function mulaMain() { if (profileOk()) startGame(); else openPdpa('scr-menu', startGame); }
function pdpaError(msg, field) {
  const e = $('pdpa-err'); e.textContent = msg; e.hidden = !msg;
  for (const id of ['in-name', 'in-negeri', 'in-umur', 'in-phone']) $(id).classList.toggle('bad', id === field);
}
function submitPdpa() {
  const name = $('in-name').value.replace(/\s+/g, ' ').trim().slice(0, 24);
  const negeri = $('in-negeri').value, umur = $('in-umur').value;
  if (name.length < 2) return pdpaError('Sila isi nama (sekurang-kurangnya 2 huruf).', 'in-name');
  if (!negeri) return pdpaError('Sila pilih negeri.', 'in-negeri');
  if (!umur) return pdpaError('Sila pilih umur.', 'in-umur');
  const mkt = $('in-mkt').checked, phone = mkt ? normPhone($('in-phone').value) : '';     // telefon hanya disimpan jika pemain mahu promosi
  if (mkt && !phone) return pdpaError('No. telefon tidak sah. Contoh: 012-345 6789', 'in-phone');
  pdpaError('');
  G.playerName = name; G.consent = true; G.profile = { negeri, umur, mkt, phone };
  store.set('vrtb_name', name); store.set('vrtb_consent', CFG.policyVersion); store.set('vrtb_profile', G.profile);
  Net.send('player', { name, negeri, umur, consent: true, marketing: mkt, phone, policy: CFG.policyVersion });
  for (const g of store.get('vrtb_tunggu', [])) Net.send('game', { ...g, name });       // permainan sebelum daftar dihantar selepas pemain setuju
  store.set('vrtb_tunggu', []);
  playerLabel(); showScreens(pdpaAsal); if (pdpaSiap) pdpaSiap();
}

// ---------- rekod permainan ----------
function recordGame(result) {
  if (G.recorded || !G.level) return Promise.resolve(false);
  G.recorded = true; syncScore();
  G.bestLama = FRAME ? 0 : store.get('vrtb_best', 0);
  if (G.delivered > store.get('vrtb_best', 0)) store.set('vrtb_best', G.delivered);
  const won = tierOf(G.delivered), have = store.get('vrtb_menang', []); if (won && !have.includes(won.no)) store.set('vrtb_menang', have.concat(won.no).sort());
  const rec = {
    name: G.playerName, result, score: G.score, delivered: G.delivered, total: TOTAL,
    time: time1(G.time), avoided: G.avoided, faced: G.faced, kuih: G.kuih, combo: G.bestCombo, lives: G.lives, route: G.route || '', seed: G.level.seed,
  };
  if (profileOk()) return Net.send('game', rec);
  if (Net.on) { const q = store.get('vrtb_tunggu', []).concat(rec); store.set('vrtb_tunggu', q.length > 20 ? q.sort((a, b) => b.delivered - a.delivered).slice(0, 20) : q); }   // belum setuju PDPA: simpan dalam peranti sahaja
  return Promise.resolve(false);
}

// ---------- voucher ikut bilangan balang dihantar ----------
const TIERS = (CFG.contest && CFG.contest.on && CFG.contest.tiers) || [];             // [{ no, min, max, prize }], terbaik dahulu
const tierOf = (n) => TIERS.find((t) => n >= t.min) || null;
const CLAIM_ERR = { talian: 'Talian terputus. Cuba lagi sebentar.', habis: 'Maaf, voucher ini sudah habis ditebus.', tamat: 'Pertandingan belum bermula atau sudah tamat.', layak: 'Rekod belum layak. Cuba lagi sebentar.', sibuk: 'Ramai sedang menebus. Cuba lagi sebentar.' };
// satu permainan = satu voucher ikut bilangan balang; setiap voucher boleh ditebus sekali oleh setiap pemain
function voucherCard(el, t, n) {
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); e.className = cls; e.textContent = txt; el.append(e); return e; };
  const got = FRAME ? null : store.get('vrtb_kod', {})[t.no];
  if (got) {
    mk('h3', 'sub-title', t.prize.toUpperCase()); mk('p', 'v-code', got);
    const b = mk('button', 'btn btn-blue', 'SALIN KOD'); b.type = 'button';
    b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(got); toast('Kod disalin!'); } catch (e) { toast('Tekan lama pada kod untuk salin.'); } });
    return;
  }
  mk('h3', 'sub-title', n ? `TAHNIAH! ${n} BALANG` : 'BELUM DITEBUS');
  const b = mk('button', 'btn btn-gold', 'TEBUS VOUCHER ' + t.no); b.type = 'button';
  const up = TIERS[TIERS.indexOf(t) - 1], d = up && n ? up.min - n : 0;
  const note = mk('p', d ? 'v-lagi' : 'v-note', d ? `${d} balang ${d <= 5 ? 'je ' : ''}lagi untuk Voucher ${up.no}!` : 'Setiap voucher boleh ditebus sekali.');
  const tebus = async () => {
    if (!Net.on) { note.textContent = 'Mod pratonton: kod sebenar keluar selepas game diterbitkan.'; return; }
    b.disabled = true; note.textContent = 'Menyemak...';
    const j = await Net.claim(t.no);
    if (j && j.ok && j.code) { store.set('vrtb_kod', { ...store.get('vrtb_kod', {}), [t.no]: String(j.code) }); Sfx.life(); el.replaceChildren(); voucherCard(el, t, n); }
    else { b.disabled = false; note.textContent = CLAIM_ERR[j && j.error] || CLAIM_ERR.talian; }
  };
  b.addEventListener('click', () => { if (profileOk()) tebus(); else openPdpa(SCREENS.find((q) => !$(q).hidden), tebus); });
}
function renderVoucher(el, n) {
  const t = tierOf(n); el.replaceChildren(); el.hidden = !TIERS.length; el.classList.toggle('win', !!t);
  if (t) { voucherCard(el, t, n); return; }
  if (!TIERS.length) return;
  const last = TIERS[TIERS.length - 1], d = last.min - n, h = document.createElement('h3'), p = document.createElement('p'), bar = document.createElement('div'), isi = document.createElement('i');
  h.className = 'sub-title'; h.textContent = d <= 5 ? 'ALAA, SIKIT JE LAGI!' : 'JOM CUBA LAGI!'; p.textContent = `${d} balang ${d <= 5 ? 'je ' : ''}lagi untuk Voucher ${last.no}`;
  bar.className = 'v-bar'; isi.style.width = n / last.min * 100 + '%'; bar.append(isi); el.append(h, bar, p);
}
function renderMyVouchers() {                                              // skrin MENANG VOUCHER: semua yang sudah dimenangi
  const box = $('v-menu'), won = store.get('vrtb_menang', []); box.replaceChildren();
  TIERS.filter((t) => won.includes(t.no)).forEach((t) => { const d = document.createElement('div'); d.className = 'voucher subpanel win'; voucherCard(d, t, 0); box.append(d); });
  box.hidden = !box.children.length;
}

function enterMenu() {
  Sfx.setTense(false); Sfx.rain(false); Sfx.play('menu');
  G.state = 'menu'; G.paused = false; G.todForced = null; G.tod = QS.get('m') === 'malam' ? 0.9 : 0.7; G.village = 'ketupat'; G.chaser = null; G.lightning = 0; G.wipe = 0; G.jatuh.length = 0; G.tutor = false; G.henti = null;
  G.level = buildLevel(4242, true); G.cam = 0; G.player = newPlayer(); G.tayar = null;
  G.particles.length = 0; G.popups.length = 0; G.confetti.length = 0; G.fx.length = 0; G.banner = null;
  if (CABAR) $('tagline').textContent = `${HADIAH.dari} dah hantar ${CABAR} balang. Jom cuba!`;
  setHud(false); showScreens('scr-menu'); playerLabel(); soundLabel();
}

function startGame(seed) {
  Sfx.init(); Sfx.rain(false);
  G.village = 'shared'; G.route = null;
  const sd = seed != null ? seed : ((GILA ? CFG.courseSeedGila : CFG.courseSeed) || (Date.now() & 0x7fffffff));
  G.tot = courseTotals(sd); G.level = buildLevel(sd);
  G.chaser = null; G.chaserIdx = 0; G.lightning = 0; G.wipe = 0; G.rainStopped = false; G.ltT = null; 
  G.jatuh.length = 0; G.tutor = !FRAME; G.henti = null; G.tapT = -9; G.antri = 0;
  Object.assign(G, { state: 'play', cam: 0, speed: SPEED, tod: 0, todForced: null, score: 0, delivered: 0, processed: 0, lives: 3, combo: 0, bestCombo: 0, kuih: 0, time: 0, perfects: 0, tayar: null, phaseIdx: 0, banner: null, countdown: 2.1, goTimer: 0, paused: false, jumps: 0, tayarIdx: 0, avoided: 0, faced: 0, par: 0, turboT: 0, slowT: 0, recorded: false });
  G.player = newPlayer(); G.fx.length = 0; G.hitstop = 0; G.particles.length = 0; G.popups.length = 0; G.packages.length = 0; G.confetti.length = 0;
  hudCache = {}; buildHearts(); updateHud();
  $('jump-hint').classList.toggle('fade', G.tutor);
  showScreens(); setHud(true);
  Sfx.tense = false; Sfx.stopMusic(); Sfx.songPos = 0; Sfx.play('play', 1);
}

// ---------- gelaran lawak ikut bilangan balang + kad untuk dikongsi ----------
const GELARAN = [                                                                     // terbaik dahulu
  { min: 20, t: 'CUCU KESAYANGAN TOK (RASMI)', o: 'Yang lain jangan jeles ya.' },
  { min: 17, t: 'LAGI LAJU DARI GOSIP GROUP FAMILY', o: 'Cepatnya! Tok belum sempat pakai bedak!' },
  { min: 13, t: 'RIDER KESAYANGAN SATU TAMAN', o: 'Masuk dulu! Rendang ada, lemang ada!' },
  { min: 10, t: 'CALON MENANTU MAK CIK KIAH', o: 'Kerja kat mana? Dah ada yang punya?' },
  { min: 7, t: 'GPS PUN SURUH PATAH BALIK', o: 'Sesat sampai mana tadi, cu?' },
  { min: 4, t: 'KUIH SAMPAI, TINGGAL SERBUK', o: 'Ni kuih tart ke tepung gomak?' },
  { min: 0, t: 'OTW! (BARU NAK MANDI)', o: 'Kata on the way dari pukul 8 tadi!' },
];
const gelaranOf = (n) => GELARAN.find((g) => n >= g.min);
const KUIH = [{ n: 'semperit', p: 'sebalang semperit' }, { n: 'tart nenas', p: 'sebalang tart nenas' }, { n: 'kuih bangkit', p: 'sebalang kuih bangkit' }, { n: 'kek lapis', p: 'sebalang kek lapis' }];   // sama susunan dengan S.kuih
const UCAPAN = ['Selamat Hari Raya! Maaf zahir dan batin.', 'Tak dapat balik kampung, kuih je yang sampai.', 'Duit raya dah habis. Kuih ada lagi!', 'Jemput makan. Balang tolong pulangkan ya.'];
const bersihNama = (v) => String(v || '').replace(/[^\p{L}\p{M}0-9 .'@-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const HADIAH = (() => {                                                               // #kirim=1.2&dari=Siti&k=22 (selepas #, jadi nama tidak dihantar ke pelayan)
  const q = new URLSearchParams(location.hash.slice(1)), m = /^([0-3])\.([0-3])$/.exec(q.get('kirim') || ''); if (!m) return null;
  return { kuih: +m[1], ucapan: +m[2], dari: bersihNama(q.get('dari')) || 'Kawan awak', k: clamp(parseInt(q.get('k'), 10) || 0, 0, TOTAL) };
})();
const CABAR = HADIAH ? HADIAH.k : 0;                                                  // bilangan balang pengirim
const KAD = [                                                                         // 4 kad koleksi: terbuka secara terkumpul ikut rekod terbaik
  { min: 4, t: 'KUIH SAMPAI, TINGGAL SERBUK', w: ['#ffb870', '#ff8a5a'], g: (r, im, c) => { im(S.kuih[0], 8, 32, 11, 10); im(S.kuih[1], 62, 34, 11, 10); r(20, 18, 40, 27, PAL.ink); r(21, 19, 38, 25, '#d8eef6'); for (let k = 0; k < 26; k++) r(22 + hash(k * 3) * 17 + 17, 32 + Math.abs(hash(k * 7)) * 10, 2, 1, k % 2 ? '#d99a4a' : '#f2cf86'); r(24, 21, 2, 17, '#ffffff'); r(29, 25, 22, 9, '#ffffff'); drawLogo(c, 30, 27, 20); r(44, 19, 1, 5, PAL.ink); r(45, 23, 1, 4, PAL.ink); r(43, 26, 1, 5, PAL.ink); c.save(); c.translate(60, 12); c.rotate(0.5); r(-10, -3, 20, 6, PAL.ink); r(-9, -2, 18, 4, '#d9a030'); c.restore(); } },
  { min: 7, t: 'GPS PUN SURUH PATAH BALIK', w: ['#7ac8f0', '#4a86d8'], g: (r, im) => { im(S.simpang, 0, 1, 36, 51); r(42, 4, 27, 45, PAL.ink); r(44, 7, 23, 38, '#e8f4e0'); r(44, 18, 23, 4, '#ffffff'); r(52, 7, 4, 38, '#ffffff'); r(61, 7, 6, 11, '#a8dc90'); r(44, 24, 8, 21, '#a8dc90'); r(53, 28, 2, 14, '#e3141f'); r(53, 28, 9, 2, '#e3141f'); r(60, 28, 2, 9, '#e3141f'); r(58, 36, 6, 2, '#e3141f'); r(59, 38, 4, 1, '#e3141f'); r(60, 39, 2, 1, '#e3141f'); r(48, 10, 5, 5, '#e3141f'); r(50, 12, 1, 1, '#ffffff'); r(49, 15, 3, 2, '#e3141f'); r(53, 46, 5, 1, '#5a5468'); } },
  { min: 10, t: 'CALON MENANTU MAK CIK KIAH', w: ['#ffc0d8', '#ff7aa8'], g: (r, im) => { im(S.vespa[0], -4, 8, 50, 44); im(wargaOf('Mak Cik Kiah')[1], 48, 8, 31, 44); const hati = (x, y, k) => { r(x, y, k, k, '#e3141f'); r(x + k * 2, y, k, k, '#e3141f'); r(x - k, y + k, k * 5, k, '#e3141f'); r(x, y + k * 2, k * 3, k, '#e3141f'); r(x + k, y + k * 3, k, k, '#e3141f'); }; hati(38, 5, 2); hati(48, 1, 1); hati(31, 2, 1); } },
  { min: 13, t: 'RIDER KESAYANGAN SATU TAMAN', w: ['#ffe890', '#ffb020'], g: (r, im, c) => { c.fillStyle = 'rgba(255,255,255,0.45)'; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; c.beginPath(); c.moveTo(40, 26); c.lineTo(40 + Math.cos(a) * 70, 26 + Math.sin(a) * 70); c.lineTo(40 + Math.cos(a + 0.3) * 70, 26 + Math.sin(a + 0.3) * 70); c.fill(); } im(wargaOf('Pak Abu')[1], 0, 24, 20, 28); im(wargaOf('Cik Siti')[1], 62, 24, 20, 28); im(S.vespa[0], 14, 8, 50, 44); r(32, 3, 12, 3, '#d99a10'); for (const x of [32, 37, 42]) r(x, 0, 2, 4, '#ffd447'); r(32, 4, 12, 1, '#fff0a0'); } },
];
const kadTerbuka = (n) => KAD.filter((k) => n >= k.min).length;
function lukisKad(cv, i, buka) {
  const k = KAD[i]; cv.width = 80 * 4; cv.height = 52 * 4; const c = cv.getContext('2d'); c.scale(4, 4); c.imageSmoothingEnabled = false;
  const r = (x, y, w, h, q) => { c.fillStyle = q; c.fillRect(Math.round(x), Math.round(y), w, h); }, im = (sp, x, y, w, h) => c.drawImage(sp, x, y, w, h);
  if (!buka) { r(0, 0, 80, 52, '#8f8a78'); for (let y = 0; y < 52; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < 80; x += 8) r(x, y, 4, 4, '#9c9786'); r(31, 22, 18, 15, PAL.ink); r(32, 23, 16, 13, '#d8d2be'); r(34, 14, 3, 9, PAL.ink); r(43, 14, 3, 9, PAL.ink); r(36, 12, 8, 3, PAL.ink); r(39, 27, 2, 5, PAL.ink); return; }
  const g = c.createLinearGradient(0, 0, 0, 52); g.addColorStop(0, k.w[0]); g.addColorStop(1, k.w[1]); c.fillStyle = g; c.fillRect(0, 0, 80, 52); r(0, 47, 80, 5, 'rgba(60,30,20,0.25)'); k.g(r, im, c);
}
function lukisKoleksi(best = store.get('vrtb_best', 0)) {
  const el = $('koleksi-list'), n = kadTerbuka(best); el.replaceChildren(); $('koleksi-sub').textContent = n >= KAD.length ? 'Lengkap! Tok bangga dengan awak.' : `${n} daripada ${KAD.length} kad. ${KAD[n].min - best} balang lagi untuk kad seterusnya!`;
  KAD.forEach((k, i) => { const li = document.createElement('li'), cv = document.createElement('canvas'), b = document.createElement('b'), sp = document.createElement('span'), ada = i < n; li.className = ada ? 'ada' : ''; lukisKad(cv, i, ada); b.textContent = ada ? k.t : '? ? ?'; sp.textContent = `${k.min} balang`; li.append(cv, b, sp); el.append(li); });
}
function lukisBalang(cv, kuih, buka, t = 1) {                                          // balang hadiah besar; t = 0..1 ketika kuih melompat keluar
  cv.width = 84 * 5; cv.height = 92 * 5; const c = cv.getContext('2d'), s = S.kuih[kuih], r = (x, y, w, h, q) => { c.fillStyle = q; c.fillRect(x, y, w, h); }; c.scale(5, 5); c.imageSmoothingEnabled = false;
  r(18, 34, 48, 54, PAL.ink); r(16, 38, 52, 46, PAL.ink); r(19, 35, 46, 52, '#cfeaf4'); r(17, 39, 50, 44, '#cfeaf4'); r(20, 40, 44, 44, '#eaf8fc');
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (!buka || y < 3) c.drawImage(s, 20 + x * 11 + (y % 2 ? 0 : -1), 74 - y * 11, 11, 10);
  r(21, 40, 3, 34, '#ffffff'); r(16, 54, 52, 18, PAL.ink); r(17, 55, 50, 16, '#ffffff'); r(17, 55, 50, 1, RAYA.red); r(17, 70, 50, 1, RAYA.red); drawLogo(c, 20, 59, 44);
  if (!buka) { r(20, 22, 44, 13, PAL.ink); r(21, 23, 42, 11, RAYA.red); r(21, 23, 42, 3, RAYA.redH); r(39, 20, 6, 15, '#ffd447'); for (const d of [-1, 1]) { r(42 + d * 9 - 7, 9, 14, 12, PAL.ink); r(42 + d * 9 - 6, 10, 12, 10, '#ffd447'); r(42 + d * 9 - 3, 13, 6, 4, '#c8862a'); } r(38, 13, 8, 9, PAL.ink); r(39, 14, 6, 7, '#ffe890'); return; }
  c.save(); c.translate(74, 82); c.rotate(0.5); r(-3, -20, 9, 26, PAL.ink); r(-2, -19, 7, 24, RAYA.red); c.restore();
  [[12, 20], [30, 6], [50, 8], [66, 22], [40, 22]].forEach(([x, y], i) => c.drawImage(s, Math.round(lerp(36, x, t)), Math.round(lerp(36, y, t) - Math.sin(t * Math.PI) * 8), 13, 12)); if (t >= 1) for (const [x, y] of [[6, 10], [24, 24], [62, 4], [78, 14], [44, 0]]) { r(x, y - 1, 1, 3, '#ffd447'); r(x - 1, y, 3, 1, '#ffd447'); }
}
const kirim = { kuih: 1, ucapan: 0 };
let kirimAsal = 'scr-menu';
function bukaKirim() {
  kirimAsal = SCREENS.find((q) => !$(q).hidden) || 'scr-menu'; const balas = HADIAH && HADIAH.dari !== 'Kawan awak';
  $('kirim-title').textContent = balas ? 'BALAS KUIH' : 'KIRIM KUIH'; $('kirim-sub').textContent = balas ? `Balas kuih ${HADIAH.dari}, atau kirim kepada sesiapa.` : 'Hantar sebalang kuih raya kepada orang yang awak ingat.';
  if (!$('in-dari').value) $('in-dari').value = bersihNama(G.playerName) || store.get('vrtb_dari', ''); lukisKirim(); showScreens('scr-kirim');
}
function lukisKirim() {
  lukisBalang($('kirim-cv'), kirim.kuih, false);
  $('kirim-kuih').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === kirim.kuih)); $('kirim-ucapan').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === kirim.ucapan));
}
function binaKirim() {
  KUIH.forEach((k, i) => { const b = document.createElement('button'), im = document.createElement('img'), sp = document.createElement('span'); b.type = 'button'; im.src = S.kuih[i].toDataURL(); im.alt = ''; sp.textContent = k.n; b.append(im, sp); b.addEventListener('click', () => { kirim.kuih = i; lukisKirim(); }); $('kirim-kuih').append(b); });
  UCAPAN.forEach((u, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = u; b.addEventListener('click', () => { kirim.ucapan = i; lukisKirim(); }); $('kirim-ucapan').append(b); });
}
function bukaTerima() {
  $('terima-dari').textContent = `${HADIAH.dari} kirim ${KUIH[HADIAH.kuih].p} untuk awak!`; $('terima-ucapan').hidden = true; $('terima-btns').hidden = true; $('terima-tap').hidden = false;
  lukisBalang($('terima-cv'), HADIAH.kuih, false); showScreens('scr-terima');
}
function bukaBalang() {
  if ($('terima-tap').hidden) return; $('terima-tap').hidden = true; Sfx.init(); vibrate(40);
  if (Sfx.ctx) { const t = Sfx.at(); [0, 0.18, 0.27, 0.45, 0.63, 0.72, 0.9].forEach((d, i) => Sfx.kompang(t + d, 0.5, i % 3 === 0, Sfx.master)); } Sfx.jar();
  $('terima-ucapan').textContent = `"${UCAPAN[HADIAH.ucapan]}"`; $('terima-ucapan').hidden = false; $('terima-btns').hidden = false;
  if (FRAME) { lukisBalang($('terima-cv'), HADIAH.kuih, true); return; }
  const t0 = performance.now(), langkah = (n) => { const t = clamp((n - t0) / 450, 0, 1); lukisBalang($('terima-cv'), HADIAH.kuih, true, t); if (t < 1) requestAnimationFrame(langkah); }; requestAnimationFrame(langkah);
}
function wrapText(c, str, max, font) { c.font = font; const out = []; let l = ''; for (const w of str.split(' ')) { const q = l ? l + ' ' + w : w; if (l && c.measureText(q).width > max) { out.push(l); l = w; } else l = q; } out.push(l); return out; }
function drawKad(n) {                                                                 // kad 1080x1920 untuk Story / WhatsApp
  const cv = document.createElement('canvas'), k = 5, g = gelaranOf(n), low = n < 7; cv.width = W * k; cv.height = H * k;
  const c = cv.getContext('2d'); c.scale(k, k); c.imageSmoothingEnabled = false;
  const bg = c.createLinearGradient(0, 0, 0, 262); (n >= 17 ? ['#101a4a', '#5a3a90', '#e8789a'] : n >= 10 ? ['#ee8f3c', '#f7bd5a', '#ffe6a6'] : ['#3f9be8', '#7cc4f5', '#d8f2ff']).forEach((q, i) => bg.addColorStop(i / 2, q)); c.fillStyle = bg; c.fillRect(0, 0, W, 264);
  for (let i = 0; i < 9; i++) { const x = 12 + i * 24, y = 5 + (i % 2 ? 0 : 5); c.fillStyle = PAL.ink; c.fillRect(x + 7, 0, 1, y + 3); c.drawImage(S.ketupat, x, y - 2); }                // tali ketupat
  c.fillStyle = PAL.ink; c.fillRect(45, 29, 126, 37); c.fillStyle = '#ffffff'; c.fillRect(46, 30, 124, 35); c.fillStyle = '#ffd447'; c.fillRect(48, 32, 120, 1); c.fillRect(48, 62, 120, 1); drawLogo(c, 60, 38.6, 96);
  text(c, 'SAYA DAH HANTAR', W / 2, 77, { size: 8 });
  text(c, String(n), W / 2, 109, { size: 38, grad: ['#fff3b0', '#ffd447', '#f29a1e'], shadow: PAL.ink, ow: 7 });
  text(c, 'BALANG KUIH RAYA', W / 2, 138, { size: 8 });
  c.fillStyle = '#5d9e5e'; for (let x = 0; x < W; x++) c.fillRect(x, 214 - Math.round(8 + 6 * Math.sin(x / 21) + 3 * Math.sin(x / 8)), 1, 40);
  c.drawImage(S.palm, -8, 136, 58, 108); c.drawImage(S.palm, 172, 146, 52, 98);
  c.fillStyle = PAL.grass; c.fillRect(0, 226, W, 40); c.fillStyle = PAL.road; c.fillRect(0, 236, W, 24); c.fillStyle = PAL.roadLine; for (let x = 4; x < W; x += 30) c.fillRect(x, 248, 14, 1);
  if (low) { c.drawImage(S.vespaBare, 4, 176, 75, 66); drawBoxLogo(c, 5.5, 186.5, 1.5); c.drawImage(S.ratap[0], 84, 178, 66, 72); drawTangis(c, 116, 196); drawBalangTumpah(c, 150, 252, 1.6); }
  else { c.drawImage(S.vespa[0], 54, 160, 100, 88); drawBoxLogo(c, 56, 174, 2); }
  for (const [x, y, q] of low ? [] : [[164, 240, 0]]) c.drawImage(S.kuih[q], x, y); if (!low) c.drawImage(S.jar, 172, 232);
  c.fillStyle = PAL.ink; c.fillRect(0, 260, W, 124); c.fillStyle = RAYA.red; c.fillRect(0, 262, W, 122);                                                          // panel gelaran
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 264; y < H; y += 10) for (let x = (y / 10) % 2 > 1 ? 5 : 0; x < W; x += 10) c.fillRect(x, y, 4, 4);
  let sz = 12, ls; do { ls = wrapText(c, g.t, 196, `${sz}px ${FONT_PIX}`); sz -= 0.5; } while (ls.length > 2 || ls.some((l) => c.measureText(l).width > 198)); sz += 0.5;
  ls.forEach((l, i) => text(c, l, W / 2, (ls.length > 1 ? 276 : 283) + i * 15, { size: sz, grad: ['#fff3b0', '#ffd447'], shadow: PAL.ink, ow: 4 }));
  c.drawImage(S.opah[0], 10, 306, 32, 54); c.fillStyle = PAL.ink; c.fillRect(49, 307, 158, 38); c.fillRect(44, 322, 6, 5); c.fillStyle = '#fff8ea'; c.fillRect(50, 308, 156, 36); c.fillRect(46, 323, 5, 3);
  text(c, 'TOK:', 55, 315, { size: 5, color: RAYA.redS, outline: null, align: 'left' });
  const q = wrapText(c, '"' + g.o + '"', 146, `8.5px ${FONT_BODY}`); q.forEach((l, i) => text(c, l, 55, (q.length > 1 ? 325 : 330) + i * 10, { size: 8.5, font: FONT_BODY, color: PAL.ink, outline: null, align: 'left' }));
  text(c, 'Awak boleh hantar berapa balang?', W / 2 + 14, 356, { size: 8, font: FONT_BODY, color: '#ffffff', outline: null }); text(c, 'VESPA RAYA THE BAKER', W / 2 + 14, 369, { size: 6, color: '#ffd447' });
  return cv;
}
function linkMain(ekor = '') { return /^http/.test(location.protocol) ? location.origin + location.pathname + ekor : ''; }
function hantarKirim() {
  const dari = bersihNama($('in-dari').value); if (dari.length < 2) { $('kirim-err').hidden = false; $('in-dari').focus(); return; }
  $('kirim-err').hidden = true; store.set('vrtb_dari', dari);
  const q = new URLSearchParams({ kirim: kirim.kuih + '.' + kirim.ucapan, dari }), best = store.get('vrtb_best', 0); if (best) q.set('k', best);
  const ayat = ['Salam Raya! 🌙', `Saya kirim ${KUIH[kirim.kuih].p} untuk awak.`, 'Jemput buka balangnya di sini:', linkMain('#' + q.toString())].join('\n');
  window.open('https://wa.me/?text=' + encodeURIComponent(ayat), '_blank', 'noopener');
}
const fonKad = () => Promise.all([document.fonts.load(`12px ${FONT_PIX}`), document.fonts.load(`12px ${FONT_BODY}`)]).catch(() => {});
async function kongsiKad() {
  await fonKad();
  const blob = await new Promise((r) => drawKad(G.delivered).toBlob(r, 'image/png')), file = new File([blob], 'vespa-raya-the-baker.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: ['Salam Raya! 🌙', `Saya dah hantar ${G.delivered} balang kuih raya. Jemput cuba Vespa Raya The Baker!`, linkMain()].filter(Boolean).join('\n') }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Kad disimpan. Boleh letak di Story!');
}
function isiGelaran(id) {
  const n1 = kadTerbuka(Math.max(G.delivered, G.bestLama || 0)), baru = n1 - kadTerbuka(G.bestLama || 0), g = gelaranOf(G.delivered), el = $(id), k = el.querySelector('.g-k'); k.hidden = !baru; k.textContent = `${baru} kad baharu! Koleksi ${n1}/${KAD.length}`; el.querySelector('.g-t').textContent = g.t; el.querySelector('.g-o').textContent = `Tok: "${g.o}"`; }

function showCrash() {
  G.state = 'crash'; setHud(false); showScreens('scr-crash'); Sfx.rain(false); recordGame('gagal');
  setTimeout(() => { if (G.state === 'crash') Sfx.play('dizzy'); }, 3500);
  $('crash-sub').textContent = `${G.delivered} BALANG SAMPAI`; isiGelaran('g-crash');
  renderVoucher($('v-crash'), G.delivered);
}

function showResult(sample) {
  G.state = 'result'; setHud(false); showScreens('scr-result');
  if (!sample) Sfx.play('menu');
  $('r-del').textContent = G.delivered; isiGelaran('g-result');
  $('r-score').textContent = G.score.toFixed(1) + '/100';
  renderVoucher($('v-result'), G.delivered);
}

function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 1800); }

function pause(on) {
  if (G.state !== 'play') return;
  G.paused = on; showScreens(on ? 'scr-pause' : null); if (on) Sfx.enjin(false);
  if (on) Sfx.stopMusic(); else { Sfx.stopMusic(); Sfx.play('play'); }
}

function validatePdpa() {
  $('mkt-box').hidden = !$('in-mkt').checked;
  let ok = $('in-agree').checked && $('in-name').value.trim().length >= 2;
  if (!$('in-negeri').value || !$('in-umur').value) ok = false;
  if ($('in-mkt').checked && !$('in-phone').value.trim()) ok = false;
  $('btn-continue').disabled = !ok;
}

function bindUI() {
  // lompat: tekan mana-mana bahagian skrin
  const jumpDown = (e) => {
    if (G.state !== 'play' || G.paused) return;
    if (e && e.target.closest('button')) return;
    e && e.preventDefault();
    tap();
  };
  const jumpUp = () => { G.player.holding = false; };
  $('tapzone').addEventListener('pointerdown', jumpDown);
  $('controls').addEventListener('pointerdown', jumpDown);
  $('hud').addEventListener('pointerdown', jumpDown);
  window.addEventListener('pointerup', jumpUp); window.addEventListener('pointercancel', jumpUp);
  window.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key;
    if (G.state === 'play' && !G.paused) {
      if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'z' || k === 'Z') { e.preventDefault(); if (!e.repeat) tap(); }
      else if (k === 'Enter' || k === 'ArrowRight' || k === 'ArrowDown' || k === 'd' || k === 'D' || k === 'x' || k === 'X') { e.preventDefault(); if (!e.repeat) deliver(); }
    }
    if ((k === 'p' || k === 'P' || k === 'Escape') && G.state === 'play') { e.preventDefault(); pause(!G.paused); }
    if (G.state === 'fork') { if (k === 'ArrowUp' || k === 'a' || k === 'A' || k === 'w' || k === 'W') { e.preventDefault(); chooseRoad('ketupat'); } else if (k === 'ArrowRight' || k === 'b' || k === 'B') { e.preventDefault(); chooseRoad('lemang'); } else if (k === 'ArrowDown' || k === 'c' || k === 'C' || k === 's' || k === 'S') { e.preventDefault(); chooseRoad('bandar'); } }
    if (G.state === 'done' && (k === ' ' || k === 'Enter')) { e.preventDefault(); if (G.doneT > 0.8) showResult(); }
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === 'z' || e.key === 'Z') G.player.holding = false; });

  const unlock = () => { Sfx.init(); if (G.state === 'menu' && !Sfx.musicOn) Sfx.play('menu'); };
  window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
  $('btn-start').addEventListener('click', () => {
    Sfx.init();
    mulaMain();                                                              // isi maklumat dahulu (sekali sahaja), kemudian terus main
  });
  $('btn-player').addEventListener('click', () => openPdpa());
  $('in-agree').addEventListener('change', validatePdpa);
  $('in-mkt').addEventListener('change', () => { pdpaError(''); validatePdpa(); if ($('in-mkt').checked) $('in-phone').focus(); });
  for (const id of ['in-name', 'in-negeri', 'in-umur', 'in-phone']) $(id).addEventListener('input', () => { validatePdpa(); if ($(id).classList.contains('bad')) pdpaError(''); });
  $('pdpa-form').addEventListener('submit', (e) => {
    e.preventDefault(); if ($('btn-continue').disabled) return;
    submitPdpa();
  });
  $('btn-pdpa-back').addEventListener('click', () => showScreens(pdpaAsal));
  for (const [id, v] of [['btn-fork-a', 'ketupat'], ['btn-fork-b', 'lemang'], ['btn-fork-c', 'bandar']]) $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); chooseRoad(v); });
  $('btn-hadiah').addEventListener('click', () => { renderMyVouchers(); showScreens('scr-hadiah'); });
  $('btn-hadiah-close').addEventListener('click', () => showScreens('scr-menu'));
  $('btn-howto').addEventListener('click', () => showScreens('scr-howto'));
  $('btn-howto-close').addEventListener('click', () => showScreens('scr-menu'));
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button'); if (b && G.state !== 'play') Sfx.klik(); });
  const toggleSound = () => { Sfx.init(); Sfx.setMuted(!Sfx.muted); soundLabel(); };
  $('btn-sound').addEventListener('click', toggleSound);
  $('btn-sound2').addEventListener('click', toggleSound);
  $('btn-pause').addEventListener('click', (e) => { e.stopPropagation(); pause(true); });
  $('btn-pause').addEventListener('pointerdown', (e) => e.stopPropagation());
  $('btn-resume').addEventListener('click', () => pause(false));
  $('btn-quit').addEventListener('click', () => { if (G.state === 'play') recordGame('berhenti'); enterMenu(); });
  $('btn-retry').addEventListener('click', () => startGame());
  $('btn-crash-menu').addEventListener('click', () => enterMenu());
  $('btn-crash-x').addEventListener('click', () => enterMenu());
  $('scr-done').addEventListener('pointerdown', () => { if (G.doneT > 0.8) showResult(); });
  $('btn-again').addEventListener('click', () => startGame());
  for (const id of ['btn-share', 'btn-crash-share']) $(id).addEventListener('click', kongsiKad);
  for (const id of ['btn-ajak', 'btn-crash-ajak', 'btn-kirim']) $(id).addEventListener('click', bukaKirim);
  $('btn-kirim-ok').addEventListener('click', hantarKirim); $('btn-kirim-back').addEventListener('click', () => showScreens(kirimAsal));
  $('btn-koleksi').addEventListener('click', () => { lukisKoleksi(); showScreens('scr-koleksi'); }); $('btn-koleksi-close').addEventListener('click', () => showScreens('scr-menu'));
  $('terima-tap').addEventListener('click', bukaBalang); $('terima-cv').addEventListener('click', bukaBalang);
  $('btn-balas').addEventListener('click', () => { Sfx.init(); mulaMain(); }); $('btn-terima-menu').addEventListener('click', () => showScreens('scr-menu'));
  $('btn-result-menu').addEventListener('click', () => enterMenu());
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play' && !G.paused) pause(true); });
  window.addEventListener('resize', resize);
}

// ============================================================
// Mod "frame" — untuk pratonton setiap skrin (?frame=nama)
// ============================================================
function clearView(from, to) {
  const L = G.level;
  L.obs = L.obs.filter((o) => o.x < from || o.x > to);
  L.items = L.items.filter((o) => o.x < from || o.x > to);
  L.crossings = L.crossings.filter((o) => o.x + o.len < from || o.x > to);
  L.signs = L.signs.filter((o) => o.x < from || o.x > to);
  L.decor = L.decor.filter((o) => o.type === 'pelita' || o.type === 'baker' || o.x < from || o.x > to);
}
function setupFrame(name) {
  const at = (sx) => G.cam + sx;
  const L0 = () => G.level;
  const stage = (houseIdx, houseSx, tod, village = houseIdx >= SHARED_STOPS ? 'ketupat' : null) => {
    startGame(777); G.countdown = 0;
    if (village) { extendLevel(G.level, village); G.village = village; G.route = village;  }
    const h = L0().houses[houseIdx];
    G.cam = h.x - houseSx; G.todForced = tod; G.tod = tod;
    clearView(G.cam - 40, G.cam + W + 60);
    for (let i = 0; i < houseIdx; i++) { L0().houses[i].state = i % 7 === 3 ? 'missed' : 'done'; L0().houses[i].thanks = 0; }
    G.delivered = Math.max(0, L0().houses.filter((x) => x.state === 'done').length - TUTOR); G.processed = Math.max(0, houseIdx - TUTOR);
    G.phaseIdx = phaseOfTod(tod);
    if (village) { rand = mulberry32(houseIdx * 7 + 5); addDecor(L0(), G.cam - 60, G.cam + W + 40, village); sortLevel(L0()); }
  };
  const obs = (type, sx, extra = {}) => { const dims = { lubang: [22, 3], batu: [15, 11], tahi: [14, 6], kelapa: ROLE_DIM.drop, bonggol: ROLE_DIM.bonggol, tong: ROLE_DIM.ayam, mercun: ROLE_DIM.tap, batang: ROLE_DIM.tap, guni: ROLE_DIM.hold, banjir: ROLE_DIM.hold, durian: ROLE_DIM.drop, dahan: ROLE_DIM.drop, meriam: ROLE_DIM.rhythm, petir: ROLE_DIM.rhythm, wau: ROLE_DIM.steal, payung: ROLE_DIM.steal, kon: ROLE_DIM.tap, berlubang: ROLE_DIM.hold, kereta: ROLE_DIM.hold, pasu: ROLE_DIM.drop, bomba: ROLE_DIM.rhythm, akhbar: ROLE_DIM.steal }[type]; const role = { mercun: 'tap', batang: 'tap', guni: 'hold', banjir: 'hold', durian: 'drop', dahan: 'drop', meriam: 'rhythm', petir: 'rhythm', wau: 'steal', payung: 'steal', kon: 'tap', berlubang: 'hold', kereta: 'hold', pasu: 'drop', bomba: 'rhythm', akhbar: 'steal' }[type] || type; G.level.obs.push({ type, role, x: at(sx), w: dims[0], h: dims[1], hit: false, state: 'wait', fy: 0, vy: 0, t: 0, ph: 0, cyc: -1, ...extra }); G.level.obs.sort((a, b) => a.x - b.x); };
  const item = (type, sx, y, k = 0) => { G.level.items.push({ type, k, x: at(sx), y, taken: false }); G.level.items.sort((a, b) => a.x - b.x); };
  const cross = (sx, len, broken) => { const gw = 40; G.level.crossings.push({ x: at(sx), len, broken, gap: broken ? [at(sx) + (len - gw) / 2, at(sx) + (len + gw) / 2] : null }); G.level.crossings.sort((a, b) => a.x - b.x); if (broken) G.level.signs.push({ x: at(sx) - 30 }); };
  switch (name) {
    case 'menu': enterMenu(); G.cam = 150; G.anim = 2; for (let i = 0; i < 300; i++) update(1 / 60); break;
    case 'pdpa-promosi': enterMenu(); G.cam = 150; openPdpa('scr-menu', startGame); $('in-name').value = 'Ahmad Faiz'; $('in-negeri').value = 'Selangor'; $('in-umur').value = '26 - 35'; $('in-agree').checked = $('in-mkt').checked = true; $('in-phone').value = '012-345 6789'; validatePdpa(); break;
    case 'pdpa': enterMenu(); G.cam = 150; openPdpa('scr-menu', startGame); $('in-name').value = 'Ahmad Faiz'; $('in-negeri').value = 'Selangor'; $('in-umur').value = '26 - 35'; $('in-agree').checked = true; validatePdpa(); break;
    case 'hadiah': enterMenu(); G.cam = 150; showScreens('scr-hadiah'); break;
    case 'caramain': enterMenu(); G.cam = 150; showScreens('scr-howto'); break;
    case 'siang':
      stage(3, 150, 0.1); cross(PX - 14, 60, false);
      for (let k = 0; k < 4; k++) item('kuih', 100 + k * 13, GY - 12, k);
      obs('lubang', 196); G.score = 5.9; G.kuih = 8;
      break;
    case 'petang':
      stage(8, 165, 0.38);
      G.tayar = { x: -2, warn: 0, hitT: 0, hit: false, passed: false };
      G.player.y = GY - 24; G.player.vy = -120; G.player.grounded = false;
      obs('kelapa', 120, { state: 'fall', fy: 150 }); obs('lubang', 70); obs('batu', 158); obs('tahi', 200);
      item('jar', 118, GY - 62); item('kuih', 150, GY - 36, 1); item('kuih', 164, GY - 42, 0);
      G.score = 19.4; G.combo = 3; G.kuih = 22;
      G.popups.push({ text: 'ELAK! +25', x: 70, y: GY - 58, color: '#8cff6a', size: 6, life: 1, vy: 0 });
      break;
    case 'hantar':
      stage(11, 6, 0.46);
      G.player.wheelT = 3; G.score = 29.5; G.combo = 5;
      L0().houses[11].state = 'done'; L0().houses[11].thanks = 1.5; G.delivered++;
      G.packages.push({ sx: PX + 8, sy: GY - 26, tx: L0().houses[11].x + 40, ty: ROAD_TOP - 26, t: 0.3, dur: 0.45 });
      G.popups.push({ text: '+350', x: PX + 34, y: GY - 62, color: '#ffd447', size: 8, life: 1, vy: 0 });
      G.popups.push({ text: 'SEMPURNA!', x: PX + 34, y: GY - 76, color: '#7dff8a', size: 6.5, life: 1, vy: 0 });
      G.popups.push({ text: 'COMBO x3', x: PX + 34, y: GY - 88, color: '#ff9a3c', size: 6, life: 1, vy: 0 });
      break;
    case 'senja':
      stage(16, 156, 0.64); cross(58, 84, true);
      G.player.y = GY; obs('batu', 206);
      item('kuih', 84, GY - 30, 0); item('kuih', 100, GY - 44, 1); item('kuih', 116, GY - 30, 2);
      G.score = 38.4; G.lives = 2; G.kuih = 41;
      break;
    case 'malam':
      stage(18, 120, 0.9); cross(PX - 16, 64, false);
      obs('batu', 168); item('ketupat', 140, GY - 44);
      G.score = 59.7; G.lives = 2; G.kuih = 63;
      rand = mulberry32(5);
      
     
     
      break;
    case 'pecah': {                                                          // ?k=0..2: jatuh, pecah, perlahan
      const k = +QS.get('k') || 0; stage(7, 150, 0.2); G.speed = 90; G.lives = 3; obs('batu', PX + 44);
      hurt('batu', null, true); G.hitstop = 0; const n = [20, 45, 62][k]; for (let i = 0; i < n; i++) { const sc = 50; updateParticles(1 / 60, G.particles, sc); updateFx(1 / 60, sc); updateJatuh(1 / 60, sc); G.popups.forEach((p) => { p.life -= 1 / 60; }); } if (k === 2) G.popups.length = 0; G.player.inv = 1.5; G.flash = 0; G.shake = 0; G.lives = 2; updateHud(true); break;
    }
    case 'latihan-1': case 'latihan-2': case 'latihan-3': {                  // tutorial: tap 2 kali, tap 1 kali, tap 2 kali
      startGame(777); G.countdown = 0; G.tutor = true; $('jump-hint').classList.add('fade'); const L = G.level, n = +name.slice(-1);
      if (n > 1) L.houses[0].state = 'done'; if (n > 2) L.obs.find((o) => o.tutor).passed = true;
      const z = L.houses[n > 2 ? 1 : 0].zone; G.cam = n === 2 ? L.obs.find((o) => o.tutor).x - PX - 37 : (z[0] + z[1]) / 2 - PX - 19; G.henti = n === 2 ? 'lompat' : 'hantar'; G.anim = n === 2 ? 1.12 : 1.36; G.tapT = -9; break;
    }
    case 'booster': case 'booster-laju': {                                   // booster pilihan: sebelum & selepas diambil
      stage(QS.get('n') ? 13 : 9, 520, QS.get('n') ? 0.86 : 0.42, QS.get('v') || 'ketupat'); L0().items = L0().items.filter((i) => i.type !== 'booster');
      if (name === 'booster') item('booster', 142, GY - 52); else { G.turboT = 2.4; obs('batu', 176); for (let k = 0; k < 4; k++) item('kuih', 96 + k * 17, GY - 30 - k * 5, k); G.player.y = GY - 20; G.player.grounded = false; G.speed = SPEED * 1.5; } break;
    }
    case 'banner':
      stage(14, 260, 0.56); G.banner = { mission: 'MISI 3', title: 'SENJA', sub: PHASES[2].sub, t: 1, dur: 2.4 }; G.score = 32.8;
      break;
    case 'zon':
      stage(21, 70, 0.97); L0().houses[21].state = 'done'; L0().houses[21].thanks = 1.5; G.delivered = 18; G.processed = 20; G.lives = 2; G.score = 70.6;
      G.speed = 0; finish(); G.doneT = 1;
      for (const p of G.confetti) { p.y = rr(20, 330); }
      break;
    case 'jatuh':
      stage(10, 200, 0.4); G.delivered = 7; G.processed = 8; G.score = 22.8; showCrash(); break;
    case 'jatuh-voucher':
      stage(18, 200, 0.8, 'ketupat'); G.delivered = 14; G.processed = 16; showCrash(); break;
    case 'kad': { const n = +QS.get('n') || 0, pasang = () => { const k = drawKad(n); k.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:99'; $('frame').append(k); }; pasang(); fonKad().then(pasang); showScreens(); setHud(false); break; }
    case 'terima': case 'terima-buka': enterMenu(); G.cam = 150; LOGO.decode().then(() => { bukaTerima(); if (name === 'terima-buka') bukaBalang(); }); break;
    case 'kirim': enterMenu(); G.cam = 150; LOGO.decode().then(() => { $('in-dari').value = 'Siti'; bukaKirim(); }); break;
    case 'koleksi': enterMenu(); G.cam = 150; lukisKoleksi(+QS.get('n') || 8); showScreens('scr-koleksi'); break;
    case 'jatuh-sikit': stage(13, 200, 0.5, 'bandar'); G.delivered = 8; G.processed = 11; showCrash(); break;
    case 'keputusan': {
      stage(21, 260, 0.95); Object.assign(G, { delivered: 18, time: 84.6, kuih: 112, bestCombo: 9, lives: 2, avoided: 21, faced: 24, tot: { obs: 24, kuih: 160 }, par: 85.7 });
      rand = mulberry32(9); 
      G.profile = { negeri: 'Selangor' }; G.state = 'result'; syncScore(); showResult(true); break;
    }
    case 'langgar':
      stage(6, 196, 0.16); obs('batu', 50, { hit: true });
      G.player.inv = 1.5; G.lives = 2; G.score = 13.4; G.kuih = 15;
      G.fx.push({ kind: 'explo', x: PX + 42, y: GY - 16, t: 0.12, dur: 0.42, vx: 0, vy: 0, sc: 1.1, col: 'smoke', world: true });
      G.fx.push({ kind: 'puff', x: PX + 22, y: GY - 12, t: 0.15, dur: 0.6, vx: 0, vy: 0, sc: 0.9, col: 'smoke', world: true });
      G.fx.push({ kind: 'puff', x: PX + 54, y: GY - 24, t: 0.2, dur: 0.7, vx: 0, vy: 0, sc: 0.7, col: 'smoke', world: true });
      for (const [x, y, k, r] of [[22, 228, 0, 1], [8, 240, 1, 2], [36, 222, 2, 5], [14, 256, 3, 3]]) G.particles.push({ x, y, vx: 0, vy: 0, g: 0, life: 1, max: 1, spr: S.kuih[k], rot: r, world: true });
      for (const [x, y, r] of [[70, 268, 1], [80, 262, 3], [62, 276, 5]]) G.particles.push({ x, y, vx: 0, vy: 0, g: 0, life: 1, max: 1, spr: S.chips.rock, rot: r, world: true });
      G.popups.push({ text: 'ADUH! BATU!', x: 84, y: GY - 58, color: '#ff7b7b', size: 6.5, life: 1, vy: 0 });
      break;
    case 'aset': G.state = 'aset'; showScreens(); setHud(false); break;
    case 'aset2': G.state = 'aset2'; showScreens(); setHud(false); break;
    case 'jalan':
      stage(3, 124, 0.12); obs('bonggol', 84); item('duit', 108, GY - 48); obs('tong', 196);
      for (let k = 0; k < 3; k++) item('kuih', 58 + k * 12, GY - 30, k);
      break;
    case 'simpang': {
      stage(7, 0, 0.34); const Lf = G.level; G.cam = Lf.forkX - (PX + 40) + 30; clearView(G.cam - 40, G.cam + W + 60);
      G.processed = 6; G.delivered = 5; G.score = 18.4;
      G.state = 'fork'; G.forkT = 3.4; $('fork-count').textContent = '4'; showScreens('scr-fork'); $('controls').hidden = true; $('tapzone').hidden = true;
      break;
    }
    case 'kg-a1':
      stage(10, 260, 0.4, 'ketupat'); G.score = 22.2; G.kuih = 22;
      obs('guni', 58, { state: 'up' }); obs('mercun', 124); obs('durian', 178, { state: 'fall', fy: 214 });
      G.level.decor.push({ type: 'durian', x: at(162), fixed: true }); G.level.decor.sort((a, b) => a.x - b.x);
      G.popups.push({ text: 'GEDEBUK!', x: 78, y: GY - 38, color: '#fff6dc', size: 6, life: 1, vy: 0 });
      break;
    case 'kg-a2':
      stage(17, 320, 0.6, 'ketupat'); G.score = 37.2; G.kuih = 36; G.time = 0;
      obs('meriam', 120, { ph: 1.3 }); obs('wau', 186, { state: 'go' });
      G.fx.push({ kind: 'explo', x: 133, y: GY - 8, t: 0.08, dur: 0.38, vx: 0, vy: 0, sc: 0.85, col: 'smoke', world: true });
      G.player.y = GY - 44; G.player.vy = -60; G.player.grounded = false;
      G.chaser = { type: 'motor', x: 2, warn: 0, hit: false, passed: false, hitT: 0, ex: 0, honk2: true };
      G.popups.push({ text: 'DUMM!', x: 134, y: GY - 34, color: '#ffd447', size: 6, life: 1, vy: 0 });
      break;
    case 'kg-b1':
      stage(10, 260, 0.4, 'lemang'); G.score = 22.2; G.kuih = 22;
      obs('batang', 64); obs('banjir', 112); obs('payung', 184, { state: 'go' });
      G.popups.push({ text: 'TUK!', x: 70, y: GY - 26, color: '#c9e07a', size: 5, life: 1, vy: 0 });
      break;
    case 'kg-b2':
      stage(17, 320, 0.6, 'lemang'); G.score = 37.2; G.kuih = 36; G.time = 0;
      obs('petir', 120, { ph: 1.3 }); obs('dahan', 186, { state: 'strike', t: 0.1 });
      G.level.decor.push({ type: 'pokokpetir', x: at(170), fixed: true }); G.level.decor.sort((a, b) => a.x - b.x);
      G.player.y = GY - 44; G.player.vy = -60; G.player.grounded = false; G.lightning = 0.35;
      G.chaser = { type: 'kayu', x: 4, warn: 0, hit: false, passed: false, hitT: 0, ex: 0, honk2: true };
      break;
    case 'kg-c1':
      stage(10, 262, 0.4, 'bandar'); G.score = 22.2; G.kuih = 22;
      G.level.decor = G.level.decor.filter((d) => d.x < at(-60) || d.x > at(W)); for (const [ty, x] of [['lampu', 14], ['gerai', 62], ['blok', 166]]) G.level.decor.push({ type: ty, x: at(x), fixed: true }); G.level.decor.sort((a, b) => a.x - b.x);
      obs('kon', 80); obs('kereta', 112); obs('pasu', 184, { state: 'fall', fy: 226 });
      break;
    case 'kg-c2':
      stage(14, 98, 0.34, 'bandar'); G.score = 30.6; G.kuih = 30; G.combo = 4; obs('akhbar', 186, { state: 'go' });
      for (let k = 0; k < 4; k++) item('kuih', 62 + k * 13, GY - 34 - (k % 3 ? 8 : 0), k % 4);
      break;
    case 'kg-c3':
      stage(17, 330, 0.62, 'bandar'); G.score = 37.2; G.kuih = 36; G.time = 0;
      G.level.decor = G.level.decor.filter((d) => d.type === 'pelita' || d.x < at(-60) || d.x > at(W)); for (const [ty, x] of [['hentian', 30], ['hujan2', 160]]) G.level.decor.push({ type: ty, x: at(x), fixed: true }); G.level.decor.sort((a, b) => a.x - b.x);
      obs('bomba', 122, { ph: 1.3 }); G.player.y = GY - 44; G.player.vy = -60; G.player.grounded = false;
      G.chaser = { type: 'teksi', x: 4, warn: 0, hit: false, passed: false, hitT: 0, ex: 0, honk2: true };
      break;
    case 'kg-c-malam':
      stage(20, 112, 0.88, 'bandar'); G.score = 58.1; G.lives = 2; G.kuih = 54; obs('pasu', 192, { state: 'fall', fy: 236 });
      break;
    case 'kg-c-bas':
      stage(20, 340, 0.8, 'bandar'); G.score = 55.4; G.kuih = 52; obs('berlubang', 150); G.player.y = GY - 46; G.player.vy = -40; G.player.grounded = false; G.chaser = { type: 'bas', x: 6, warn: 0, hit: false, passed: false, hitT: 0, ex: 0, honk2: true };
      break;
    case 'kg-c-tok':
      stage(21, 24, 0.97, 'bandar'); G.score = 77.8; G.lives = 2; G.kuih = 70; G.delivered = 17; rand = mulberry32(3);
      break;
    case 'kg-b3':
      stage(14, 104, 0.3, 'lemang'); G.score = 30.6; G.kuih = 30; G.combo = 4; obs('batu', 196);
      for (let k = 0; k < 4; k++) item('kuih', 62 + k * 13, GY - 34 - (k % 3 ? 8 : 0), k % 4);
      break;
    case 'kg-b4':
      stage(19, 112, 0.68, 'lemang'); G.score = 45.9; G.kuih = 44; obs('dahan', 84, { state: 'fall', fy: 232 }); item('jar', 60, GY - 60);
      break;
    case 'kg-b-malam':
      stage(20, 110, 0.88, 'lemang'); G.score = 58.1; G.lives = 2; G.kuih = 54;
      G.level.decor.push({ type: 'pondok', x: at(4) }); G.level.decor.sort((a, b) => a.x - b.x);
      break;
    case 'opah': {
      stage(21, 24, 0.97, 'ketupat'); G.score = 77.8; G.lives = 2; G.kuih = 70; G.delivered = 17;
      rand = mulberry32(3); 
      break;
    }
  }
  if (['siang', 'petang', 'hantar', 'senja', 'malam', 'banner', 'jalan', 'kg-a1', 'kg-b1', 'kg-b3', 'kg-b-malam', 'opah'].includes(name)) for (let i = 0; i < 4; i++) G.fx.push({ kind: 'puff', x: PX - i * 9, y: GY - 8 - i * 3, t: i * 0.11, dur: 0.45, vx: 0, vy: 0, sc: 0.32, col: 'smoke', world: true });
  if (name === 'pdpa') for (let i = 0; i < 4; i++) G.fx.push({ kind: 'puff', x: 66 - i * 14, y: GY - 14 - i * 4, t: i * 0.13, dur: 0.55, vx: 0, vy: 0, sc: 0.6, col: 'smoke', world: true });
  updateHud();
}

// ============================================================
// Mula
// ============================================================
let last = 0, acc = 0;
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  if (!G.paused) {
    acc += dt; const step = 1 / 120;
    while (acc >= step) { update(step); acc -= step; }
  }
  render();
  requestAnimationFrame(loop);
}

function boot() {
  buildLights();
  if (QS.get('debug')) window.__vrtb = { G, S, Sfx, chooseRoad, extendLevel, deliver, tap, startGame, update, render, PX, GY, W, supported, showResult, showCrash, finish, Net, CFG };
  buildSprites();
  buildHearts();
  applyConfig();
  binaKirim();
  bindUI();
  if (Net.on) setTimeout(() => Net.flush(), 1500);
  resize();
  if (FRAME) {
    document.body.classList.add('frame-mode');
    setupFrame(FRAME);
    const done = () => { render(); document.body.dataset.ready = '1'; };
    const imgs = [LOGO, ...document.images].map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.addEventListener('load', r); im.addEventListener('error', r); })));
    Promise.all([document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(), ...imgs]).then(() => setTimeout(done, 50));
    return;
  }
  enterMenu(); if (HADIAH) { bukaTerima(); if (!LOGO.complete) LOGO.addEventListener('load', () => { if (!$('terima-tap').hidden) lukisBalang($('terima-cv'), HADIAH.kuih, false); }); }
  requestAnimationFrame((ts) => { last = ts; requestAnimationFrame(loop); });
}
boot();
})();
