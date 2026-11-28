// Small helpers for the volunteer sign-up: safe HTML, dates, tokens, calendar files, CSV.
// Plain JavaScript with no packages, so it runs the same on Cloudflare and in the tests.

// ---------- HTML ----------

class Raw {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}
export const raw = (s) => new Raw(String(s));
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function render(v) {
  if (v == null || v === false || v === true) return "";
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(render).join("");
  return esc(v);
}
// html`<p>${anything}</p>`: every value is escaped unless it is itself html`` or raw().
export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((v, i) => { out += render(v) + strings[i + 1]; });
  return new Raw(out);
}

// ---------- Dates and times ----------
// A session's date is "YYYY-MM-DD" and its times are "HH:MM", in the organization's time zone.

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function validDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return false;
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}
export const validTime = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s || "");

function dateParts(s) {
  const [y, m, d] = s.split("-").map(Number);
  return { y, m, d, dow: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}
export function longDate(s) {
  const p = dateParts(s);
  return `${DAYS[p.dow]}, ${MONTHS[p.m - 1]} ${p.d}, ${p.y}`;
}
export function shortDate(s) {
  const p = dateParts(s);
  return `${DAYS[p.dow].slice(0, 3)}, ${MONTHS[p.m - 1].slice(0, 3)} ${p.d}, ${p.y}`;
}
export function addDays(s, n) {
  const p = dateParts(s);
  return new Date(Date.UTC(p.y, p.m - 1, p.d + n)).toISOString().slice(0, 10);
}
function clock(t) {
  const [h, m] = t.split(":").map(Number);
  return { text: `${h % 12 || 12}:${String(m).padStart(2, "0")}`, half: h < 12 ? "a.m." : "p.m." };
}
export const time12 = (t) => { const c = clock(t); return `${c.text} ${c.half}`; };
export function timeRange(a, b) {
  const x = clock(a), y = clock(b);
  return x.half === y.half ? `${x.text} \u2013 ${y.text} ${y.half}` : `${x.text} ${x.half} \u2013 ${y.text} ${y.half}`;
}

// The date and time on the wall in a time zone, for a moment.
export function wallClock(tz, moment = new Date()) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(moment).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
// The moment at which a time zone's wall shows this date and time.
export function wallToMoment(tz, date, time) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const want = Date.UTC(y, m - 1, d, hh, mm);
  let guess = want;
  for (let i = 0; i < 3; i++) {
    const w = wallClock(tz, new Date(guess));
    const [wy, wm, wd] = w.date.split("-").map(Number);
    const [wh, wmin] = w.time.split(":").map(Number);
    guess += want - Date.UTC(wy, wm - 1, wd, wh, wmin);
  }
  return new Date(guess);
}
// "Nov 28, 2026, 3:04 p.m." for a stored moment (an ISO string).
export function stamp(tz, iso) {
  if (!iso) return "";
  const w = wallClock(tz, new Date(iso));
  const p = dateParts(w.date);
  return `${MONTHS[p.m - 1].slice(0, 3)} ${p.d}, ${p.y}, ${time12(w.time)}`;
}

// ---------- Names ----------

// How a volunteer appears on the public schedule: first name and last initial, or "Volunteer".
export function publicName(r) {
  if (!r.show_name) return "Volunteer";
  const first = (r.first_name || "").trim();
  const last = (r.last_name || "").trim();
  return last ? `${first} ${last[0].toUpperCase()}.` : first || "Volunteer";
}

// ---------- Tokens and signatures ----------

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export function newToken() {
  return b64url(crypto.getRandomValues(new Uint8Array(18)));
}
export async function sign(secret, message) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
}
export async function sha256(text) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
// Compare two strings without giving away where they differ.
export async function same(a, b) {
  const key = "compare";
  return (await sign(key, String(a))) === (await sign(key, String(b)));
}

// ---------- Calendar file (.ics) ----------

const icsText = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const icsMoment = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function calendarFile({ tz, host, session, now = new Date() }) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mercy Works Outreach//Volunteer Sign-Up//EN",
    "BEGIN:VEVENT",
    `UID:session-${session.id}@${host}`,
    `DTSTAMP:${icsMoment(now)}`,
    `DTSTART:${icsMoment(wallToMoment(tz, session.date, session.start_time))}`,
    `DTEND:${icsMoment(wallToMoment(tz, session.date, session.end_time))}`,
    `SUMMARY:${icsText("Mercy Works Outreach: " + session.title)}`,
  ];
  if (session.place) lines.push(`LOCATION:${icsText(session.place)}`);
  if (session.details) lines.push(`DESCRIPTION:${icsText(session.details)}`);
  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

// ---------- CSV ----------

export function csv(rows) {
  const cell = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;   // so a spreadsheet never runs a cell as a formula
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

// ---------- Form values ----------

// Trim, drop control characters, collapse runs of spaces, and cut to a length.
// A one-line value loses its line breaks; a multi-line one keeps single and double ones.
export function clean(v, max = 200, multiline = false) {
  let s = String(v ?? "").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "");
  s = multiline ? s.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  return s.trim().slice(0, max);
}
export const validEmail = (s) => /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:".]{2,}$/.test(s) && s.length <= 254;
export const validPhone = (s) => { const d = s.replace(/\D/g, ""); return d.length >= 10 && d.length <= 15 && /^[\d\s().+\-x]+$/i.test(s); };
