(() => {
  const D = window.SKILL || { rencana: { hari: [], seri: {} }, artikel: [] };
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // teks: **tebal** dan baris baru jadi <br>
  const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
  const T = {
    id: { seri: "Skill Liburan Guru", kicker: "Seri 7 malam · liburan sekolah", hari: "Malam ke-", segera: "Terbit pukul 18.00", baru: "Baru", baca: "menit baca", kembali: "← Semua artikel", tantangan: "Tantangan liburan malam ini", lanjut: "Lanjutkan belajar", wa: "Broadcast WhatsApp", waSub: "Dikirim ke grup komunitas guru Indonesia", salin: "Salin", tersalin: "Tersalin", footer: "EduGame Labs · artikel untuk guru Indonesia & Malaysia", tip: "Tips", awas: "Perhatikan", bulan: "id-ID" },
    ms: { seri: "Skill Cuti Cikgu", kicker: "Siri 7 malam · cuti sekolah", hari: "Malam ke-", segera: "Terbit jam 6 petang WIB", baru: "Baharu", baca: "minit bacaan", kembali: "← Semua artikel", tantangan: "Cabaran cuti malam ini", lanjut: "Teruskan belajar", wa: "Broadcast WhatsApp", waSub: "Dihantar ke grup komuniti cikgu Malaysia", salin: "Salin", tersalin: "Disalin", footer: "EduGame Labs · artikel untuk cikgu Malaysia & guru Indonesia", tip: "Tip", awas: "Ambil perhatian", bulan: "ms-MY" },
  };
  const params = new URLSearchParams(location.search);
  let lang = params.get("lang") || localStorage.getItem("sl-lang") || ((navigator.language || "").startsWith("ms") ? "ms" : "id");
  if (!T[lang]) lang = "id";

  const today = new Date().toISOString().slice(0, 10);
  const artFor = (tgl, l) => D.artikel.find((a) => a.tanggal === tgl && a.bahasa === l);
  const tglLabel = (tgl) => new Date(tgl + "T12:00:00").toLocaleDateString(T[lang].bulan, { weekday: "long", day: "numeric", month: "long" });

  function setLang(l) {
    lang = l; localStorage.setItem("sl-lang", l);
    document.documentElement.lang = l === "ms" ? "ms" : "id";
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
    $("#seriNama").textContent = T[l].seri;
    $("#foot").innerHTML = esc(T[l].footer);
    route();
  }

  function home() {
    const r = D.rencana, t = T[lang];
    document.title = `${t.seri} · EduGame Labs`;
    const latest = D.artikel.filter((a) => a.bahasa === lang).map((a) => a.tanggal).sort().pop();
    $("#app").innerHTML = `
      <section class="wrap hero">
        <div class="kicker">${esc(t.kicker)}</div>
        <h1>${esc(lang === "ms" ? r.seri.ms : r.seri.id)}</h1>
        <p>${esc(lang === "ms" ? r.seri.deskripsi_ms : r.seri.deskripsi_id)}</p>
      </section>
      <section class="wrap days">
        ${r.hari.map((h) => {
          const a = artFor(h.tanggal, lang);
          const judul = a ? a.judul : (lang === "ms" ? h.judul_ms : h.judul_id);
          const tag = a ? (h.tanggal === latest ? `<span class="pill new">${t.baru}</span>` : `<span class="pill">${a.waktu_baca} ${t.baca}</span>`) : `<span class="pill">${t.segera}</span>`;
          const inner = `<div class="top"><span class="num">${t.hari}${h.ke}</span>${tag}</div>
            <div class="skill">${esc(a ? a.skill : h.skill)}</div><h2>${esc(judul)}</h2>
            <div class="top"><span>${esc(tglLabel(h.tanggal))}</span></div>`;
          return a ? `<a class="day" href="#${esc(a.id)}">${inner}</a>` : `<div class="day locked">${inner}</div>`;
        }).join("")}
      </section>`;
  }

  function article(a) {
    const t = T[lang];
    document.title = `${a.judul} · ${t.seri}`;
    let no = 0;
    $("#app").innerHTML = `
      <article class="art">
        <a class="back" href="#">${t.kembali}</a>
        <div class="meta"><span class="skill">${esc(a.skill)}</span><span>${t.hari}${a.hari_ke}</span><span>${esc(tglLabel(a.tanggal))}</span><span>${a.waktu_baca} ${t.baca}</span></div>
        <h1>${esc(a.judul)}</h1>
        <p class="dek">${rich(a.dek)}</p>
        ${(a.pembuka || []).map((p) => `<p>${rich(p)}</p>`).join("")}
        ${(a.bagian || []).map((b) => `
          <h2>${b.bernomor === false ? "" : `<span class="n">${++no}.</span>`}${esc(b.judul)}</h2>
          ${(b.paragraf || []).map((p) => `<p>${rich(p)}</p>`).join("")}
          ${b.langkah ? `<ol class="steps">${b.langkah.map((l) => `<li>${rich(l)}</li>`).join("")}</ol>` : ""}
          ${b.prompt ? `<div class="prompt"><button type="button" data-copy>${t.salin}</button><pre>${esc(b.prompt)}</pre></div>` : ""}
          ${b.setelah ? b.setelah.map((p) => `<p>${rich(p)}</p>`).join("") : ""}
          ${b.tip ? `<div class="box tip"><b class="lab">${t.tip}</b>${rich(b.tip)}</div>` : ""}
          ${b.awas ? `<div class="box warn"><b class="lab">${t.awas}</b>${rich(b.awas)}</div>` : ""}
        `).join("")}
        ${a.tantangan ? `<div class="challenge"><div class="lab">${t.tantangan}</div><h3>${esc(a.tantangan.judul)}</h3><p>${rich(a.tantangan.isi)}</p></div>` : ""}
        ${(a.penutup || []).map((p) => `<p>${rich(p)}</p>`).join("")}
        ${(a.tautan || []).length ? `<h2>${t.lanjut}</h2><div class="links">${a.tautan.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}<span>${esc(l.ket || "")}</span></a>`).join("")}</div>` : ""}
        ${a.broadcast ? `<section class="wa"><div class="wa-head"><b>${t.wa}<small>${t.waSub}</small></b><button type="button" class="copy" data-copy-wa>${t.salin}</button></div>
          <div class="wa-body"><div class="bubble">${esc(a.broadcast)}</div></div></section>` : ""}
      </article>`;
    window.scrollTo(0, 0);
    document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b, b.nextElementSibling.textContent)));
    const w = document.querySelector("[data-copy-wa]"); if (w) w.addEventListener("click", () => copy(w, a.broadcast));
  }

  function copy(btn, text) {
    navigator.clipboard.writeText(text).then(() => { const o = btn.textContent; btn.textContent = T[lang].tersalin; setTimeout(() => (btn.textContent = o), 1400); });
  }

  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    const a = id && D.artikel.find((x) => x.id === id);
    if (a) {
      if (a.bahasa !== lang) { // pindah bahasa saat membaca → artikel pasangan
        const twin = artFor(a.tanggal, lang);
        if (twin) { location.replace("#" + twin.id); return; }
        lang = a.bahasa; localStorage.setItem("sl-lang", lang);
        document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
      }
      article(a);
    } else home();
  }

  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  window.addEventListener("hashchange", route);
  setLang(lang);
})();
