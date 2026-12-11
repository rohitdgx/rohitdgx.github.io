// Picks the data backend: ?demo opens the demo with fake data, otherwise the live Supabase database.
export const DEMO = /[?&]demo\b/.test(location.search);
const mod = DEMO ? await import("./store.js?v=19") : await import("./sb.js?v=19");
if (!DEMO) await mod.ready;
export const store = mod.store;
export { STAGES, H, D, now } from "./store.js?v=19";
