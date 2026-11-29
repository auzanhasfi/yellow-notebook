# Insight per Jam

Website localhost: setiap jam, 10 postingan dibaca lalu diringkas jadi insight + langkah yang bisa Anda kerjakan.

## Menjalankan

```
node scripts/serve.mjs 8899
```
Buka http://localhost:8899. Bisa juga dibuka langsung dari `index.html` (file://).

## Struktur data

- `data/runs/<id>.json`: satu file per run (waktu, sumber, kueri, ringkas, skor_peluang, insight[], aksi[], postingan[])
- `node scripts/gabung.mjs`: menggabungkan semua run ke `data/runs.js` yang dibaca halaman

## Sumber yang bisa dibaca

| Sumber | Bisa? | Cara |
|---|---|---|
| X (timeline / pencarian) | Tidak lewat Repliz | Repliz hanya posting + membaca postingan Anda sendiri di X. Jalurnya: Claude scroll X di browser (Claude in Chrome) yang sudah login. |
| Threads | Ya | Repliz `search_threads_content` (sudah dipakai di run pertama) |
| TikTok | Ya | Repliz `search_tiktok_video` / `search_tiktok_hashtag` |

## Prompt otomasi per jam (untuk scheduled task)

```
Buka x.com/home di Claude in Chrome (sudah login). Scroll sampai terkumpul 10 postingan
(lewati iklan). Simpan: penulis, url, teks, tanggal.
Tulis satu file data/runs/<YYYY-MM-DD-HHMM>-x.json di folder ini dengan format sama seperti run Threads
(sumber "X"). Insight 3–4 butir yang menarik, lalu 2–3 aksi yang cocok untuk Auzan:
Prompt Generator, Masterclass AI, Mentoring 1-on-1, game edukasi, video Claude, pasar ID + MY.
Jangan mengarang postingan; kalau X belum login atau gagal, tulis run dengan postingan kosong dan catatan_sumber.
Jalankan: node scripts/gabung.mjs
```
