import { store, STAGES, H, D, now, DEMO } from "./data.js?v=23";
import { renderReview } from "./review.js?v=23";

// Always run the newest version: if index.html points to a newer app.js, reload once.
(async () => { try { const mine = (import.meta.url.match(/v=(\d+)/) || [])[1]; const t = await (await fetch("./index.html?nc=" + Date.now(), { cache: "no-store" })).text(); const live = (t.match(/app\.js\?v=(\d+)/) || [])[1]; if (mine && live && mine !== live && sessionStorage.getItem("dgxhq.rl") !== live) { sessionStorage.setItem("dgxhq.rl", live); location.reload(); } } catch {} })();


/* ---------- tiny helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const stageOf = (k) => STAGES.find((s) => s.key === k);
const sColor = (k) => `var(--s-${k})`;
export const pill = (k) => `<span class="pill" style="--c:${sColor(k)}">${stageOf(k).label}</span>`;
export const av = (u, cls = "") => u ? `<span class="av ${cls}" style="--h:${u.hue ?? 20}" title="${esc(u.name)}">${esc((u.name || "?")[0])}</span>` : `<span class="av ${cls}" style="--h:0;filter:grayscale(1)">?</span>`;
export function statusOf(v) {
  const n = v.versions.length, last = v.versions[n - 1];
  if (v.stage === "pool") return { key: "pool", label: "Not started", detail: "Waiting for an editor" };
  if (v.stage === "editing" && n) return { key: "changes", label: "Changes requested", detail: `Fixing notes on V${n}` };
  if (v.stage === "editing") return { key: "editing", label: "With editor", detail: "Working on V1" };
  if (v.stage === "qc") return { key: "qc", label: "Sent for review", detail: `V${n} sent ${ago(last.at)}, waiting on DGX` };
  if (v.stage === "client") return { key: "client", label: "With client", detail: `V${n} sent ${ago(v.sentAt || last.at)}` };
  return { key: "delivered", label: "Approved", detail: `Approved ${ago(v.delivered)}` };
}
export const spill = (v) => { const s = statusOf(v); return `<span class="pill" style="--c:var(--s-${s.key})">${s.label}</span>`; };
/* admin client scope: "" = all clients */
const SCOPE = "dgxhq.scope";
export const scope = () => { const u = me(); if (!u || u.role !== "admin") return ""; const id = sessionStorage.getItem(SCOPE) || ""; return id && store.client(id) ? id : ""; };
const SV = () => { const id = scope(); return id ? store.db.videos.filter((v) => v.clientId === id) : store.db.videos; };
const SE = () => { const id = scope(); return id ? store.editors().filter((e) => store.client(id).editors.includes(e.id)) : store.editors(); };
export const ago = (t) => { const s = Math.max(1, Math.round((now() - t) / 1000)); if (s < 60) return "just now"; const m = Math.round(s / 60); if (m < 60) return m + "m ago"; const h = Math.round(m / 60); if (h < 24) return h + "h ago"; return Math.round(h / 24) + "d ago"; };
export const dueIn = (t) => { const d = t - now(); const late = d < 0; const a = Math.abs(d); const h = Math.round(a / H); const txt = h < 1 ? "under 1h" : h < 48 ? h + "h" : Math.round(h / 24) + "d"; return late ? `<span class="late">${txt} late</span>` : `due in ${txt}`; };
export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
export function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; $("#toasts").appendChild(t); setTimeout(() => t.remove(), 3200); }

const I = {
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  users: '<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7.5M21 21v-1a6 6 0 0 0-4-5.6"/>',
  brief: '<path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16"/>',
  play: '<path d="M6 4l14 8-14 8z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
  feed: '<path d="M4 6h16M4 12h10M4 18h7"/>',
  hire: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 13-6M18 15v6M15 18h6"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 21h8M9 17h6v4H9z"/>',
  loop: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
  wallet: '<path d="M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4zM4 7l12-3v3M16 13h2"/>',
  desk: '<path d="M3 9h18M5 9v10M19 9v10M8 5h8v4H8z"/>',
  film: '<path d="M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  up: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  check: '<path d="M5 12l4 4 10-10"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  out: '<path d="M14 4h6v16h-6M10 8l-4 4 4 4M6 12h10"/>',
};
export const ic = (n, cls = "ic") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ""}</svg>`;

/* ---------- session (per tab, so one browser can test all roles) ---------- */
const SK = "dgxhq.me";
export const me = () => { if (store.mode === "live") return store.meId ? store.user(store.meId) || null : null; const id = sessionStorage.getItem(SK); return id ? store.user(id) : null; };
const signIn = (id) => { sessionStorage.setItem(SK, id); };
const signOut = async () => { if (store.mode === "live") { await store.signOut(); } sessionStorage.removeItem(SK); location.hash = "#/login"; render(); };

/* ---------- actions (event delegation) ---------- */
const acts = {};
export const on = (name, fn) => (acts[name] = fn);
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const fn = acts[el.dataset.act]; if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-chg]"); if (!el) return;
  const fn = acts[el.dataset.chg]; if (fn) fn(el, e);
});

/* ---------- modal ---------- */
export function modal(title, body, foot, onMount) {
  const s = document.createElement("div"); s.className = "scrim";
  s.innerHTML = `<div class="modal card" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mh"><h2>${esc(title)}</h2><button class="btn ghost sm" data-close aria-label="Close">${ic("x")}</button></div><div class="mb">${body}</div>${foot ? `<div class="mf">${foot}</div>` : ""}</div>`;
  document.body.appendChild(s);
  const close = () => s.remove();
  s.addEventListener("click", (e) => { if (e.target === s || e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", k); } });
  const first = s.querySelector("input,select,textarea"); if (first) setTimeout(() => first.focus(), 50);
  if (onMount) onMount(s, close);
  return { el: s, close };
}

/* ---------- 3D tilt ---------- */
function bindTilt(root) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer:fine)").matches) return;
  root.querySelectorAll(".tilt").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const k = Number(c.dataset.k || 6);
      c.style.transform = `perspective(900px) rotateX(${((0.5 - y) * k).toFixed(2)}deg) rotateY(${((x - 0.5) * k).toFixed(2)}deg) translateZ(0)`;
      c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
    });
    c.addEventListener("pointerleave", () => { c.style.transform = ""; });
  });
}

/* ---------- routes ---------- */
const NAV = {
  admin: [
    ["overview", "Overview", "grid"], ["approvals", "Approvals", "check"], ["users", "All users", "users"], ["progress", "Progress", "feed"], ["clients", "Clients", "brief"], ["editors", "Editors", "users"], ["qc", "Review queue", "film"], ["feed", "Live feed", "bell"],
    ["g", "Grow"], ["hiring", "Hiring", "hire"], ["leaderboard", "Leaderboard", "trophy"], ["loops", "Revision loops", "loop"], ["payouts", "Payouts", "wallet"],
  ],
  editor: [["desk", "My desk", "desk"], ["progress", "Progress", "feed"], ["pool", "Open videos", "film"], ["myupdates", "My updates", "bell"]],
  client: [["projects", "My videos", "film"], ["progress", "Progress", "feed"]],
};
const HOME = { admin: "overview", editor: "desk", client: "projects" };

function counts(u) {
  const db = store.db;
  if (u.role === "admin") return { approvals: db.users.filter((x) => x.role !== "admin" && x.status === "pending").length || "", clients: db.clients.filter((c) => c.pending).length || "", qc: SV().filter((v) => v.stage === "qc").length, feed: db.alarms.filter((a) => a.status === "ringing").length || "", hiring: db.applications.filter((a) => a.status === "new").length || "" };
  if (u.role === "editor") { const mine = db.clients.filter((c) => c.editors.includes(u.id)).map((c) => c.id); return { desk: db.videos.filter((v) => v.editorId === u.id && v.stage !== "delivered").length, pool: db.videos.filter((v) => v.stage === "pool" && mine.includes(v.clientId)).length }; }
  return { projects: db.videos.filter((v) => v.clientId === u.clientId && v.stage !== "delivered").length };
}

function shell(u, route, inner, crumb) {
  const c = counts(u);
  const nav = NAV[u.role].map((n) => n.length === 2 ? `<div class="grp">${n[1]}</div>` : `<a href="#/${n[0]}" class="${route === n[0] ? "on" : ""}">${ic(n[2])}<span>${n[1]}</span>${c[n[0]] ? `<span class="ct">${c[n[0]]}</span>` : ""}</a>`).join("");
  const sub = u.role === "admin" ? "Admin" : u.role === "editor" ? u.code : "Client";
  const ringing = store.db.alarms.filter((a) => a.status === "ringing").length;
  return `<div class="shell">
  <aside class="side"><div class="brand"><img src="logo.png" alt="DGX"><b>HQ</b>${store.mode === "demo" ? "<span>demo</span>" : ""}</div><nav class="nav" aria-label="Main">${nav}</nav>
  <div class="side-foot">${av(u)}<div class="who"><b>${esc(u.name)}</b><span>${esc(sub)}</span></div><button data-act="signout">Switch</button></div></aside>
  <main class="main"><header class="top">${u.role === "admin" ? `<select class="inp scope" data-chg="scope" aria-label="Show client"><option value="">All clients</option>${store.db.clients.filter((c) => !c.pending).map((c) => `<option value="${c.id}" ${scope() === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>` : ""}<div class="crumb">${crumb}</div><div class="sp"></div>
  ${u.role === "admin" ? `<a class="bell" href="#/feed" aria-label="Live feed">${ic("bell")}${ringing ? `<b>${ringing}</b>` : ""}</a>` : ""}
  ${u.role === "editor" ? `<button class="btn sec sm" data-act="post-update">${ic("feed")} Post update</button>` : ""}
  </header><div class="view" id="view"><div class="view-in">${inner}</div></div></main></div>`;
}

let lastScroll = 0;
function render() {
  const app = $("#app");
  const hash = /access_token|error_description/.test(location.hash) ? "" : (location.hash.replace(/^#\/?/, "") || "");
  const [route, arg] = hash.split("/");
  if (route === "apply") { app.innerHTML = applyPage(); bindTilt(app); return; }
  const u = me();
  if (route === "dgx-team" && !u && store.mode === "live") { app.innerHTML = loginPage(); bindTilt(app); bindLogin(); teamSignup(); return; }
  if (!u || route === "login" || !route) { if (u && !route) { location.hash = "#/" + HOME[u.role]; return; } if (u && route === "login") { location.hash = "#/" + (u.pending ? "pending" : HOME[u.role]); return; } app.innerHTML = loginPage(); bindTilt(app); bindLogin(); return; }
  if (store.mode === "demo" && u.role === "admin") { sessionStorage.removeItem(SK); location.hash = "#/login"; return; }
  if (u.pending) { app.innerHTML = pendingPage(u); setTimeout(askPin, 900); return; }
  if (route === "pending") { location.hash = "#/" + HOME[u.role]; return; }
  const allowed = NAV[u.role].map((n) => n[0]).concat(u.role === "admin" ? ["client", "review"] : ["review"]);
  if (!allowed.includes(route)) { location.hash = "#/" + HOME[u.role]; return; }
  const v = $("#view"); lastScroll = v ? v.scrollTop : 0;
  window.__rvRefresh = null;
  if (route === "review") {
    const vid = store.video(arg);
    if (!vid || !canSee(u, vid)) { location.hash = "#/" + HOME[u.role]; return; }
    app.innerHTML = shell(u, "review", `<div id="rv"></div>`, `<a href="#/${HOME[u.role]}" class="muted" style="text-decoration:none">Back</a> <span class="dim">/</span> <b>${esc(vid.code)} ${esc(vid.title)}</b>`);
    renderReview($("#rv"), vid, u);
  } else {
    const [inner, crumb, after] = VIEWS[route](u, arg);
    app.innerHTML = shell(u, route, inner, crumb);
    if (after) after($("#view")); setTimeout(askPin, 900);
  }
  bindTilt(app);
  const nv = $("#view"); if (nv && sameRoute === hash) nv.scrollTop = lastScroll;
  sameRoute = hash;
  checkAlarm(u);
  maybeWelcome(u);
}
let sameRoute = "";
function canSee(u, v) {
  if (u.role === "admin") return true;
  if (u.role === "editor") { const c = store.client(v.clientId); return v.editorId === u.id || (v.stage === "pool" && c.editors.includes(u.id)); }
  return v.clientId === u.clientId && (v.sentVersion || 0) > 0;
}

function pendingPage(u) {
  return `<div class="public"><div class="wrap" style="max-width:560px;padding-top:90px;text-align:center"><img src="logo.png" alt="DGX" style="height:24px;width:auto"><div class="card pad" style="margin-top:34px;text-align:left"><h1>Thanks, ${esc(u.name)}</h1><p class="lede">Your account is waiting for approval. DGX only works with a few clients at a time, so Rohit or Jashan check every new account first. We'll message you on WhatsApp when you're in. Until then nothing in DGX HQ is visible to you.</p><div class="row" style="margin-top:20px"><button class="btn sec" data-act="signout">Sign out</button></div></div></div></div>`;
}

/* ---------- login ---------- */
function loginLive() {
  return `<div class="login"><section class="left"><img src="logo.png" alt="DGX" style="height:26px;width:auto;align-self:flex-start;margin-bottom:34px">
  <h1>Great editors.<br>Serious clients.<br><em>One place.</em></h1>
  <p class="lede" style="font-size:16px;max-width:52ch">Clients struggle to find editors who deliver quality on time. Good editors struggle to find clients with steady, serious work. DGX HQ brings both together.</p>
  <div class="pitch"><div><b>For clients</b><span>Hand-picked editors who passed a paid trial, and every video tracked from raw files to approved.</span></div><div><b>For editors</b><span>Verified clients, clear briefs and regular work, with payouts tracked for every video.</span></div></div>
  <div class="row" style="margin-top:30px;gap:10px"><a class="btn sec" href="#/apply">Join as an editor</a><button class="btn ghost" data-act="client-signup">Sign up as a client</button></div>
  <p style="margin-top:16px;font-size:14px">Already have an account? <a href="#" data-act="go-login" style="color:var(--ember-2);font-weight:600">Log in</a></p>
  <p class="dim" style="margin-top:10px;font-size:12.5px">Just looking? <a href="?demo#/login" style="color:var(--ember-2)">Open the demo</a> with sample data.</p></section>
  <section class="rside"><div class="monolith card tilt pad" data-k="6"><div class="lift"><h2>Sign in</h2><p class="muted" style="margin:6px 0 18px;font-size:13px">Log in with your email and your 6-digit PIN. You stay logged in on this device after that.</p>
  <form id="lf" class="stack" novalidate><div class="field"><label for="le">Email</label><input id="le" class="inp" type="email" autocomplete="email"></div><div class="field"><label for="lp">PIN</label><input id="lp" class="inp pin" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" placeholder="••••••"></div><div class="err" id="lerr"></div><button class="btn pri" style="height:42px" type="submit">Log in</button><p class="dim" style="font-size:12.5px;margin-top:4px">Forgot your PIN? <a href="#" data-act="go-link" style="color:var(--ember-2)">Get a login link by email</a></p></form></div></div></section></div>`;
}
const linkErr = (m) => /signups not allowed|not found|user not/i.test(m) ? "No account with this email yet. Sign up first." : /rate|too many|seconds/i.test(m) ? "Too many login emails right now. Try again in a few minutes." : m;
const sentMsg = (em) => `<div style="text-align:center;padding:8px 0"><div style="font-size:34px">✉</div><h2 style="margin-top:8px">Check your email</h2><p class="muted" style="font-size:13.5px;margin-top:8px">We sent a login link to <b>${esc(em)}</b>. Open it on this device and you're in. Check spam if you don't see it.</p></div>`;
const pinErr = (m) => /invalid login|credentials/i.test(m) ? "Wrong email or PIN." : /rate|too many/i.test(m) ? "Too many tries. Wait a few minutes and try again." : m;
const okPin = (x) => /^\d{6}$/.test(x);
async function doLogin(em, pin, errEl, btn, label, close) {
  if (!/^\S+@\S+\.\S+$/.test(em)) { errEl.textContent = "Enter your email."; return; } if (!okPin(pin)) { errEl.textContent = "Enter your 6-digit PIN."; return; }
  btn.disabled = true; btn.textContent = "Logging in…";
  try { await store.signIn(em, pin); close && close(); unlockAudio(); const u = me(); location.hash = "#/" + (u && !u.pending ? HOME[u.role] : "pending"); render(); }
  catch (err) { errEl.textContent = pinErr(err.message); btn.disabled = false; btn.textContent = label; }
}
on("go-login", () => {
  modal("Log in", `<div class="field"><label for="me1">Email</label><input id="me1" class="inp" type="email" autocomplete="email"></div><div class="field"><label for="mp1">PIN</label><input id="mp1" class="inp pin" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" placeholder="••••••"></div><div class="err" id="merr"></div><p class="dim" style="font-size:12.5px">Forgot your PIN? <a href="#" data-act="go-link" style="color:var(--ember-2)">Get a login link by email</a></p>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="mgo">Log in</button>`, (s, close) => {
      s.querySelectorAll("input").forEach((i) => { i.oninput = () => ($("#merr", s).textContent = ""); i.onkeydown = (e) => { if (e.key === "Enter") $("#mgo", s).click(); }; });
      setTimeout(() => $("#me1", s)?.focus(), 50);
      $("#mgo", s).onclick = () => doLogin($("#me1", s).value.trim().toLowerCase(), $("#mp1", s).value.trim(), $("#merr", s), $("#mgo", s), "Log in", close);
    });
});
on("go-link", () => {
  document.querySelector(".scrim [data-close]")?.click();
  modal("Get a login link", `<p class="muted" style="font-size:13px;margin-bottom:14px">We email you a link. Open it on this device and you're in, then set a new PIN.</p><div class="field"><label for="ml1">Email</label><input id="ml1" class="inp" type="email" autocomplete="email"></div><div class="err" id="mlerr"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="mlgo">Send link</button>`, (s) => {
      $("#mlgo", s).onclick = async () => { const em = $("#ml1", s).value.trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(em)) { $("#mlerr", s).textContent = "Enter your email."; return; }
        const b = $("#mlgo", s); b.disabled = true; b.textContent = "Sending…";
        try { await store.sendLoginLink(em); $("#mlerr", s).parentElement.innerHTML = sentMsg(em); b.remove(); } catch (err) { $("#mlerr", s).textContent = linkErr(err.message); b.disabled = false; b.textContent = "Send link"; } };
    });
});
function bindLogin() {
  const f = $("#lf"); if (!f) return;
  f.querySelectorAll("input").forEach((i) => (i.oninput = () => ($("#lerr").textContent = "")));
  f.onsubmit = (e) => { e.preventDefault(); doLogin($("#le").value.trim().toLowerCase(), $("#lp").value.trim(), $("#lerr"), f.querySelector("button[type=submit]"), "Log in"); };
}
/* ask people who have no PIN yet (old accounts) to set one */
function askPin() {
  if (store.mode !== "live" || !store.needsPin() || sessionStorage.getItem("dgxhq.pinlater") || document.querySelector(".scrim")) return;
  modal("Set your 6-digit PIN", `<p class="muted" style="font-size:13px;margin-bottom:14px">Next time you log in, you'll use your email and this PIN.</p><div class="field"><label for="sp1">6-digit PIN</label><input id="sp1" class="inp pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" placeholder="••••••"></div><div class="err" id="sperr"></div>`,
    `<button class="btn ghost" data-close id="splater">Later</button><button class="btn pri" id="spgo">Save PIN</button>`, (s, close) => {
      $("#splater", s).addEventListener("click", () => sessionStorage.setItem("dgxhq.pinlater", "1"));
      $("#spgo", s).onclick = async () => { const pin = $("#sp1", s).value.trim(); if (!okPin(pin)) { $("#sperr", s).textContent = "Use exactly 6 numbers."; return; }
        $("#spgo", s).disabled = true; try { await store.setPin(pin); close(); toast("PIN saved. Use your email and this PIN to log in."); } catch (err) { $("#sperr", s).textContent = err.message; $("#spgo", s).disabled = false; } };
    });
}
const rndPw = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), (x) => x.toString(16).padStart(2, "0")).join("");
function teamSignup() {
  modal("Create your team account", `<p class="muted" style="font-size:13px;margin-bottom:14px">Only for DGX admins. Use the Gmail that Rohit added to the admin list. Anyone else stays waiting for approval.</p><div class="field"><label for="tn">Your name</label><input id="tn" class="inp"></div><div class="field"><label for="te">Email</label><input id="te" class="inp" type="email"></div><div class="field"><label for="tw">WhatsApp number</label><input id="tw" class="inp" type="tel" placeholder="With country code"></div><div class="field"><label for="tpin">Create a 6-digit PIN</label><input id="tpin" class="inp pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" placeholder="••••••"><span class="dim" style="font-size:12px">You log in with your email and this PIN.</span></div><div class="err" id="terr"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="tgo">Create account</button>`, (s, close) => {
      s.querySelectorAll("input").forEach((i) => (i.oninput = () => ($("#terr", s).textContent = "")));
      $("#tgo", s).onclick = async () => { const name = $("#tn", s).value.trim(), email = $("#te", s).value.trim().toLowerCase(), whatsapp = $("#tw", s).value.trim(), pw = $("#tpin", s).value.trim();
        if (!name) { $("#terr", s).textContent = "Enter your name."; return; } if (!/^\S+@\S+\.\S+$/.test(email)) { $("#terr", s).textContent = "Enter a valid email."; return; } if (!okPin(pw)) { $("#terr", s).textContent = "Create a 6-digit PIN."; return; }
        $("#tgo", s).disabled = true; try { const r = await store.signUp({ email, password: pw, role: "team", name, whatsapp, pin_set: true }); close(); if (r.needsConfirm) { toast("Check your email to confirm, then sign in."); return; } unlockAudio(); const u = me(); location.hash = "#/" + (u && !u.pending ? HOME[u.role] : "pending"); render(); } catch (err) { $("#terr", s).textContent = /already/i.test(err.message) ? "This email already has an account. Use Log in instead." : err.message; $("#tgo", s).disabled = false; } };
    });
}
function loginPage() {
  if (store.mode === "live") return loginLive();
  const db = store.db;
  const row = (u, sub) => `<button class="who-btn" data-act="login" data-id="${u.id}">${av(u)}<div><b>${esc(u.name)}</b><span>${esc(sub)}</span></div></button>`;
  return `<div class="login">
  <section class="left"><img src="logo.png" alt="DGX" style="height:26px;width:auto;align-self:flex-start;margin-bottom:34px">
  <h1>Great editors.<br>Serious clients.<br><em>One place.</em></h1>
  <p class="lede" style="font-size:16px;max-width:52ch">Clients struggle to find editors who deliver quality on time. Good editors struggle to find clients with steady, serious work. DGX HQ brings both together.</p>
  <div class="pitch"><div><b>For clients</b><span>Hand-picked editors who passed a paid trial, and every video tracked from raw files to approved.</span></div><div><b>For editors</b><span>Verified clients, clear briefs and regular work, with payouts tracked for every video.</span></div></div>
  <div class="chips3d"><div class="chip3"><b>${db.users.filter((u) => u.role === "editor").length}</b>editors</div><div class="chip3"><b>${db.clients.length}</b>clients</div><div class="chip3"><b>${db.videos.filter((v) => v.stage !== "delivered").length}</b>videos in motion</div></div>
  <div class="row" style="margin-top:30px;gap:10px"><a class="btn sec" href="#/apply">Join as an editor</a><button class="btn ghost" data-act="client-signup">Sign up as a client</button></div></section>
  <section class="rside"><div class="monolith card tilt pad" data-k="8">
  <div class="lift"><h2>Sign in</h2><p class="muted" style="margin:6px 0 18px;font-size:13px">Demo with sample data. Pick an editor or a client to see what they see.</p>
  <p class="dim" style="margin:0 0 8px;font-size:12px">Editors</p><div class="stack">${store.editors().map((u) => row(u, u.code)).join("")}</div>
  <p class="dim" style="margin:16px 0 8px;font-size:12px">Clients</p><div class="stack">${db.users.filter((u) => u.role === "client" && !u.pending).map((u) => row(u, "Client portal")).join("")}</div>
  </div></div></section></div>`;
}
on("login", (el) => { signIn(el.dataset.id); unlockAudio(); const u = me(); if (u.role === "editor" && "Notification" in window && Notification.permission === "default") Notification.requestPermission(); location.hash = "#/" + HOME[u.role]; });
on("signout", () => { stopSound(); signOut(); });


on("scope", (el) => { sessionStorage.setItem(SCOPE, el.value); render(); toast(el.value ? "Showing " + store.client(el.value).name + " only" : "Showing all clients"); });

/* ---------- PROGRESS (all roles) ---------- */
const PFILTERS = [["all", "All", "var(--muted)"], ["pool", "Not started", "var(--s-pool)"], ["editing", "With editor", "var(--s-editing)"], ["qc", "Sent for review", "var(--s-qc)"], ["changes", "Changes requested", "var(--s-changes)"], ["client", "With client", "var(--s-client)"], ["delivered", "Approved", "var(--s-delivered)"]];
let progFilter = "all";
function scopeVideos(u) { const db = store.db; return u.role === "admin" ? SV() : u.role === "editor" ? db.videos.filter((v) => v.editorId === u.id) : db.videos.filter((v) => v.clientId === u.clientId); }
const STEP = { pool: 0, editing: 1, changes: 1, qc: 2, client: 3, delivered: 4 };
function progressTable(list, u, limit) {
  const rows = list.slice(0, limit || 999).map((v) => {
    const s = statusOf(v), e = store.user(v.editorId), c = store.client(v.clientId), k = STEP[s.key];
    const steps = [0, 1, 2, 3, 4].map((i) => `<span class="${i < k || s.key === "delivered" ? "d" : i === k ? "n" : ""}" style="--c:var(--s-${s.key})"></span>`).join("");
    const canOpen = u.role !== "client" || (v.sentVersion || 0) > 0;
    return `<tr class="${canOpen ? "clickable" : ""}" ${canOpen ? `data-act="open-video" data-id="${v.id}"` : ""}><td class="mono dim" style="width:80px">${esc(v.code)}</td><td><div class="t">${esc(v.title)}</div><div class="s">${u.role === "client" ? esc(v.format) : esc(c.name) + " · " + esc(v.format)}</div></td>
    <td>${e ? `<div class="row" style="gap:8px">${av(e, "sm")}<span>${esc(e.name)} <span class="code">${esc(e.code)}</span></span></div>` : `<span class="dim">Nobody yet</span>`}</td>
    <td><div class="steps" title="${s.label}">${steps}</div></td><td>${spill(v)}<div class="s" style="margin-top:4px">${s.detail}</div></td>
    <td class="right muted" style="font-size:12.5px;white-space:nowrap">${v.stage === "delivered" ? "" : dueIn(v.due)}</td>${u.role === "admin" ? `<td class="right">${e && v.stage === "editing" ? (store.db.alarms.some((a) => a.editorId === e.id && a.status === "ringing") ? `<span class="ringing">Ringing</span>` : `<button class="btn sec sm" data-act="ring" data-id="${e.id}" title="Ring ${esc(e.name)} for an update">${ic("bell")} Ring</button>`) : ""}</td>` : ""}</tr>`;
  }).join("");
  return `<div class="card" style="overflow:auto"><table class="tbl prog"><thead><tr><th>Code</th><th>Video</th><th>Editor</th><th>Progress</th><th>Status</th><th class="right">Due</th>${u.role === "admin" ? "<th></th>" : ""}</tr></thead><tbody>${rows || `<tr><td colspan="6"><div class="empty">Nothing in this status.</div></td></tr>`}</tbody></table></div>`;
}
function progressChips(list, act = "pfil") {
  return `<div class="chips">${PFILTERS.map(([k, l, c]) => { const n = k === "all" ? list.length : list.filter((v) => statusOf(v).key === k).length; return `<button class="chip ${progFilter === k ? "on" : ""}" data-act="${act}" data-f="${k}" style="--c:${c}">${k === "all" ? "" : "<i></i>"}${l}<b>${n}</b></button>`; }).join("")}</div>`;
}
function progressView(u) {
  const all = scopeVideos(u).slice().sort((a, b) => (a.stage === "delivered") - (b.stage === "delivered") || a.due - b.due);
  const list = progFilter === "all" ? all : all.filter((v) => statusOf(v).key === progFilter);
  return [`<div class="head"><div><h1>Progress</h1><p class="lede">Where every video is right now: with the editor, sent for review, sent back for changes, with the client or approved.</p></div>${u.role === "admin" ? `<button class="btn pri" data-act="new-video">${ic("plus")} New video</button>` : ""}</div>
  <div style="margin-bottom:14px">${progressChips(all)}</div>${progressTable(list, u)}`, "<b>Progress</b>"];
}
on("pfil", (el) => { progFilter = el.dataset.f; render(); });
on("open-video", (el) => { location.hash = "#/review/" + el.dataset.id; });
on("ofil", (el) => { progFilter = el.dataset.f; location.hash = "#/progress"; });

/* ---------- ADMIN: overview ---------- */
function isoPipeline() {
  const db = store.db; const max = Math.max(4, ...STAGES.map((s) => db.videos.filter((v) => v.stage === s.key).length));
  const cols = STAGES.map((s, i) => {
    const n = db.videos.filter((v) => v.stage === s.key).length; const h = 12 + (n / max) * 70;
    return `<a class="col" href="#/${s.key === "qc" ? "qc" : "clients"}" style="left:${i * 112}px;--h:${h}px;--c:${sColor(s.key)}" aria-label="${s.label}: ${n}"><div class="f front"></div><div class="f sd"></div><div class="f top-f">${n}</div><div class="lab">${s.label}</div></a>`;
  }).join("");
  return `<div class="iso-wrap"><div class="iso"><div class="iso-floor"></div>${cols}</div><div class="iso-legend">Live pipeline. Height = number of videos in each stage.</div></div>`;
}
function feedList(limit = 8, filter) {
  const db = store.db; const sc = scope(); const team = sc ? store.client(sc).editors : null;
  if (sc && !filter) filter = (x) => x.videoId ? store.video(x.videoId)?.clientId === sc : team.includes(x.editorId);
  const items = [
    ...db.alarms.filter((a) => a.status === "ringing" && (!team || team.includes(a.editorId))).map((a) => ({ at: a.at, html: `${av(store.user(a.editorId), "sm")}<div class="grow"><div class="t">${esc(store.user(a.editorId).name)} <span class="code">${esc(store.user(a.editorId).code)}</span></div><div class="s"><span class="ringing">Ringing</span> since ${ago(a.at)}${a.by === "auto" ? ", auto alarm" : ""}</div></div>` })),
    ...db.updates.filter((u) => !filter || filter(u)).map((u) => { const e = store.user(u.editorId), v = u.videoId && store.video(u.videoId); return { at: u.at, html: `${av(e, "sm")}<div class="grow"><div class="row between"><div class="t">${esc(e?.name)} <span class="code">${esc(e?.code)}</span></div><span class="s">${ago(u.at)}</span></div>${v ? `<div class="s">${esc(v.code)} ${esc(v.title)}</div>` : ""}<div class="q">${esc(u.text)}</div></div>` }; }),
  ].sort((a, b) => b.at - a.at).slice(0, limit);
  return items.length ? `<div class="list feed">${items.map((i) => `<div class="li">${i.html}</div>`).join("")}</div>` : `<div class="empty"><b>Quiet for now</b>Editor replies show up here the moment they answer an alarm.</div>`;
}
function clientWork(VV) {
  const sc = scope();
  const cls = store.db.clients.filter((c) => !c.pending && (!sc || c.id === sc));
  const rows = cls.map((c) => { const vs = VV.filter((v) => v.clientId === c.id); const cnt = {}; vs.forEach((v) => { const k = statusOf(v).key; cnt[k] = (cnt[k] || 0) + 1; }); return { c, vs, cnt, open: vs.filter((v) => v.stage !== "delivered").length }; })
    .filter((x) => x.vs.length).sort((a, b) => b.open - a.open || b.vs.length - a.vs.length);
  if (!rows.length) return `<div class="card"><div class="empty"><b>No client work yet</b>Add a video for a client and it shows here.</div></div>`;
  const pts = (x) => PFILTERS.slice(1).filter(([k]) => x.cnt[k]).map(([k, l, col]) => `<li><i style="background:${col}"></i><span>${l}</span><b>${x.cnt[k]}</b></li>`).join("");
  return `<div class="grid g3 cw">${rows.map((x) => `<a class="card pad cwc" href="#/client/${x.c.id}"><div class="row between"><h3>${esc(x.c.name)}</h3><span class="dim" style="font-size:12.5px">${x.vs.length} video${x.vs.length === 1 ? "" : "s"}</span></div><ul>${pts(x)}</ul></a>`).join("")}</div>`;
}
function overview(u) {
  const db = store.db; const VV = SV(); const n = (k) => VV.filter((v) => v.stage === k).length;
  const wk = VV.filter((v) => v.stage === "delivered" && now() - v.delivered < 7 * D).length;
  const late = VV.filter((v) => v.stage !== "delivered" && v.due < now()).length;
  const working = SE().map((e) => ({ e, vids: VV.filter((v) => v.editorId === e.id && v.stage === "editing"), last: db.updates.find((x) => x.editorId === e.id), ringing: db.alarms.some((a) => a.editorId === e.id && a.status === "ringing") })).filter((x) => x.vids.length);
  const stat = (lbl, num, sub, c) => `<div class="card stat tilt" data-k="8"><div class="lbl"><i style="background:${c};box-shadow:0 0 10px ${c}"></i>${lbl}</div><div class="num">${num}</div><div class="sub">${sub}</div></div>`;
  const hr = new Date().getHours(); const greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const inner = `<div class="head"><div><h1>${greet}, ${esc(u.name)}</h1><p class="lede">${n("editing") === 1 ? "1 video" : n("editing") + " videos"} with editors, ${n("qc")} waiting on your review${late ? `, <span class="late">${late} running late</span>` : ""}.</p></div><div class="row"><a class="btn sec" href="#/qc">${ic("film")} Open review queue</a><button class="btn pri" data-act="new-video">${ic("plus")} New video</button></div></div>
  <div class="grid g4">${stat("With editors", n("editing"), n("pool") + " not started yet", "var(--s-editing)")}${stat("Sent for review", n("qc"), "Your check comes next", "var(--s-qc)")}${stat("With clients", n("client"), "Waiting on approval", "var(--s-client)")}${stat("Approved this week", wk, "Last 7 days", "var(--s-delivered)")}</div>
  <div style="margin-top:22px"><div class="row between" style="margin-bottom:10px"><h2>Clients</h2><a href="#/clients" class="muted" style="font-size:12.5px">All clients</a></div>${clientWork(VV)}</div>
  <div class="split" style="margin-top:16px"><div class="card"><div class="pad row between" style="padding-bottom:10px"><h2>Editing right now</h2><button class="btn sec sm" data-act="ring-all">${ic("bell")} Ring everyone editing</button></div>
  <div class="list">${working.map((x) => `<div class="li">${av(x.e)}<div class="grow"><div class="t">${esc(x.e.name)} <span class="code">${esc(x.e.code)}</span></div><div class="s">${x.vids.map((v) => `${esc(v.code)} ${esc(v.title)}`).join(", ")}</div><div class="s dim">${x.last ? "Last update " + ago(x.last.at) : "No update yet"}</div></div>${x.ringing ? `<span class="ringing" style="min-width:96px">Ringing</span>` : `<button class="btn sec sm" data-act="ring" data-id="${x.e.id}">${ic("bell")} Ring</button>`}</div>`).join("") || `<div class="empty"><b>No one is editing</b>Assign videos from a client's board.</div>`}</div></div>
  <div class="card"><div class="pad row between" style="padding-bottom:6px"><h2>Live feed</h2><a href="#/feed" class="muted" style="font-size:12.5px">See all</a></div>${feedList(5)}</div></div>`;
  return [inner, "<b>Overview</b>"];
}
on("ring-all", () => { const ids = [...new Set(SV().filter((v) => v.stage === "editing" && v.editorId).map((v) => v.editorId))]; ids.forEach((id) => store.ring(id, me().id)); toast(`Ringing ${ids.length} editors. Their replies land in the live feed.`); });
on("ring", (el) => { store.ring(el.dataset.id, me().id); toast("Ringing " + store.user(el.dataset.id).name + ". It keeps ringing until they reply."); });

/* ---------- ADMIN: approvals ---------- */
export const briefLinks = (v) => { const L = (x, l) => /^(https?:\/\/|www\.)|\.[a-z]{2,}\//i.test(x) ? `<a href="${href(x)}" target="_blank" rel="noopener" class="brief">${l}</a>` : ""; const sc = v.script ? (/^\S+$/.test(v.script) && /\./.test(v.script) ? L(v.script, "Script") : `<a href="#" class="brief" data-act="show-script" data-id="${v.id}">Script</a>`) : ""; return [sc, v.footage ? L(v.footage, "Footage") || `<span class="brief">${esc(v.footage)}</span>` : "", v.reference ? L(v.reference, "Reference") || `<span class="brief">${esc(v.reference)}</span>` : ""].filter(Boolean).join(""); };
on("show-script", (el) => { const v = store.video(el.dataset.id); modal("Script: " + v.title, `<div style="white-space:pre-wrap;font-size:14px;line-height:1.6;max-height:60vh;overflow:auto">${esc(v.script)}</div>`, `<button class="btn pri" data-close>Close</button>`); });
const okWa = (w) => { const d = String(w || "").replace(/\D/g, ""); return d.length >= 10 && d.length <= 15; };
const href = (x) => esc(/^https?:/.test(x) ? x : "https://" + x);
const lnk = (x, label) => x ? (/\./.test(x) ? `<a href="${href(x)}" target="_blank" rel="noopener" style="color:var(--ember-2)">${label || esc(x)}</a>` : esc(x)) : `<span class="late">not given</span>`;
const waLink = (w) => w ? `<a href="https://wa.me/${String(w).replace(/\D/g, "")}" target="_blank" rel="noopener" style="color:var(--ember-2)">${esc(w)}</a>` : `<span class="late">no WhatsApp</span>`;
let apTab = "waiting";
function approvalsView() {
  const db = store.db; const people = db.users.filter((x) => x.role !== "admin");
  const appOf = (u) => db.applications.find((a) => a.email && u.email && a.email.toLowerCase() === u.email.toLowerCase());
  const row = (u) => {
    const c = u.role === "client" ? store.client(u.clientId) : null; const a = u.role === "editor" ? appOf(u) : null;
    const wa = u.whatsapp || c?.whatsapp || a?.whatsapp;
    const title = u.role === "client" ? `${esc(c?.name || u.name)} <span class="dim" style="font-weight:400">${esc(u.name)}</span>` : esc(u.name);
    const links = u.role === "client"
      ? `Social: ${lnk(u.social || c?.social, "Open")} · Proof: ${lnk(u.proof || c?.proof)}`
      : `Portfolio: ${lnk(u.portfolio || a?.portfolio, "Open")} · Social: ${lnk(u.social || a?.social, "Open")}${a ? ` · ${esc(a.skills)} · ${esc(a.rate)}` : ""}`;
    const btns = u.status === "pending" ? `<button class="btn ok sm" data-act="u-approve" data-id="${u.id}">${ic("check")} Approve</button><button class="btn ghost sm" data-act="u-decline" data-id="${u.id}">Decline</button>`
      : u.status === "active" ? `<span class="pill" style="--c:var(--s-delivered)">Approved${u.code ? " · " + esc(u.code) : ""}</span>` : `<span class="tag">Declined</span><button class="btn ghost sm" data-act="u-approve" data-id="${u.id}">Approve anyway</button>`;
    return `<div class="li"><span class="av" style="--h:${u.hue || 30}">${esc((c?.name || u.name || "?")[0])}</span><div class="grow"><div class="t">${title} <span class="tag" style="margin-left:6px">${u.role === "client" ? "Client" : "Editor"}</span></div><div class="s">${esc(u.email || "")} · WhatsApp ${waLink(wa)} · signed up ${ago(u.joined)}</div><div class="s" style="margin-top:3px">${links}</div></div>${btns}</div>`;
  };
  const by = { waiting: people.filter((u) => u.status === "pending"), approved: people.filter((u) => u.status === "active"), declined: people.filter((u) => u.status === "declined") };
  const list = by[apTab].sort((x, y) => (y.joined || 0) - (x.joined || 0));
  const tabs = `<div class="tabs" role="tablist">${[["waiting", "Waiting"], ["approved", "Approved"], ["declined", "Declined"]].map(([k, l]) => `<button class="${apTab === k ? "on" : ""}" data-act="aptab" data-t="${k}">${l}<span class="n">${by[k].length}</span></button>`).join("")}</div>`;
  const group = (role, label) => { const g = list.filter((u) => u.role === role); return g.length ? `<div class="pad" style="padding-bottom:4px"><h2>${label} <span class="dim mono">${g.length}</span></h2></div><div class="list">${g.map(row).join("")}</div>` : ""; };
  const body = list.length ? group("editor", "Editors") + group("client", "Clients") : `<div class="empty"><b>${apTab === "waiting" ? "Nobody waiting" : "Nobody here yet"}</b>${apTab === "waiting" ? "New editor and client sign-ups show up here." : ""}</div>`;
  return [`<div class="head"><div><h1>Approvals</h1><p class="lede">Everyone who signed up. Check their links and WhatsApp, then approve or decline. Nobody can use DGX HQ until an admin approves them.</p></div></div><div style="margin-bottom:14px">${tabs}</div><div class="card">${body}</div>`, "<b>Approvals</b>"];
}
on("aptab", (el) => { apTab = el.dataset.t; render(); });
let usTab = "all", usQ = "";
function usersView() {
  const db = store.db;
  const all = db.users.slice().sort((x, y) => (y.joined || 0) - (x.joined || 0));
  const roleName = { admin: "Admin", editor: "Editor", client: "Client" };
  const stat = (u) => u.role === "admin" ? `<span class="pill" style="--c:var(--s-delivered)">Admin</span>` : u.status === "active" ? `<span class="pill" style="--c:var(--s-delivered)">Approved</span>` : u.status === "declined" ? `<span class="tag">Declined</span>` : `<span class="pill" style="--c:var(--s-qc)">Waiting</span>`;
  const q = usQ.toLowerCase();
  const list = all.filter((u) => (usTab === "all" || u.role === usTab) && (!q || [u.name, u.email, u.code, store.client(u.clientId)?.name].some((x) => (x || "").toLowerCase().includes(q))));
  const tabs = `<div class="tabs" role="tablist">${[["all", "Everyone"], ["admin", "Admins"], ["editor", "Editors"], ["client", "Clients"]].map(([k, l]) => `<button class="${usTab === k ? "on" : ""}" data-act="ustab" data-t="${k}">${l}<span class="n">${k === "all" ? all.length : all.filter((u) => u.role === k).length}</span></button>`).join("")}</div>`;
  const rows = list.map((u) => { const c = u.clientId ? store.client(u.clientId) : null; return `<div class="li"><span class="av" style="--h:${u.hue || 30}">${esc((u.name || "?")[0])}</span><div class="grow"><div class="t">${esc(u.name)}${c ? ` <span class="dim" style="font-weight:400">${esc(c.name)}</span>` : ""} <span class="tag" style="margin-left:6px">${roleName[u.role] || u.role}</span></div><div class="s">${[u.email ? esc(u.email) : "", "WhatsApp " + waLink(u.whatsapp || c?.whatsapp), u.joined ? "joined " + ago(u.joined) : ""].filter(Boolean).join(" · ")}</div></div><span class="mono" style="min-width:84px;text-align:right">${u.code ? esc(u.code) : `<span class="dim">No ID</span>`}</span>${stat(u)}</div>`; }).join("");
  const admins = (db.adminEmails || []).map((e) => `<div class="li"><span class="av">${esc(e[0].toUpperCase())}</span><div class="grow"><div class="t">${esc(e)}</div><div class="s">${db.users.some((u) => u.role === "admin" && (u.email || "").toLowerCase() === e) ? "Signed in before" : "Not signed up yet. Admin access starts when they sign up with this email."}</div></div>${e === "editorvideo252@gmail.com" ? `<span class="tag">Owner</span>` : `<button class="btn ghost sm" data-act="adm-remove" data-e="${esc(e)}">Remove</button>`}</div>`).join("");
  return [`<div class="head"><div><h1>All users</h1><p class="lede">Every account in DGX HQ with its ID. Only admins can see this page.</p></div></div><div class="row between" style="margin-bottom:14px;gap:10px;flex-wrap:wrap">${tabs}<input id="usQ" class="inp" placeholder="Search name, email or ID" value="${esc(usQ)}" style="max-width:280px"></div><div class="card"><div class="list">${rows || `<div class="empty"><b>No accounts here yet</b>People show up here as soon as they sign up.</div>`}</div></div>
  <div class="card" style="margin-top:22px"><div class="pad" style="padding-bottom:6px"><h2>Admin access</h2><p class="muted" style="font-size:12.5px;margin-top:4px">These emails get full admin access, including approvals. Add a Gmail and that person becomes an admin when they sign up with it.</p></div><div class="list">${admins || `<div class="empty">Admin list loads in the live app.</div>`}</div><div class="pad row" style="gap:8px"><input id="admNew" class="inp" type="email" placeholder="name@gmail.com" style="max-width:320px"><button class="btn sec" data-act="adm-add">${ic("plus")} Add admin</button></div></div>`, "<b>All users</b>", () => { const i = $("#usQ"); if (i) i.oninput = () => { usQ = i.value; const pos = i.selectionStart; render(); const n = $("#usQ"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }; }];
}
on("ustab", (el) => { usTab = el.dataset.t; render(); });

on("u-approve", async (el) => { const u = store.user(el.dataset.id); const r = await store.approveUser(u.id); toast(`${u.name} approved${r ? " as " + r : ""}. Message them on WhatsApp to say they're in.`); });
on("u-decline", async (el) => { const u = store.user(el.dataset.id); await store.declineUser(u.id); toast(`${u.name} declined.`); });
on("adm-add", async () => { const e = ($("#admNew")?.value || "").trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(e)) { toast("Enter a valid email."); return; } await store.addAdmin(e); toast(e + " is now an admin."); });
on("adm-remove", async (el) => { if (!confirm("Remove admin access for " + el.dataset.e + "?")) return; await store.removeAdmin(el.dataset.e); toast("Admin access removed."); });

/* ---------- ADMIN: clients ---------- */
function clientsView() {
  const db = store.db; const pend = db.clients.filter((c) => c.pending);
  const cards = db.clients.filter((c) => !c.pending).map((c) => {
    const vids = db.videos.filter((v) => v.clientId === c.id); const act = vids.filter((v) => v.stage !== "delivered");
    return `<a class="card pad tilt" data-k="7" href="#/client/${c.id}" style="text-decoration:none;display:block"><div class="lift"><div class="row between"><span class="tag">${esc(c.niche)}</span><div class="avs">${c.editors.map((id) => av(store.user(id), "sm")).join("")}</div></div>
    <h2 style="margin-top:16px">${esc(c.name)}</h2><p class="muted" style="font-size:12.5px;margin-top:4px">${esc(c.plan)}</p>
    <div class="row" style="gap:16px;margin-top:18px">${["editing", "qc", "client"].map((k) => `<div><div style="font-family:var(--sans);font-weight:800;font-size:22px;font-stretch:120%;color:${sColor(k)}">${vids.filter((v) => v.stage === k).length}</div><div class="dim" style="font-size:11.5px">${stageOf(k).label}</div></div>`).join("")}<div><div style="font-family:var(--sans);font-weight:800;font-size:22px;font-stretch:120%">${vids.filter((v) => v.stage === "delivered").length}</div><div class="dim" style="font-size:11.5px">Delivered</div></div></div>
    <p class="dim" style="font-size:12px;margin-top:16px">${act.length} active, ${c.editors.length} editors on the team</p></div></a>`;
  }).join("");
  const req = pend.length ? `<div class="card" style="margin-bottom:16px"><div class="pad" style="padding-bottom:6px"><h2>New sign-ups waiting <span class="dim mono">${pend.length}</span></h2><p class="muted" style="font-size:12.5px;margin-top:4px">They can't see anything until you approve. Check they're a real business first.</p></div><div class="list">${pend.map((c) => `<div class="li"><span class="av">${esc(c.name[0])}</span><div class="grow"><div class="t">${esc(c.name)}</div><div class="s">${esc(c.niche)} · ${esc(c.email || "")} · signed up ${ago(c.since)}</div><div class="s" style="margin-top:3px">${c.social ? `<a href="${esc(/^https?:/.test(c.social) ? c.social : "https://" + c.social)}" target="_blank" rel="noopener" style="color:var(--ember-2)">Social</a>` : `<span class="late">No social link</span>`} · Proof: ${c.proof ? (/\./.test(c.proof) ? `<a href="${esc(/^https?:/.test(c.proof) ? c.proof : "https://" + c.proof)}" target="_blank" rel="noopener" style="color:var(--ember-2)">${esc(c.proof)}</a>` : esc(c.proof)) : `<span class="late">none given</span>`}</div></div><button class="btn ok sm" data-act="c-approve" data-id="${c.id}">${ic("check")} Approve</button><button class="btn ghost sm" data-act="c-decline" data-id="${c.id}">Decline</button></div>`).join("")}</div></div>` : "";
  return [`<div class="head"><div><h1>Clients</h1><p class="lede">Open a client to manage its team and its videos.</p></div><button class="btn pri" data-act="new-client">${ic("plus")} Add client</button></div>${req}<div class="grid g3">${cards}</div>`, "<b>Clients</b>"];
}
on("new-client", () => {
  modal("Add client", `<div class="field"><label for="cn">Client name</label><input id="cn" class="inp" placeholder="e.g. Acme Studios"></div><div class="field"><label for="cni">Niche</label><input id="cni" class="inp" placeholder="e.g. Real estate"></div><div class="field"><label for="cp">Plan</label><input id="cp" class="inp" placeholder="e.g. 12 videos / month"></div><div class="err" id="ce"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="cs">Add client</button>`, (s, close) => {
      $("#cs", s).onclick = async () => { const name = $("#cn", s).value.trim(); if (!name) { $("#ce", s).textContent = "Enter the client's name first."; return; } const id = await store.addClient({ name, niche: $("#cni", s).value.trim() || "General", plan: $("#cp", s).value.trim() || "Custom plan" }); close(); toast(name + " added."); location.hash = "#/client/" + id; };
      $("#cn", s).oninput = () => ($("#ce", s).textContent = "");
    });
});

function clientView(u, id) {
  const db = store.db; const c = store.client(id); if (!c) return [`<div class="empty"><b>Client not found</b></div>`, "Clients"];
  const vids = db.videos.filter((v) => v.clientId === c.id);
  const team = store.editors().map((e) => { const onT = c.editors.includes(e.id); return `<button class="btn ${onT ? "sec" : "ghost"} sm" data-act="team" data-c="${c.id}" data-e="${e.id}" aria-pressed="${onT}" style="${onT ? "border-color:rgba(255,160,90,.4)" : ""}">${av(e, "sm")} ${esc(e.name)} <span class="code">${esc(e.code)}</span>${onT ? ic("check") : ""}</button>`; }).join("");
  const lanes = STAGES.map((s) => { const list = vids.filter((v) => v.stage === s.key); return `<div class="lane" style="--c:${sColor(s.key)}"><h4><i></i>${s.label}<span>${list.length}</span></h4>${list.map(vcard).join("") || `<p class="dim" style="font-size:12px;padding:6px">Nothing here</p>`}</div>`; }).join("");
  return [`<div class="head"><div><span class="tag">${esc(c.niche)}</span><h1 style="margin-top:12px">${esc(c.name)}</h1><p class="lede">${esc(c.plan)}. Client since ${new Date(c.since).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}.</p></div><button class="btn pri" data-act="new-video" data-c="${c.id}">${ic("plus")} New video</button></div>
  <div class="card pad"><div class="row between"><h2>Team</h2><span class="muted" style="font-size:12.5px">Tap to add or remove. Team members can claim this client's open videos.</span></div><div class="row wrap" style="margin-top:14px">${team}</div></div>
  <div style="margin-top:16px" class="board">${lanes}</div>`, `<a href="#/clients" class="muted" style="text-decoration:none">Clients</a> <span class="dim">/</span> <b>${esc(c.name)}</b>`];
}
function vcard(v) {
  const e = store.user(v.editorId);
  return `<a class="vcard" href="#/review/${v.id}" style="text-decoration:none"><div class="row between"><span class="code">${esc(v.code)}</span>${v.revisions ? `<span class="tag" title="Revision loops">${ic("loop", "ic")} ${v.revisions}</span>` : ""}</div><div class="t">${esc(v.title)}</div><div class="m">${e ? av(e, "sm") + esc(e.name) : `<span class="dim">Unclaimed</span>`}<span style="margin-left:auto">${v.stage === "delivered" ? "Done" : dueIn(v.due)}</span></div></a>`;
}
on("c-approve", (el) => { const c = store.client(el.dataset.id); store.approveClient(c.id); toast(c.name + " approved. They can sign in now."); });
on("c-decline", (el) => { const c = store.client(el.dataset.id); store.declineClient(c.id); toast(c.name + " declined and removed."); });
on("team", (el) => { store.toggleTeam(el.dataset.c, el.dataset.e); });
on("new-video", (el) => {
  const db = store.db; const pre = el.dataset.c || "";
  modal("New video", `<div class="field"><label for="nc">Client</label><select id="nc" class="inp">${db.clients.map((c) => `<option value="${c.id}" ${c.id === pre ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
  <div class="field"><label for="nt">Title</label><input id="nt" class="inp" placeholder="e.g. 5 mistakes first-time buyers make"></div>
  <div class="grid g2"><div class="field"><label for="nf">Format</label><select id="nf" class="inp"><option>Reel</option><option>Talking head</option><option>Podcast clips</option><option>Ad</option><option>YouTube long-form</option><option>UI promo</option></select></div>
  <div class="field"><label for="nd">Due in</label><select id="nd" class="inp"><option value="12">12 hours</option><option value="24" selected>24 hours</option><option value="48">2 days</option><option value="72">3 days</option><option value="168">1 week</option></select></div></div>
  <div class="field"><label for="ne">Editor</label><select id="ne" class="inp"><option value="">Put in the pool (team claims it)</option></select></div>
  <div class="field"><label for="nsc">Script <span class="dim">(optional)</span></label><textarea id="nsc" class="inp" rows="3" placeholder="Paste the script or a Google Doc link"></textarea></div>
  <div class="grid g2"><div class="field"><label for="nft">Footage link <span class="dim">(optional)</span></label><input id="nft" class="inp" placeholder="Drive / Dropbox link"></div><div class="field"><label for="nrf">Reference <span class="dim">(optional)</span></label><input id="nrf" class="inp" placeholder="Link to a video you like"></div></div><div class="err" id="nerr"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="ns">Create video</button>`, (s, close) => {
      const fillEd = () => { const c = store.client($("#nc", s).value); $("#ne", s).innerHTML = `<option value="">Put in the pool (team claims it)</option>` + store.editors().map((e) => `<option value="${e.id}">${esc(e.name)} ${esc(e.code)}${c.editors.includes(e.id) ? "" : " (not on team)"}</option>`).join(""); };
      fillEd(); $("#nc", s).onchange = fillEd; $("#nt", s).oninput = () => ($("#nerr", s).textContent = "");
      $("#ns", s).onclick = () => { const title = $("#nt", s).value.trim(); if (!title) { $("#nerr", s).textContent = "Give the video a title first."; return; } const vid = store.addVideo({ clientId: $("#nc", s).value, title, format: $("#nf", s).value, due: now() + Number($("#nd", s).value) * H, editorId: $("#ne", s).value || null, script: $("#nsc", s).value.trim(), footage: $("#nft", s).value.trim(), reference: $("#nrf", s).value.trim() }); close(); toast(vid.code + " created" + (vid.editorId ? " and assigned." : " in the pool.")); };
    });
});

/* ---------- ADMIN: editors ---------- */
function editorsView() {
  const db = store.db;
  const rows = SE().map((e) => {
    const cl = db.clients.filter((c) => c.editors.includes(e.id)); const act = SV().filter((v) => v.editorId === e.id && v.stage !== "delivered");
    const last = db.updates.find((x) => x.editorId === e.id); const ringing = db.alarms.some((a) => a.editorId === e.id && a.status === "ringing");
    return `<tr><td><div class="row">${av(e)}<div><b style="color:var(--cream)">${esc(e.name)}</b><div class="code">${esc(e.code)}</div></div></div></td>
    <td><div class="row wrap" style="gap:6px">${cl.map((c) => `<span class="tag">${esc(c.name)}</span>`).join("") || `<span class="dim">No client yet</span>`}</div></td>
    <td>${act.length}</td><td class="muted" style="font-size:12.5px">${last ? ago(last.at) : "Never"}</td>
    <td><div class="row"><button class="toggle ${e.auto?.on ? "on" : ""}" role="switch" aria-checked="${!!e.auto?.on}" aria-label="Auto alarm for ${esc(e.name)}" data-act="auto" data-id="${e.id}"></button>
    <select class="inp" style="width:auto;padding:5px 8px;font-size:12.5px" data-chg="auto-every" data-id="${e.id}" aria-label="Alarm interval">${[1, 2, 3, 4, 6].map((h) => `<option value="${h}" ${e.auto?.every == h ? "selected" : ""}>every ${h}h</option>`).join("")}</select></div></td>
    <td class="right">${ringing ? `<span class="ringing">Ringing</span>` : `<button class="btn sec sm" data-act="ring" data-id="${e.id}">${ic("bell")} Ring now</button>`}</td></tr>`;
  }).join("");
  return [`<div class="head"><div><h1>Editors</h1><p class="lede">Ring an editor any time, or switch on an automatic alarm that rings while they have a video in editing. The alarm keeps going until they reply.</p></div><a class="btn sec" href="#/hiring">${ic("hire")} Hire editors</a></div>
  <div class="card" style="overflow:auto"><table class="tbl"><thead><tr><th>Editor</th><th>Clients</th><th>Active</th><th>Last update</th><th>Auto alarm</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`, "<b>Editors</b>"];
}
on("auto", (el) => { const e = store.user(el.dataset.id); store.setAuto(e.id, !e.auto?.on); toast(`Auto alarm ${e.auto.on ? "on" : "off"} for ${e.name}`); });
on("auto-every", (el) => { const e = store.user(el.dataset.id); store.setAuto(e.id, e.auto?.on, Number(el.value)); toast(`${e.name} will be rung every ${el.value}h while editing`); });

/* ---------- ADMIN: QC queue ---------- */
function qcView() {
  const db = store.db; const list = SV().filter((v) => v.stage === "qc");
  const withC = SV().filter((v) => v.stage === "client");
  const item = (v) => { const e = store.user(v.editorId), c = store.client(v.clientId), last = v.versions[v.versions.length - 1]; const open = v.comments.filter((x) => !x.resolved && x.v === last?.v).length; return `<a class="li clickable" href="#/review/${v.id}" style="text-decoration:none">${av(e)}<div class="grow"><div class="t"><span class="code">${esc(v.code)}</span> ${esc(v.title)}</div><div class="s">${esc(c.name)} · V${last?.v || 0} uploaded ${last ? ago(last.at) : ""} by ${esc(e?.name)}</div></div>${open ? `<span class="tag">${open} open notes</span>` : ""}${spill(v)}</a>`; };
  return [`<div class="head"><div><h1>Review queue</h1><p class="lede">Every draft lands here first. Check it, then send it to the client or back to the editor.</p></div></div>
  <div class="card"><div class="pad" style="padding-bottom:6px"><h2>Waiting on your check <span class="dim mono">${list.length}</span></h2></div><div class="list">${list.map(item).join("") || `<div class="empty"><b>All checked</b>New drafts show up here as soon as an editor uploads.</div>`}</div></div>
  <div class="card" style="margin-top:16px"><div class="pad" style="padding-bottom:6px"><h2>With clients <span class="dim mono">${withC.length}</span></h2></div><div class="list">${withC.map(item).join("") || `<div class="empty">Nothing waiting on clients.</div>`}</div></div>`, "<b>Review queue</b>"];
}

/* ---------- ADMIN: feed ---------- */
function feedView() {
  return [`<div class="head"><div><h1>Live feed</h1><p class="lede">Every alarm reply and update from editors, newest first. Clients see the updates for their own videos.</p></div></div><div class="card">${feedList(60)}</div>`, "<b>Live feed</b>"];
}

/* ---------- ADMIN: hiring ---------- */
let hireTab = "apps";
function hiringView() {
  const db = store.db;
  const appsByStatus = (s) => db.applications.filter((a) => a.status === s);
  const app = (a) => { const j = db.jobs.find((x) => x.id === a.jobId); return `<div class="li"><span class="av" style="--h:${(a.name.charCodeAt(0) * 7) % 360}">${esc(a.name[0])}</span><div class="grow"><div class="t">${esc(a.name)} <span class="dim" style="font-weight:400">applied for ${esc(j?.title || "a role")}</span></div><div class="s">${esc(a.skills)} · ${esc(a.rate)} · <a href="https://${esc(a.portfolio.replace(/^https?:\/\//, ""))}" target="_blank" rel="noopener" style="color:var(--ember-2)">Portfolio</a> · ${a.social ? `<a href="${esc(/^https?:/.test(a.social) ? a.social : "https://" + a.social)}" target="_blank" rel="noopener" style="color:var(--ember-2)">Social</a>` : `<span class="late">no social</span>`} · ${ago(a.at)}</div></div>
  ${a.status === "new" ? `<button class="btn sec sm" data-act="app" data-id="${a.id}" data-s="trial">Send paid trial</button><button class="btn ok sm" data-act="app" data-id="${a.id}" data-s="approved">${ic("check")} Approve</button><button class="btn ghost sm" data-act="app" data-id="${a.id}" data-s="rejected">Decline</button>` : a.status === "trial" ? `<span class="tag">On trial</span><button class="btn ok sm" data-act="app" data-id="${a.id}" data-s="approved">${ic("check")} Approve</button><button class="btn ghost sm" data-act="app" data-id="${a.id}" data-s="rejected">Decline</button>` : a.status === "approved" ? `<span class="pill" style="--c:var(--s-delivered)">Joined as ${esc(store.user(a.editorId)?.code || "")}</span>` : `<span class="tag">Declined</span>`}</div>`; };
  const jobs = db.jobs.map((j) => `<div class="li"><div class="grow"><div class="t">${esc(j.title)}</div><div class="s">${esc(j.type)} · ${esc(j.pay)} · ${db.applications.filter((a) => a.jobId === j.id).length} applicants</div></div><span class="tag">${j.open ? "Open" : "Closed"}</span><button class="btn ghost sm" data-act="job-toggle" data-id="${j.id}">${j.open ? "Close" : "Reopen"}</button></div>`).join("");
  const tabs = `<div class="tabs" role="tablist"><button class="${hireTab === "apps" ? "on" : ""}" data-act="htab" data-t="apps">Applications<span class="n">${db.applications.filter((a) => a.status === "new" || a.status === "trial").length}</span></button><button class="${hireTab === "jobs" ? "on" : ""}" data-act="htab" data-t="jobs">Job posts<span class="n">${db.jobs.length}</span></button></div>`;
  const body = hireTab === "apps"
    ? `<div class="card"><div class="list">${[...appsByStatus("new"), ...appsByStatus("trial"), ...appsByStatus("approved"), ...appsByStatus("rejected")].map(app).join("") || `<div class="empty"><b>No applications yet</b>Share your hiring page to get some.</div>`}</div></div>`
    : `<div class="card"><div class="list">${jobs || `<div class="empty">No job posts yet.</div>`}</div></div>`;
  return [`<div class="head"><div><h1>Hiring</h1><p class="lede">Only you and Jashan can approve. Check their portfolio and social first, send a paid trial, then approve. Only then can they use DGX HQ.</p></div><div class="row"><a class="btn sec" href="#/apply" target="_blank">${ic("link")} Public hiring page</a><button class="btn pri" data-act="new-job">${ic("plus")} Post a job</button></div></div><div style="margin-bottom:14px">${tabs}</div>${body}`, "<b>Hiring</b>"];
}
on("htab", (el) => { hireTab = el.dataset.t; render(); });
on("app", async (el) => { const st = el.dataset.s; const ed = await store.setApp(el.dataset.id, st); if (ed) toast(`${ed.name} joined as ${ed.code || "an editor"}. Add them to a client team next.`); else if (st === "approved") toast("Approved. They need a DGX HQ account with the same email to get in."); else toast(st === "trial" ? "Marked as on paid trial" : "Application declined"); });
on("job-toggle", (el) => store.toggleJob(el.dataset.id));
on("new-job", () => {
  modal("Post a job", `<div class="field"><label for="jt">Title</label><input id="jt" class="inp" placeholder="e.g. Short-form editor, podcasts"></div><div class="field"><label for="jr">Reference</label><input id="jr" class="inp" placeholder="Link to the style you want"></div><div class="field"><label for="ja">Job description</label><textarea id="ja" class="inp" rows="4" placeholder="What the editor will do, volume, software, deadlines"></textarea></div><div class="grid g2"><div class="field"><label for="jy">Type</label><select id="jy" class="inp"><option>Freelance</option><option>Part time</option><option>Full time</option></select></div><div class="field"><label for="jp">Pay</label><input id="jp" class="inp" placeholder="e.g. ₹800–1,200 per reel"></div></div><div class="err" id="jerr"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="js">Post job</button>`, (s, close) => {
      $("#js", s).onclick = () => { const title = $("#jt", s).value.trim(), reference = $("#jr", s).value.trim(), about = $("#ja", s).value.trim(); if (!title) { $("#jerr", s).textContent = "Add a title."; return; } if (!reference) { $("#jerr", s).textContent = "Add a reference link."; return; } if (about.length < 10) { $("#jerr", s).textContent = "Write the job description."; return; } store.addJob({ title, reference, type: $("#jy", s).value, pay: $("#jp", s).value.trim() || "Discussed after trial", about }); hireTab = "jobs"; close(); toast("Job posted on your hiring page"); };
    });
});

/* ---------- ADMIN: leaderboard ---------- */
function stats() {
  const db = store.db;
  const VV = SV();
  return SE().map((e) => {
    const done = VV.filter((v) => v.editorId === e.id && v.stage === "delivered");
    const onTime = done.filter((v) => v.delivered <= v.due + 2 * H).length;
    const revs = done.reduce((s, v) => s + v.revisions, 0);
    const active = VV.filter((v) => v.editorId === e.id && v.stage !== "delivered" && v.stage !== "pool").length;
    const replies = db.alarms.filter((a) => a.editorId === e.id && a.status === "answered");
    const avgReply = replies.length ? replies.reduce((s, a) => s + (a.answeredAt - a.at), 0) / replies.length / 60e3 : null;
    const score = done.length * 10 + onTime * 5 - revs * 4 + active * 2;
    return { e, done: done.length, onTime: done.length ? Math.round((onTime / done.length) * 100) : null, revs, avgRev: done.length ? (revs / done.length).toFixed(1) : "–", active, avgReply, score };
  }).sort((a, b) => b.score - a.score);
}
function leaderboardView() {
  const s = stats(); const top = s.slice(0, 3); const order = [top[1], top[0], top[2]].filter(Boolean); const hts = { 0: 150, 1: 110, 2: 84 };
  const podium = `<div class="card" style="overflow:hidden"><div style="height:330px;perspective:1200px;display:flex;align-items:flex-end;justify-content:center;gap:26px;padding:0 20px 34px;background:radial-gradient(500px 220px at 50% 100%,rgba(255,91,31,.16),transparent)">${order.map((x) => { const rank = s.indexOf(x); const h = hts[rank]; return `<div style="display:grid;justify-items:center;gap:10px;transform-style:preserve-3d"><span class="av lg" style="--h:${x.e.hue}">${esc(x.e.name[0])}</span><b style="color:var(--cream)">${esc(x.e.name)}</b><span class="code">${esc(x.e.code)}</span>
  <div class="podium" style="position:relative;width:120px;height:${h}px;transform:rotateX(14deg);transform-origin:bottom;border-radius:12px 12px 4px 4px;background:linear-gradient(180deg,${rank === 0 ? "#FF7A45,#B53A0E" : "#2a2a31,#16161b"});box-shadow:0 24px 50px -14px ${rank === 0 ? "rgba(255,91,31,.7)" : "rgba(0,0,0,.9)"},inset 0 1px 0 rgba(255,255,255,.25);display:grid;place-items:center;font-family:var(--sans);font-weight:900;font-stretch:125%;font-size:34px;color:${rank === 0 ? "#160803" : "var(--cream)"}">${rank + 1}</div></div>`; }).join("")}</div></div>`;
  const rows = s.map((x, i) => `<tr><td class="mono dim">${i + 1}</td><td><div class="row">${av(x.e)}<div><b style="color:var(--cream)">${esc(x.e.name)}</b><div class="code">${esc(x.e.code)}</div></div></div></td><td>${x.done}</td><td>${x.onTime == null ? "–" : x.onTime + "%"}</td><td>${x.avgRev}</td><td>${x.avgReply == null ? "–" : Math.round(x.avgReply) + " min"}</td><td>${x.active}</td><td class="right"><b style="font-family:var(--sans);font-stretch:120%;font-weight:800;color:var(--ember-2)">${x.score}</b></td></tr>`).join("");
  return [`<div class="head"><div><h1>Leaderboard</h1><p class="lede">Points for every delivery, bonus for on time, minus for revision loops. Fast alarm replies show here too.</p></div></div>${podium}<div class="card" style="margin-top:16px;overflow:auto"><table class="tbl"><thead><tr><th>#</th><th>Editor</th><th>Delivered</th><th>On time</th><th>Avg revisions</th><th>Avg reply</th><th>Active</th><th class="right">Score</th></tr></thead><tbody>${rows}</tbody></table></div>`, "<b>Leaderboard</b>"];
}

/* ---------- ADMIN: revision loops ---------- */
function loopsView() {
  const db = store.db; const list = SV().filter((v) => v.revisions > 0).sort((a, b) => b.revisions - a.revisions); const max = Math.max(1, ...list.map((v) => v.revisions));
  const per = stats().filter((x) => x.done).sort((a, b) => b.avgRev - a.avgRev);
  return [`<div class="head"><div><h1>Revision loops</h1><p class="lede">Every "needs a fix" from QC and every change request from a client adds a loop. Videos that keep bouncing are where time goes.</p></div></div>
  <div class="split"><div class="card"><div class="pad" style="padding-bottom:6px"><h2>Videos that bounced</h2></div><div class="list">${list.map((v) => { const e = store.user(v.editorId); return `<a class="li clickable" href="#/review/${v.id}" style="text-decoration:none"><div class="grow"><div class="t"><span class="code">${esc(v.code)}</span> ${esc(v.title)}</div><div class="s">${esc(store.client(v.clientId).name)} · ${esc(e?.name || "Unclaimed")}</div><div class="bar" style="margin-top:8px"><i style="width:${(v.revisions / max) * 100}%"></i></div></div><b style="font-family:var(--sans);font-stretch:120%;font-size:20px;color:var(--ember-2)">${v.revisions}</b>${spill(v)}</a>`; }).join("") || `<div class="empty"><b>No loops</b>Every video went through first time.</div>`}</div></div>
  <div class="card"><div class="pad" style="padding-bottom:6px"><h2>Average loops per editor</h2></div><div class="list">${per.map((x) => `<div class="li">${av(x.e, "sm")}<div class="grow"><div class="t">${esc(x.e.name)}</div><div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, x.avgRev * 40)}%"></i></div></div><span class="mono">${x.avgRev}</span></div>`).join("")}</div></div></div>`, "<b>Revision loops</b>"];
}

/* ---------- ADMIN: payouts ---------- */
let payFilter = "owed";
function payoutsView() {
  const db = store.db; const inS = (p) => !scope() || store.video(p.videoId)?.clientId === scope(); const PP = db.payouts.filter(inS); const list = PP.filter((p) => payFilter === "all" || p.status === payFilter);
  const owed = PP.filter((p) => p.status === "owed").reduce((s, p) => s + p.amount, 0);
  const paid = PP.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const rows = list.map((p) => { const e = store.user(p.editorId), v = store.video(p.videoId); return `<tr><td><div class="row">${av(e, "sm")}<span>${esc(e?.name)} <span class="code">${esc(e?.code)}</span></span></div></td><td>${v ? `<span class="code">${esc(v.code)}</span> ${esc(v.title)}` : "–"}</td><td class="muted">${ago(p.at)}</td><td><b>${money(p.amount)}</b></td><td>${p.status === "paid" ? `<span class="pill" style="--c:var(--s-delivered)">Paid</span>` : `<span class="pill" style="--c:var(--s-qc)">Owed</span>`}</td><td class="right"><button class="btn ${p.status === "paid" ? "ghost" : "sec"} sm" data-act="paid" data-id="${p.id}">${p.status === "paid" ? "Undo" : "Mark paid"}</button></td></tr>`; }).join("");
  return [`<div class="head"><div><h1>Payouts</h1><p class="lede">A record of what each editor is owed. A line is added automatically when a client approves a video. Pay them your usual way, then mark it paid.</p></div></div>
  <div class="grid g3"><div class="card stat tilt"><div class="lbl"><i style="background:var(--s-qc)"></i>Owed now</div><div class="num">${money(owed)}</div></div><div class="card stat tilt"><div class="lbl"><i style="background:var(--s-delivered)"></i>Paid so far</div><div class="num">${money(paid)}</div></div><div class="card stat tilt"><div class="lbl"><i style="background:var(--ember)"></i>Editors waiting</div><div class="num">${new Set(PP.filter((p) => p.status === "owed").map((p) => p.editorId)).size}</div></div></div>
  <div class="row" style="margin:18px 0 12px"><div class="tabs">${["owed", "paid", "all"].map((f) => `<button class="${payFilter === f ? "on" : ""}" data-act="pf" data-f="${f}">${f[0].toUpperCase() + f.slice(1)}</button>`).join("")}</div></div>
  <div class="card" style="overflow:auto"><table class="tbl"><thead><tr><th>Editor</th><th>Video</th><th>Added</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="6"><div class="empty">Nothing here.</div></td></tr>`}</tbody></table></div>`, "<b>Payouts</b>"];
}
on("pf", (el) => { payFilter = el.dataset.f; render(); });
on("paid", (el) => { const p = store.db.payouts.find((x) => x.id === el.dataset.id); store.markPaid(p.id, p.status !== "paid"); });

/* ---------- EDITOR ---------- */
function deskView(u) {
  const db = store.db; const mine = db.videos.filter((v) => v.editorId === u.id && v.stage !== "delivered").sort((a, b) => a.due - b.due);
  const done = db.videos.filter((v) => v.editorId === u.id && v.stage === "delivered").length;
  const owed = db.payouts.filter((p) => p.editorId === u.id && p.status === "owed").reduce((s, p) => s + p.amount, 0);
  const clients = db.clients.filter((c) => c.editors.includes(u.id));
  const next = (v) => v.stage === "editing" ? `<button class="btn pri sm" data-act="upload" data-id="${v.id}">${ic("up")} Upload draft</button>` : v.stage === "qc" ? `<span class="muted" style="font-size:12.5px">Waiting on DGX QC</span>` : `<span class="muted" style="font-size:12.5px">With the client</span>`;
  const card = (v) => { const c = store.client(v.clientId); const open = v.comments.filter((x) => !x.resolved && x.tag === "changes").length; return `<div class="card pad tilt" data-k="5"><div class="lift"><div class="row between"><span class="code">${esc(v.code)}</span>${spill(v)}</div><h3 style="margin:10px 0 4px;font-size:16px">${esc(v.title)}</h3><p class="muted" style="font-size:12.5px">${esc(c.name)} · ${esc(v.format)} · ${dueIn(v.due)}</p>
  ${open ? `<p style="margin-top:12px;font-size:12.5px;color:var(--s-qc)">${open} change${open > 1 ? "s" : ""} to fix</p>` : ""}
  <div class="row" style="margin-top:16px">${next(v)}${v.versions.length ? `<a class="btn sec sm" href="#/review/${v.id}">Open review</a>` : ""}<button class="btn ghost sm" data-act="post-update" data-v="${v.id}">Post update</button></div></div></div>`; };
  return [`<div class="head"><div><span class="code">${esc(u.code)}</span><h1 style="margin-top:10px">Hey ${esc(u.name)}</h1><p class="lede">${(() => { const n = mine.filter((v) => v.stage === "editing").length; return n === 1 ? "1 video" : n + " videos"; })()} to edit. When the alarm rings, reply with where you're at and it goes straight to Rohit and Jashan.</p></div><a class="btn sec" href="#/pool">${ic("film")} Open videos</a></div>
  <div class="grid g4"><div class="card stat"><div class="lbl"><i style="background:var(--s-editing)"></i>Editing</div><div class="num">${mine.filter((v) => v.stage === "editing").length}</div></div><div class="card stat"><div class="lbl"><i style="background:var(--s-qc)"></i>In review</div><div class="num">${mine.filter((v) => v.stage !== "editing").length}</div></div><div class="card stat"><div class="lbl"><i style="background:var(--s-delivered)"></i>Delivered</div><div class="num">${done}</div></div><div class="card stat"><div class="lbl"><i style="background:var(--ember)"></i>You're owed</div><div class="num" style="font-size:32px">${money(owed)}</div></div></div>
  <h2 style="margin:26px 0 12px">Your videos</h2><div class="grid g3">${mine.map(card).join("") || `<div class="card empty" style="grid-column:1/-1"><b>Nothing on your desk</b>Claim an open video to get started.</div>`}</div>
  <p class="dim" style="margin-top:20px;font-size:12.5px">Your clients: ${clients.map((c) => esc(c.name)).join(", ") || "none yet"}</p>`, `<b>My desk</b>`];
}
function poolView(u) {
  const db = store.db; const mine = db.clients.filter((c) => c.editors.includes(u.id)).map((c) => c.id);
  const list = db.videos.filter((v) => v.stage === "pool" && mine.includes(v.clientId));
  return [`<div class="head"><div><h1>Open videos</h1><p class="lede">Videos from your clients that nobody has picked up yet. Claim one and it moves to your desk.</p></div></div>
  <div class="grid g3">${list.map((v) => `<div class="card pad tilt" data-k="6"><div class="lift"><div class="row between"><span class="code">${esc(v.code)}</span><span class="tag">${esc(v.format)}</span></div><h3 style="margin:10px 0 4px;font-size:16px">${esc(v.title)}</h3><p class="muted" style="font-size:12.5px">${esc(store.client(v.clientId).name)} · ${dueIn(v.due)}</p><button class="btn pri" style="width:100%;margin-top:18px" data-act="claim" data-id="${v.id}">Claim this video</button></div></div>`).join("") || `<div class="card empty" style="grid-column:1/-1"><b>No open videos</b>New ones appear here when Rohit or Jashan add them.</div>`}</div>`, "<b>Open videos</b>"];
}
on("claim", (el) => { const v = store.video(el.dataset.id); store.claim(v.id, me().id); toast(v.code + " is yours. Good luck!"); location.hash = "#/desk"; });
function myUpdatesView(u) {
  return [`<div class="head"><div><h1>My updates</h1><p class="lede">Everything you've told the team. Clients see updates on their own videos.</p></div><button class="btn pri" data-act="post-update">${ic("feed")} Post update</button></div><div class="card">${feedList(60, (x) => x.editorId === u.id)}</div>`, "<b>My updates</b>"];
}
on("post-update", (el) => {
  const u = me(); const mine = store.db.videos.filter((v) => v.editorId === u.id && v.stage !== "delivered");
  modal("Post an update", `<div class="field"><label for="uv">Video</label><select id="uv" class="inp">${mine.map((v) => `<option value="${v.id}" ${el.dataset.v === v.id ? "selected" : ""}>${esc(v.code)} ${esc(v.title)}</option>`).join("")}<option value="">General update</option></select></div><div class="field"><label for="ut">Where are you at?</label><textarea id="ut" class="inp" placeholder="e.g. Rough cut done, adding captions. Draft in 2 hours."></textarea></div><div class="err" id="uerr"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="us">Send update</button>`, (s, close) => {
      $("#us", s).onclick = () => { const t = $("#ut", s).value.trim(); if (!t) { $("#uerr", s).textContent = "Write a short update first."; return; } store.postUpdate(u.id, $("#uv", s).value || null, t); close(); toast("Update sent to Rohit and Jashan"); };
    });
});

/* upload (used by desk + review) */
export function openUpload(videoId) {
  const v = store.video(videoId); const u = me();
  let mode = store.mode === "live" ? "drive" : "file", file = null;
  modal(`Upload V${v.versions.length + 1} for ${v.code}`, `<div class="seg" role="tablist">${store.mode === "live" ? `<button class="on" data-m="drive">Google Drive link</button>` : `<button class="on" data-m="file">Upload video</button>`}<button data-m="fio">Frame.io link</button></div>
  ${store.mode === "live" ? `<div id="m-drive" class="field"><label for="dl">Google Drive link to your draft</label><input id="dl" class="inp" placeholder="https://drive.google.com/file/d/..."><span class="dim" style="font-size:12px">In Drive: right-click the video → Share → General access: Anyone with the link → Copy link.</span></div>` : ""}
  <div id="m-file" ${store.mode === "live" ? 'style="display:none"' : ""}><label class="drop" id="dz"><input type="file" accept="video/*" id="uf" class="sr">${ic("up")}<b style="color:var(--cream)">Drop your draft here or click to pick it</b><span style="font-size:12.5px">MP4 or MOV. In the live version it saves to your own Google Drive, never DGX storage.</span></label><div id="upi" style="display:none;margin-top:12px"><div class="row between" style="font-size:12.5px;margin-bottom:6px"><span id="upn"></span><span id="upp" class="mono">0%</span></div><div class="bar"><i id="upb"></i></div></div></div>
  <div id="m-fio" style="display:none" class="field"><label for="fl">Frame.io review link</label><input id="fl" class="inp" placeholder="https://f.io/..."></div>
  <div class="field"><label for="un">Note for QC (optional)</label><input id="un" class="inp" placeholder="e.g. Fixed captions at 0:12, new music"></div><div class="err" id="uerr2"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="ugo">Send to QC</button>`, (s, close) => {
      s.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { mode = b.dataset.m; s.querySelectorAll("[data-m]").forEach((x) => x.classList.toggle("on", x === b)); $("#m-file", s).style.display = mode === "file" ? "" : "none"; $("#m-fio", s).style.display = mode === "fio" ? "" : "none"; if ($("#m-drive", s)) $("#m-drive", s).style.display = mode === "drive" ? "" : "none"; $("#uerr2", s).textContent = ""; }));
      const dz = $("#dz", s), inp = $("#uf", s);
      const pick = (f) => { if (!f) return; if (!f.type.startsWith("video/")) { $("#uerr2", s).textContent = "That isn't a video file."; return; } file = f; $("#uerr2", s).textContent = ""; $("#upi", s).style.display = ""; $("#upn", s).textContent = f.name + " · " + (f.size / 1e6).toFixed(1) + " MB"; };
      inp.onchange = () => pick(inp.files[0]);
      dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("over"); }); dz.addEventListener("dragleave", () => dz.classList.remove("over"));
      dz.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("over"); pick(e.dataTransfer.files[0]); });
      $("#ugo", s).onclick = () => {
        const note = $("#un", s).value.trim();
        if (mode === "fio") { const url = $("#fl", s).value.trim(); if (!/^https?:\/\/(www\.|next\.)?(frame\.io|f\.io)\//i.test(url)) { $("#uerr2", s).textContent = "Paste a Frame.io link, like https://f.io/abc123"; return; } store.addVersion(v.id, { kind: "frameio", url, name: "Frame.io link", by: u.id }); if (note) store.postUpdate(u.id, v.id, note); close(); toast("Sent to QC"); return; }
        if (mode === "drive") { const url = $("#dl", s).value.trim(); const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([\w-]{20,})/); if (!m) { $("#uerr2", s).textContent = "Paste a Google Drive file link, like https://drive.google.com/file/d/…"; return; } $("#ugo", s).disabled = true; Promise.resolve(store.addVersion(v.id, { kind: "drive", url: "https://drive.google.com/file/d/" + m[1] + "/view", name: "Google Drive", by: u.id })).then(() => { if (note) store.postUpdate(u.id, v.id, note); close(); toast("Sent to QC"); }); return; }
        if (!file) { $("#uerr2", s).textContent = "Pick your draft first."; return; }
        $("#ugo", s).disabled = true; let p = 0;
        const t = setInterval(() => { p = Math.min(100, p + 7 + Math.random() * 12); $("#upb", s).style.width = p + "%"; $("#upp", s).textContent = Math.round(p) + "%";
          if (p >= 100) { clearInterval(t); const url = URL.createObjectURL(file); store.addVersion(v.id, { kind: "local", url, name: file.name, by: u.id }); if (note) store.postUpdate(u.id, v.id, note); close(); toast("Uploaded. Sent to QC."); } }, 140);
      };
    });
}
on("upload", (el) => openUpload(el.dataset.id));

/* ---------- CLIENT ---------- */
function projectsView(u) {
  const db = store.db; const c = store.client(u.clientId); const list = db.videos.filter((v) => v.clientId === u.clientId).sort((a, b) => (a.stage === "delivered") - (b.stage === "delivered") || b.created - a.created);
  const idx = (k) => STAGES.findIndex((s) => s.key === k);
  const card = (v) => {
    const e = store.user(v.editorId); const i = idx(v.stage); const up = db.updates.find((x) => x.videoId === v.id);
    const nextUp = up ? Math.max(0, 6 - Math.floor((now() - up.at) / H)) : null;
    return `<div class="card pad tilt" data-k="5"><div class="lift"><div class="row between"><span class="code">${esc(v.code)}</span>${spill(v)}</div><h3 style="margin:10px 0 4px;font-size:17px">${esc(v.title)}</h3><p class="muted" style="font-size:12.5px">${esc(v.format)}${e ? ` · Editor ${esc(e.name)} <span class="code">${esc(e.code)}</span>` : ""}</p>
    <div class="track">${STAGES.map((s, k) => `<div class="${k < i || v.stage === "delivered" ? "done" : k === i ? "now" : ""}"></div>`).join("")}</div><div class="track-l">${STAGES.map((s, k) => `<span class="${k === i ? "now" : ""}">${s.label}</span>`).join("")}</div>
    ${up ? `<div style="margin-top:14px;padding:11px 12px;border-radius:12px;background:var(--raise);border:1px solid var(--hair)"><div class="row between" style="font-size:11.5px;color:var(--dim)"><span>Latest update from ${esc(e?.name)}</span><span>${ago(up.at)}</span></div><p style="margin-top:4px;font-size:13px">${esc(up.text)}</p></div>` : ""}
    ${v.stage !== "delivered" && v.stage !== "pool" ? `<p class="dim" style="font-size:11.5px;margin-top:8px">Next update ${nextUp ? `in about ${nextUp}h` : "due now"}. You get one every 6 hours.</p>` : ""}
    <div class="row" style="margin-top:14px">${v.stage === "client" ? `<a class="btn pri sm" href="#/review/${v.id}">${ic("play")} Watch draft and reply</a>` : (v.sentVersion ? `<a class="btn sec sm" href="#/review/${v.id}">${ic("play")} Watch</a>` : "")}</div></div></div>`;
  };
  const waiting = list.filter((v) => v.stage === "client").length;
  return [`<div class="head"><div><h1>${esc(c.name)}</h1><p class="lede">${waiting ? `${waiting} draft${waiting > 1 ? "s are" : " is"} waiting for your review.` : "Nothing needs your review right now."} Follow every video from raw files to delivered.</p></div><button class="btn pri" data-act="req-video">${ic("plus")} Request a video</button></div><div class="grid g2">${list.map(card).join("") || `<div class="card empty"><b>No videos yet</b>Request your first one.</div>`}</div>`, "<b>My videos</b>"];
}
on("req-video", () => {
  const u = me();
  modal("Request a video", `<div class="field"><label for="rt">What's the video?</label><input id="rt" class="inp" placeholder="e.g. Reel on our new listing"></div><div class="field"><label for="rf">Format</label><select id="rf" class="inp"><option>Reel</option><option>Talking head</option><option>Podcast clips</option><option>Ad</option><option>YouTube long-form</option></select></div><div class="field"><label for="rsc">Script <span class="dim">(optional)</span></label><textarea id="rsc" class="inp" rows="3" placeholder="Paste the script or a Google Doc link"></textarea></div>
  <div class="grid g2"><div class="field"><label for="rft">Footage link <span class="dim">(optional)</span></label><input id="rft" class="inp" placeholder="Drive / Dropbox link"></div><div class="field"><label for="rrf">Reference <span class="dim">(optional)</span></label><input id="rrf" class="inp" placeholder="Link to a video you like"></div></div><div class="err" id="rerr"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="rs">Send request</button>`, (s, close) => {
      $("#rs", s).onclick = () => { const t = $("#rt", s).value.trim(); if (!t) { $("#rerr", s).textContent = "Tell us what the video is about."; return; } store.addVideo({ clientId: u.clientId, title: t, format: $("#rf", s).value, script: $("#rsc", s).value.trim(), footage: $("#rft", s).value.trim(), reference: $("#rrf", s).value.trim() }); close(); toast("Request sent. Your DGX team will pick it up."); };
    });
});

/* ---------- PUBLIC: apply ---------- */
function applyPage() {
  const jobs = store.db.jobs.filter((j) => j.open);
  return `<div class="public"><div class="wrap"><div class="row between"><img src="logo.png" alt="DGX" style="height:22px;width:auto"><button class="btn ghost sm" data-act="go-login">Log in</button></div>
  <h1 style="margin-top:60px;font-size:clamp(34px,5vw,58px)">Edit with DGX.</h1><p class="lede" style="font-size:16px">We work with founders, creators and brands worldwide. We only take premium editors, and every editor starts with a paid trial.</p>
  <div class="grid g2" style="margin-top:34px"><div class="card job tilt" data-k="5"><div class="lift"><div class="row between"><span class="tag">Open to all</span></div><h3 style="margin-top:14px">Apply as an editor</h3><p class="muted" style="margin-top:6px;font-size:13px">Short-form, long-form, ads or motion. Send your best work and we'll get back to you on WhatsApp.</p><button class="btn pri" style="margin-top:16px" data-act="apply" data-id="">Apply</button></div></div>${jobs.map((j) => `<div class="card job tilt" data-k="5"><div class="lift"><div class="row between"><span class="tag">${esc(j.type)}</span><span class="mono" style="color:var(--ember-2)">${esc(j.pay)}</span></div><h3 style="margin-top:14px">${esc(j.title)}</h3><p class="muted" style="margin-top:6px;font-size:13px;white-space:pre-line">${esc(j.about)}</p>${j.reference ? `<p style="margin-top:8px;font-size:13px"><a href="${href(j.reference)}" target="_blank" rel="noopener" style="color:var(--ember-2)">See reference</a></p>` : ""}<button class="btn pri" style="margin-top:16px" data-act="apply" data-id="${j.id}">Apply</button></div></div>`).join("") }</div></div></div>`;
}
on("apply", (el) => {
  const j = store.db.jobs.find((x) => x.id === el.dataset.id) || { id: null, title: "Editor at DGX" };
  modal("Apply: " + j.title, `<div class="grid g2"><div class="field"><label for="an">Name</label><input id="an" class="inp"></div><div class="field"><label for="ae">Email</label><input id="ae" class="inp" type="email"></div></div><div class="field"><label for="awa">WhatsApp number</label><input id="awa" class="inp" type="tel" placeholder="With country code, e.g. +91 98765 43210"></div>${store.mode === "live" ? `<div class="field"><label for="apin">Create a 6-digit PIN</label><input id="apin" class="inp pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" placeholder="••••••"><span class="dim" style="font-size:12px">You log in with your email and this PIN.</span></div>` : ""}<div class="field"><label for="ap">Portfolio link</label><input id="ap" class="inp" placeholder="Drive folder, Behance or YouTube with your best edits"></div><div class="field"><label for="aso">Instagram or other social link</label><input id="aso" class="inp" placeholder="e.g. instagram.com/yourname"></div><div class="field"><label for="as">Skills and software</label><input id="as" class="inp" placeholder="e.g. Captions, Premiere, After Effects"></div><div class="field"><label for="ar">Your rate</label><input id="ar" class="inp" placeholder="e.g. ₹900 per reel"></div><div class="err" id="aerr"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="ago">Send application</button>`, (s, close) => {
      s.querySelectorAll("input").forEach((i) => (i.oninput = () => ($("#aerr", s).textContent = "")));
      $("#ago", s).onclick = async () => { const name = $("#an", s).value.trim(), email = $("#ae", s).value.trim(), portfolio = $("#ap", s).value.trim(); const social = $("#aso", s).value.trim(), whatsapp = $("#awa", s).value.trim(); if (!name || !portfolio) { $("#aerr", s).textContent = "Name and portfolio link are needed."; return; } if (social.length < 6) { $("#aerr", s).textContent = "Add your Instagram or social link. We check every editor before approving."; return; } if (!/^\S+@\S+\.\S+$/.test(email)) { $("#aerr", s).textContent = "Enter a valid email."; return; } if (!okWa(whatsapp)) { $("#aerr", s).textContent = "Enter your WhatsApp number with country code."; return; } if (store.mode === "live") { const pw = $("#apin", s).value.trim(); if (!okPin(pw)) { $("#aerr", s).textContent = "Create a 6-digit PIN."; return; } $("#ago", s).disabled = true; try { await store.signUp({ email, password: pw, role: "editor", name, portfolio, social, whatsapp, pin_set: true }); } catch (err) { if (!/already/i.test(err.message)) { $("#aerr", s).textContent = err.message; $("#ago", s).disabled = false; return; } } }
      store.apply({ jobId: j.id, name, email, portfolio, social, whatsapp, skills: $("#as", s).value.trim() || "Not given", rate: $("#ar", s).value.trim() || "Not given" }); close(); welcome(name, "Application sent", "We review every application. If it's a fit, you'll get a paid trial edit and then your DGX ID."); };
    });
});


/* ---------- 3D welcome ---------- */
export function welcome(name, sub, line, gender) {
  const cubes = [[-150, -120], [160, -90], [-170, 110], [150, 130], [0, -170], [10, 170]].map(([x, y], i) => `<div class="w-cube" style="left:${137 + x}px;top:${137 + y}px;--x:${-x * 0.25}px;--y:${-y * 0.25}px;--d:${i * 0.25}s"><i></i><i></i><i></i><i></i><i></i><i></i></div>`).join("");
  const burst = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2, r = 140 + Math.random() * 120; return `<i style="--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px"></i>`; }).join("");
  const d = document.createElement("div"); d.className = "welcome"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Welcome");
  d.innerHTML = `<div class="w-burst" aria-hidden="true">${burst}</div><div class="w-scene" aria-hidden="true"><div class="w-orbit"><i></i><i></i><i></i></div>${cubes}<div class="w-person"><div class="w-pedestal"></div><img class="w-char" src="welcome-guy.webp" alt=""><div class="w-tag"><b>${esc(name)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div></div></div>
  <div class="w-copy"><h2>Welcome to DGX Studio, ${esc(name.split(" ")[0])}</h2><p>${esc(line)}</p><button class="btn pri" style="height:42px;padding:0 22px">Let's go</button></div>`;
  document.body.appendChild(d);
  welcomeSound(name.split(" ")[0]);
  const close = () => { d.style.transition = "opacity .35s"; d.style.opacity = "0"; setTimeout(() => d.remove(), 350); };
  d.querySelector(".btn").onclick = close; d.querySelector(".btn").focus();
}
function welcomeSound(first) {
  try {
    unlockAudio();
    if (actx) { const t = actx.currentTime + 0.35; [[659, 0], [988, 0.14], [1319, 0.28]].forEach(([f, d]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.2, t + d + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.9); o.connect(g).connect(actx.destination); o.start(t + d); o.stop(t + d + 1); }); }
    if ("speechSynthesis" in window) {
      const say = () => { const u = new SpeechSynthesisUtterance(`Welcome to DGX Studio, ${first}`); const vs = speechSynthesis.getVoices(); u.voice = vs.find((v) => /en-IN/i.test(v.lang)) || vs.find((v) => /en-GB|en-US/i.test(v.lang)) || null; u.rate = 0.95; u.pitch = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); };
      setTimeout(say, 1300);
    }
  } catch (e) {}
}
function maybeWelcome(u) {
  if (!u || u.role === "admin" || u.pending) return; const k = "dgxhq.welcomed." + u.id;
  try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch (e) {}
  setTimeout(() => welcome(u.name, u.role === "editor" ? u.code : "Client portal", u.role === "editor" ? "Your desk is ready. Claim a video, upload drafts, and answer the alarm when it rings." : "Follow every video from raw files to approved, and review drafts right here.", u.gender), 250);
}
on("client-signup", () => {
  const live = store.mode === "live";
  modal("Sign up as a client", `<div class="field"><label for="sb1">Business name</label><input id="sb1" class="inp" placeholder="e.g. Acme Realty"></div><div class="field"><label for="sb2">What do you make?</label><input id="sb2" class="inp" placeholder="e.g. Real estate reels"></div>${live ? `<div class="field"><label for="sb5">Your name</label><input id="sb5" class="inp"></div>` : ""}<div class="field"><label for="sb7">Instagram, YouTube or LinkedIn link</label><input id="sb7" class="inp" placeholder="e.g. instagram.com/yourbrand"></div><div class="field"><label for="sb8">Proof of your business</label><input id="sb8" class="inp" placeholder="Website, Google Business page or GST number"><span class="dim" style="font-size:12px">We check every client before approving, to keep DGX free of scams.</span></div><div class="field"><label for="sb3">Email</label><input id="sb3" class="inp" type="email"></div><div class="field"><label for="sb9">WhatsApp number</label><input id="sb9" class="inp" type="tel" placeholder="With country code, e.g. +91 98765 43210"></div>${live ? `<div class="field"><label for="spin">Create a 6-digit PIN</label><input id="spin" class="inp pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" placeholder="••••••"><span class="dim" style="font-size:12px">You log in with your email and this PIN.</span></div>` : ""}<div class="err" id="sbe"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="sbg">Create account</button>`, (s, close) => {
      s.querySelectorAll("input").forEach((i) => (i.oninput = () => ($("#sbe", s).textContent = "")));
      $("#sbg", s).onclick = async () => { const n = $("#sb1", s).value.trim(), em = $("#sb3", s).value.trim(); if (!n) { $("#sbe", s).textContent = "Enter your business name."; return; } if (!/^\S+@\S+\.\S+$/.test(em)) { $("#sbe", s).textContent = "Enter a valid email."; return; }
        const social = $("#sb7", s).value.trim(), proof = $("#sb8", s).value.trim(), whatsapp = $("#sb9", s).value.trim(); if (!okWa(whatsapp)) { $("#sbe", s).textContent = "Enter your WhatsApp number with country code."; return; } if (social.length < 6) { $("#sbe", s).textContent = "Add your Instagram, YouTube or LinkedIn link."; return; } if (proof.length < 4) { $("#sbe", s).textContent = "Add proof of your business so we can approve you."; return; }
        if (live) { const pw = $("#spin", s).value.trim(); if (!okPin(pw)) { $("#sbe", s).textContent = "Create a 6-digit PIN."; return; }
          $("#sbg", s).disabled = true; try { const r = await store.signUp({ email: em, password: pw, role: "client", business: n, niche: $("#sb2", s).value.trim() || "General", name: $("#sb5", s).value.trim() || n, social, proof, whatsapp, pin_set: true }); close(); if (r.needsConfirm) toast("Check your email to confirm, then sign in."); location.hash = "#/pending"; render(); } catch (err) { $("#sbe", s).textContent = err.message; $("#sbg", s).disabled = false; } return; }
        const cid = await store.addClient({ name: n, niche: $("#sb2", s).value.trim() || "General", plan: "New client", email: em, pending: true, social, proof, whatsapp }); const cu = store.db.users.find((x) => x.clientId === cid); close(); signIn(cu.id); location.hash = "#/projects"; };
    });
});

/* ---------- alarm (editor side) ---------- */
let actx = null, beepT = null, shown = null;
function unlockAudio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {} }
let tone = null;
function playAlarm() {
  if (beepT || (tone && !tone.paused)) return; unlockAudio();
  // Custom DGX ringtone (alarm.mp3) if it exists, else the built-in beep.
  try {
    tone = tone || new Audio("alarm.mp3"); tone.loop = true; tone.volume = 1;
    tone.play().then(() => { if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]); }).catch(() => beepFallback());
    tone.onerror = () => beepFallback();
    return;
  } catch (e) { beepFallback(); }
}
function beepFallback() {
  if (beepT) return; if (tone) { try { tone.pause(); } catch (e) {} } unlockAudio(); if (!actx) return;
  const beep = () => { const t = actx.currentTime; [0, 0.18, 0.36].forEach((d, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = "square"; o.frequency.value = i % 2 ? 1320 : 990; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.18, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.15); o.connect(g).connect(actx.destination); o.start(t + d); o.stop(t + d + 0.16); }); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); };
  beep(); beepT = setInterval(beep, 1200);
}
function stopSound() { clearInterval(beepT); beepT = null; if (tone) { try { tone.pause(); tone.currentTime = 0; } catch (e) {} } }
function checkAlarm(u) {
  if (!u || u.role !== "editor") { stopSound(); return; }
  const a = store.db.alarms.find((x) => x.editorId === u.id && x.status === "ringing");
  const el = $("#alarm");
  if (!a) { stopSound(); if (el) el.remove(); shown = null; return; }
  if (shown === a.id && el) return;
  shown = a.id; if (el) el.remove();
  const mine = store.db.videos.filter((v) => v.editorId === u.id && v.stage !== "delivered");
  const who = a.by === "auto" ? "Automatic check-in" : (store.user(a.by)?.name || "DGX") + " wants an update";
  const d = document.createElement("div"); d.id = "alarm"; d.className = "alarm"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-label", "Update requested");
  d.innerHTML = `<div class="box"><div class="ring">${ic("bell")}</div><h2>${esc(who)}</h2><p class="muted" style="margin:8px 0 22px">This keeps ringing until you reply. Where are you at?</p>
  <div class="card pad" style="text-align:left;display:grid;gap:12px"><div class="field"><label for="av1">Video</label><select id="av1" class="inp">${mine.map((v) => `<option value="${v.id}">${esc(v.code)} ${esc(v.title)}</option>`).join("")}<option value="">General</option></select></div>
  <div class="field"><label for="at1">Your update</label><textarea id="at1" class="inp" placeholder="e.g. 70% done, captions next. Draft by 6 PM."></textarea></div><div class="err" id="aerr1"></div><button class="btn pri" id="asend" style="height:44px">Send update and stop alarm</button></div></div>`;
  document.body.appendChild(d); setTimeout(() => $("#at1", d).focus(), 60);
  playAlarm();
  if ("Notification" in window && Notification.permission === "granted" && document.hidden) { try { new Notification("DGX HQ: update needed", { body: who, icon: "logo.png", requireInteraction: true }); } catch (e) {} }
  $("#asend", d).onclick = () => { const t = $("#at1", d).value.trim(); if (!t) { $("#aerr1", d).textContent = "Write where you're at first."; return; } stopSound(); store.answer(a.id, t, $("#av1", d).value || null); d.remove(); shown = null; toast("Sent. Alarm stopped."); };
  $("#at1", d).oninput = () => ($("#aerr1", d).textContent = "");
}

/* ---------- boot ---------- */
const VIEWS = { approvals: approvalsView, users: usersView, progress: progressView, overview, clients: clientsView, client: clientView, editors: editorsView, qc: qcView, feed: feedView, hiring: hiringView, leaderboard: leaderboardView, loops: loopsView, payouts: payoutsView, desk: deskView, pool: poolView, myupdates: myUpdatesView, projects: projectsView };
window.addEventListener("hashchange", render);
window.addEventListener("hq-error", (e) => toast("Couldn't save: " + e.detail));
store.onChange(() => { const u = me(); if (document.querySelector(".scrim") || (location.hash.startsWith("#/review") && window.__rvRefresh)) { if (location.hash.startsWith("#/review") && window.__rvRefresh) window.__rvRefresh(); checkAlarm(u); return; } render(); });
setInterval(() => store.tickAuto(), 30e3); store.tickAuto();
document.addEventListener("pointerdown", unlockAudio, { once: true });
render();
export { render };
