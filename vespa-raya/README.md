# Vespa Raya The Baker

Permainan runner pixel art 2D berjenama **The Baker** dengan sentuhan arked (shading tebal, letupan, asap, serpihan, HUD logam berivet).
Penunggang berbusana Melayu (songkok, baju Melayu sedondon, samping songket, capal) membawa vespa untuk menghantar 20 balang kuih raya, dari siang hingga malam raya.
Semua grafik dilukis dengan kod (tiada fail imej), muzik & bunyi disintesis dengan WebAudio.

![Contoh frame](preview/frames.png)

## Jenama The Baker

| Elemen | Warna / fail |
| --- | --- |
| Logo | `assets/thebaker-logo.png` (merah), `assets/thebaker-logo-white.png` (putih), `assets/thebaker-hat.png`, `assets/favicon.png` |
| Merah logo | `#ff0000` |
| Hijau raya UI (butang, HUD, panel) | `#14814a`, cerah `#35b36c`, gelap `#0b5a33`; merah hanya pada motor, peti dan logo |
| Putih & krim tepung | `#ffffff`, `#fff6ea` |

Logo muncul di menu utama, setiap panel (PDPA, Cara Main, Papan Kedudukan, Rehat, Keputusan), skrin ALAHAI OPPS, lencana Misi Selesai, sudut kiri bawah semasa bermain, sepanduk misi, papan iklan tepi jalan dan ketuhar Rumah Tok.
Penunggang memakai baju Melayu hijau zamrud dengan samping songket hitam-emas, dan membawa peti penghantaran merah berikon topi chef.

## Cara jalankan

Buka `index.html` dalam pelayar, atau hidangkan folder ini:

```bash
npx serve vespa-raya
```

## Kawalan

| Tindakan | Sentuh | Papan kekunci |
| --- | --- | --- |
| Lompat (tekan lama = lebih tinggi) | Tap skrin **1 kali** | Space / ↑ |
| Hantar kuih, bila vespa dalam zon kuning | Tap skrin **2 kali** | Space 2x / Enter / → |
| Rehat | Butang ‖ | P / Esc |

## Laluan

1. **2 rumah latihan** (tidak dikira): jalan berhenti sendiri sehingga pemain tap dengan betul. Rumah pertama ajar tap 2 kali, lubang ajar tap 1 kali, rumah kedua ulang tap 2 kali. Tiada nyawa hilang dan masa tidak dikira.
2. **Hantaran 1–6, jalan bersama** (siang): lubang, batu, bonggol, tong bergolek, tayar golek, duit raya.
3. **SIMPANG**: pemain ada **5 saat** untuk pilih Jalan A (atas), B (tengah) atau C (bawah). Halangan tidak didedahkan. Kalau tiada pilihan, jalan dipilih rawak.
4. **Hantaran 7–19 dalam jalan pilihan.** Ketiga-tiga jalan guna **benih rawak yang sama**, jadi bilangan, jarak dan masa reaksi sama. Hanya "kulit" halangan berbeza. Semua halangan tolak 1 nyawa.
5. **Hantaran 20, Rumah Tok**: rumah paling besar (gaya Rumah Melaka, tangga berjubin) dengan ketuhar **The Baker**.

**Rumah 1-10 mudah**: satu halangan setiap rumah, kemudian dua, berjarak luas, tiada pengejar. **Rumah 11-20 makin susah** (`SUSAH_DARI`): 4 pengejar, sehingga tiga halangan, jarak makin rapat (`minGap`), dan dari `KEMBAR_DARI` batu dan halangan kecil datang berkembar (dikira satu). **Peluang kedua** (`LONGGAR`): bila tinggal 2 atau 1 nyawa, tepi halangan jadi lebih pemaaf, sama untuk semua pemain. Sasaran: lebih kurang separuh pemain tiruan biasa sampai Rumah Tok. Kuih dalam barisan dan lengkung; kutip 80% untuk mata penuh (`KUIH_PENUH`). Laju motor sama sepanjang jalan (`SPEED`). Tetapan: `count`, `minGap` dan `CHASERS` dalam `game.js`. Tempoh main lebih kurang 1 minit 50 saat.

| Peranan halangan | Kampung A: Kampung Ketupat (cerah, sawah) | Kampung B: Kampung Lemang (hujan lebat, jalan berbukit, hutan buluh) |
| --- | --- | --- |
| Lompat pendek | Mercun di jalan | Batang buluh tumbang |
| Lompat panjang | Guni beras & kon jalan | Banjir + batang hanyut |
| Jatuh dari atas | Durian runtuh | Dahan patah selepas petir |
| Pengejar dari belakang | Motor besar terlepas (tiada penunggang) | Kayu balak golek |
| Ikut rentak | Meriam buluh | Petir menyambar lopak |
| Curi markah (tak hilang nyawa) | Wau putus tali sambar kuih | Payung makcik terbang |
| Rumah | Rumah kampung tebar layar | Rumah Kutai: tiang tinggi, dinding kelarai, atap limas nipah |

**Jalan C: Bandar Kuala Lumpur.** Trafik di latar (`LORONG`) hanya hiasan. Halangan: kon, jalan berlubang / kereta rosak, pasu jatuh, pili air bocor, surat khabar terbang; pengejar teksi, paip golek dan bas mini. Peranan, saiz dan jarak halangan sama dengan Jalan A dan B.

Di Kampung B penunggang tidak memakai baju hujan: baju Melayunya basah lencun dengan air menitik. Hujan berhenti dekat Rumah Tok.

## Muzik (gubahan asal)

Lagu dalam permainan ialah gubahan asal bergaya lagu rakyat dan raya, dirakam dengan sampel alat FluidR3 GM (lesen MIT) dan kompang sintesis. Untuk ubah melodi atau tempo, sunting `tools/lagu.py` dan jalankan semula, kemudian kemas kini `len` dalam `SONGS` jika tempoh berubah.

| Keadaan | Rentak & alat |
| --- | --- |
| Menu, keputusan | Gamelan Melayu: saron, keromong, gambang, kenong, gong agung, gendang ibu/anak |
| Jalan bersama & Kampung Ketupat | "Jalan ke Rumah Tok", G major: biola, akordion, seruling, gitar, bass, koir, kompang |
| Kampung Lemang | "Kompang Bukit Buluh", A minor ke C major: kompang, seruling, akordion, biola, koir (+ bunyi hujan & guruh) |
| Fasa seterusnya | Lagu sama, semakin laju sedikit |
| Nyawa tinggal 1 | Rakaman versi tegang: 12% lebih laju, degupan jantung, biola tremolo |
| ALAHAI OPPS | Trombon sedih "wah-wah-wah-waaah", boing, ba-dum-tss, kemudian tuba oom-pah + kazoo |

## Aliran skrin

Menu → Daftar PDPA (nama, negeri, umur; telefon hanya jika mahu promosi; sekali sahaja) → Kiraan 3-2-1 → Latihan → Jalan bersama → SIMPANG (5 saat) → Jalan A / B / C → Rumah Tok → Keputusan → TEBUS VOUCHER → Kod.

Pemain boleh terus main tanpa daftar. Permainan sebelum daftar disimpan dalam peranti sahaja, dan hanya dihantar ke Google Sheet selepas pemain setuju dengan notis PDPA.
Nyawa habis → skrin "ALAHAI! OPPS!".

## Voucher

| Balang dihantar dalam satu permainan | Hadiah |
| --- | --- |
| 17 ke atas | Voucher 1 |
| 13 hingga 16 | Voucher 2 |
| 10 hingga 12 | Voucher 3 |
| Bawah 10 | Tiada |

- Satu permainan = satu voucher ikut bilangan balang, walaupun nyawa habis. Pemain tekan **TEBUS** untuk dapat kod. Setiap voucher boleh ditebus sekali bagi setiap pemain (satu pelayar pada satu peranti, kerana nombor telefon tidak wajib), jadi seorang boleh kumpul ketiga-tiganya.
- Kod disimpan dalam helaian **Voucher** (Google Sheet) sahaja, tidak dalam kod laman. Satu baris setiap kod; `Had Tebusan` = berapa kali kod itu boleh diberi (kosong = tiada had).
- Helaian **Tebusan** mencatat siapa dapat kod apa.
- Tahap balang: `contest.tiers` (`config.js`) dan `HAD_BALANG` (`Code.gs`) mesti sama. Tempoh: `TARIKH_MULA`, `TARIKH_TAMAT` (`Code.gs`).
- **Gelaran & kad kongsi**: ubah ayat dalam `GELARAN` (`game.js`). Skrin KOLEKSI ada 4 kad (`KAD`): terbuka pada 4, 7, 10 dan 13 balang mengikut rekod terbaik pemain.
- **Tahap**: `tahap` dalam `config.js`: `'biasa'` = pertandingan, `'gila'` = versi cubaan (lebih kurang 1% pemain tiruan sampai Rumah Tok). Amaran bunyi pengejar: `Sfx.amaran`.
- **Booster** (pilihan): 4 cincin kilat di jalan kosong (`BOOSTER`, `letakBooster`); perlu lompat untuk ambil. `TURBO_T`/`TURBO_K` = 4 saat, 50% lebih laju, tamat jika terlanggar. Semasa booster: magnet kuih (`MAGNET_R`, kuih biasa sahaja) dan 1-2 halangan bonus (`letakBonus`) yang hilang bila booster tamat dan tidak dikira dalam mata elak.
- **Perlahan**: `SLOW_T`/`SLOW_K` (perlahan selepas langgar).
- **Rupa pelanggan**: setiap nama ada pakaian dan barang sendiri dalam `WARGA` (`game.js`).
- **Kirim Kuih**: nama kuih dalam `KUIH`, ucapan dalam `UCAPAN`. Pautan `#kirim=<kuih>.<ucapan>&dari=<nama>&k=<balang>`; bahagian selepas `#` tidak dihantar ke pelayan.
- Skor 100 mata (hantaran 30, elak 25, nyawa 15, masa 15, kuih 15) hanya untuk keseronokan. `courseSeed` memberi jalan yang sama kepada semua pemain.

## Terbitkan & kumpul data

Pautan artifak Claude sesuai untuk **pratonton** sahaja: pemain perlu log masuk claude.ai dan data kekal dalam peranti mereka.
Untuk kempen sebenar, hos folder ini di laman sendiri dan hantar data ke **Google Sheet** anda (percuma, tiada pelayan).

### 1. Sediakan Google Sheet (penerima data)

1. Cipta Google Sheet baharu, cth. "Vespa Raya - Data Pemain".
2. **Extensions → Apps Script**. Padam kod contoh, tampal semua kandungan [`apps-script/Code.gs`](apps-script/Code.gs), Save.
3. Pilih fungsi `setup` di bar atas → **Run** → benarkan akses. Helaian **Pemain**, **Permainan**, **Voucher** dan **Tebusan** akan dicipta. Isi kod voucher dalam helaian **Voucher**.
4. **Deploy → New deployment →** ikon gear → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. **Deploy**, salin **Web app URL** (berakhir dengan `/exec`).

### 2. Isi `config.js`

```js
endpoint: 'https://script.google.com/macros/s/XXXX/exec',
organiser: 'The Baker',
contact: 'e-mel atau WhatsApp rasmi anda',
```

Senarai negeri dan kumpulan umur dalam borang boleh diubah dalam fail yang sama.
Semak teks notis PDPA dalam `index.html` (bahagian `scr-pdpa`). Jika teks diubah, tukar `policyVersion` supaya pemain diminta setuju semula.

### 3. Hos laman (pilih satu, semua percuma dengan HTTPS)

| Hos | Cara |
| --- | --- |
| **Netlify Drop** (paling mudah) | Buka app.netlify.com/drop, seret folder `vespa-raya`. Daftar akaun percuma supaya laman kekal. Boleh tukar nama laman atau guna domain sendiri. |
| Cloudflare Pages | Workers & Pages → Create → Pages → **Upload assets** → muat naik folder `vespa-raya`. |
| GitHub Pages | Repositori awam → Settings → Pages → pilih cawangan. Laman di `/vespa-raya/`. |

Setiap kali `config.js` atau permainan diubah, muat naik semula folder itu.

### 4. Uji

Main sekali di telefon. Dalam 1 hingga 2 saat, baris baharu muncul dalam helaian **Pemain** dan **Permainan**.
Tekan **TEBUS** selepas hantar 10 balang ke atas untuk uji kod voucher.

### Data yang dikumpul

| Helaian | Lajur |
| --- | --- |
| Pemain (satu baris setiap pemain) | Kemas kini, ID Pemain, Nama, Negeri, Umur, Setuju PDPA, Setuju Promosi, No. Telefon (hanya jika setuju promosi), Versi Notis, Daftar Pertama, Bil. Main, Skor Terbaik |
| Permainan (satu baris setiap pusingan) | Diterima, ID Pemain, Nama, Keputusan (Selesai / Gagal / Berhenti), Skor, Hantaran, Masa (s), Kuih, Combo, Nyawa, Kampung, Benih, Masa Peranti, ID Rekod, Elak, Jumlah Halangan |

Muat turun sebagai Excel/CSV: **File → Download** dalam Google Sheet.
Tiada data pemain dipapar kepada umum.

### Nota

- Rekod disimpan dalam peti keluar peranti dahulu. Jika talian putus, ia dihantar semula bila permainan dibuka lagi. Rekod berulang ditapis oleh `ID Rekod`.
- Apps Script percuma sesuai untuk ratusan hingga beberapa ribu pemain sehari. Untuk kempen besar (ribuan serentak), pindah ke Supabase atau Firebase.
- Skor permainan pelayar boleh dipalsukan oleh orang yang mahir. Pelayan menolak rekod yang mustahil laju, tetapi semak helaian **Tebusan** dari semasa ke semasa.
- Bila `Code.gs` diubah: Deploy → Manage deployments → Edit → Version: **New version** → Deploy. URL kekal sama.

## Pratonton setiap frame

Tambah `?frame=<nama>` pada URL untuk paparan statik satu skrin:
`menu`, `latihan-1`, `latihan-2`, `latihan-3`, `booster`, `booster-laju`, `pdpa`, `caramain`, `jalan`, `simpang`, `kg-a1`, `kg-a2`, `kg-b1`, `kg-b2`, `kg-b-malam`, `opah`, `jatuh`, `keputusan`, `langgar`, `aset`, `aset2`.

## Di mana nak ubah

| Nak ubah | Lokasi dalam `game.js` |
| --- | --- |
| URL Google Sheet, medan borang, penganjur | `config.js` |
| Pendaftaran, hantar data, voucher | `Net`, `submitPdpa`, `recordGame`, `renderVoucher` |
| Jumlah hantaran & latihan, kelajuan, lompatan | `TOTAL`, `TUTOR`, `SPEED_MIN/MAX`, `JUMP_V/GRAV` (atas fail) |
| Tetapan setiap kampung (langit, fasa, jam) | `VILLAGES`, `SKY_KETUPAT`, `SKY_LEMANG`, `PHASES`, `PHASES_LEMANG` |
| Jalan bersama & simpang | `buildLevel`, `SHARED_STOPS`, `checkFork`, `chooseRoad` |
| Kampung selepas simpang & Rumah Tok | `extendLevel`, `makeStop` |
| Peranan & jenis halangan | `fillHazards`, `ROLE_TYPE`, `ROLE_DIM`, `RHYTHM_PERIOD` |
| Tingkah laku halangan | `updateObstacles`, `stealKuih`, `updateChasers` |
| Warna jenama & logo dalam permainan | `BRAND`, `drawLogo`, `drawBillboard`, `placeBillboards` (`game.js`); `:root` (`style.css`) |
| Pakaian penunggang (termasuk basah lencun) | `drawRider` |
| Rumah kampung / Kutai / Rumah Tok | `drawHouse`, `drawKutai`, `drawOpahHouse`, `drawOven` |
| Bukit, buluh & hujan | `hillAt`, `drawHillBack`, `drawRumpun`, `drawRain`, `rainK` |
| Nama penerima | `NAMES`, `NAMES_ORANG` |
| Teks bila terlanggar | `HURT_TEXT`, `HURT_LEMANG` |
| Letupan, asap, debu, serpihan | `drawExplo`, `drawPuff`, `fx()`, `debris()`, `hurt` |
| Lagu permainan (`assets/lagu-raya.mp3`), menu & bunyi gagal | `LAGU`, `SONG_MENU`, `Sfx.crash`, `Sfx.stepDizzy` |
| Enjin, bunyi alam, voucher | `Sfx.enjin`, `suasana`, `Sfx.voucher` |
| Tap 1x / 2x, markah hantaran, combo | `tap`, `TAP2`, `deliver`, `comboMult` |
| Latihan | `drawTutor`, `tutorHenti` |

Teks butang & panel ada dalam `index.html`; gaya dalam `style.css`.
