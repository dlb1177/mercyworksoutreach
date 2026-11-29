// Mercy Works Outreach: volunteer sign-up.
//
// A small program that runs on Cloudflare (a "Worker") at volunteer.mercyworksoutreach.org,
// with its data in a Cloudflare D1 database. The main site stays plain static pages; this
// is the one part that has to remember what people type.
//
//   Public          /                      the schedule of upcoming dates
//                   /signup                the form, the waiver and the required checkbox
//                   /my/<private link>     a volunteer's own dates; cancel; add to calendar
//                   /waiver/<version>      the exact waiver text accepted online
//   Administrator   /admin                 add and change dates, see who is coming, export
//
// Rules it keeps: no script is sent to the browser, nothing is loaded from any third
// party, no cookie is set for the public (only an administrator's log-in), and no
// private detail is ever written to the repo. How it is set up and run: context.md.

import * as P from "./pages.js";
import {
  clean, validEmail, validPhone, validDate, validTime, addDays, longDate, shortDate, timeRange,
  wallClock, newToken, sign, sha256, same, calendarFile, csv, publicName,
} from "./lib.js";
import { WAIVER, waiverText } from "./waiver.js";

const ADMIN_HOURS = 12;          // how long an administrator stays logged in
const REMINDER_DAYS = 1;         // reminder email the day before a date (only if volunteer email is on)
const MAX_SLOTS_PER_FORM = 20;

export default {
  async fetch(request, env, ctx) {
    let response;
    try {
      response = await route(request, env, ctx);
    } catch (e) {
      console.error("error", e && e.stack ? e.stack : e);
      response = page(P.messagePage(env, { title: "Something went wrong", text: "Sorry, that did not work. Please try again in a moment." }), 500);
    }
    return withHeaders(response, env);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(daily(env));
  },
};

// ---------- Responses ----------

const page = (body, status = 200) => new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
const redirect = (to, cookie) => new Response(null, { status: 303, headers: cookie ? { Location: to, "Set-Cookie": cookie } : { Location: to } });
const notFound = (env) => page(P.messagePage(env, { title: "Page not found", text: "There is nothing at this address." }), 404);

function withHeaders(response, env) {
  const r = new Response(response.body, response);
  const site = env.SITE;
  r.headers.set("Content-Security-Policy", `default-src 'none'; style-src ${site}; font-src ${site}; img-src ${site}; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`);
  r.headers.set("X-Content-Type-Options", "nosniff");
  // A private link is never passed on to another site. Not "no-referrer": that makes
  // browsers send "Origin: null" on our own forms, which the administrator check reads.
  r.headers.set("Referrer-Policy", "same-origin");
  r.headers.set("Cache-Control", "no-store");
  r.headers.set("Strict-Transport-Security", "max-age=31536000");
  return r;
}

async function readForm(request) {
  if (!(request.headers.get("content-type") || "").startsWith("application/x-www-form-urlencoded")) return null;
  const body = await request.text();
  return body.length > 20000 ? null : new URLSearchParams(body);
}

// ---------- Small database helpers ----------

const nowOf = (env) => (env.NOW ? new Date(env.NOW) : new Date());
const all = async (stmt) => (await stmt.all()).results;

async function secretOf(db) {
  let row = await db.prepare("SELECT value FROM settings WHERE key = 'secret'").first();
  if (!row) {
    await db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('secret', ?)").bind(newToken() + newToken()).run();
    row = await db.prepare("SELECT value FROM settings WHERE key = 'secret'").first();
  }
  return row.value;
}

const logIt = (db, at, actor, action, detail = "") =>
  db.prepare("INSERT INTO log (at, actor, action, detail) VALUES (?, ?, ?, ?)").bind(at, actor, action, detail).run();

// True when this key has been used more than `limit` times in the window.
async function tooMany(db, key, limit, seconds, now) {
  const t = Math.floor(now.getTime() / 1000);
  const row = await db.prepare(
    `INSERT INTO throttle (key, count, resets_at) VALUES (?1, 1, ?2)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN resets_at <= ?3 THEN 1 ELSE count + 1 END,
       resets_at = CASE WHEN resets_at <= ?3 THEN ?2 ELSE resets_at END
     RETURNING count`).bind(key, t + seconds, t).first();
  return row.count > limit;
}

function stateOf(s, wall) {
  if (s.status === "cancelled") return "cancelled";
  if (s.date < wall.date || (s.date === wall.date && s.end_time <= wall.time)) return "past";
  if (s.date === wall.date && s.start_time <= wall.time) return "started";
  return s.status === "closed" ? "closed" : "open";
}

// Sessions matching `where` (written against the alias s), each with its slots and the
// people in them. Private details are read only when `full` is set (administrator pages).
async function loadSessions(db, wall, where, params, { order = "ASC", full = false } = {}) {
  const sessions = await all(db.prepare(`SELECT s.* FROM sessions s WHERE ${where} ORDER BY s.date ${order}, s.start_time ${order}, s.id ${order}`).bind(...params));
  if (!sessions.length) return [];
  const slots = await all(db.prepare(`SELECT x.* FROM slots x JOIN sessions s ON s.id = x.session_id WHERE ${where} ORDER BY x.position, x.id`).bind(...params));
  const cols = full
    ? "g.id, g.slot_id, g.created_at, g.reminded_at, r.id AS registration_id, r.first_name, r.last_name, r.show_name, r.email, r.phone, r.emergency_name, r.emergency_phone, r.note, r.source, r.waiver_method, r.waiver_version, r.waiver_accepted_at"
    : "g.slot_id, r.first_name, r.last_name, r.show_name";
  const people = await all(db.prepare(
    `SELECT ${cols} FROM signups g JOIN registrations r ON r.id = g.registration_id
     JOIN slots x ON x.id = g.slot_id JOIN sessions s ON s.id = x.session_id
     WHERE ${where} AND g.status = 'active' ORDER BY g.id`).bind(...params));
  const bySlot = new Map(slots.map((x) => [x.id, Object.assign(x, { people: [], filled: 0 })]));
  for (const p of people) { const x = bySlot.get(p.slot_id); x.people.push(p); x.filled++; }
  return sessions.map((s) => Object.assign(s, { state: stateOf(s, wall), slots: slots.filter((x) => x.session_id === s.id) }));
}

async function chosenSlots(db, wall, ids) {
  if (!ids.length) return [];
  const rows = await all(db.prepare(
    `SELECT x.id AS slot_id, x.name AS slot_name, x.capacity, s.*,
       (SELECT COUNT(*) FROM signups g WHERE g.slot_id = x.id AND g.status = 'active') AS filled,
       (SELECT COUNT(*) FROM slots y WHERE y.session_id = s.id) AS slot_count
     FROM slots x JOIN sessions s ON s.id = x.session_id
     WHERE x.id IN (${ids.map(() => "?").join(",")}) ORDER BY s.date, s.start_time, x.position, x.id`).bind(...ids));
  return rows.map((r) => {
    const state = stateOf(r, wall);
    return {
      session: r,
      slot: { id: r.slot_id, name: r.slot_name, capacity: r.capacity, filled: r.filled },
      showSlot: r.slot_count > 1 || r.slot_name !== "Volunteer",
      available: state === "open" && !(r.capacity > 0 && r.filled >= r.capacity),
    };
  });
}

// One role on each date (Dylan, Nov 28, 2026): a person may sign up for as many dates as
// they like, but for only one kind of spot on any one date. These are the messages for
// every date on which more than one was chosen.
function roleClashes(chosen) {
  const byDate = new Map();
  for (const c of chosen) byDate.set(c.session.id, [...(byDate.get(c.session.id) || []), c]);
  return [...byDate.values()].filter((group) => group.length > 1).map((group) =>
    `You can sign up for only one role on each day. You chose ${group.length} for ${longDate(group[0].session.date)} (${group.map((c) => c.slot.name).join(" and ")}). Untick all but one.`);
}

const slotIds = (values) => [...new Set(values.map((v) => parseInt(v, 10)).filter((n) => Number.isInteger(n) && n > 0))].slice(0, MAX_SLOTS_PER_FORM);

// ---------- Email (optional; see context.md) ----------

async function mail(env, to, subject, text) {
  if (!env.EMAIL || !to || !env.EMAIL_FROM) return false;
  try {
    await env.EMAIL.send({ to, from: env.EMAIL_FROM, subject, text });
    return true;
  } catch (e) {
    console.error("email not sent:", e && e.message ? e.message : e);
    return false;
  }
}
const volunteerEmailOn = (env) => env.EMAIL_VOLUNTEERS === "on" && Boolean(env.EMAIL);

// ---------- Routes ----------

async function route(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  const method = request.method === "HEAD" ? "GET" : request.method;
  if (method !== "GET" && method !== "POST") return new Response("Method not allowed", { status: 405 });
  const db = env.DB;
  const now = nowOf(env);
  const wall = wallClock(env.TIMEZONE, now);
  let m;

  if (path.startsWith("/admin")) return admin(request, env, url, path, method, now, wall);

  if (path === "/" && method === "GET") {
    const sessions = await loadSessions(db, wall, "s.date >= ?", [wall.date]);
    const flash = { pick: "Tick at least one date first, then choose Continue.", gone: "That date is no longer open. Here is what is.", none: "" }[url.searchParams.get("m")] || "";
    return page(P.schedulePage(env, { sessions: sessions.filter((s) => s.state !== "past"), flash }));
  }

  if (path === "/signup" && method === "GET") {
    const chosen = await chosenSlots(db, wall, slotIds(url.searchParams.getAll("slot")));
    if (!chosen.length) return redirect("/?m=pick");
    const open = chosen.filter((c) => c.available);
    if (!open.length) return redirect("/?m=gone");
    const errors = chosen.filter((c) => !c.available).map((c) => `${longDate(c.session.date)} (${c.slot.name}) is no longer open, so it was left off.`);
    errors.push(...roleClashes(open));
    return page(P.signupPage(env, { chosen: open, errors, formToken: await formToken(db, now) }));
  }

  if (path === "/signup" && method === "POST") return signUp(request, env, ctx, now, wall);

  if ((m = path.match(/^\/my\/([A-Za-z0-9_-]{20,40})$/)) && method === "GET") {
    const reg = await db.prepare("SELECT * FROM registrations WHERE token = ?").bind(m[1]).first();
    if (!reg) return notFound(env);
    const items = (await myItems(db, reg.id)).map((i) => {
      const state = stateOf({ status: i.session_status, date: i.date, start_time: i.start_time, end_time: i.end_time }, wall);
      return Object.assign(i, { state, canCancel: i.status === "active" && (state === "open" || state === "closed") });
    }).filter((i) => i.state !== "past");
    const missed = parseInt(url.searchParams.get("missed") || "0", 10);
    const flash = url.searchParams.get("cancelled") ? "Your spot has been cancelled. Thank you for letting us know."
      : missed > 0 ? `${missed === 1 ? "One date" : missed + " dates"} filled up just before you finished, so ${missed === 1 ? "it is" : "they are"} not on your list.` : "";
    return page(P.myPage(env, { reg, items, flash, isNew: url.searchParams.has("new"), emailed: url.searchParams.has("e") }));
  }

  if ((m = path.match(/^\/my\/([A-Za-z0-9_-]{20,40})\/cancel\/(\d+)$/))) {
    const reg = await db.prepare("SELECT * FROM registrations WHERE token = ?").bind(m[1]).first();
    if (!reg) return notFound(env);
    const item = (await myItems(db, reg.id)).find((i) => i.id === Number(m[2]) && i.status === "active");
    if (!item) return redirect(`/my/${reg.token}`);
    const state = stateOf({ status: item.session_status, date: item.date, start_time: item.start_time, end_time: item.end_time }, wall);
    if (state !== "open" && state !== "closed") return redirect(`/my/${reg.token}`);
    if (method === "GET") return page(P.cancelPage(env, { reg, item }));
    const iso = now.toISOString();
    await db.prepare("UPDATE signups SET status = 'cancelled', ended_at = ? WHERE id = ? AND registration_id = ? AND status = 'active'").bind(iso, item.id, reg.id).run();
    await logIt(db, iso, "volunteer", "Cancelled a spot", `${reg.first_name} ${reg.last_name}, ${item.date} ${item.slot_name}`);
    ctx.waitUntil(mail(env, env.NOTIFY_TO, `Volunteer cancelled: ${shortDate(item.date)}`,
      `${publicName({ ...reg, show_name: 1 })} cancelled their spot (${item.slot_name}) on ${longDate(item.date)}.\n\n${env.ORIGIN}/admin/sessions/${item.session_id}\n`));
    return redirect(`/my/${reg.token}?cancelled=1`);
  }

  // Look up your own dates by email address. Dylan asked for this (Nov 28, 2026) so that
  // no one has to keep a link: it is deliberately not a secret. It shows only dates,
  // never contact details, and look-ups from one connection are limited.
  if (path === "/mine" && method === "GET") return page(P.minePage(env, {}));
  if (path === "/mine" && method === "POST") {
    const ip = request.headers.get("CF-Connecting-IP") || "";
    if (await tooMany(db, "mine:" + ip, 12, 900, now)) {
      return page(P.messagePage(env, { title: "Please wait a little", text: "Too many look-ups have come from this connection. Please try again in fifteen minutes, or write to info@mercyworksoutreach.org." }), 429);
    }
    const form = await readForm(request);
    const email = clean(form && form.get("email"), 254);
    const errors = [];
    if (!validEmail(email)) errors.push("Give the email address you signed up with.");
    if (!form || !form.get("mine")) errors.push("Tick the box to say this is your own email address.");
    if (errors.length) return page(P.minePage(env, { email, errors }), 422);
    const items = (await all(db.prepare(
      `SELECT g.id, r.token, x.name AS slot_name, s.id AS session_id, s.date, s.start_time, s.end_time, s.title, s.place, s.status AS session_status
       FROM signups g JOIN registrations r ON r.id = g.registration_id JOIN slots x ON x.id = g.slot_id JOIN sessions s ON s.id = x.session_id
       WHERE lower(r.email) = lower(?) AND g.status = 'active' AND s.date >= ? ORDER BY s.date, s.start_time, g.id`).bind(email, wall.date))).map((i) => {
      const state = stateOf({ status: i.session_status, date: i.date, start_time: i.start_time, end_time: i.end_time }, wall);
      return Object.assign(i, { state, canCancel: state === "open" || state === "closed" });
    }).filter((i) => i.state !== "past");
    return page(P.minePage(env, { email, items }));
  }

  if ((m = path.match(/^\/calendar\/(\d+)\.ics$/)) && method === "GET") {
    const session = await db.prepare("SELECT * FROM sessions WHERE id = ? AND status != 'cancelled'").bind(Number(m[1])).first();
    if (!session) return notFound(env);
    return new Response(calendarFile({ tz: env.TIMEZONE, host: url.hostname, session, now }), {
      headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="mercy-works-outreach-${session.date}.ics"` },
    });
  }

  if ((m = path.match(/^\/waiver\/(\d{4}-\d{2}-\d{2}[a-z]?)$/)) && method === "GET") {
    const row = await db.prepare("SELECT text FROM waivers WHERE version = ?").bind(m[1]).first();
    const text = row ? row.text : m[1] === WAIVER.version ? waiverText() : null;
    if (!text) return notFound(env);
    return page(P.waiverCopyPage(env, { version: m[1], text, current: m[1] === WAIVER.version }));
  }

  if (path === "/robots.txt") return new Response("User-agent: *\nDisallow: /my/\nDisallow: /mine\nDisallow: /admin\nDisallow: /signup\nDisallow: /waiver/\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  if (path === "/favicon.ico") return Response.redirect(env.SITE + "/favicon.ico", 301);

  return notFound(env);
}

const myItems = (db, registrationId) => all(db.prepare(
  `SELECT g.id, g.status, x.name AS slot_name, s.id AS session_id, s.date, s.start_time, s.end_time, s.title, s.place, s.status AS session_status
   FROM signups g JOIN slots x ON x.id = g.slot_id JOIN sessions s ON s.id = x.session_id
   WHERE g.registration_id = ? ORDER BY s.date, s.start_time, g.id`).bind(registrationId));

// A value put in the form when it is shown, so a form posted with no page behind it,
// or within two seconds of being shown, is turned away. Programs that spray forms do both.
async function formToken(db, now) {
  const t = String(now.getTime());
  return `${t}.${await sign(await secretOf(db), "form:" + t)}`;
}
async function formTokenProblem(db, token, now) {
  const [t, sig] = String(token || "").split(".");
  if (!t || !sig || !(await same(sig, await sign(await secretOf(db), "form:" + t)))) return true;
  const age = now.getTime() - Number(t);
  return !(age >= 2000 && age <= 12 * 3600 * 1000);
}

// ---------- Signing up ----------

async function signUp(request, env, ctx, now, wall) {
  const db = env.DB;
  const ip = request.headers.get("CF-Connecting-IP") || "";
  if (await tooMany(db, "signup:" + ip, 40, 3600, now)) {
    return page(P.messagePage(env, { title: "Please wait a little", text: "Too many sign-ups have come from this connection in the last hour. Please try again later, or write to info@mercyworksoutreach.org." }), 429);
  }
  const form = await readForm(request);
  if (!form || form.get("website")) return page(P.messagePage(env, { title: "Something went wrong", text: "That form could not be read. Please go back to the schedule and try again." }), 400);

  const v = {
    first_name: clean(form.get("first_name"), 60),
    last_name: clean(form.get("last_name"), 60),
    email: clean(form.get("email"), 254),
    phone: clean(form.get("phone"), 30),
    emergency_name: clean(form.get("emergency_name"), 120),
    emergency_phone: clean(form.get("emergency_phone"), 30),
    note: clean(form.get("note"), 500, true),
    show_name: form.get("show_name") === "1",
  };
  const chosen = await chosenSlots(db, wall, slotIds(form.getAll("slot")));
  const open = chosen.filter((c) => c.available);
  const errors = [];

  if (!chosen.length) errors.push("Choose at least one date.");
  for (const c of chosen) if (!c.available) errors.push(`${longDate(c.session.date)} (${c.slot.name}) is no longer open, so it was left off.`);
  if (!v.first_name) errors.push("Give your first name.");
  if (!v.last_name) errors.push("Give your last name.");
  if (!validEmail(v.email)) errors.push("Give an email address we can reach you at.");
  if (!validPhone(v.phone)) errors.push("Give a mobile phone number, with its area code.");
  if (v.emergency_phone && !validPhone(v.emergency_phone)) errors.push("The emergency contact’s phone number does not look complete.");
  const accepted = form.get("accept");
  if (!accepted) errors.push("Tick the box to accept the waiver. You cannot sign up without it.");
  else if (accepted !== WAIVER.version) errors.push("The waiver has been updated since this page was opened. Please read it again and tick the box.");
  const clashes = roleClashes(open);
  errors.push(...clashes);
  if (!clashes.length && (!errors.length || errors.every((e) => e.includes("no longer open")))) {
    for (const c of open) {
      // Already on this date, in this role or another one?
      const dup = await db.prepare(
        `SELECT x.id AS slot_id, x.name FROM signups g JOIN registrations r ON r.id = g.registration_id JOIN slots x ON x.id = g.slot_id
         WHERE x.session_id = ? AND g.status = 'active' AND lower(r.email) = lower(?) ORDER BY (x.id = ?) DESC LIMIT 1`).bind(c.session.id, v.email, c.slot.id).first();
      if (!dup) continue;
      errors.push(dup.slot_id === c.slot.id
        ? `This email address is already signed up for ${longDate(c.session.date)}${c.showSlot ? " (" + c.slot.name + ")" : ""}. Untick that date. To see your dates, go back to the schedule and choose “See or cancel your dates”.`
        : `This email address is already signed up for ${longDate(c.session.date)} as ${dup.name}, and you can sign up for only one role on each day. Untick that date, or first cancel the other role under “See or cancel your dates” on the schedule.`);
    }
  }
  if (!errors.length && await formTokenProblem(db, form.get("t"), now)) errors.push("This page was open for a long time, or was sent very quickly. Nothing is wrong: please check your details and send it again.");

  const again = async (status = 422) => open.length
    ? page(P.signupPage(env, { chosen: open, values: v, errors, formToken: await formToken(db, now) }), status)
    : redirect("/?m=gone");
  if (errors.length) return again();

  // Keep the exact words of this waiver version, once, so they can always be shown again.
  const text = waiverText();
  const iso = now.toISOString();
  await db.prepare("INSERT OR IGNORE INTO waivers (version, sha256, text, added_at) VALUES (?, ?, ?, ?)").bind(WAIVER.version, await sha256(text), text, iso).run();

  const token = newToken();
  const reg = await db.prepare(
    `INSERT INTO registrations (token, first_name, last_name, email, phone, emergency_name, emergency_phone, note, show_name,
       source, waiver_method, waiver_version, waiver_accepted_at, waiver_statement, ip, user_agent, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'web', 'online', ?, ?, ?, ?, ?, ?)`)
    .bind(token, v.first_name, v.last_name, v.email, v.phone, v.emergency_name, v.emergency_phone, v.note, v.show_name ? 1 : 0,
      WAIVER.version, iso, WAIVER.accept, ip, clean(request.headers.get("User-Agent"), 300), iso).run();
  const regId = reg.meta.last_row_id;

  // Take each spot only if it is still open and not full at this very moment.
  const got = [];
  for (const c of open) {
    const r = await db.prepare(
      `INSERT INTO signups (registration_id, slot_id, status, created_at)
       SELECT ?1, x.id, 'active', ?2 FROM slots x JOIN sessions s ON s.id = x.session_id
       WHERE x.id = ?3 AND s.status = 'open' AND (s.date > ?4 OR (s.date = ?4 AND s.start_time > ?5))
         AND (x.capacity = 0 OR (SELECT COUNT(*) FROM signups g WHERE g.slot_id = x.id AND g.status = 'active') < x.capacity)
         AND NOT EXISTS (SELECT 1 FROM signups g JOIN registrations r ON r.id = g.registration_id JOIN slots y ON y.id = g.slot_id
                         WHERE y.session_id = x.session_id AND g.status = 'active' AND lower(r.email) = lower(?6))`)
      .bind(regId, iso, c.slot.id, wall.date, wall.time, v.email).run();
    if (r.meta.changes) got.push(c);
  }
  if (!got.length) {
    await db.prepare("DELETE FROM registrations WHERE id = ?").bind(regId).run();
    errors.push("Those spots filled up just before you finished. Please go back to the schedule and choose again.");
    return again(409);
  }

  const list = got.map((c) => `${longDate(c.session.date)}, ${timeRange(c.session.start_time, c.session.end_time)}: ${c.session.title}${c.showSlot ? " (" + c.slot.name + ")" : ""}`);
  await logIt(db, iso, "volunteer", "Signed up", `${v.first_name} ${v.last_name}: ${got.map((c) => c.session.date + " " + c.slot.name).join("; ")}; waiver ${WAIVER.version}`);
  ctx.waitUntil(mail(env, env.NOTIFY_TO, `New volunteer sign-up: ${got.map((c) => shortDate(c.session.date)).join("; ")}`,
    `${publicName({ ...v, show_name: 1 })} signed up for:\n\n${list.join("\n")}\n\nThe waiver (version ${WAIVER.version}) was accepted online.\n\nSee who is coming: ${env.ORIGIN}/admin\n`));
  let emailed = false;
  if (volunteerEmailOn(env)) {
    emailed = await mail(env, v.email, "You are signed up: Mercy Works Outreach",
      `Thank you, ${v.first_name}. You are signed up for:\n\n${list.join("\n")}\n\nTo see or cancel your dates:\n${env.ORIGIN}/my/${token}\n(or go to ${env.ORIGIN}/mine and enter your email address)\n\nYou accepted the volunteer waiver, version ${WAIVER.version}. The text you accepted:\n${env.ORIGIN}/waiver/${WAIVER.version}\n\nQuestions? Reply to info@mercyworksoutreach.org.\n\nMercy Works Outreach\n`);
  }
  const missed = open.length - got.length;
  return redirect(`/my/${token}?new=1${emailed ? "&e=1" : ""}${missed ? "&missed=" + missed : ""}`);
}

// ---------- Once a day ----------

// Runs from the daily timer, and from the administrator's "Send reminders now" button.
// It reminds everyone who signed up online for tomorrow's dates and has not been reminded,
// writes what it did in the activity log, and tells the info@ address, so there is always
// a record that reminders went out (or did not).
async function daily(env, by = "system") {
  const db = env.DB;
  const now = nowOf(env);
  const iso = now.toISOString();
  await db.prepare("DELETE FROM throttle WHERE resets_at <= ?").bind(Math.floor(now.getTime() / 1000)).run();
  const result = { on: volunteerEmailOn(env), sent: 0, failed: 0 };
  if (!result.on) return result;
  const day = addDays(wallClock(env.TIMEZONE, now).date, REMINDER_DAYS);
  const due = await all(db.prepare(
    `SELECT g.id, r.first_name, r.email, r.token, x.name AS slot_name, s.date, s.start_time, s.end_time, s.title, s.place
     FROM signups g JOIN registrations r ON r.id = g.registration_id JOIN slots x ON x.id = g.slot_id JOIN sessions s ON s.id = x.session_id
     WHERE s.date = ? AND s.status != 'cancelled' AND g.status = 'active' AND g.reminded_at = '' AND r.email != '' AND r.source = 'web' LIMIT 100`).bind(day));
  for (const d of due) {
    const ok = await mail(env, d.email, `Reminder: ${shortDate(d.date)} with Mercy Works Outreach`,
      `Hello ${d.first_name},\n\nA reminder that you are signed up for tomorrow, ${longDate(d.date)}, ${timeRange(d.start_time, d.end_time)}: ${d.title}${d.place ? "\nWhere: " + d.place : ""}\n\nIf you can no longer come, please cancel here so someone else can take the spot:\n${env.ORIGIN}/my/${d.token}\n(or go to ${env.ORIGIN}/mine and enter your email address)\n\nThank you.\nMercy Works Outreach\n`);
    if (ok) { await db.prepare("UPDATE signups SET reminded_at = ? WHERE id = ?").bind(iso, d.id).run(); result.sent++; }
    else result.failed++;
  }
  if (result.sent || result.failed) {
    const what = `${result.sent} sent${result.failed ? ", " + result.failed + " could NOT be sent" : ""}`;
    await logIt(db, iso, by, "Reminders for " + day, what);
    await mail(env, env.NOTIFY_TO, `Reminders for ${shortDate(day)}: ${what}`,
      `Reminder emails for ${longDate(day)}: ${what}.\n${result.failed ? "\nSome could not be sent. Open the dates page and choose \"Send reminders now\" to try those again today.\n" : ""}\nWho is coming: ${env.ORIGIN}/admin\n`);
  }
  return result;
}
export { daily };

// ---------- Administrator ----------

const passwordReady = (env) => typeof env.ADMIN_PASSWORD === "string" && env.ADMIN_PASSWORD.length >= 12;
const cookieOf = (request, name) => ((request.headers.get("Cookie") || "").split(/;\s*/).find((c) => c.startsWith(name + "=")) || "").slice(name.length + 1);
const adminSignature = async (env, db, expires) => sign(await secretOf(db), `admin:${expires}:${env.ADMIN_PASSWORD}`);

// The log-in, if this request carries a good one: { csrf }. Otherwise null.
async function loggedIn(request, env, db, now) {
  if (!passwordReady(env)) return null;
  const [expires, sig] = cookieOf(request, "mwo_admin").split(".");
  if (!expires || !sig || Number(expires) < now.getTime()) return null;
  if (!(await same(sig, await adminSignature(env, db, expires)))) return null;
  return { csrf: await sign(await secretOf(db), "csrf:" + expires) };
}

function parseSlotLines(text) {
  const slots = [], errors = [];
  for (const line of String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const [name, cap = ""] = line.split("|").map((p) => p.trim());
    const capacity = cap === "" ? NaN : Number(cap);
    if (!name || name.length > 80 || !Number.isInteger(capacity) || capacity < 0 || capacity > 500) errors.push(`“${line}” is not a name, a bar and a number of spots, such as “Volunteer | 10”.`);
    else slots.push({ name: clean(name, 80), capacity });
  }
  if (slots.length > 12) errors.push("A date can have at most 12 kinds of spot.");
  return { slots, errors };
}

function sessionValues(form) {
  return {
    date: clean(form.get("date"), 10), start_time: clean(form.get("start_time"), 5), end_time: clean(form.get("end_time"), 5),
    title: clean(form.get("title"), 120), place: clean(form.get("place"), 200), details: clean(form.get("details"), 2000, true),
    slots: String(form.get("slots") || "").slice(0, 2000),
    repeat_count: clean(form.get("repeat_count") || "0", 3), repeat_every: clean(form.get("repeat_every") || "1", 2),
  };
}
function sessionErrors(v) {
  const errors = [];
  if (!validDate(v.date)) errors.push("Give the date.");
  if (!validTime(v.start_time) || !validTime(v.end_time)) errors.push("Give the start and end times.");
  else if (v.end_time <= v.start_time) errors.push("The end time must be after the start time.");
  if (!v.title) errors.push("Say what it is, such as “Saturday morning outreach”.");
  return errors;
}

async function admin(request, env, url, path, method, now, wall) {
  const db = env.DB;
  const iso = now.toISOString();
  const ip = request.headers.get("CF-Connecting-IP") || "";
  let m;

  if (path === "/admin/login") {
    if (method === "GET") return page(P.loginPage(env, { ready: passwordReady(env) }));
    if (!passwordReady(env)) return page(P.loginPage(env, { ready: false }), 503);
    if (await tooMany(db, "login:" + ip, 8, 900, now)) return page(P.loginPage(env, { ready: true, error: "Too many tries. Wait fifteen minutes and try again." }), 429);
    const form = await readForm(request);
    if (!form || !(await same(form.get("password") || "", env.ADMIN_PASSWORD))) {
      await logIt(db, iso, "system", "A log-in with the wrong password was turned away");
      return page(P.loginPage(env, { ready: true, error: "That is not the password." }), 401);
    }
    const expires = now.getTime() + ADMIN_HOURS * 3600 * 1000;
    await logIt(db, iso, "admin", "Logged in");
    return redirect("/admin", `mwo_admin=${expires}.${await adminSignature(env, db, expires)}; Path=/admin; Max-Age=${ADMIN_HOURS * 3600}; HttpOnly; Secure; SameSite=Strict`);
  }

  const session = await loggedIn(request, env, db, now);
  if (!session) return redirect("/admin/login");
  const csrf = session.csrf;

  let form = null;
  if (method === "POST") {
    const origin = request.headers.get("Origin");
    form = await readForm(request);
    // A browser may send no Origin, or "null" (privacy settings do this); the form's own
    // token and the log-in cookie, which other sites cannot send, are the real check.
    // A request that names another site is always refused.
    if ((origin && origin !== "null" && origin !== url.origin) || !form || !(await same(form.get("csrf") || "", csrf))) {
      return page(P.messagePage(env, { title: "Please try again", text: "That request could not be checked. Go back, reload the page and try again.", link: "/admin", linkText: "Back to the dates" }), 403);
    }
  }
  const one = async (id) => (await loadSessions(db, wall, "s.id = ?", [id], { full: true }))[0];
  const endedOf = (id) => all(db.prepare(
    `SELECT g.id, g.status, g.ended_at, r.first_name, r.last_name, x.name AS slot_name FROM signups g
     JOIN registrations r ON r.id = g.registration_id JOIN slots x ON x.id = g.slot_id
     WHERE x.session_id = ? AND g.status != 'active' ORDER BY g.ended_at DESC`).bind(id));

  if (path === "/admin/logout" && method === "POST") return redirect("/admin/login", "mwo_admin=; Path=/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict");

  if (path === "/admin" && method === "GET") {
    const sessions = (await loadSessions(db, wall, "s.date >= ?", [wall.date])).filter((s) => s.state !== "past");
    const n = (k) => parseInt(url.searchParams.get(k) || "0", 10) || 0;
    const flash = {
      added: "Added.", saved: "Saved.", deleted: "Deleted.",
      bulk: `Changed ${n("n") === 1 ? "1 date" : n("n") + " dates"}.`,
      "none-ticked": "Tick at least one date first, then choose Change the ticked dates.",
      "email-off": "Email to volunteers is switched off, so no reminders were sent.",
      "none-due": "No one is due a reminder right now. Reminders go to people who signed up online for a date that is tomorrow, once each.",
      reminded: `Reminders: ${n("sent")} sent${n("failed") ? ", " + n("failed") + " could not be sent (try again in a few minutes)" : ""}.`,
    }[url.searchParams.get("m")] || "";
    return page(P.dashboardPage(env, { sessions, csrf, flash }));
  }
  if (path === "/admin/reminders" && method === "POST") {
    const r = await daily(env, "admin");
    return redirect(!r.on ? "/admin?m=email-off" : r.sent || r.failed ? `/admin?m=reminded&sent=${r.sent}&failed=${r.failed}` : "/admin?m=none-due");
  }
  if (path === "/admin/past" && method === "GET") {
    const sessions = (await loadSessions(db, wall, "s.date <= ?", [wall.date], { order: "DESC" })).filter((s) => s.state === "past" || s.state === "cancelled");
    return page(P.dashboardPage(env, { sessions, csrf, past: true }));
  }
  if (path === "/admin/log" && method === "GET") {
    return page(P.logPage(env, { rows: await all(db.prepare("SELECT * FROM log ORDER BY id DESC LIMIT 200")), csrf }));
  }

  // Change several dates at once (Dylan asked, Nov 29, 2026). The dates list sends the
  // ticked ids here; every box left empty keeps what each date already has.
  if (path === "/admin/bulk") {
    const source = method === "POST" ? form.getAll("id") : url.searchParams.getAll("id");
    const ids = [...new Set(source.map((x) => parseInt(x, 10)).filter((x) => Number.isInteger(x) && x > 0))].slice(0, 200);
    const sessions = method === "GET" && url.searchParams.get("all")
      ? (await loadSessions(db, wall, "s.date >= ?", [wall.date])).filter((s) => s.state !== "past")
      : ids.length ? await loadSessions(db, wall, `s.id IN (${ids.map(() => "?").join(",")})`, ids) : [];
    if (!sessions.length) return redirect("/admin?m=none-ticked");
    if (method === "GET") return page(P.bulkPage(env, { sessions, csrf }));

    const v = {
      start_time: clean(form.get("start_time"), 5), end_time: clean(form.get("end_time"), 5),
      title: clean(form.get("title"), 120), place: clean(form.get("place"), 200), details: clean(form.get("details"), 2000, true),
      slots: String(form.get("slots") || "").slice(0, 2000), status: String(form.get("status") || ""),
    };
    const errors = [];
    if (v.start_time && !validTime(v.start_time)) errors.push("Give the start time as a time of day.");
    if (v.end_time && !validTime(v.end_time)) errors.push("Give the end time as a time of day.");
    if (!["", "open", "closed", "cancelled"].includes(v.status)) errors.push("Choose what to do with sign-up.");
    const parsed = parseSlotLines(v.slots);
    errors.push(...parsed.errors);
    const changing = ["start_time", "end_time", "title", "place", "details", "status"].filter((k) => v[k]);
    if (parsed.slots.length) changing.push("slots");
    if (!changing.length && !errors.length) errors.push("Nothing was changed. Fill in at least one box.");
    if (!errors.length) {
      for (const s of sessions) {
        const start = v.start_time || s.start_time, end = v.end_time || s.end_time;
        if (end <= start) errors.push(`On ${longDate(s.date)} the end time would not be after the start time (${start} to ${end}). Give both times.`);
        const added = parsed.slots.filter((x) => !s.slots.some((y) => y.name.toLowerCase() === x.name.toLowerCase())).length;
        if (s.slots.length + added > 12) errors.push(`${longDate(s.date)} would have more than 12 kinds of spot.`);
      }
    }
    if (errors.length) return page(P.bulkPage(env, { sessions, values: v, errors, csrf }), 422);

    const changes = [];
    for (const s of sessions) {
      changes.push(db.prepare("UPDATE sessions SET start_time = ?, end_time = ?, title = ?, place = ?, details = ?, status = ?, updated_at = ? WHERE id = ?")
        .bind(v.start_time || s.start_time, v.end_time || s.end_time, v.title || s.title, v.place || s.place, v.details || s.details, v.status || s.status, iso, s.id));
      let position = s.slots.reduce((most, x) => Math.max(most, x.position), -1);
      for (const x of parsed.slots) {
        const have = s.slots.find((y) => y.name.toLowerCase() === x.name.toLowerCase());
        changes.push(have
          ? db.prepare("UPDATE slots SET capacity = ? WHERE id = ?").bind(x.capacity, have.id)
          : db.prepare("INSERT INTO slots (session_id, name, capacity, position) VALUES (?, ?, ?, ?)").bind(s.id, x.name, x.capacity, ++position));
      }
    }
    await db.batch(changes);
    const what = { start_time: "start time", end_time: "end time", title: "what it is", place: "meeting address", details: "details", status: "sign-up: " + v.status, slots: "spots (" + parsed.slots.map((x) => `${x.name} | ${x.capacity}`).join(", ") + ")" };
    await logIt(db, iso, "admin", `Changed ${sessions.length === 1 ? "1 date" : sessions.length + " dates"} at once`,
      `${sessions.map((s) => s.date).join(", ")}: ${changing.map((k) => what[k]).join("; ")}`);
    return redirect(`/admin?m=bulk&n=${sessions.length}`);
  }

  if (path === "/admin/sessions/new" && method === "GET") {
    let values = { date: "", start_time: "07:00", end_time: "10:00", title: "", place: "", details: "", slots: "Volunteer | 10", repeat_count: "0", repeat_every: "1" };
    const copy = Number(url.searchParams.get("copy"));
    if (copy) {
      const from = await one(copy);
      if (from) values = { ...values, start_time: from.start_time, end_time: from.end_time, title: from.title, place: from.place, details: from.details, slots: from.slots.map((x) => `${x.name} | ${x.capacity}`).join("\n") };
    }
    return page(P.sessionFormPage(env, { values, csrf }));
  }

  if (path === "/admin/sessions" && method === "POST") {
    const v = sessionValues(form);
    const errors = sessionErrors(v);
    const parsed = parseSlotLines(v.slots);
    errors.push(...parsed.errors);
    if (!parsed.slots.length && !parsed.errors.length) errors.push("Add at least one kind of spot, such as “Volunteer | 10”.");
    const count = Number(v.repeat_count), every = Number(v.repeat_every);
    if (!Number.isInteger(count) || count < 0 || count > 52) errors.push("The number of later dates must be between 0 and 52.");
    if (![1, 2, 4].includes(every)) errors.push("Choose how the later dates are spaced.");
    if (errors.length) return page(P.sessionFormPage(env, { values: v, errors, csrf }), 422);
    const dates = Array.from({ length: count + 1 }, (_, i) => addDays(v.date, i * every * 7));
    for (const date of dates) {
      const r = await db.prepare("INSERT INTO sessions (date, start_time, end_time, title, place, details, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'open', ?, ?)")
        .bind(date, v.start_time, v.end_time, v.title, v.place, v.details, iso, iso).run();
      await db.batch(parsed.slots.map((x, i) => db.prepare("INSERT INTO slots (session_id, name, capacity, position) VALUES (?, ?, ?, ?)").bind(r.meta.last_row_id, x.name, x.capacity, i)));
    }
    await logIt(db, iso, "admin", dates.length === 1 ? "Added a date" : `Added ${dates.length} dates`, `${dates[0]}${dates.length > 1 ? " to " + dates[dates.length - 1] : ""}: ${v.title}`);
    return redirect("/admin?m=added");
  }

  if ((m = path.match(/^\/admin\/sessions\/(\d+)(\/edit|\/print|\/status|\/delete|\/add|\.csv)?$/))) {
    const id = Number(m[1]), what = m[2] || "";
    const s = await one(id);
    if (!s) return notFound(env);
    const flashes = { added: "Added.", saved: "Saved.", removed: "Removed. They are listed at the bottom of this page and can be put back.", back: "Put back.", paper: "Marked: a signed paper waiver is on file.", status: "Done." };

    if (what === "" && method === "GET") return page(P.rosterPage(env, { session: s, ended: await endedOf(id), csrf, flash: flashes[url.searchParams.get("m")] || "" }));
    if (what === "/print" && method === "GET") return page(P.printPage(env, { session: s }));
    if (what === "/edit" && method === "GET") return page(P.sessionFormPage(env, { session: s, values: { ...s, slots: "" }, csrf }));
    if (what === ".csv" && method === "GET") return csvResponse(`volunteers-${s.date}.csv`, exportRows(await exportData(db, "s.id = ?", [id])));

    if (what === "" && method === "POST") {
      const v = sessionValues(form);
      const errors = sessionErrors(v);
      const parsed = parseSlotLines(v.slots);
      errors.push(...parsed.errors);
      const changes = [];
      for (const x of s.slots) {
        const name = clean(form.get("slot_name_" + x.id), 80), capacity = Number(form.get("slot_cap_" + x.id));
        v["slot_name_" + x.id] = name; v["slot_cap_" + x.id] = form.get("slot_cap_" + x.id);
        if (form.get("slot_del_" + x.id)) {
          const used = await db.prepare("SELECT COUNT(*) AS n FROM signups WHERE slot_id = ?").bind(x.id).first();
          if (used.n) errors.push(`“${x.name}” has had sign-ups, so it cannot be removed.`);
          else changes.push(db.prepare("DELETE FROM slots WHERE id = ?").bind(x.id));
        } else if (!name || !Number.isInteger(capacity) || capacity < 0 || capacity > 500) errors.push(`Give “${x.name}” a name and a number of spots (0 for no limit).`);
        else changes.push(db.prepare("UPDATE slots SET name = ?, capacity = ? WHERE id = ?").bind(name, capacity, x.id));
      }
      const kept = s.slots.filter((x) => !form.get("slot_del_" + x.id)).length + parsed.slots.length;
      if (!kept) errors.push("A date needs at least one kind of spot.");
      if (kept > 12) errors.push("A date can have at most 12 kinds of spot.");
      if (errors.length) return page(P.sessionFormPage(env, { session: s, values: v, errors, csrf }), 422);
      await db.batch([
        db.prepare("UPDATE sessions SET date = ?, start_time = ?, end_time = ?, title = ?, place = ?, details = ?, updated_at = ? WHERE id = ?").bind(v.date, v.start_time, v.end_time, v.title, v.place, v.details, iso, id),
        ...changes,
        ...parsed.slots.map((x, i) => db.prepare("INSERT INTO slots (session_id, name, capacity, position) VALUES (?, ?, ?, ?)").bind(id, x.name, x.capacity, s.slots.length + i)),
      ]);
      await logIt(db, iso, "admin", "Changed a date", `${v.date}: ${v.title}`);
      return redirect(`/admin/sessions/${id}?m=saved`);
    }

    if (what === "/status" && method === "POST") {
      const status = form.get("status");
      if (!["open", "closed", "cancelled"].includes(status)) return notFound(env);
      await db.prepare("UPDATE sessions SET status = ?, updated_at = ? WHERE id = ?").bind(status, iso, id).run();
      await logIt(db, iso, "admin", { open: "Opened sign-up", closed: "Closed sign-up", cancelled: "Cancelled a date" }[status], `${s.date}: ${s.title}`);
      return redirect(`/admin/sessions/${id}?m=status`);
    }

    // Delete a date for good (Dylan asked, Nov 28, 2026: cancelling was not enough).
    // With sign-ups on it, a box must be ticked first. What is kept: a line in the log
    // naming everyone who was on it, and every waiver accepted online (the registration
    // row stays). People added by hand who are left with no dates are removed.
    if (what === "/delete") {
      const rows = await all(db.prepare(
        `SELECT g.status, r.first_name, r.last_name, r.waiver_method, r.waiver_version, r.waiver_accepted_at FROM signups g
         JOIN registrations r ON r.id = g.registration_id JOIN slots x ON x.id = g.slot_id WHERE x.session_id = ? ORDER BY g.id`).bind(id));
      const active = rows.filter((r) => r.status === "active").length;
      const counts = { session: s, active, ended: rows.length - active, csrf };
      if (method === "GET") return page(P.deletePage(env, counts));
      if (rows.length && form.get("confirm") !== "1") return page(P.deletePage(env, { ...counts, errors: ["Tick the box to say you mean it, or choose Keep it."] }), 422);
      const who = rows.map((r) => `${r.first_name} ${r.last_name} (${r.status}; waiver ${r.waiver_method === "online" ? "online " + r.waiver_version + " at " + r.waiver_accepted_at : r.waiver_method})`).join("; ");
      await db.batch([
        db.prepare("DELETE FROM signups WHERE slot_id IN (SELECT id FROM slots WHERE session_id = ?)").bind(id),
        db.prepare("DELETE FROM slots WHERE session_id = ?").bind(id),
        db.prepare("DELETE FROM sessions WHERE id = ?").bind(id),
        db.prepare("DELETE FROM registrations WHERE waiver_method != 'online' AND id NOT IN (SELECT registration_id FROM signups)"),
        db.prepare("INSERT INTO log (at, actor, action, detail) VALUES (?, 'admin', 'Deleted a date', ?)").bind(iso, `${s.date} ${s.start_time}: ${s.title}. ${rows.length ? rows.length + " sign-ups deleted with it: " + who : "No sign-ups."}`.slice(0, 6000)),
      ]);
      return redirect("/admin?m=deleted");
    }

    if (what === "/add" && method === "POST") {
      const v = {
        first_name: clean(form.get("first_name"), 60), last_name: clean(form.get("last_name"), 60),
        email: clean(form.get("email"), 254), phone: clean(form.get("phone"), 30),
      };
      const slot = s.slots.find((x) => x.id === Number(form.get("slot_id")));
      const paper = form.get("waiver") === "paper";
      const errors = [];
      if (!v.first_name) errors.push("Give a first name.");
      if (v.email && !validEmail(v.email)) errors.push("That email address does not look complete.");
      if (v.phone && !validPhone(v.phone)) errors.push("That phone number does not look complete.");
      if (!slot) errors.push("Choose a spot.");
      if (errors.length) return page(P.rosterPage(env, { session: s, ended: await endedOf(id), csrf, errors, values: v }), 422);
      const r = await db.prepare(
        `INSERT INTO registrations (token, first_name, last_name, email, phone, show_name, source, waiver_method, waiver_accepted_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'admin', ?, ?, ?)`).bind(newToken(), v.first_name, v.last_name, v.email, v.phone, form.get("show_name") === "1" ? 1 : 0, paper ? "paper" : "none", paper ? iso : "", iso).run();
      await db.prepare("INSERT INTO signups (registration_id, slot_id, status, created_at) VALUES (?, ?, 'active', ?)").bind(r.meta.last_row_id, slot.id, iso).run();
      await logIt(db, iso, "admin", "Added a volunteer by hand", `${v.first_name} ${v.last_name}, ${s.date} ${slot.name}; waiver: ${paper ? "paper on file" : "none"}`);
      return redirect(`/admin/sessions/${id}?m=added`);
    }
    return notFound(env);
  }

  if ((m = path.match(/^\/admin\/signups\/(\d+)\/(remove|restore)$/)) && method === "POST") {
    const row = await db.prepare(
      `SELECT g.id, g.status, x.session_id, x.name AS slot_name, s.date, r.first_name, r.last_name FROM signups g
       JOIN slots x ON x.id = g.slot_id JOIN sessions s ON s.id = x.session_id JOIN registrations r ON r.id = g.registration_id WHERE g.id = ?`).bind(Number(m[1])).first();
    if (!row) return notFound(env);
    if (m[2] === "remove" && row.status === "active") {
      await db.prepare("UPDATE signups SET status = 'removed', ended_at = ? WHERE id = ?").bind(iso, row.id).run();
      await logIt(db, iso, "admin", "Removed a volunteer", `${row.first_name} ${row.last_name}, ${row.date} ${row.slot_name}`);
      return redirect(`/admin/sessions/${row.session_id}?m=removed`);
    }
    if (m[2] === "restore" && row.status !== "active") {
      await db.prepare("UPDATE signups SET status = 'active', ended_at = '' WHERE id = ?").bind(row.id).run();
      await logIt(db, iso, "admin", "Put a volunteer back", `${row.first_name} ${row.last_name}, ${row.date} ${row.slot_name}`);
      return redirect(`/admin/sessions/${row.session_id}?m=back`);
    }
    return redirect(`/admin/sessions/${row.session_id}`);
  }

  if ((m = path.match(/^\/admin\/registrations\/(\d+)\/paper$/)) && method === "POST") {
    const reg = await db.prepare("SELECT id, first_name, last_name FROM registrations WHERE id = ? AND waiver_method = 'none'").bind(Number(m[1])).first();
    if (reg) {
      await db.prepare("UPDATE registrations SET waiver_method = 'paper', waiver_accepted_at = ? WHERE id = ?").bind(iso, reg.id).run();
      await logIt(db, iso, "admin", "Marked a paper waiver received", `${reg.first_name} ${reg.last_name}`);
    }
    const back = Number(form.get("back"));
    return redirect(back ? `/admin/sessions/${back}?m=paper` : "/admin");
  }

  if (path === "/admin/export.csv" && method === "GET") return csvResponse("volunteer-sign-ups.csv", exportRows(await exportData(db, "1 = 1", [])));

  return notFound(env);
}

const exportData = (db, where, params) => all(db.prepare(
  `SELECT s.date, s.start_time, s.end_time, s.title, x.name AS slot_name, r.first_name, r.last_name, r.email, r.phone, r.emergency_name, r.emergency_phone,
     r.note, r.waiver_method, r.waiver_version, r.waiver_accepted_at, r.source, g.status, g.created_at, g.ended_at
   FROM signups g JOIN registrations r ON r.id = g.registration_id JOIN slots x ON x.id = g.slot_id JOIN sessions s ON s.id = x.session_id
   WHERE ${where} ORDER BY s.date, s.start_time, x.position, g.id`).bind(...params));

const exportRows = (rows) => [
  ["Date", "Starts", "Ends", "What", "Spot", "First name", "Last name", "Email", "Phone", "Emergency contact", "Emergency phone", "Note",
    "Waiver", "Waiver version", "Waiver accepted (UTC)", "How added", "Status", "Signed up (UTC)", "Cancelled or removed (UTC)"],
  ...rows.map((r) => [r.date, r.start_time, r.end_time, r.title, r.slot_name, r.first_name, r.last_name, r.email, r.phone, r.emergency_name, r.emergency_phone, r.note,
    r.waiver_method, r.waiver_version, r.waiver_accepted_at, r.source === "admin" ? "by an administrator" : "online", r.status, r.created_at, r.ended_at]),
];

const csvResponse = (name, rows) => new Response(String.fromCharCode(0xFEFF) + csv(rows), {
  headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"` },
});
