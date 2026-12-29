// Perakam: main game sebenar secara deterministik, simpan jadual input, ulang semula mana-mana bahagian
const { chromium } = require('playwright'), fs = require('fs');
const R = '/home/user/Ecommerce-Project/vespa-raya/';
const src = fs.readFileSync(R+'game.js','utf8').replace(/clamp\(Math\.round\(scale \* dpr\), 1, 3\)/, '5')
  .replace('window.__vrtb = {', 'window.__vrtb = { chooseRoad, lukisBalang, bukaBalang, wargaOf, WARGA, SP: S, naikTaraf, hurt, updateParticles, updateFx, updateJatuh, clearTexts(){G.popups.length=0;G.banner=null;},');
if (!src.includes(', 5') && !/SC = 5/.test(src)) throw Error('SC');
const inject = () => { let s = 7; Math.random = () => { s = (s*16807)%2147483647; return s/2147483647; };
 window.solve = (v) => { const D = __vrtb, G = D.G; window.requestAnimationFrame = () => 0; D.startGame(); G.countdown = 0;
  const K = ['cam','time','tod','speed','lives','chaserIdx','tayarIdx','phaseIdx','hitstop','state','delivered','processed','combo','bestCombo','kuih','perfects','avoided','faced','par','turboT','slowT','elakT','naik','naikT','deliverCd','dangerOn'];
  const L = G.level, F = ['x','fy','vy','t','state','hit','cyc','passed'], cl = o => o && { ...o };
  const snap = () => ({ g: K.map(k => G[k]), p: cl(G.player), c: cl(G.chaser), y: cl(G.tayar), o: L.obs.map(o => F.map(f => o[f])), i: L.items.map(i => i.taken), h: L.houses.map(h => [h.state, h.hits, h.thanks]), x: L.crossings.map(c => c.passed) });
  const load = window.loadSnap = (s) => { K.forEach((k, i) => { G[k] = s.g[i]; }); G.player = cl(s.p); G.chaser = cl(s.c); G.tayar = cl(s.y); s.o.forEach((a, i) => F.forEach((f, j) => { L.obs[i][f] = a[j]; })); s.i.forEach((t, i) => { L.items[i].taken = t; }); s.h.forEach((a, i) => { [L.houses[i].state, L.houses[i].hits, L.houses[i].thanks] = a; }); s.x.forEach((q, i) => { L.crossings[i].passed = q; }); G.fx.length = G.particles.length = G.popups.length = G.packages.length = G.jatuh.length = 0; G.banner = null; };
  const auto = () => { const c = G.cam + D.PX + 20, h = L.houses.find(h => c >= h.zone[0] && c <= h.zone[1] && (h.state === 'pending' ? c >= (h.zone[0]+h.zone[1])/2-1 : h.state === 'done' && h.hits < h.max)); if (h && G.deliverCd <= 0) { D.deliver(); return true; } };
  let path = []; const ev = [];
  const run = (stop) => { const st = [[snap(), 0]]; const end = performance.now()+45000; while (st.length && performance.now() < end) { const top = st[st.length-1]; if (top[1] > 2) { st.pop(); continue; } const act = top[1]++; load(top[0]); const l = G.lives; let bad = false, k = 0; if (act) { G.player.buffer = .1; G.player.holding = act === 2; } let fin = false; do { auto(); D.update(1/60); k++; if (G.lives < l) { bad = true; break; } if (stop()) { fin = true; break; } } while (k < 5 || !G.player.grounded); G.player.holding = false; if (fin) { path = path.concat(st.map(q => [q[0], q[1]-1])); return true; } if (!bad) st.push([snap(), 0]); } return false; };
  let ok = run(() => G.state === 'fork'); if (v && ok) { D.chooseRoad(v); D.showResult && 0; ok = run(() => G.state === 'done'); }
  window.path = path; let i = 0, k = 0;
  window.seekG = (T) => { i = path.findIndex((q, j) => (path[j+1] ? path[j+1][0].g[1] : 1e9) > T); load(path[i][0]); k = 0; while (G.time < T - 1e-6) stepG(); };
  window.stepG = () => { if (G.state !== 'play') { D.update(1/60); return {}; } const act = path[i] ? path[i][1] : 0, e = {}; if (k === 0 && act) { G.player.buffer = .1; G.player.holding = act === 2; e.j = 1; } if (auto()) e.d = 1; D.update(1/60); k++; if (path[i+1] && G.time >= path[i+1][0].g[1] - 1e-6) { G.player.holding = false; i++; k = 0; } return e; };
  return ok; };
 window.events = () => { const G = __vrtb.G, o = []; let t; seekG(G.village ? 48 : 0.01); let g = 0; while (G.state === 'play' && g++ < 12000) { t = G.time; const e = stepG(); if (e.j) o.push(['L', +t.toFixed(2)]); if (e.d) o.push(['H', +t.toFixed(2), G.delivered, +G.tod.toFixed(2)]); } o.push(['tamat', +G.time.toFixed(2), G.state, G.delivered, G.lives]); return o; };
};
exports.open = async (b, q = '', hash = '') => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.route('**/game.js*', r => r.fulfill({ contentType: 'text/javascript', body: src })); await p.addInitScript(inject);
  await p.goto('http://localhost:8091/index.html?debug=1' + q + hash); await p.waitForSelector('#frame canvas'); await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: '#frame{position:fixed!important;left:0!important;top:0!important;width:1080px!important;height:1920px!important;--px:5px!important;border-radius:0!important;box-shadow:none!important;z-index:9} #frame canvas{image-rendering:pixelated} body{overflow:hidden}' }); await p.waitForTimeout(300); return p; };
if (require.main === module) (async () => { const b = await chromium.launch(); await Promise.all(['', 'ketupat', 'lemang', 'bendang'].map(async v => { const p = await exports.open(b); const ok = await p.evaluate(v => solve(v), v); const e = await p.evaluate(() => events()); console.log(v || 'kongsi', ok, p.errs, e.map(x => x.join(':')).join(' ')); })); await b.close(); })();
