import { store } from "./data.js?v=22";
import { spill, av, ago, dueIn, ic, toast, modal, openUpload, briefLinks } from "./app.js?v=22";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (t) => { if (t == null || isNaN(t)) return "0:00"; const m = Math.floor(t / 60), s = t - m * 60; return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1); };
const TAGS = { note: ["Note", "var(--s-client)"], changes: ["Change", "var(--s-qc)"], fixed: ["Fixed", "var(--s-delivered)"] };

export function renderReview(root, vid0, u) {
  const vidId = vid0.id;
  const V = () => store.video(vidId);
  const visible = () => { const v = V(); return u.role === "client" ? v.versions.slice(0, v.sentVersion || 0) : v.versions; };
  let cur = (visible().slice(-1)[0] || {}).v || 0;
  let filter = "all", mode = "tc", tag = u.role === "client" ? "changes" : "note", internal = u.role !== "client", drawMode = false, strokes = [], showing = null;
  const isOwner = u.role === "editor" && V().editorId === u.id;

  root.innerHTML = `<div class="review">
  <section class="stage-v" aria-label="Video player">
    <div class="vbar" id="rv-bar"></div>
    <div class="screenwrap" id="rv-screen"></div>
    <div class="ctrls" id="rv-ctrls">
      <div class="scrub" id="rv-scrub" role="slider" aria-label="Seek" tabindex="0"><div class="rail"></div><div class="fill" id="rv-fill"></div><div id="rv-mk"></div></div>
      <div class="row"><button class="btn sec sm" id="rv-play" aria-label="Play">${ic("play")}</button><span class="tm" id="rv-tm">0:00 / 0:00</span>
      <button class="btn ghost sm" id="rv-speed" title="Playback speed">1x</button><button class="btn ghost sm" id="rv-mute">Sound on</button>
      <span style="flex:1"></span><button class="btn ghost sm" id="rv-draw" aria-pressed="false">Draw</button><button class="btn ghost sm" id="rv-safe" aria-pressed="false" title="Show where Instagram buttons cover the video">Safe zone</button></div>
    </div>
  </section>
  <aside class="card side-panel" aria-label="Feedback">
    <div class="head2"><div class="row between"><h2>Feedback</h2><span class="mono dim" id="rv-count"></span></div>
    <div class="tabs" style="margin-top:12px" id="rv-filter">${["all", "open", "done"].map((f) => `<button data-f="${f}" class="${f === filter ? "on" : ""}">${{ all: "All", open: "Open", done: "Resolved" }[f]}</button>`).join("")}</div></div>
    <div class="cmts" id="rv-cmts"></div>
    <div class="compose">
      <div class="row between"><div class="seg" id="rv-mode"><button data-m="tc" class="on">At <span id="rv-at">0:00</span></button><button data-m="gen">General</button></div>
      <div class="seg" id="rv-tag"><button data-t="note" class="${tag === "note" ? "on" : ""}">Note</button><button data-t="changes" class="${tag === "changes" ? "on" : ""}">Change</button></div></div>
      <textarea class="inp" id="rv-text" rows="2" placeholder="${u.role === "client" ? "What should we change?" : "Leave a note at this moment"}" style="min-height:64px"></textarea>
      <div class="err" id="rv-err"></div>
      <div class="row between">${u.role !== "client" ? `<label class="row" style="gap:8px;font-size:12.5px;color:var(--muted);cursor:pointer"><button class="toggle on" id="rv-int" role="switch" aria-checked="true" aria-label="Only DGX can see"></button>DGX only</label>` : `<span class="dim" style="font-size:12px" id="rv-drawhint"></span>`}
      <button class="btn pri sm" id="rv-send">Send</button></div>
    </div>
  </aside></div>`;

  const $ = (s) => root.querySelector(s);
  let video = null, canvas = null, ctx = null, safe = null;

  /* ---------- screen ---------- */
  function paintScreen() {
    const v = V(); const ver = v.versions.find((x) => x.v === cur);
    const scr = $("#rv-screen"); video = null; canvas = null;
    if (!ver) { scr.innerHTML = `<div class="fio">${ic("film")}<b style="color:var(--cream)">No draft yet</b><span>${isOwner ? "Upload your first draft to start the review." : "The editor hasn't uploaded a draft yet."}</span>${isOwner ? `<button class="btn pri" id="rv-up0">${ic("up")} Upload draft</button>` : ""}</div>`; const b = $("#rv-up0"); if (b) b.onclick = () => openUpload(v.id); $("#rv-ctrls").style.display = "none"; return; }
    if (ver.kind === "frameio") { scr.innerHTML = `<div class="fio">${ic("link")}<b style="color:var(--cream)">This version is on Frame.io</b><span style="max-width:40ch">Watch it there, then leave general notes here so everything stays in one place.</span><a class="btn pri" href="${esc(ver.url)}" target="_blank" rel="noopener">Open in Frame.io</a></div>`; $("#rv-ctrls").style.display = "none"; mode = "gen"; syncSeg(); return; }
    $("#rv-ctrls").style.display = "";
    const driveId = ver.kind === "drive" ? (ver.url.match(/\/d\/([\w-]+)/) || [])[1] : null;
    const src = driveId ? "https://drive.google.com/uc?export=download&id=" + driveId : ver.url;
    scr.innerHTML = `<div class="vholder" id="rv-holder"><video id="rv-video" src="${esc(src)}" playsinline preload="metadata"></video><canvas id="rv-canvas"></canvas><div id="rv-safe-ov" style="display:none;position:absolute;pointer-events:none"></div></div>`;
    video = $("#rv-video"); canvas = $("#rv-canvas"); ctx = canvas.getContext("2d"); safe = $("#rv-safe-ov");
    video.addEventListener("loadedmetadata", () => { fit(); paintMarkers(); tick(); });
    video.addEventListener("timeupdate", tick); video.addEventListener("play", () => { showing = null; clearCanvas(); $("#rv-play").innerHTML = pauseIc; }); video.addEventListener("pause", () => ($("#rv-play").innerHTML = ic("play")));
    video.addEventListener("error", () => { if (driveId) { scr.innerHTML = `<iframe src="https://drive.google.com/file/d/${esc(driveId)}/preview" allow="autoplay; fullscreen" style="width:100%;height:100%;border:0;border-radius:10px"></iframe>`; $("#rv-ctrls").style.display = "none"; mode = "gen"; syncSeg(); return; } scr.innerHTML = `<div class="fio">${ic("film")}<b style="color:var(--cream)">Can't play this file here</b><span style="max-width:42ch">This file can't be played here. Check that the link is shared with anyone who has it.</span></div>`; $("#rv-ctrls").style.display = "none"; });
    bindDraw();
  }
  const pauseIc = `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`;
  function fit() {
    if (!video || !canvas) return;
    const W = video.clientWidth, Hh = video.clientHeight, ar = (video.videoWidth || 9) / (video.videoHeight || 16);
    let w = W, h = W / ar; if (h > Hh) { h = Hh; w = Hh * ar; }
    const r = { l: video.offsetLeft + (W - w) / 2, t: video.offsetTop + (Hh - h) / 2, w, h };
    Object.assign(canvas.style, { left: r.l + "px", top: r.t + "px", width: r.w + "px", height: r.h + "px", inset: "auto" });
    canvas.width = r.w * devicePixelRatio; canvas.height = r.h * devicePixelRatio;
    Object.assign(safe.style, { left: r.l + "px", top: r.t + "px", width: r.w + "px", height: r.h + "px",
      background: "linear-gradient(180deg,rgba(255,91,31,.2) 0 9%,transparent 9% 78%,rgba(255,91,31,.2) 78%),linear-gradient(90deg,transparent 0 86%,rgba(255,91,31,.2) 86%)", outline: "1px dashed rgba(255,160,90,.6)" });
    redraw();
  }
  window.addEventListener("resize", fit);
  function tick() {
    if (!video) return; const d = video.duration || 0, t = video.currentTime || 0;
    $("#rv-fill").style.width = d ? (t / d) * 100 + "%" : "0"; $("#rv-tm").textContent = fmt(t) + " / " + fmt(d); $("#rv-at").textContent = fmt(t);
  }

  /* ---------- drawing ---------- */
  function clearCanvas() { if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height); }
  function drawStrokes(list) {
    if (!ctx) return; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#FF7A45"; ctx.lineWidth = 4 * devicePixelRatio; ctx.shadowColor = "rgba(255,91,31,.8)"; ctx.shadowBlur = 8;
    list.forEach((s) => { ctx.beginPath(); s.forEach((p, i) => { const x = p[0] * canvas.width, y = p[1] * canvas.height; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); });
  }
  function redraw() { clearCanvas(); if (drawMode) drawStrokes(strokes); else if (showing) drawStrokes(showing); }
  function bindDraw() {
    let cur = null;
    canvas.addEventListener("pointerdown", (e) => { if (!drawMode) return; canvas.setPointerCapture(e.pointerId); const r = canvas.getBoundingClientRect(); cur = [[(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]]; strokes.push(cur); });
    canvas.addEventListener("pointermove", (e) => { if (!cur) return; const r = canvas.getBoundingClientRect(); cur.push([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]); redraw(); });
    canvas.addEventListener("pointerup", () => { cur = null; });
  }
  $("#rv-draw").onclick = () => {
    if (!video) return; drawMode = !drawMode; $("#rv-draw").setAttribute("aria-pressed", drawMode); $("#rv-draw").className = "btn sm " + (drawMode ? "sec" : "ghost"); $("#rv-draw").textContent = drawMode ? "Drawing… clear" : "Draw";
    if (drawMode) { video.pause(); strokes = []; mode = "tc"; syncSeg(); canvas.classList.add("draw"); } else { strokes = []; canvas.classList.remove("draw"); }
    redraw();
  };
  $("#rv-safe").onclick = () => { if (!safe) return; const on = safe.style.display === "none"; safe.style.display = on ? "" : "none"; $("#rv-safe").setAttribute("aria-pressed", on); $("#rv-safe").className = "btn sm " + (on ? "sec" : "ghost"); };

  /* ---------- controls ---------- */
  $("#rv-play").onclick = () => { if (!video) return; video.paused ? video.play() : video.pause(); };
  const speeds = [1, 1.5, 2, 0.5]; let si = 0;
  $("#rv-speed").onclick = () => { if (!video) return; si = (si + 1) % speeds.length; video.playbackRate = speeds[si]; $("#rv-speed").textContent = speeds[si] + "x"; };
  $("#rv-mute").onclick = () => { if (!video) return; video.muted = !video.muted; $("#rv-mute").textContent = video.muted ? "Muted" : "Sound on"; };
  const seekTo = (x) => { if (!video || !video.duration) return; const r = $("#rv-scrub").getBoundingClientRect(); video.currentTime = Math.max(0, Math.min(1, (x - r.left) / r.width)) * video.duration; tick(); };
  $("#rv-scrub").addEventListener("pointerdown", (e) => { if (e.target.closest(".mk")) return; seekTo(e.clientX); const mv = (ev) => seekTo(ev.clientX); window.addEventListener("pointermove", mv); window.addEventListener("pointerup", () => window.removeEventListener("pointermove", mv), { once: true }); });
  $("#rv-scrub").addEventListener("keydown", (e) => { if (!video) return; if (e.key === "ArrowRight") video.currentTime += 1; if (e.key === "ArrowLeft") video.currentTime -= 1; });
  root.addEventListener("keydown", (e) => { if (e.target.matches("textarea,input,select")) return; if (e.code === "Space" && video) { e.preventDefault(); video.paused ? video.play() : video.pause(); } });

  /* ---------- composer ---------- */
  function syncSeg() {
    root.querySelectorAll("#rv-mode button").forEach((b) => b.classList.toggle("on", b.dataset.m === mode));
    root.querySelectorAll("#rv-tag button").forEach((b) => b.classList.toggle("on", b.dataset.t === tag));
  }
  root.querySelectorAll("#rv-mode button").forEach((b) => (b.onclick = () => { mode = b.dataset.m; syncSeg(); }));
  root.querySelectorAll("#rv-tag button").forEach((b) => (b.onclick = () => { tag = b.dataset.t; syncSeg(); }));
  const intBtn = $("#rv-int"); if (intBtn) intBtn.onclick = () => { internal = !internal; intBtn.classList.toggle("on", internal); intBtn.setAttribute("aria-checked", internal); };
  $("#rv-text").addEventListener("focus", () => { if (video && !video.paused) video.pause(); });
  $("#rv-text").addEventListener("input", () => ($("#rv-err").textContent = ""));
  $("#rv-send").onclick = () => {
    const text = $("#rv-text").value.trim(); if (!text) { $("#rv-err").textContent = "Write your note first."; return; }
    if (!cur) { $("#rv-err").textContent = "There's no draft to comment on yet."; return; }
    const t = mode === "tc" && video ? Math.round(video.currentTime * 10) / 10 : null;
    store.comment(vidId, { v: cur, t, text, by: u.id, internal: u.role === "client" ? false : internal, tag, drawing: strokes.length ? strokes : null });
    $("#rv-text").value = ""; strokes = []; if (drawMode) $("#rv-draw").click(); toast("Note added");
  };

  /* ---------- comments ---------- */
  function list() {
    const v = V(); return v.comments.filter((c) => c.v === cur && (u.role !== "client" || !c.internal)).filter((c) => filter === "all" || (filter === "open" ? !c.resolved : c.resolved)).sort((a, b) => (a.t ?? 1e9) - (b.t ?? 1e9) || a.at - b.at);
  }
  function paintComments() {
    const v = V(); const all = v.comments.filter((c) => c.v === cur && (u.role !== "client" || !c.internal));
    $("#rv-count").textContent = all.filter((c) => !c.resolved).length + " open";
    const items = list();
    $("#rv-cmts").innerHTML = items.length ? items.map((c) => {
      const by = store.user(c.by); const [tl, tc] = TAGS[c.resolved && c.tag === "changes" ? "fixed" : c.tag] || TAGS.note;
      const roleLbl = by?.role === "client" ? "Client" : by?.role === "admin" ? "DGX" : by?.code;
      const canResolve = u.role === "admin" || (isOwner && c.tag !== "note");
      return `<div class="cmt ${c.resolved ? "done" : ""}"><div class="row">${av(by, "sm")}<b style="color:var(--cream);font-size:13px">${esc(u.role === "client" && by?.role === "editor" ? by.name : by?.name)}</b><span class="dim" style="font-size:11.5px">${esc(roleLbl || "")}</span><span class="dim" style="font-size:11.5px;margin-left:auto">${ago(c.at)}</span></div>
      <div class="row" style="margin-top:8px;gap:6px">${c.t != null ? `<button class="tc" data-seek="${c.t}" data-id="${c.id}">${fmt(c.t)}</button>` : `<span class="dim mono" style="font-size:11.5px">General</span>`}<span class="pill" style="--c:${tc};height:20px;font-size:11px">${tl}</span>${c.internal ? `<span class="tag" style="height:20px">DGX only</span>` : ""}${c.drawing ? `<span class="tag" style="height:20px">Drawing</span>` : ""}</div>
      <p>${esc(c.text)}</p>${canResolve ? `<div style="margin-top:8px"><button class="btn ghost sm" data-res="${c.id}">${c.resolved ? "Reopen" : c.tag === "changes" ? "Mark fixed" : "Resolve"}</button></div>` : ""}</div>`;
    }).join("") : `<div class="empty"><b>${filter === "all" ? "No notes on V" + cur + " yet" : "Nothing here"}</b>${filter === "all" ? "Pause the video and write what you see. Notes stick to the exact moment." : ""}</div>`;
    root.querySelectorAll("[data-seek]").forEach((b) => (b.onclick = () => { if (!video) return; video.pause(); video.currentTime = Number(b.dataset.seek); const c = V().comments.find((x) => x.id === b.dataset.id); showing = c?.drawing || null; setTimeout(redraw, 60); tick(); }));
    root.querySelectorAll("[data-res]").forEach((b) => (b.onclick = () => { const c = V().comments.find((x) => x.id === b.dataset.res); store.resolve(vidId, c.id, !c.resolved); }));
  }
  function paintMarkers() {
    if (!video || !video.duration) { $("#rv-mk").innerHTML = ""; return; }
    $("#rv-mk").innerHTML = V().comments.filter((c) => c.v === cur && c.t != null && (u.role !== "client" || !c.internal)).map((c) => `<button class="mk ${c.resolved ? "ok" : c.internal ? "int" : ""}" style="left:${(c.t / video.duration) * 100}%" title="${esc(fmt(c.t) + " " + c.text)}" data-t="${c.t}" aria-label="Note at ${fmt(c.t)}"></button>`).join("");
    root.querySelectorAll("#rv-mk .mk").forEach((m) => (m.onclick = (e) => { e.stopPropagation(); video.pause(); video.currentTime = Number(m.dataset.t); tick(); }));
  }
  root.querySelectorAll("#rv-filter button").forEach((b) => (b.onclick = () => { filter = b.dataset.f; root.querySelectorAll("#rv-filter button").forEach((x) => x.classList.toggle("on", x === b)); paintComments(); }));

  /* ---------- top bar + decisions ---------- */
  function paintBar() {
    const v = V(); const c = store.client(v.clientId); const e = store.user(v.editorId); const vers = visible();
    const verBtns = vers.map((x) => `<button class="btn ${x.v === cur ? "sec" : "ghost"} sm" data-ver="${x.v}" title="Uploaded ${ago(x.at)}">V${x.v}</button>`).join("");
    let acts = "";
    if (u.role === "admin") {
      if (v.stage === "qc") acts = `<button class="btn warn sm" id="rv-fix">Needs a fix</button><button class="btn pri sm" id="rv-ok">${ic("check")} QC done, send to client</button>`;
      else if (v.stage === "client") acts = `<span class="muted" style="font-size:12.5px">Waiting on client</span><button class="btn ok sm" id="rv-appr">Mark approved</button>`;
      else if (v.stage === "editing") acts = `<span class="muted" style="font-size:12.5px">Editor is working · ${dueIn(v.due)}</span>`;
      acts += `<select class="inp" id="rv-assign" style="width:auto;padding:5px 8px;font-size:12.5px" aria-label="Editor"><option value="">Unassigned</option>${store.editors().map((x) => `<option value="${x.id}" ${x.id === v.editorId ? "selected" : ""}>${esc(x.name)} ${esc(x.code)}</option>`).join("")}</select>`;
    } else if (isOwner) {
      if (v.stage === "editing") acts = `<button class="btn pri sm" id="rv-up">${ic("up")} Upload V${v.versions.length + 1}</button>`;
      else if (v.stage === "qc") acts = `<span class="muted" style="font-size:12.5px">Waiting on DGX QC</span>`;
      else if (v.stage === "client") acts = `<span class="muted" style="font-size:12.5px">With the client</span>`;
    } else if (u.role === "client" && v.stage === "client" && cur === v.sentVersion) {
      acts = `<button class="btn warn sm" id="rv-chg">Request changes</button><button class="btn ok sm" id="rv-cappr">${ic("check")} Approve</button>`;
    }
    $("#rv-bar").innerHTML = `<span class="code">${esc(v.code)}</span><b style="color:var(--cream)">${esc(v.title)}</b>${spill(v)}${briefLinks(v) ? `<span class="row" style="gap:6px">${briefLinks(v)}</span>` : ""}<span class="dim" style="font-size:12.5px">${esc(c.name)}</span>${e ? `<span class="row" style="gap:6px;font-size:12.5px">${av(e, "sm")}${esc(e.name)} <span class="code">${esc(e.code)}</span></span>` : ""}<span style="flex:1"></span><div class="row" style="gap:4px">${verBtns}</div>${acts ? `<div class="row wrap" style="flex-basis:100%;justify-content:flex-end;gap:8px;padding-top:4px">${acts}</div>` : ""}`;
    root.querySelectorAll("[data-ver]").forEach((b) => (b.onclick = () => { cur = Number(b.dataset.ver); showing = null; paintAll(); }));
    const bind = (id, fn) => { const b = $(id); if (b) b.onclick = fn; };
    bind("#rv-ok", () => { store.qcDone(v.id); toast(`${v.code} sent to ${c.name}`); });
    bind("#rv-fix", () => askNote("Send back to the editor", "What needs fixing? Your notes on this version go with it.", (t) => { if (t) store.comment(v.id, { v: cur, t: null, text: t, by: u.id, internal: true, tag: "changes" }); store.needsFix(v.id); toast(`${v.code} sent back to ${e?.name || "the editor"}`); }));
    bind("#rv-appr", () => { store.approve(v.id); toast(`${v.code} delivered. Payout logged for ${e?.name || "the editor"}.`); });
    bind("#rv-up", () => openUpload(v.id));
    bind("#rv-cappr", () => { store.approve(v.id); toast("Approved. Thanks! Your DGX team has been told."); });
    bind("#rv-chg", () => askNote("Request changes", "Anything else to add? Your notes on the video are already included.", (t) => { if (t) store.comment(v.id, { v: cur, t: null, text: t, by: u.id, internal: false, tag: "changes" }); store.requestChanges(v.id); toast("Sent to your editor"); }, true));
    const as = $("#rv-assign"); if (as) as.onchange = () => { store.assign(v.id, as.value || null); toast(as.value ? `Assigned to ${store.user(as.value).name}` : "Moved back to the pool"); };
  }
  function askNote(title, hint, fn, optional = true) {
    modal(title, `<p class="muted" style="font-size:13px">${esc(hint)}</p><textarea class="inp" id="an1" placeholder="Optional note"></textarea>`, `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="an2">Send</button>`, (s, close) => { s.querySelector("#an2").onclick = () => { fn(s.querySelector("#an1").value.trim()); close(); }; });
  }

  function paintAll() { paintBar(); paintScreen(); paintComments(); syncSeg(); }
  window.__rvRefresh = () => {
    const v = V(); if (!v) return;
    const vis = visible(); const latest = (vis.slice(-1)[0] || {}).v || 0;
    const hadVideo = !!v.versions.find((x) => x.v === cur);
    if (!hadVideo && latest) { cur = latest; paintAll(); return; }
    if (latest > cur && u.role !== "admin") { cur = latest; paintAll(); return; }
    paintBar(); paintComments(); paintMarkers();
  };
  paintAll();
}
