---
name: ai-video-skill
description: AI Video Skill. Satu pintu masuk untuk semua kerja video - trailer, reel, TikTok, Story, potong klip, sari kata, muzik, gabung klip, bersihkan suara, iklan produk. Guna bila pengguna minta buat, edit, potong, gabung atau tambah kapsyen pada video, atau sebut "AI Video Skill". Pilih plugin video yang sesuai dan jalankan. Use for any request to make or edit a video.
---

# AI Video Skill

Pilih satu alat ikut kerja, muatkan skill itu dengan alat Skill, kemudian ikut arahannya. Jangan muatkan semua sekali.

## Pilih alat

| Pengguna mahu | Skill | Perlu servis luar |
|---|---|---|
| Trailer atau promo game, produk atau laman, ikut rentak lagu | `motion-reel:motion-reel` | Tidak |
| Gabung klip sendiri dengan lagu, warna sinematik | `cinematic-video-editor:cinematic-video-editor` | Tidak |
| Teks skrin hijau, fail SRT atau ASS | `minimum-video-edit:make-greenback-telops` | Tidak |
| Tiru format video lama | `minimum-video-edit:learn-video-format` | Tidak |
| Bersihkan suara dan gambar orang bercakap | `video-cleanup:video-cleanup` | Tidak |
| Animasi, peta, kapsyen bergerak | `remotion:remotion-best-practices` | Tidak |
| Video produk gaya sinematik | `video-shotcraft:video-shotcraft` | Tidak |
| Video berjenama dengan suara atau kapsyen | `video-creation-skills:make-video` | Semak dalam skill |
| Reel daripada gambar, versi A/B, format trend | `ai-reels:ai-reels` | Ya, kredit |
| Orang bercakap jadi Reel siap | `astaa:edit-talking-video` | Ya, akaun |
| Timeline berbilang trek, jana klip AI | `ai-video-editor:video-editing` | Ya, akaun |
| Edit video dalam pustaka MegaScenes | `video-editor-ai-megascenes:library-video-edit` | Ya, akaun |
| Cari momen, Shorts daripada video panjang | `videodb:videodb` | Ya, kredit |
| Jana gambar, video, suara AI | `creative-claw:creativeclaw` | Ya, kredit |

Jika dua alat sesuai, pilih yang tidak perlu servis luar.

## Peraturan

1. Sebelum guna servis luar, semak alat MCP servis itu wujud dalam sesi. Jika tidak bersambung, beritahu pengguna dan cadangkan alat tempatan. Jangan reka hasil.
2. Beritahu pengguna jika video akan dihantar ke servis luar atau kredit akan digunakan, dan tunggu persetujuan.
3. Untuk video baharu, tunjuk semua babak dalam satu gambar storyboard dahulu, melainkan pengguna minta terus buat.
4. Guna lagu asli atau berlesen sahaja. Jangan tiru suara, muka atau watak orang sebenar tanpa kebenaran.
5. Sebelum hantar, semak bingkai daripada video siap, tempoh, saiz dan kekuatan bunyi (sasaran -14 LUFS).
6. Balas dalam bahasa pengguna.

## Lalai

- TikTok, Reels, Story: 1080x1920, 15 hingga 30 saat, H.264 dengan audio AAC.
- Letak tulisan penting jauh dari bahagian bawah skrin supaya tidak tertutup butang aplikasi.
- Projek Vespa Raya The Baker: kod trailer di `vespa-raya/trailer/sumber/`, video siap di `vespa-raya/trailer/`. Jenama merah The Baker, logo di `vespa-raya/assets/thebaker-logo.png`.
