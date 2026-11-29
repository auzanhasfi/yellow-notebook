(() => {
  const runs = (window.RUNS || []).slice();
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (iso, opt) => new Date(iso).toLocaleString("id-ID", opt);
  const ICON = {
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.6 1 2.5h6c0-.9.2-1.7 1-2.5A6 6 0 0 0 12 3Z"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  };
  const icon = (n) => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
  ICON.code = '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>';
  const STAT_LABEL = ["balasan", "repost", "suka", "tayangan"];
  const stats = (s) => {
    const parts = String(s || "").split("·").map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return "";
    const labels = parts.length === 4 ? STAT_LABEL : parts.length === 3 ? STAT_LABEL.slice(1) : [];
    return `<div class="stats">${parts.map((v, i) => `<span><b>${esc(v)}</b> ${labels[i] || ""}</span>`).join("")}</div>`;
  };
  const srcClass =(s) => (/^x$|twitter/i.test(s) ? "src x" : "src");

  let filter = "Semua";
  let current = runs[0]?.id;

  // status bar
  const last = runs[0];
  const next = last ? new Date(new Date(last.waktu).getTime() + 3600e3) : null;
  $("#status").innerHTML = last
    ? `<span class="pill live">Run terakhir <b>${fmt(last.waktu, { hour: "2-digit", minute: "2-digit" })}</b></span>
       <span class="pill wait">Berikutnya ±<b>${fmt(next, { hour: "2-digit", minute: "2-digit" })}</b></span>
       <span class="pill"><b>${runs.length}</b> run · <b>${runs.reduce((a, r) => a + (r.postingan?.length || 0), 0)}</b> postingan dibaca</span>`
    : `<span class="pill wait">Menunggu run pertama</span>`;

  function renderFilters() {
    const srcs = ["Semua", ...new Set(runs.map((r) => r.sumber))];
    $("#filters").innerHTML = srcs.map((s) => `<button type="button" aria-pressed="${s === filter}" data-f="${esc(s)}">${esc(s)}</button>`).join("");
    $("#filters").onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      filter = b.dataset.f; renderFilters(); renderList();
    };
  }

  function renderList() {
    const list = runs.filter((r) => filter === "Semua" || r.sumber === filter);
    $("#runList").innerHTML = list.map((r) => `
      <li><button type="button" data-id="${esc(r.id)}" aria-current="${r.id === current}">
        <div class="run-time"><span>${fmt(r.waktu, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span><span class="${srcClass(r.sumber)}">${esc(r.sumber)}</span></div>
        <div class="run-meta">${esc(r.ringkas)}</div>
      </button></li>`).join("") || `<li class="empty">Belum ada run.</li>`;
    $("#runList").onclick = (e) => {
      const b = e.target.closest("button[data-id]"); if (!b) return;
      current = b.dataset.id; renderList(); renderDetail();
      if (innerWidth < 860) $("#detail").scrollIntoView({ behavior: "smooth" });
    };
  }

  const doneKey = (runId, i) => `aksi:${runId}:${i}`;

  function renderDetail() {
    const r = runs.find((x) => x.id === current);
    if (!r) { $("#detail").innerHTML = `<div class="card empty">Belum ada data. Run pertama akan muncul di sini setelah otomasi berjalan.</div>`; return; }
    const score = Math.max(0, Math.min(10, r.skor_peluang || 0));
    $("#detail").innerHTML = `
      <article class="card hero">
        <div class="when"><span class="${srcClass(r.sumber)}">${esc(r.sumber)}</span>
          <span>${fmt(r.waktu, { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
          <span>· kueri: <b>${esc(r.kueri)}</b></span></div>
        <h2>${esc(r.ringkas)}</h2>
        <div class="score">Peluang untuk Anda <span class="bar"><i style="width:${score * 10}%"></i></span> <b>${score}/10</b></div>
        ${(r.pembuka || []).map((t) => `<p class="lede">${esc(t)}</p>`).join("")}
        ${r.catatan_sumber ? `<p class="note">${esc(r.catatan_sumber)}</p>` : ""}
      </article>

      <section class="card">
        <h2 class="sec-title">${icon("target")} Yang bisa Anda lakukan sekarang</h2>
        <div class="actions">
          ${(r.aksi || []).map((a, i) => {
            const done = localStorage.getItem(doneKey(r.id, i)) === "1";
            return `<label class="action${done ? " done" : ""}">
              <input type="checkbox" data-i="${i}" ${done ? "checked" : ""} aria-label="Tandai selesai">
              <div><h3>${esc(a.judul)}</h3><p>${esc(a.langkah)}</p>${a.produk ? `<div class="prod">${esc(a.produk)}</div>` : ""}</div>
              <span class="eff">${esc(a.usaha || "")}</span></label>`;
          }).join("")}
        </div>
      </section>

      <section class="card">
        <h2 class="sec-title">${icon("bulb")} Insight dari ${r.postingan?.length || 0} postingan</h2>
        <div class="grid">
          ${(r.insight || []).map((n) => `
            <div class="insight"><span class="tag">${esc(n.label || "Insight")}</span>
              <h3>${esc(n.judul)}</h3><p>${esc(n.isi)}</p>
              <div class="refs">${(n.rujukan || []).map((k) => `<button type="button" data-ref="${k}">#${k}</button>`).join("")}</div>
            </div>`).join("")}
        </div>
      </section>

      ${(r.sorotan || []).length ? `
      <section class="card">
        <h2 class="sec-title">${icon("code")} Sorotan: repo, alat, dan bacaan</h2>
        <div class="spots">
          ${r.sorotan.map((s) => `
            <article class="spot">
              <div class="spot-head"><span class="kind">${esc(s.jenis)}</span>
                <span class="refs">${(s.dari || []).map((k) => `<button type="button" data-ref="${k}">#${k}</button>`).join("")}</span></div>
              <h3>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nama)}</a>` : esc(s.nama)}</h3>
              <dl>
                <dt>Apa ini</dt><dd>${esc(s.apa)}</dd>
                <dt>Kenapa penting</dt><dd>${esc(s.kenapa)}</dd>
                <dt>Untuk Anda</dt><dd class="you">${esc(s.untuk_anda)}</dd>
              </dl>
              ${(s.tautan || []).length ? `<div class="links">${s.tautan.map((t) => `<a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.label)}</a>`).join("")}</div>` : ""}
            </article>`).join("")}
        </div>
      </section>` : ""}

      <section class="card">
        <h2 class="sec-title">${icon("list")} Postingan yang dibaca</h2>
        <ol class="posts">
          ${(r.postingan || []).map((p) => `
            <li class="post" id="post-${p.no}"><span class="num">#${p.no}</span>
              <div><div class="who"><b>${esc(p.nama || p.penulis)}</b><span>@${esc(p.penulis)}</span><span>· ${esc(p.tanggal_label || fmt(p.tanggal, { day: "numeric", month: "short" }))}</span>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">buka di X</a>` : ""}</div>
              ${stats(p.statistik)}
              ${p.ringkasan ? `<p class="sum">${esc(p.ringkasan)}</p><details><summary>Teks asli</summary><p class="orig">${esc(p.teks)}</p></details>` : `<p>${esc(p.teks)}</p>`}
              </div></li>`).join("")}
        </ol>
      </section>`;

    $("#detail").querySelectorAll(".action input").forEach((cb) => cb.addEventListener("change", () => {
      localStorage.setItem(doneKey(r.id, cb.dataset.i), cb.checked ? "1" : "0");
      cb.closest(".action").classList.toggle("done", cb.checked);
    }));
    $("#detail").querySelectorAll("[data-ref]").forEach((b) => b.addEventListener("click", () => {
      const el = document.getElementById("post-" + b.dataset.ref); if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1400);
    }));
  }

  renderFilters(); renderList(); renderDetail();
})();
