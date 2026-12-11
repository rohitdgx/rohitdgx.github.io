// DGX HQ data layer. Demo mode keeps everything in localStorage and syncs open tabs,
// so an admin ringing an editor in one tab rings the editor in another tab.
// The same API will later be backed by Supabase.

const KEY = "dgxhq.v8";
const chan = "BroadcastChannel" in window ? new BroadcastChannel("dgxhq") : null;
const listeners = new Set();

const H = 3600e3, D = 24 * H;
const now = () => Date.now();
const uid = (p) => p + Math.random().toString(36).slice(2, 9);
const M = "../dgx/media/";

function seed() {
  const t = now();
  const users = [
    { id: "u_rohit", role: "admin", name: "Rohit", hue: 18 },
    { id: "u_jashan", role: "admin", name: "Jashan", hue: 200 },
    { id: "e1", role: "editor", name: "Aman", gender: "m", code: "DGX-001", hue: 30, rate: 900, skills: ["Talking head", "Captions"], auto: { on: true, every: 3 }, lastAuto: t - 1 * H, joined: t - 90 * D },
    { id: "e2", role: "editor", name: "Priya", gender: "f", code: "DGX-002", hue: 330, rate: 1200, skills: ["Motion graphics", "UI"], auto: { on: false, every: 2 }, joined: t - 80 * D },
    { id: "e3", role: "editor", name: "Karan", gender: "m", code: "DGX-003", hue: 150, rate: 1500, skills: ["Cinematic", "Real estate"], auto: { on: true, every: 2 }, lastAuto: t - 0.5 * H, joined: t - 70 * D },
    { id: "e4", role: "editor", name: "Sneha", gender: "f", code: "DGX-004", hue: 260, rate: 800, skills: ["Podcast clips", "Captions"], auto: { on: false, every: 4 }, joined: t - 40 * D },
    { id: "e5", role: "editor", name: "Vikram", gender: "m", code: "DGX-005", hue: 50, rate: 1000, skills: ["Ads", "Hooks"], auto: { on: false, every: 3 }, joined: t - 20 * D },
    { id: "c1", role: "client", name: "Northwind Realty", clientId: "cl1", hue: 25 },
    { id: "c2", role: "client", name: "Lumen Finance", clientId: "cl2", hue: 210 },
    { id: "c3", role: "client", name: "Brightside Coaching", clientId: "cl3", hue: 140 },
  ];
  const clients = [
    { id: "cl1", name: "Northwind Realty", niche: "Real estate", plan: "12 videos / month", editors: ["e3", "e1"], since: t - 60 * D },
    { id: "cl2", name: "Lumen Finance", niche: "Fintech", plan: "20 videos / month", editors: ["e2", "e5"], since: t - 45 * D },
    { id: "cl3", name: "Brightside Coaching", niche: "Creator", plan: "16 videos / month", editors: ["e1", "e4"], since: t - 30 * D },
  ];
  const v = (o) => Object.assign({ versions: [], comments: [], revisions: 0, history: [], created: t - 3 * D, due: t + 1 * D }, o);
  const ver = (n, url, by, ago) => ({ v: n, kind: "file", url: M + url, name: url, by, at: t - ago });
  const videos = [
    v({ id: "v1", code: "DEC27", clientId: "cl1", title: "Luxury home tour, Palm Grove", format: "Reel", stage: "client", editorId: "e3", versions: [ver(1, "realestate-talk.mp4", "e3", 30 * H), ver(2, "showreel.mp4", "e3", 5 * H)], revisions: 1, due: t + 10 * H }),
    v({ id: "v2", code: "DEC31", clientId: "cl2", title: "How we hit 1M users", format: "Reel", stage: "qc", editorId: "e2", versions: [ver(1, "apple-ui-finance.mp4", "e2", 2 * H)], due: t + 20 * H }),
    v({ id: "v3", code: "DEC33", clientId: "cl3", title: "3 hooks that stop the scroll", format: "Talking head", stage: "editing", editorId: "e1", due: t + 6 * H }),
    v({ id: "v4", code: "DEC34", clientId: "cl2", title: "Payments launch promo", format: "Ad", stage: "editing", editorId: "e5", due: t + 26 * H }),
    v({ id: "v5", code: "DEC35", clientId: "cl3", title: "Podcast ep. 14 clips", format: "Podcast clips", stage: "pool", editorId: null, due: t + 48 * H }),
    v({ id: "v6", code: "DEC36", clientId: "cl1", title: "Open house walkthrough", format: "Reel", stage: "pool", editorId: null, due: t + 40 * H }),
    v({ id: "v7", code: "DEC21", clientId: "cl1", title: "Agent intro, Dubai Marina", format: "Talking head", stage: "delivered", editorId: "e1", versions: [ver(1, "founder-talk.mp4", "e1", 4 * D)], delivered: t - 2 * D, due: t - 1.8 * D }),
    v({ id: "v8", code: "DEC22", clientId: "cl2", title: "App walkthrough in 30s", format: "UI promo", stage: "delivered", editorId: "e2", versions: [ver(1, "ui-motion.mp4", "e2", 5 * D), ver(2, "local-business-ui.mp4", "e2", 3.5 * D)], revisions: 1, delivered: t - 3 * D, due: t - 2.9 * D }),
    v({ id: "v9", code: "DEC24", clientId: "cl3", title: "Morning routine for founders", format: "Talking head", stage: "delivered", editorId: "e4", versions: [ver(1, "stoic-talking-head.mp4", "e4", 3 * D)], delivered: t - 1 * D, due: t - 0.8 * D }),
    v({ id: "v10", code: "DEC25", clientId: "cl2", title: "Why your savings lose value", format: "Reel", stage: "delivered", editorId: "e5", versions: [ver(1, "finance-story.mp4", "e5", 6 * D), ver(2, "payments-launch.mp4", "e5", 5 * D), ver(3, "saas-launch.mp4", "e5", 4 * D)], revisions: 2, delivered: t - 4 * D, due: t - 4.5 * D }),
    v({ id: "v11", code: "DEC29", clientId: "cl1", title: "Market update, December", format: "Talking head", stage: "editing", editorId: "e3", due: t + 30 * H }),
  ];
  videos.forEach((x) => { if (x.stage === "client" || x.stage === "delivered") x.sentVersion = x.versions.length; });
  videos[0].comments = [
    { id: "cm1", v: 1, t: 3.2, text: "Logo comes in too late, can it pop on the first beat?", by: "u_rohit", at: t - 26 * H, internal: true, tag: "changes", resolved: true },
    { id: "cm2", v: 2, t: 1.5, text: "Love the opening drone shot.", by: "c1", at: t - 3 * H, internal: false, tag: "note", resolved: false },
    { id: "cm3", v: 2, t: 8.0, text: "Can we add the price on screen here?", by: "c1", at: t - 2.5 * H, internal: false, tag: "changes", resolved: false },
  ];
  videos[1].comments = [
    { id: "cm4", v: 1, t: 2.0, text: "Captions slightly off-sync here.", by: "u_jashan", at: t - 1 * H, internal: true, tag: "changes", resolved: false },
  ];
  const updates = [
    { id: uid("up"), editorId: "e1", videoId: "v3", text: "Rough cut done, adding captions now.", at: t - 2 * H, kind: "reply" },
    { id: uid("up"), editorId: "e5", videoId: "v4", text: "Picked music, starting the hook animation.", at: t - 4 * H, kind: "reply" },
    { id: uid("up"), editorId: "e3", videoId: "v1", text: "V2 uploaded with the new logo timing.", at: t - 5 * H, kind: "reply" },
    { id: uid("up"), editorId: "e2", videoId: "v2", text: "First draft uploaded for QC.", at: t - 2 * H, kind: "reply" },
    { id: uid("up"), editorId: "e3", videoId: "v11", text: "Waiting on b-roll from client, cutting the talk part.", at: t - 7 * H, kind: "reply" },
  ];
  const alarms = [
    { id: uid("al"), editorId: "e3", by: "auto", at: t - 7 * H, status: "answered", answeredAt: t - 7 * H + 6 * 60e3, reply: "Waiting on b-roll from client, cutting the talk part." },
  ];
  const jobs = [
    { id: "j1", title: "Short-form editor, talking head", type: "Part time", pay: "₹800–1,200 per reel", about: "Fast captions, clean cuts, strong hooks. 10+ reels a week.", open: true, at: t - 3 * D },
    { id: "j2", title: "Motion graphics editor", type: "Freelance", pay: "₹1,500–2,500 per video", about: "After Effects, UI animation, kinetic type.", open: true, at: t - 1 * D },
  ];
  const applications = [
    { id: "a1", jobId: "j1", name: "Riya", email: "riya@example.com", portfolio: "drive.google.com/riya-reels", social: "instagram.com/riya.edits", skills: "Captions, talking head, Premiere", rate: "₹900 / reel", status: "new", at: t - 10 * H },
    { id: "a2", jobId: "j2", name: "Arjun", email: "arjun@example.com", portfolio: "behance.net/arjun-mg", social: "instagram.com/arjun.motion", skills: "After Effects, 3D, UI", rate: "₹2,000 / video", status: "new", at: t - 30 * H },
    { id: "a3", jobId: "j1", name: "Meera", email: "meera@example.com", portfolio: "drive.google.com/meera", skills: "Podcast clips, CapCut", rate: "₹600 / reel", status: "trial", at: t - 50 * H },
  ];
  const payouts = [
    { id: "p1", editorId: "e1", videoId: "v7", amount: 900, status: "paid", at: t - 2 * D },
    { id: "p2", editorId: "e2", videoId: "v8", amount: 1200, status: "owed", at: t - 3 * D },
    { id: "p3", editorId: "e4", videoId: "v9", amount: 800, status: "owed", at: t - 1 * D },
    { id: "p4", editorId: "e5", videoId: "v10", amount: 1000, status: "owed", at: t - 4 * D },
  ];
  return { users, clients, videos, updates, alarms, jobs, applications, payouts, seq: { video: 37, editor: 6 } };
}

let db;
function load() {
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
  if (!db || !db.users) { db = seed(); persist(false); }
}
function persist(broadcast = true) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
  if (broadcast && chan) chan.postMessage("sync");
  listeners.forEach((fn) => fn());
}
if (chan) chan.onmessage = () => { load(); listeners.forEach((fn) => fn()); };
window.addEventListener("storage", (e) => { if (e.key === KEY) { load(); listeners.forEach((fn) => fn()); } });
load();

export const store = {
  mode: "demo",
  get db() { return db; },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  reset() { db = seed(); persist(); },
  user(id) { return db.users.find((u) => u.id === id); },
  client(id) { return db.clients.find((c) => c.id === id); },
  video(id) { return db.videos.find((v) => v.id === id); },
  editors() { return db.users.filter((u) => u.role === "editor"); },
  admins() { return db.users.filter((u) => u.role === "admin"); },

  // videos
  addVideo({ clientId, title, format, due, editorId, script, footage, reference }) {
    const code = "DEC" + db.seq.video++;
    const vid = { id: uid("v"), code, clientId, title, format, script: script || "", footage: footage || "", reference: reference || "", stage: editorId ? "editing" : "pool", editorId: editorId || null, versions: [], comments: [], revisions: 0, history: [], created: now(), due: due || now() + 2 * D };
    db.videos.unshift(vid); persist(); return vid;
  },
  claim(videoId, editorId) { const v = this.video(videoId); v.editorId = editorId; v.stage = "editing"; v.claimedAt = now(); persist(); },
  assign(videoId, editorId) { const v = this.video(videoId); v.editorId = editorId || null; if (editorId && v.stage === "pool") v.stage = "editing"; if (!editorId) v.stage = "pool"; persist(); },
  addVersion(videoId, { kind, url, name, by }) {
    const v = this.video(videoId);
    v.versions.push({ v: v.versions.length + 1, kind, url, name, by, at: now() });
    v.stage = "qc"; persist();
  },
  qcDone(videoId) { const v = this.video(videoId); v.stage = "client"; v.sentAt = now(); v.sentVersion = v.versions.length; persist(); },
  needsFix(videoId) { const v = this.video(videoId); v.stage = "editing"; v.revisions++; persist(); },
  approve(videoId) {
    const v = this.video(videoId); v.stage = "delivered"; v.delivered = now();
    const ed = this.user(v.editorId);
    if (ed && !db.payouts.some((p) => p.videoId === v.id)) db.payouts.unshift({ id: uid("p"), editorId: ed.id, videoId: v.id, amount: ed.rate || 0, status: "owed", at: now() });
    persist();
  },
  requestChanges(videoId) { const v = this.video(videoId); v.stage = "editing"; v.revisions++; persist(); },
  comment(videoId, c) { const v = this.video(videoId); v.comments.push(Object.assign({ id: uid("cm"), at: now(), resolved: false }, c)); persist(); },
  resolve(videoId, cid, val = true) { const v = this.video(videoId); const c = v.comments.find((x) => x.id === cid); if (c) { c.resolved = val; if (val && c.tag === "changes") c.tag = "fixed"; } persist(); },

  // clients
  addClient({ name, niche, plan, email, pending, gender, social, proof, whatsapp }) {
    const id = uid("cl"); db.clients.push({ id, name, niche, plan, email, social, proof, whatsapp, editors: [], since: now(), pending: !!pending });
    db.users.push({ id: uid("c"), role: "client", name, clientId: id, hue: Math.floor(Math.random() * 360), pending: !!pending, gender: gender || "" });
    persist(); return id;
  },
  approveClient(id) { const c = this.client(id); c.pending = false; c.since = now(); db.users.filter((u) => u.clientId === id).forEach((u) => (u.pending = false)); persist(); },
  approveUser(id) { const u = this.user(id); if (u) { u.pending = false; u.status = "active"; if (u.clientId) this.approveClient(u.clientId); } persist(); },
  declineUser(id) { const u = this.user(id); if (u) u.status = "declined"; persist(); },
  addAdmin() {}, removeAdmin() {}, needsPin() { return false; }, async setPin() {},
  declineClient(id) { db.clients = db.clients.filter((c) => c.id !== id); db.users = db.users.filter((u) => u.clientId !== id); persist(); },
  toggleTeam(clientId, editorId) {
    const c = this.client(clientId); const i = c.editors.indexOf(editorId);
    if (i >= 0) c.editors.splice(i, 1); else c.editors.push(editorId); persist();
  },

  // alarms + updates
  ring(editorId, by) {
    if (db.alarms.some((a) => a.editorId === editorId && a.status === "ringing")) return;
    db.alarms.unshift({ id: uid("al"), editorId, by, at: now(), status: "ringing" }); persist();
  },
  answer(alarmId, reply, videoId) {
    const a = db.alarms.find((x) => x.id === alarmId); if (!a) return;
    a.status = "answered"; a.reply = reply; a.answeredAt = now();
    db.updates.unshift({ id: uid("up"), editorId: a.editorId, videoId: videoId || null, text: reply, at: now(), kind: "reply" });
    persist();
  },
  postUpdate(editorId, videoId, text) { db.updates.unshift({ id: uid("up"), editorId, videoId, text, at: now(), kind: "self" }); persist(); },
  setAuto(editorId, on, every) { const e = this.user(editorId); e.auto = { on, every: every || e.auto.every }; e.lastAuto = now(); persist(); },
  tickAuto() {
    let changed = false;
    this.editors().forEach((e) => {
      if (!e.auto || !e.auto.on) return;
      const busy = db.videos.some((v) => v.editorId === e.id && v.stage === "editing");
      if (!busy) return;
      const last = Math.max(e.lastAuto || 0, ...db.alarms.filter((a) => a.editorId === e.id).map((a) => a.at));
      if (now() - last >= e.auto.every * H && !db.alarms.some((a) => a.editorId === e.id && a.status === "ringing")) {
        db.alarms.unshift({ id: uid("al"), editorId: e.id, by: "auto", at: now(), status: "ringing" }); e.lastAuto = now(); changed = true;
      }
    });
    if (changed) persist();
  },

  // hiring
  addJob(j) { db.jobs.unshift(Object.assign({ id: uid("j"), open: true, at: now() }, j)); persist(); },
  toggleJob(id) { const j = db.jobs.find((x) => x.id === id); j.open = !j.open; persist(); },
  apply(a) { db.applications.unshift(Object.assign({ id: uid("a"), status: "new", at: now() }, a)); persist(); },
  setApp(id, status) {
    const a = db.applications.find((x) => x.id === id); a.status = status;
    let ed = null;
    if (status === "approved") {
      const n = db.seq.editor++;
      ed = { id: uid("e"), role: "editor", name: a.name.split(" ")[0], gender: a.gender || "", code: "DGX-" + String(n).padStart(3, "0"), hue: Math.floor(Math.random() * 360), rate: parseInt(String(a.rate).replace(/[^0-9]/g, "")) || 0, skills: a.skills.split(",").map((s) => s.trim()).filter(Boolean), auto: { on: false, every: 3 }, joined: now() };
      db.users.push(ed); a.editorId = ed.id;
    }
    persist(); return ed;
  },

  // payouts
  markPaid(id, val = true) { const p = db.payouts.find((x) => x.id === id); p.status = val ? "paid" : "owed"; persist(); },
};

export const STAGES = [
  { key: "pool", label: "Not started" },
  { key: "editing", label: "With editor" },
  { key: "qc", label: "Sent for review" },
  { key: "client", label: "With client" },
  { key: "delivered", label: "Approved" },
];
export { H, D, now };
