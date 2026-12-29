
const { chromium } = require('playwright'), gp = require('./gp.js'), fs = require('fs');
(async () => { const d = JSON.parse(fs.readFileSync('sfx.json')), { T, Q, TQ } = d; let ev = d.sfx.map(x => [x[0], x[1], x[2]]).sort((a,b)=>a[1]-b[1]); const last = {}; ev = ev.filter(e => { const k = e[0]; if (last[k] != null && e[1]-last[k] < .06) return false; last[k] = e[1]; return true; }).filter(e => !['jar','crash','win','life','phase','horn','padu','voucher'].includes(e[0]));
 ev.push(['crash', T[9]-.12], ['jar', T[10]+2*Q], ['whoosh', T[5]+2*Q-.08], ['whoosh', T[5]+4*Q-.08], ['whoosh', T[4]-.05], ['whoosh', T[7]-.1], ['horn', T[13]+4*Q+.1], ['tuk', T[10]+1.5*Q], ['padu', T[7]+.05]);
 for (let i = 0; i < 6; i++) ev.push(['tuk', T[3]+i*Q/2]);
 const b = await chromium.launch(), p = await gp.open(b); const wav = await p.evaluate(async ([ev, dur]) => { const S = __vrtb.Sfx, c = new OfflineAudioContext(2, Math.ceil(dur*48000), 48000); S.attach(c, true); let T = 0; S.now = () => T;
  S.crash = () => { const t = S.at(); ['D4','C#4','C4'].forEach((n, i) => S.trombone(293.66*Math.pow(2, -i/12), t + .2 + i*.26, .22, .19)); S.trombone(246.94, t + 1.0, .75, .2, true); };   // versi pendek untuk babak 1.8 saat
 
  for (const [n, t, a] of ev) { T = Math.max(0, t); if (n === 'GONG') S.gong(T, .5, S.master); else if (n === 'KOMPANG') S.kompang(T, .75, true, S.master); else S[n](...(a||[])); }
  // telefon berdering: dua deringan sebelum lagu masuk
  for (const r of [.02, .95]) for (let i = 0; i < 12; i++) S.env('square', i%2 ? 1318 : 1046, r + i*.05, .06, .34, S.master);
  const o = await c.startRendering(), L = o.getChannelData(0), R = o.getChannelData(1), u = new Int16Array(L.length*2); let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); for (let i = 0; i < L.length; i++) { u[2*i] = L[i]/Math.max(1,pk)*32767; u[2*i+1] = R[i]/Math.max(1,pk)*32767; } let s = ''; const y = new Uint8Array(u.buffer); for (let i = 0; i < y.length; i += 32768) s += String.fromCharCode(...y.subarray(i, i+32768)); return [btoa(s), pk]; }, [ev, T[T.length-1]]);
 fs.writeFileSync('sfx.raw', Buffer.from(wav[0], 'base64')); console.log('puncak', wav[1].toFixed(2), 'errs', p.errs, ev.length); await b.close(); })();
