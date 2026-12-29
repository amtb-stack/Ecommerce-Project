const { chromium } = require('playwright'), fs = require('fs'), gp = require('./gp.js');
const FPS = +process.argv[2] || 60, ONLY = (process.argv[3]||'').split(',').filter(Boolean).map(Number), Q = 60/122, B = Q*4, TQ = 60/136.644;
const T = [0]; for (const d of [B, B, B, B, 1.5*B, 6*TQ, B, 1.5*B, B, 1.5*B+0.5]) T.push(T[T.length-1]+d);
const F = T.map(t => Math.round(t*FPS));
const lib = () => {
 const F = document.querySelector('#frame'), cv = F.querySelector('canvas'), D = __vrtb, G = D.G;
 const L = document.createElement('div'); L.style.cssText = 'position:absolute;inset:0;z-index:90;pointer-events:none;overflow:hidden'; F.append(L); window.OV = L; window.CV = cv; window.FR = F;
 window.bersih = () => { [...F.children].forEach(e => { if (e === L) return; if (!e.contains(cv)) e.style.display = 'none'; else if (e !== cv) [...e.children].forEach(c => { if (c !== cv) c.style.display = 'none'; }); }); };
 window.spr = (t, f = 3.2, z = .5) => t < 0 ? 0 : 1 - Math.exp(-z*f*6.283*t)*Math.cos(f*6.283*Math.sqrt(1-z*z)*t);
 window.zum = (z, o) => { cv.style.transformOrigin = o[0]*5+'px '+o[1]*5+'px'; cv.style.transform = `scale(${z})`; };
 window.teks = (t, y, sz, c, rot, at) => { const d = document.createElement('div'), o = 7.5, sh = []; for (const a of [-1,-.5,0,.5,1]) for (const q of [-1,-.5,0,.5,1]) if (Math.abs(a)===1||Math.abs(q)===1) sh.push(`${a*o}px ${q*o}px 0 #1c1420`); for (let k=1;k<4;k++) for (const a of [-1,0,1]) sh.push(`${a*o}px ${o+k*4}px 0 #1c1420`);
  d.textContent = t; d.style.cssText = `position:absolute;left:0;width:100%;text-align:center;top:${y*5}px;font:400 ${sz*5}px "Press Start 2P";line-height:1;color:${c};white-space:nowrap;text-shadow:${sh.join(',')}`; L.append(d);
  return (now) => { const u = now - at; d.style.visibility = u < -1e-6 ? 'hidden' : 'visible'; const s = Math.min(212/(t.length*sz), 1 + .55*(1 - spr(u + .03, 3, .42))); d.style.transform = `rotate(${rot}deg) scale(${s})`; }; };
 { const r0 = D.render; D.render = () => { const c = G.combo; G.combo = 0; r0(); G.combo = c; }; }
 window.log = []; let dep = 0; const S = D.Sfx; for (const k of ['jump','coin','jar','life','deliver','throwIt','nope','hit','golek','splash','thud','phase','horn','thunder','zap','dum','pom','tuk','whoosh','win','crash','tick','klang','gemuruh','steal','whistle','miss']) if (typeof S[k] === 'function') { const f = S[k]; S[k] = function (...a) { if (!dep && window.REC != null) log.push([k, window.REC, a]); dep++; try { return f.apply(this, a); } finally { dep--; } }; }
 window.ani = (t) => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t*1000; });
};
// setiap babak: v=kampung, siap(p,arg), dan bingkai(t,n) dalam halaman
const S = [
 { v:'', a:{ Q }, siap: ({Q}) => { bersih(); seekG(8.6); const x = [teks('OPAH DAH', 30, 22, '#fff', -2, -1), teks('CALL', 58, 30, '#fff', 1.5, Q), teks('3 KALI...', 95, 20, '#ffd447', -1.5, 2*Q)];
   window.bingkai = (t, n) => { while (n--) stepG(); __vrtb.G.popups.length = 0; __vrtb.G.banner = null; __vrtb.render(); zum(2.05*Math.pow(1.3/2.05, 0) + .16*t, [6, 272]); x.forEach(f => f(t)); }; } },
 { v:'', a:{ Q }, siap: ({Q}) => { bersih(); seekG(27.87); const x = [teks('30 BALANG', 34, 21, '#fff', -2, -1), teks('BELUM SAMPAI!', 64, 15.4, '#ffd447', 1.5, Q)];
   window.bingkai = (t, n) => { while (n--) stepG(); __vrtb.render(); zum(1.2 + .5*(1 - spr(t, 1.6, .8)), [50, 276]); x.forEach(f => f(t)); }; } },
 { v:'', a:{ Q }, siap: ({Q}) => { bersih(); seekG(23.44); const x = [teks('TEKAN.', 24, 25, '#fff', -2, -1), teks('LOMPAT.', 56, 25, '#fff', 1.5, Q), teks('HANTAR!', 88, 25, '#ffd447', -2, 3*Q)];
   window.bingkai = (t, n) => { while (n--) stepG(); __vrtb.render(); const p = [0, Q, 3*Q].filter(q => t >= q).pop(); zum(1.12 + .09*Math.exp(-(t-p)*9), [60, 276]); x.forEach(f => f(t)); }; } },
 { v:'', a:{}, siap: () => { seekG(46); const G = __vrtb.G; while (G.state === 'play') stepG(); G.forkT = 4.98; window.bingkai = (t, n) => { while (n--) __vrtb.update(1/60); __vrtb.render(); ani(t); FR.style.transformOrigin = '50% 45%'; FR.style.transform = `scale(${1 + .07*Math.exp(-t*8)})`; }; } },
 { panel:1 },
 { v:'ketupat', dur:1, off:0, siap:'huru', a:{ s:109.4, o:0 } }, { v:'lemang', off:1, siap:'huru', a:{ s:102.5, o:1 } }, { v:'bendang', off:2, siap:'huru', a:{ s:113.05, o:2 } },
 { frame:'jatuh', a:{ Q }, siap: ({Q}) => { for (const q of ['v-crash','btn-crash-menu']) { const e = document.getElementById(q); if (e) e.style.visibility = 'hidden'; } document.querySelectorAll('#scr-crash button,#scr-crash .crash-btns,#scr-crash .g-k').forEach(e => e.style.visibility = 'hidden'); const s = document.getElementById('scr-crash');
   window.bingkai = (t, n) => { __vrtb.G.anim += n/60; __vrtb.render(); const j = Math.exp(-t*7)*14; FR.style.transformOrigin = '50% 30%'; FR.style.transform = `translate(${Math.sin(t*70)*j}px,${Math.cos(t*57)*j}px) scale(${1.1 + .2*Math.exp(-t*9)})`; }; } },
 { frame:'terima', hash:'#kirim=1.1&dari=Siti&k=22', a:{ Q }, siap: ({Q}) => { const $ = i => document.getElementById(i); $('btn-terima-menu').style.visibility = 'hidden'; const c = $('terima-cv'); let buka = 0;
   window.bingkai = (t, n) => { __vrtb.update(n/60); __vrtb.render(); const u = t - 2*Q; if (u >= 0 && !buka) { buka = 1; __vrtb.bukaBalang(); } if (buka) __vrtb.lukisBalang(c, 1, true, Math.min(1, u/.42)); c.style.transform = buka ? `scale(${1 + .28*(1 - spr(u, 3, .35))*1})` : `rotate(${Math.sin(t*38)*3.2*Math.min(1, t*1.6)}deg)`; $('terima-tap').style.transform = t > 1.5*Q ? 'scale(.92)' : 'none'; if (buka) $('terima-ucapan').style.transform = `scale(${.6 + .4*spr(u, 3, .5)})`; FR.style.transformOrigin = '50% 45%'; FR.style.transform = `scale(${1.02 + .02*t})`; }; } },
 { v:'ketupat', a:{ Q }, siap: ({Q}) => { bersih(); seekG(122.7); const D = __vrtb, G = D.G, x = [teks('MENANG', 24, 23, '#fff', -2, -1), teks('VOUCHER', 52, 23, '#fff', 1.5, Q), teks('SHOPEE!', 80, 23, '#ffd447', -2, 2*Q)]; for (let i = 0; i < 4; i++) { D.spawnFirework(); const f = G.fireworks[G.fireworks.length-1]; f.y = f.ty + 30 + i*24; }
   window.bingkai = (t, n) => { while (n--) stepG(); D.render(); zum(1.06 + .05*Math.exp(-t*6), [108, 290]); x.forEach(f => f(t)); }; } },
 { frame:'menu', a:{ Q }, siap: ({Q}) => { bersih(); const im = document.createElement('img'); im.src = 'assets/thebaker-logo.png'; im.style.cssText = 'position:absolute;left:115px;width:850px;top:175px;background:#fff;padding:40px 50px;box-sizing:border-box;box-shadow:0 0 0 8px #1c1420,0 20px 0 8px #1c1420'; OV.append(im);
   const x = [teks('VESPA RAYA', 96, 20.5, '#ffd447', -2, Q), teks('MAIN SEKARANG!', 134, 14.6, '#fff', 0, 3*Q), teks('PERCUMA. LINK DI BIO', 158, 10, '#fff', 0, 4*Q)];
   window.bingkai = (t, n) => { while (n--) __vrtb.update(1/60); __vrtb.render(); im.style.transform = `rotate(-2deg) scale(${1 + .4*(1 - spr(t + .03, 3, .45))})`; zum(1.22 + .012*t, [104, 335]); x.forEach(f => f(t)); }; } },
];
const huru = ({ s, o, TQ }) => { bersih(); seekG(s); const at = i => i*2*TQ - o*2*TQ; const x = [teks('MAKIN LAMA', 30, 19.5, '#fff', -2, at(0) - (o===0?1:0)), teks('MAKIN', 60, 30, '#fff', 1.5, at(1)), teks('HURU-HARA!', 99, 19.5, '#ffd447', -2, at(2))];
  window.bingkai = (t, n) => { while (n--) stepG(); __vrtb.G.banner = null; __vrtb.render(); zum(1.18 + .16*Math.exp(-t*10), [70, 276]); x.forEach(f => f(t)); }; };
const pad = n => String(n).padStart(5, '0');
(async () => {
 fs.rmSync('f', { recursive:true, force:true }); fs.mkdirSync('f'); const b = await chromium.launch(), sfx = [], errs = [];
 const jobs = [];
 let bi = 0; S.forEach((s, i) => { let f0, f1; const map = [0,1,2,3,4,5,5,5,6,7,8,9][i]; f0 = F[map]; f1 = F[map+1]; if (s.off != null) { f0 = Math.round((T[5]+s.off*2*TQ)*FPS); f1 = s.off === 2 ? F[6] : Math.round((T[5]+(s.off+1)*2*TQ)*FPS); } const C = Math.max(20, Math.round(FPS*.75)); for (let a = f0; a < f1; a += C) jobs.push({ s, f0, f1, map, lo:a, hi:Math.min(f1, a+C) }); });
 const snap = (p, k) => p.screenshot({ path:`f/${pad(k)}.jpg`, type:'jpeg', quality:96, clip:{ x:0, y:0, width:1080, height:1920 } });
 const main = async ({ s, f0, f1, map, lo, hi }) => { if (ONLY.length && !ONLY.includes(map+1)) return;
  const n = 60/FPS;
  if (s.panel) { const P = await Promise.all([['ketupat',61.9],['lemang',67.9+1.2],['bendang',61.6]].map(async ([v, t0]) => { const p = await gp.open(b); if (!await p.evaluate(v => solve(v), v)) throw Error(v); await p.evaluate(lib); await p.evaluate(t => seekG(t), t0); return p; }));
   const c = await gp.open(b, '&frame=menu'); await c.evaluate(lib); await c.evaluate(({ B, Q }) => { bersih(); window.pn = [0,1,2].map(i => { const d = document.createElement('div'), im = new Image(); d.style.cssText = `position:absolute;left:0;width:1080px;top:0;height:1920px;overflow:hidden;box-shadow:0 -9px 0 #1c1420`; im.style.cssText = 'position:absolute;left:0;width:1080px;height:1920px;image-rendering:pixelated'; d.append(im); OV.append(d); return [d, im]; }); const x = [teks('3 JALAN.', 116, 25, '#fff', -2, 2*Q), teks('3 KEJUTAN.', 245, 20, '#ffd447', 1.5, 4*Q)];
     window.bingkai = async (t, urls) => { await Promise.all(urls.map((u, i) => { pn[i][1].src = u; return pn[i][1].decode(); })); const a = spr(t-2*Q, 2, .75), b2 = spr(t-4*Q, 2, .75); pn[0][1].style.top = -950*a + 'px'; pn[1][0].style.top = '640px'; pn[1][0].style.transform = `translateX(${1100*(1-a)}px)`; pn[1][1].style.top = -(640 + 290*b2) + 'px'; pn[2][0].style.top = '1280px'; pn[2][0].style.transform = `translateX(${-1100*(1-b2)}px)`; pn[2][1].style.top = -(186)*5 + 'px'; x.forEach(f => f(t)); }; }, { B, Q });
   for (let k = f0; k < hi; k++) { const t = (k-f0)/FPS; const u = await Promise.all(P.map((p, i) => p.evaluate(([n, rec, ada]) => { window.REC = rec; for (let i = 0; i < n; i++) stepG(); __vrtb.G.banner = null; __vrtb.render(); return ada ? CV.toDataURL('image/webp', .97) : ''; }, [k === f0 ? 0 : n, k >= lo && k > f0 && t >= i*2*Q ? T[map] + t : null, k >= lo]))); if (k >= lo) await c.evaluate(([t, u]) => bingkai(t, u), [t, u]); if (k >= lo) await snap(c, k); }
   for (const p of P) { sfx.push(...await p.evaluate(() => log)); errs.push(...p.errs); await p.close(); } errs.push(...c.errs); await c.close(); return; }
  const p = await gp.open(b, s.frame ? '&frame='+s.frame : '', s.hash || ''); if (!s.frame && !await p.evaluate(v => solve(v), s.v)) throw Error('solve');
  await p.evaluate(lib); await p.evaluate(s.siap === 'huru' ? huru : s.siap, { ...s.a, TQ });
  for (let k = f0; k < hi; k++) { const t = (k-f0)/FPS; await p.evaluate(([t, n, rec]) => { window.REC = rec; bingkai(t, n); }, [t, k === f0 ? 0 : n, k >= lo && k > f0 ? k/FPS : null]); if (k >= lo) await snap(p, k); }
  sfx.push(...await p.evaluate(() => log)); errs.push(...p.errs); await p.close(); };
 const q = jobs.slice().sort((a, b) => (b.s.panel?1:0)-(a.s.panel?1:0)); await Promise.all([0,1,2,3].map(async () => { while (q.length) await main(q.shift()); }));
 fs.writeFileSync('sfx.json', JSON.stringify({ T, Q, TQ, sfx })); console.log('bingkai', F[F.length-1], 'saat', T[T.length-1].toFixed(2), 'errs', errs, 'sfx', sfx.map(x => x[0]+'@'+x[1].toFixed(2)).join(' ')); await b.close(); })();
