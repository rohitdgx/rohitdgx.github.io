// DGX HQ live data layer on Supabase. Same API as the demo store, backed by the real database.
// Reads are served from an in-memory copy that refreshes after every change and on realtime events.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const URL_ = "https://vgfjdscbfyydjbsekece.supabase.co";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZnZmpkc2NiZnl5ZGpic2VrZWNlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5NzA5MjQsImV4cCI6MjExMjU0NjkyNH0.8N0-aNSfesdFfSzb875O9ef9ihy8hOvzSWPvEVfVcYY";
export const sb = createClient(URL_, ANON, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

const H = 3600e3;
const ms = (t) => (t ? new Date(t).getTime() : null);
const iso = (n) => new Date(n).toISOString();
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());
let db = { users: [], clients: [], videos: [], updates: [], alarms: [], jobs: [], applications: [], payouts: [] };
let meId = null, channel = null, timer = null, meMeta = {};

function hueOf(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }

async function refresh() {
  const q = (t, o) => sb.from(t).select("*").order(o || "id");
  const AE = await sb.from("admin_emails").select("email").order("at");
  const [P, C, CE, V, VE, CM, U, A, J, AP, PO] = await Promise.all([
    q("profiles", "created_at"), q("clients", "since"), sb.from("client_editors").select("*"), q("videos", "created"), q("versions", "at"), q("comments", "at"),
    q("updates", "at"), q("alarms", "at"), q("jobs", "at"), q("applications", "at"), q("payouts", "at"),
  ]);
  const err = [P, C, CE, V, VE, CM, U, A, J, AP, PO].find((r) => r.error && r.error.code !== "42501");
  if (err) console.warn("DGX HQ refresh", err.error);
  const profiles = P.data || [];
  const users = profiles.map((p) => ({
    id: p.id, role: p.role, name: p.name || (p.email || "").split("@")[0], email: p.email, code: p.code, clientId: p.client_id, gender: p.gender,
    rate: p.rate || 0, skills: p.skills || [], auto: { on: !!p.auto_on, every: p.auto_every || 3 }, lastAuto: ms(p.last_auto), pending: p.status !== "active", status: p.status, hue: hueOf(p.id), joined: ms(p.created_at), portfolio: p.portfolio, social: p.social, proof: p.proof, whatsapp: p.whatsapp,
  }));
  const ce = CE.data || [];
  const clients = (C.data || []).map((c) => {
    const cu = profiles.find((p) => p.client_id === c.id && p.role === "client");
    return { id: c.id, name: c.name, niche: c.niche, plan: c.plan, email: c.email, social: c.social || cu?.social, proof: c.proof || cu?.proof, whatsapp: c.whatsapp || cu?.whatsapp, since: ms(c.since), editors: ce.filter((x) => x.client_id === c.id).map((x) => x.editor_id), pending: cu ? cu.status !== "active" : false };
  });
  const vers = VE.data || [], cms = CM.data || [];
  const videos = (V.data || []).map((v) => ({
    id: v.id, code: v.code, clientId: v.client_id, title: v.title, format: v.format, script: v.script || "", footage: v.footage || "", reference: v.reference || "", stage: v.stage, editorId: v.editor_id, due: ms(v.due), created: ms(v.created), claimedAt: ms(v.claimed_at),
    sentVersion: v.sent_version || 0, sentAt: ms(v.sent_at), delivered: ms(v.delivered), revisions: v.revisions || 0,
    versions: vers.filter((x) => x.video_id === v.id).sort((a, b) => a.v - b.v).map((x) => ({ v: x.v, kind: x.kind, url: x.url, name: x.name, by: x.by, at: ms(x.at) })),
    comments: cms.filter((x) => x.video_id === v.id).map((x) => ({ id: x.id, v: x.v, t: x.t == null ? null : Number(x.t), text: x.text, by: x.by, at: ms(x.at), internal: x.internal, tag: x.tag, resolved: x.resolved, drawing: x.drawing })),
    history: [],
  })).sort((a, b) => b.created - a.created);
  db = {
    users, clients, videos, adminEmails: (AE.data || []).map((r) => r.email),
    updates: (U.data || []).map((u) => ({ id: u.id, editorId: u.editor_id, videoId: u.video_id, text: u.text, at: ms(u.at), kind: u.kind })).sort((a, b) => b.at - a.at),
    alarms: (A.data || []).map((a) => ({ id: a.id, editorId: a.editor_id, by: a.by, at: ms(a.at), status: a.status, reply: a.reply, answeredAt: ms(a.answered_at) })).sort((a, b) => b.at - a.at),
    jobs: (J.data || []).map((j) => ({ id: j.id, title: j.title, type: j.type, pay: j.pay, about: j.about, reference: j.reference || "", open: j.open, at: ms(j.at) })).sort((a, b) => b.at - a.at),
    applications: (AP.data || []).map((a) => ({ id: a.id, jobId: a.job_id, name: a.name, email: a.email, portfolio: a.portfolio, social: a.social, whatsapp: a.whatsapp, skills: a.skills, rate: a.rate, status: a.status, at: ms(a.at), editorId: (profiles.find((p) => p.email && p.email.toLowerCase() === a.email.toLowerCase()) || {}).id })).sort((a, b) => b.at - a.at),
    payouts: (PO.data || []).map((p) => ({ id: p.id, editorId: p.editor_id, videoId: p.video_id, amount: p.amount, status: p.status, at: ms(p.at) })).sort((a, b) => b.at - a.at),
  };
  emit();
}
const soon = () => { clearTimeout(timer); timer = setTimeout(refresh, 250); };
function subscribe() {
  if (channel) sb.removeChannel(channel);
  channel = sb.channel("hq");
  ["alarms", "updates", "videos", "comments", "versions"].forEach((t) => channel.on("postgres_changes", { event: "*", schema: "public", table: t }, soon));
  channel.subscribe();
}
const run = async (p, label) => { const { data, error } = await p; if (error) { console.warn(label, error); window.dispatchEvent(new CustomEvent("hq-error", { detail: error.message })); } await refresh(); return data; };

export const ready = (async () => {
  const { data } = await sb.auth.getSession();
  meId = data.session?.user?.id || null; meMeta = data.session?.user?.user_metadata || {};
  if (meId) { await refresh(); subscribe(); } else { await loadPublic(); }
  sb.auth.onAuthStateChange(async (ev, s) => {
    meMeta = s?.user?.user_metadata || meMeta; const id = s?.user?.id || null; if (id === meId) return; meId = id;
    if (meId) { await refresh(); subscribe(); } else { db = { users: [], clients: [], videos: [], updates: [], alarms: [], jobs: [], applications: [], payouts: [] }; await loadPublic(); }
  });
})();
async function loadPublic() { const { data } = await sb.from("jobs").select("*").eq("open", true); db.jobs = (data || []).map((j) => ({ id: j.id, title: j.title, type: j.type, pay: j.pay, reference: j.reference || "", about: j.about, open: j.open, at: ms(j.at) })); emit(); }

export const store = {
  mode: "live",
  get db() { return db; },
  get meId() { return meId; },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  refresh,
  user(id) { return db.users.find((u) => u.id === id); },
  client(id) { return db.clients.find((c) => c.id === id); },
  video(id) { return db.videos.find((v) => v.id === id); },
  editors() { return db.users.filter((u) => u.role === "editor" && !u.pending); },
  admins() { return db.users.filter((u) => u.role === "admin"); },

  /* auth */
  async signIn(email, password) { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error; const { data } = await sb.auth.getSession(); meId = data.session.user.id; meMeta = data.session.user.user_metadata || {}; await refresh(); subscribe(); },
  async signUp({ email, password, ...meta }) {
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: meta, emailRedirectTo: location.origin + location.pathname } });
    if (error) throw error;
    if (data.session) { meId = data.session.user.id; meMeta = data.session.user.user_metadata || {}; await refresh(); subscribe(); }
    return { needsConfirm: !data.session };
  },
  async sendLoginLink(email) { const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname } }); if (error) throw error; },
  async signOut() { await sb.auth.signOut(); meId = null; },
  needsPin() { return !!meId && meMeta.pin_set !== true; },
  async setPin(pin) { const { data, error } = await sb.auth.updateUser({ password: pin, data: { pin_set: true } }); if (error) throw error; meMeta = data.user?.user_metadata || { pin_set: true }; },

  /* videos */
  addVideo({ clientId, title, format, due, editorId, script, footage, reference }) { return run(sb.from("videos").insert({ client_id: clientId, title, format, script: script || "", footage: footage || "", reference: reference || "", due: iso(due || Date.now() + 48 * H), editor_id: editorId || null, stage: editorId ? "editing" : "pool" }).select().single(), "addVideo"); },
  claim(videoId, editorId) { return run(sb.from("videos").update({ editor_id: editorId, stage: "editing", claimed_at: iso(Date.now()) }).eq("id", videoId), "claim"); },
  assign(videoId, editorId) { const v = this.video(videoId); return run(sb.from("videos").update({ editor_id: editorId || null, stage: editorId ? (v.stage === "pool" ? "editing" : v.stage) : "pool" }).eq("id", videoId), "assign"); },
  async addVersion(videoId, { kind, url, name, by }) {
    const v = this.video(videoId); const n = (v.versions.length ? Math.max(...v.versions.map((x) => x.v)) : 0) + 1;
    const r = await sb.from("versions").insert({ video_id: videoId, v: n, kind, url, name, by }); if (r.error) { window.dispatchEvent(new CustomEvent("hq-error", { detail: r.error.message })); return; }
    return run(sb.from("videos").update({ stage: "qc", editor_id: by }).eq("id", videoId), "addVersion");
  },
  qcDone(videoId) { const v = this.video(videoId); return run(sb.from("videos").update({ stage: "client", sent_at: iso(Date.now()), sent_version: v.versions.length }).eq("id", videoId), "qcDone"); },
  needsFix(videoId) { const v = this.video(videoId); return run(sb.from("videos").update({ stage: "editing", revisions: v.revisions + 1 }).eq("id", videoId), "needsFix"); },
  requestChanges(videoId) { const v = this.video(videoId); return run(sb.from("videos").update({ stage: "editing", revisions: v.revisions + 1 }).eq("id", videoId), "requestChanges"); },
  async approve(videoId) {
    const v = this.video(videoId); const me = this.user(meId);
    const r = await sb.from("videos").update({ stage: "delivered", delivered: iso(Date.now()) }).eq("id", videoId);
    if (!r.error && me?.role === "admin" && v.editorId && !db.payouts.some((p) => p.videoId === videoId)) await sb.from("payouts").insert({ editor_id: v.editorId, video_id: videoId, amount: this.user(v.editorId)?.rate || 0 });
    if (r.error) window.dispatchEvent(new CustomEvent("hq-error", { detail: r.error.message }));
    return refresh();
  },
  comment(videoId, c) { return run(sb.from("comments").insert({ video_id: videoId, v: c.v, t: c.t, text: c.text, by: c.by, internal: !!c.internal, tag: c.tag || "note", drawing: c.drawing || null }), "comment"); },
  resolve(videoId, cid, val = true) { const c = this.video(videoId)?.comments.find((x) => x.id === cid); const patch = { resolved: val }; if (val && c?.tag === "changes") patch.tag = "fixed"; return run(sb.from("comments").update(patch).eq("id", cid), "resolve"); },

  /* clients */
  async addClient({ name, niche, plan }) { const d = await run(sb.from("clients").insert({ name, niche, plan }).select().single(), "addClient"); return d?.id; },
  async toggleTeam(clientId, editorId) {
    const c = this.client(clientId);
    if (c.editors.includes(editorId)) return run(sb.from("client_editors").delete().eq("client_id", clientId).eq("editor_id", editorId), "team");
    return run(sb.from("client_editors").insert({ client_id: clientId, editor_id: editorId }), "team");
  },
  async approveClient(clientId) { const u = db.users.find((x) => x.clientId === clientId && x.role === "client"); if (u) await sb.rpc("approve_profile", { pid: u.id }); return refresh(); },
  async declineClient(clientId) { const u = db.users.find((x) => x.clientId === clientId && x.role === "client"); if (u) await sb.from("profiles").update({ status: "declined" }).eq("id", u.id); return refresh(); },

  /* approvals + admins */
  async approveUser(id) {
    const u = this.user(id); const { data: code, error } = await sb.rpc("approve_profile", { pid: id });
    if (error) { window.dispatchEvent(new CustomEvent("hq-error", { detail: error.message })); return refresh(); }
    if (u?.role === "editor" && u.email) await sb.from("applications").update({ status: "approved" }).ilike("email", u.email).in("status", ["new", "trial"]);
    await refresh(); return code || this.user(id)?.code;
  },
  async declineUser(id) {
    const u = this.user(id); await run(sb.from("profiles").update({ status: "declined" }).eq("id", id), "declineUser");
    if (u?.role === "editor" && u.email) await run(sb.from("applications").update({ status: "rejected" }).ilike("email", u.email).in("status", ["new", "trial"]), "declineApp");
  },
  addAdmin(e) { return run(sb.rpc("add_admin", { e }), "addAdmin"); },
  removeAdmin(e) { return run(sb.rpc("remove_admin", { e }), "removeAdmin"); },

  /* alarms + updates */
  ring(editorId, by) { if (db.alarms.some((a) => a.editorId === editorId && a.status === "ringing")) return; return run(sb.from("alarms").insert({ editor_id: editorId, by }), "ring"); },
  async answer(alarmId, reply, videoId) {
    const a = db.alarms.find((x) => x.id === alarmId);
    await sb.from("alarms").update({ status: "answered", reply, answered_at: iso(Date.now()) }).eq("id", alarmId);
    return run(sb.from("updates").insert({ editor_id: a ? a.editorId : meId, video_id: videoId || null, text: reply, kind: "reply" }), "answer");
  },
  postUpdate(editorId, videoId, text) { return run(sb.from("updates").insert({ editor_id: editorId, video_id: videoId || null, text, kind: "self" }), "postUpdate"); },
  setAuto(editorId, on, every) { const e = this.user(editorId); return run(sb.from("profiles").update({ auto_on: on, auto_every: every || e.auto.every, last_auto: iso(Date.now()) }).eq("id", editorId), "setAuto"); },
  tickAuto() {
    const me = this.user(meId); if (!me) return;
    const list = me.role === "admin" ? this.editors() : me.role === "editor" ? [me] : [];
    list.forEach((e) => {
      if (!e.auto?.on) return;
      if (!db.videos.some((v) => v.editorId === e.id && v.stage === "editing")) return;
      const last = Math.max(e.lastAuto || 0, ...db.alarms.filter((a) => a.editorId === e.id).map((a) => a.at));
      if (Date.now() - last >= e.auto.every * H && !db.alarms.some((a) => a.editorId === e.id && a.status === "ringing")) run(sb.from("alarms").insert({ editor_id: e.id, by: "auto" }), "auto");
    });
  },

  /* hiring */
  addJob(j) { return run(sb.from("jobs").insert({ title: j.title, type: j.type, pay: j.pay, about: j.about, reference: j.reference || "" }), "addJob"); },
  toggleJob(id) { const j = db.jobs.find((x) => x.id === id); return run(sb.from("jobs").update({ open: !j.open }).eq("id", id), "toggleJob"); },
  apply(a) { return run(sb.from("applications").insert({ job_id: a.jobId, name: a.name, email: a.email, portfolio: a.portfolio, social: a.social || "", whatsapp: a.whatsapp || "", skills: a.skills, rate: a.rate }), "apply"); },
  async setApp(id, status) {
    const a = db.applications.find((x) => x.id === id);
    await sb.from("applications").update({ status }).eq("id", id);
    let ed = null;
    if (status === "approved" && a.editorId) {
      const { data: code } = await sb.rpc("approve_profile", { pid: a.editorId });
      const rate = parseInt(String(a.rate).replace(/[^0-9]/g, "")) || 0;
      await sb.from("profiles").update({ rate, skills: String(a.skills).split(",").map((s) => s.trim()).filter(Boolean) }).eq("id", a.editorId);
      await refresh(); ed = this.user(a.editorId); if (ed && code) ed.code = ed.code || code;
      return ed;
    }
    if (status === "rejected" && a.editorId) await sb.from("profiles").update({ status: "declined" }).eq("id", a.editorId);
    await refresh(); return ed;
  },

  /* payouts */
  markPaid(id, val = true) { return run(sb.from("payouts").update({ status: val ? "paid" : "owed" }).eq("id", id), "markPaid"); },
};
