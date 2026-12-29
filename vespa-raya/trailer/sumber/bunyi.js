
const { chromium } = require('playwright'), gp = require('./gp.js'), fs = require('fs');
(async () => { const d = JSON.parse(fs.readFileSync('sfx.json')), { T, Q, TQ } = d; let ev = d.sfx.map(x => [x[0], x[1], x[2]]).sort((a,b)=>a[1]-b[1]); const last = {}; ev = ev.filter(e => { const k = e[0]; if (last[k] != null && e[1]-last[k] < .06) return false; last[k] = e[1]; return true; }).filter(e => !['jar','crash'].includes(e[0]));
 ev.push(['engine', .9], ['crash', T[6]+.01], ['jar', T[7]+2*Q], ['whoosh', T[4]+2*Q-.08], ['whoosh', T[4]+4*Q-.08], ['whoosh', T[3]-.05], ['whoosh', T[8]-.08], ['horn', T[9]+3*Q], ['GONG', T[9]], ['GONG', T[1]], ['tuk', T[7]+1.5*Q]);
 for (const t of [T[2], T[2]+Q, T[2]+3*Q, T[4]+2*Q, T[4]+4*Q, T[5], T[5]+2*TQ, T[5]+4*TQ, T[7]+2*Q, T[8], T[8]+Q, T[8]+2*Q, T[9]+Q, T[9]+3*Q, T[9]+4*Q]) ev.push(['KOMPANG', t]);
 const b = await chromium.launch(), p = await gp.open(b); const wav = await p.evaluate(async ([ev, dur]) => { const S = __vrtb.Sfx, c = new OfflineAudioContext(2, Math.ceil(dur*48000), 48000); S.attach(c, true); let T = 0; S.now = () => T;
  for (const [n, t, a] of ev) { T = Math.max(0, t); if (n === 'GONG') S.gong(T, .5, S.master); else if (n === 'KOMPANG') S.kompang(T, .75, true, S.master); else S[n](...(a||[])); }
  // telefon berdering: dua deringan sebelum lagu masuk
  for (const r of [.02, 1.0]) for (let i = 0; i < 12; i++) S.env('square', i%2 ? 1318 : 1046, r + i*.05, .06, .34, S.master);
  const o = await c.startRendering(), L = o.getChannelData(0), R = o.getChannelData(1), u = new Int16Array(L.length*2); let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); for (let i = 0; i < L.length; i++) { u[2*i] = L[i]/Math.max(1,pk)*32767; u[2*i+1] = R[i]/Math.max(1,pk)*32767; } let s = ''; const y = new Uint8Array(u.buffer); for (let i = 0; i < y.length; i += 32768) s += String.fromCharCode(...y.subarray(i, i+32768)); return [btoa(s), pk]; }, [ev, T[T.length-1]]);
 fs.writeFileSync('sfx.raw', Buffer.from(wav[0], 'base64')); console.log('puncak', wav[1].toFixed(2), 'errs', p.errs, ev.length); await b.close(); })();
