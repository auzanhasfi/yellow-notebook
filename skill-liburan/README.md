# Skill Liburan Guru / Skill Cuti Cikgu

Seri 7 malam (2–8 Des 2026). Setiap malam pukul 18.00 WIB tugas terjadwal `artikel-guru-malam` menulis:
- `artikel/<tanggal>-id.json` dan `artikel/<tanggal>-ms.json` (judul dari `rencana.json`)
- broadcast WhatsApp (field `broadcast`) → dijadwalkan lewat Repliz ke grup ID dan MY pukul 20.00 WIB

Bangun data: `node skill-liburan/gabung.mjs` → `data/artikel.js`.
Online: https://yellow-notebook-nu.vercel.app/skill-liburan/ (push ke main = deploy Vercel).
