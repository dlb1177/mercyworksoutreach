// Tests for the volunteer sign-up. Run from the repo root:
//
//     node --test tools/signup/test/
//
// Nothing to install: they use Node's built-in test runner and SQLite (Node 22.5 or later).
// Every name and address below is made up.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker, { daily } from "../src/worker.js";
import { WAIVER, waiverText } from "../src/waiver.js";
import { sha256, wallToMoment, csv } from "../src/lib.js";
import { waiverPage } from "../make-waiver.mjs";
import { makeD1 } from "./d1.mjs";

const PASSWORD = "a-long-test-password";
const ORIGIN = "https://volunteer.example.test";

// A fresh, empty sign-up with its own database and a clock the test can move.
function start(extra = {}) {
  const env = { DB: makeD1(), SITE: "https://example.test", ORIGIN, TIMEZONE: "America/Chicago", ADMIN_PASSWORD: PASSWORD, NOW: "2030-03-01T15:00:00Z", ...extra };
  const waiting = [];
  const ctx = { waitUntil: (p) => waiting.push(p) };
  const app = {
    env,
    cookie: "",
    setNow(iso) { env.NOW = iso; },
    later(seconds) { env.NOW = new Date(new Date(env.NOW).getTime() + seconds * 1000).toISOString(); },
    async call(method, path, form) {
      const headers = { "CF-Connecting-IP": "203.0.113.7", "User-Agent": "test" };
      if (app.cookie) headers.Cookie = app.cookie;
      let body;
      if (form) {
        headers["Content-Type"] = "application/x-www-form-urlencoded";
        headers.Origin = app.origin ?? ORIGIN;
        body = new URLSearchParams(Array.isArray(form) ? form : Object.entries(form)).toString();
      }
      const res = await worker.fetch(new Request(ORIGIN + path, { method, headers, body, redirect: "manual" }), env, ctx);
      await Promise.all(waiting.splice(0));
      const text = await res.text();
      assert.ok(!/<script/i.test(text), "no page may contain a script");
      return { status: res.status, text, location: res.headers.get("Location"), headers: res.headers };
    },
    get: (path) => app.call("GET", path),
    post: (path, form) => app.call("POST", path, form),
    async login() {
      const res = await app.post("/admin/login", { password: PASSWORD });
      assert.equal(res.status, 303);
      app.cookie = res.headers.get("Set-Cookie").split(";")[0];
      app.csrf = (await app.get("/admin")).text.match(/name="csrf" value="([^"]+)"/)[1];
    },
    // Add a date as the administrator and return the id of its first spot.
    async addDate(fields = {}) {
      if (!app.cookie) await app.login();
      const res = await app.post("/admin/sessions", { csrf: app.csrf, date: "2030-03-09", start_time: "07:00", end_time: "10:00", title: "Saturday morning outreach", place: "", details: "", slots: "Volunteer | 3", repeat_count: "0", repeat_every: "1", ...fields });
      assert.equal(res.status, 303, res.text);
      return env.DB.sqlite.prepare("SELECT id FROM slots ORDER BY id DESC LIMIT 1").get().id;
    },
    // Fill in the public form like a person would: open it, wait, send it.
    async signUp(slots, fields = {}) {
      const ids = [].concat(slots);
      const formPage = await app.get("/signup?" + ids.map((i) => "slot=" + i).join("&"));
      const t = (formPage.text.match(/name="t" value="([^"]+)"/) || [])[1] || "";
      app.later(30);
      const person = { first_name: "Maria", last_name: "Sample", email: "maria@example.test", phone: "612-555-0100", show_name: "1", accept: WAIVER.version, ...fields };
      const pairs = [...ids.map((i) => ["slot", String(i)]), ["t", t], ...Object.entries(person).filter(([, v]) => v !== null)];
      return app.post("/signup", pairs);
    },
    rows: (sql, ...params) => env.DB.sqlite.prepare(sql).all(...params),
  };
  return app;
}

test("an empty schedule says so, and pages carry the security headers", async () => {
  const app = start();
  const res = await app.get("/");
  assert.equal(res.status, 200);
  assert.match(res.text, /No dates are posted right now/);
  assert.match(res.headers.get("Content-Security-Policy"), /default-src 'none'/);
  assert.equal(res.headers.get("Referrer-Policy"), "same-origin");
  assert.equal(res.headers.get("Set-Cookie"), null, "the public gets no cookie");
});

test("the administrator area is closed without the password", async () => {
  const app = start();
  assert.equal((await app.get("/admin")).location, "/admin/login");
  assert.equal((await app.get("/admin/export.csv")).location, "/admin/login");
  assert.equal((await app.post("/admin/login", { password: "wrong-password-here" })).status, 401);
  app.cookie = "mwo_admin=99999999999999.forged";
  assert.equal((await app.get("/admin")).location, "/admin/login");
  const unset = start({ ADMIN_PASSWORD: undefined });
  assert.match((await unset.get("/admin/login")).text, /has not been set/);
  assert.equal((await unset.post("/admin/login", { password: "" })).status, 503);
});

test("guessing the password is slowed down", async () => {
  const app = start();
  let last;
  for (let i = 0; i < 9; i++) last = await app.post("/admin/login", { password: "guess-number-" + i });
  assert.equal(last.status, 429);
  assert.equal((await app.post("/admin/login", { password: PASSWORD })).status, 429, "even the right one waits");
});

test("an administrator's change needs the form's own token", async () => {
  const app = start();
  await app.login();
  const res = await app.post("/admin/sessions", { csrf: "wrong", date: "2030-03-09", start_time: "07:00", end_time: "10:00", title: "x", slots: "Volunteer | 3" });
  assert.equal(res.status, 403);
  assert.equal(app.rows("SELECT * FROM sessions").length, 0);
});

test("an administrator's form works however the browser reports where it came from, but never from another site", async () => {
  const app = start();
  await app.login();
  const date = { csrf: app.csrf, date: "2030-03-09", start_time: "07:00", end_time: "10:00", title: "x", slots: "Volunteer | 3", repeat_count: "0", repeat_every: "1" };
  app.origin = "null";                      // what a browser sends under a strict referrer setting
  assert.equal((await app.post("/admin/sessions", date)).status, 303);
  app.origin = "https://elsewhere.example";
  assert.equal((await app.post("/admin/sessions", date)).status, 403);
  assert.equal(app.rows("SELECT * FROM sessions").length, 1);
});

test("adding a date, with repeats, puts it on the public schedule", async () => {
  const app = start();
  await app.addDate({ repeat_count: "2", repeat_every: "2", slots: "Volunteer | 8\nDriver | 2", place: "Front door", details: "Dress warmly." });
  assert.deepEqual(app.rows("SELECT date FROM sessions ORDER BY date").map((r) => r.date), ["2030-03-09", "2030-03-23", "2030-04-06"]);
  assert.equal(app.rows("SELECT * FROM slots").length, 6);
  const page = (await app.get("/")).text;
  assert.match(page, /Saturday, March 9, 2030/);
  assert.match(page, /7:00 – 10:00 a\.m\. · Front door/);
  assert.match(page, /0 of 8 spots filled/);
  assert.match(page, /Driver/);
  assert.match(page, /Dress warmly\./);
});

test("a bad date form is refused with plain reasons", async () => {
  const app = start();
  await app.login();
  const res = await app.post("/admin/sessions", { csrf: app.csrf, date: "2030-02-30", start_time: "10:00", end_time: "07:00", title: "", slots: "Volunteer, ten" });
  assert.equal(res.status, 422);
  assert.match(res.text, /Give the date/);
  assert.match(res.text, /Say what it is/);
  assert.match(res.text, /is not a name, a bar and a number/);
  assert.equal(app.rows("SELECT * FROM sessions").length, 0);
});

test("signing up records the person, the spot and the waiver they accepted", async () => {
  const app = start();
  const slot = await app.addDate();
  const form = (await app.get("/signup?slot=" + slot)).text;
  assert.match(form, /type="checkbox" name="accept" value="[^"]+" required>/, "the waiver box is required and starts unticked");
  assert.ok(!/name="accept"[^>]*checked/.test(form));
  assert.ok(form.includes(WAIVER.highlights[0].replace(/’/g, "&#39;")));
  assert.match(form, /Read the full waiver here/);
  assert.match(form, /INCLUDING CLAIMS ARISING FROM THE ORDINARY NEGLIGENCE/);

  const res = await app.signUp(slot, { emergency_name: "Pat Sample", emergency_phone: "612-555-0101", note: "First time" });
  assert.equal(res.status, 303, res.text);
  assert.match(res.location, /^\/my\/[A-Za-z0-9_-]{24}\?new=1$/);

  const [reg] = app.rows("SELECT * FROM registrations");
  assert.equal(reg.first_name, "Maria");
  assert.equal(reg.waiver_method, "online");
  assert.equal(reg.waiver_version, WAIVER.version);
  assert.equal(reg.waiver_statement, WAIVER.accept);
  assert.equal(reg.waiver_accepted_at, app.env.NOW);
  assert.equal(reg.ip, "203.0.113.7");
  const [stored] = app.rows("SELECT * FROM waivers");
  assert.equal(stored.text, waiverText());
  assert.equal(stored.sha256, await sha256(waiverText()));
  assert.equal(app.rows("SELECT * FROM signups WHERE status = 'active'").length, 1);

  const schedule = (await app.get("/")).text;
  assert.match(schedule, /1 of 3 spots filled/);
  assert.match(schedule, /Maria S\./);
  assert.ok(!schedule.includes("Sample") && !schedule.includes("maria@") && !schedule.includes("555-0100"), "only a first name and initial are public");

  const mine = (await app.get(res.location)).text;
  assert.match(mine, /You’re signed up/);
  assert.match(mine, /could not email your confirmation/, "email is not set up in this test, and the page says so");
  assert.match(mine, /Saturday, March 9, 2030/);
  assert.match(mine, new RegExp("version " + WAIVER.version));
  const copy = await app.get("/waiver/" + WAIVER.version);
  assert.ok(copy.text.includes("9. Term of Agreement"));
});

test("no one is signed up without accepting the waiver, or with half a form", async () => {
  const app = start();
  const slot = await app.addDate();
  let res = await app.signUp(slot, { accept: null });
  assert.equal(res.status, 422);
  assert.match(res.text, /Tick the box to accept the waiver/);
  assert.match(res.text, /value="Maria"/, "what was typed is kept");
  res = await app.signUp(slot, { accept: "2020-01-01" });
  assert.match(res.text, /waiver has been updated/);
  res = await app.signUp(slot, { email: "not-an-address", phone: "12", last_name: "" });
  assert.match(res.text, /Give an email address/);
  assert.match(res.text, /Give a mobile phone number/);
  assert.match(res.text, /Give your last name/);
  assert.equal(app.rows("SELECT * FROM registrations").length, 0);
  assert.equal(app.rows("SELECT * FROM signups").length, 0);
});

test("a volunteer can ask not to be named, and what they type cannot break the page", async () => {
  const app = start();
  const slot = await app.addDate();
  await app.signUp(slot, { show_name: null });
  await app.signUp(slot, { first_name: "<b>Al", last_name: "\"O'Neil", email: "al@example.test" });
  const page = (await app.get("/")).text;
  assert.match(page, /<li>Volunteer<\/li><li>&lt;b&gt;Al &quot;\.<\/li>/);
  assert.ok(!page.includes("<b>Al"));
  await app.login();
  const roster = (await app.get("/admin/sessions/1")).text;
  assert.match(roster, /listed as Volunteer/);
  assert.ok(roster.includes("&lt;b&gt;Al &quot;O&#39;Neil"));
});

test("a full spot takes no one else, and the same person cannot take a spot twice", async () => {
  const app = start();
  const slot = await app.addDate({ slots: "Volunteer | 1" });
  let res = await app.signUp(slot);
  assert.equal(res.status, 303);
  assert.match((await app.get("/")).text, /Full \(1 of 1\)/);
  assert.equal((await app.get("/signup?slot=" + slot)).location, "/?m=gone");
  res = await app.signUp(slot, { email: "second@example.test" });
  assert.equal(res.location, "/?m=gone");
  assert.equal(app.rows("SELECT * FROM signups").length, 1);
  assert.equal(app.rows("SELECT * FROM registrations").length, 1);

  const roomy = await app.addDate({ date: "2030-03-16", slots: "Volunteer | 5" });
  assert.equal((await app.signUp(roomy)).status, 303);
  res = await app.signUp(roomy, { email: "MARIA@example.test" });
  assert.equal(res.status, 422);
  assert.match(res.text, /already signed up for Saturday, March 16, 2030/);
});

test("several dates are fine, but only one role on any one date", async () => {
  const app = start();
  await app.addDate({ slots: "Volunteer | 8\nDriver | 2" });               // slots 1 and 2
  const other = await app.addDate({ date: "2030-03-16", slots: "Volunteer | 8\nDriver | 2" });   // 3 and 4; returns 4
  const [vol1, drive1, vol2, drive2] = [1, 2, 3, other];

  // Two roles on one date: stopped on the form, and again if sent anyway.
  const form = (await app.get(`/signup?slot=${vol1}&slot=${drive1}&slot=${vol2}`)).text;
  assert.match(form, /only one role on each day\. You chose 2 for Saturday, March 9, 2030 \(Volunteer and Driver\)\. Untick all but one\./);
  let res = await app.signUp([vol1, drive1, vol2]);
  assert.equal(res.status, 422);
  assert.match(res.text, /only one role on each day/);
  assert.equal(app.rows("SELECT * FROM signups").length, 0, "nothing is saved, not even the date that was fine");

  // One role on each of two dates: fine.
  res = await app.signUp([vol1, drive2]);
  assert.equal(res.status, 303, res.text);
  assert.equal(app.rows("SELECT * FROM signups WHERE status = 'active'").length, 2);

  // Coming back later for a second role on a date already taken: refused, the other date's role named.
  res = await app.signUp(drive1);
  assert.equal(res.status, 422);
  assert.match(res.text, /already signed up for Saturday, March 9, 2030 as Volunteer, and you can sign up for only one role on each day/);
  assert.equal(app.rows("SELECT * FROM signups WHERE status = 'active'").length, 2);

  // After cancelling the first role, the other one can be taken; someone else is not affected.
  const mine = app.rows("SELECT g.id, r.token FROM signups g JOIN registrations r ON r.id = g.registration_id WHERE g.slot_id = ?", vol1)[0];
  await app.post(`/my/${mine.token}/cancel/${mine.id}`, {});
  assert.equal((await app.signUp(drive1)).status, 303);
  assert.equal((await app.signUp(drive1, { email: "otto@example.test" })).status, 303);
});

test("two people sending the form at the same moment cannot both take the last spot", async () => {
  const app = start();
  const slot = await app.addDate({ slots: "Volunteer | 1" });
  const page = (await app.get("/signup?slot=" + slot)).text;
  const t = page.match(/name="t" value="([^"]+)"/)[1];
  app.later(30);
  const person = (email) => [["slot", String(slot)], ["t", t], ["first_name", "A"], ["last_name", "B"], ["email", email], ["phone", "612-555-0100"], ["accept", WAIVER.version]];
  const [a, b] = await Promise.all([app.post("/signup", person("one@example.test")), app.post("/signup", person("two@example.test"))]);
  assert.equal(app.rows("SELECT * FROM signups WHERE status = 'active'").length, 1);
  assert.equal(app.rows("SELECT * FROM registrations").length, 1, "the one who missed leaves nothing behind");
  assert.equal([a.status, b.status].filter((s) => s === 303).length >= 1, true);
});

test("one form can take several dates; a volunteer can cancel one from their private link", async () => {
  const app = start();
  const first = await app.addDate();
  const second = await app.addDate({ date: "2030-03-16" });
  const res = await app.signUp([first, second]);
  const link = res.location.split("?")[0];
  assert.equal(app.rows("SELECT * FROM signups WHERE status = 'active'").length, 2);
  const mine = (await app.get(link)).text;
  const cancel = mine.match(/href="(\/my\/[^"]+\/cancel\/\d+)"/)[1];
  assert.match((await app.get(cancel)).text, /Cancel this date\?/);
  assert.equal(app.rows("SELECT * FROM signups WHERE status = 'active'").length, 2, "looking at the question cancels nothing");
  assert.equal((await app.post(cancel, {})).location, link + "?cancelled=1");
  assert.equal(app.rows("SELECT * FROM signups WHERE status = 'active'").length, 1);
  assert.match((await app.get("/")).text, /0 of 3 spots filled/);
  assert.equal((await app.get("/my/AAAAAAAAAAAAAAAAAAAAAAAA")).status, 404);
});

test("a volunteer can find and cancel their dates with only their email address", async () => {
  const app = start();
  const first = await app.addDate();
  const second = await app.addDate({ date: "2030-03-16" });
  await app.signUp(first, { emergency_name: "Pat Sample", emergency_phone: "612-555-0101" });
  await app.signUp(second);                                   // a second visit, same address
  await app.signUp(first, { first_name: "Otto", last_name: "Other", email: "otto@example.test" });
  assert.match((await app.get("/")).text, /href="\/mine"/);
  assert.match((await app.get("/mine")).text, /no link or password to remember/);

  assert.equal((await app.post("/mine", { email: "maria@example.test" })).status, 422, "the box must be ticked");
  assert.equal((await app.post("/mine", { email: "nonsense", mine: "1" })).status, 422);
  assert.match((await app.post("/mine", { email: "nobody@example.test", mine: "1" })).text, /found no upcoming dates/);

  const found = (await app.post("/mine", { email: "Maria@Example.test", mine: "1" })).text;
  assert.match(found, /Saturday, March 9, 2030/);
  assert.match(found, /Saturday, March 16, 2030/);
  assert.equal(found.match(/\/cancel\/\d+/g).length, 2, "her two dates, and not Otto's");
  assert.ok(!found.includes("555-01") && !found.includes("Sample") && !found.includes("Pat"), "dates only: no name, phone or emergency contact");

  const cancel = found.match(/href="(\/my\/[^"]+\/cancel\/\d+)"/)[1];
  assert.equal((await app.post(cancel, {})).status, 303);
  const after = (await app.post("/mine", { email: "maria@example.test", mine: "1" })).text;
  assert.equal(after.match(/\/cancel\/\d+/g).length, 1);
  assert.equal(app.rows("SELECT * FROM signups WHERE status = 'active'").length, 2);

  let last;
  for (let i = 0; i < 12; i++) last = await app.post("/mine", { email: "guess" + i + "@example.test", mine: "1" });
  assert.equal(last.status, 429, "trying many addresses is slowed down");
});

test("forms sent by programs are turned away", async () => {
  const app = start();
  const slot = await app.addDate();
  const page = (await app.get("/signup?slot=" + slot)).text;
  const t = page.match(/name="t" value="([^"]+)"/)[1];
  const person = { slot: String(slot), first_name: "A", last_name: "B", email: "a@example.test", phone: "612-555-0100", accept: WAIVER.version };
  assert.equal((await app.post("/signup", { ...person, t })).status, 422, "sent the instant it was shown");
  app.later(30);
  assert.equal((await app.post("/signup", { ...person, t, website: "http://spam.example" })).status, 400, "filled the hidden box");
  assert.equal((await app.post("/signup", { ...person, t: "1.forged" })).status, 422);
  assert.equal(app.rows("SELECT * FROM registrations").length, 0);
  assert.equal((await app.post("/signup", { ...person, t })).status, 303, "a person, after a pause, gets through");
  let last;
  for (let i = 0; i < 40; i++) last = await app.post("/signup", { ...person, t });
  assert.equal(last.status, 429);
});

test("sign-up closes when a date starts, and past dates leave the schedule", async () => {
  const app = start();
  const slot = await app.addDate();
  app.setNow(wallToMoment("America/Chicago", "2030-03-09", "07:30").toISOString());
  let page = (await app.get("/")).text;
  assert.match(page, /Under way/);
  assert.ok(!page.includes('name="slot"'));
  assert.equal((await app.get("/signup?slot=" + slot)).location, "/?m=gone");
  app.setNow(wallToMoment("America/Chicago", "2030-03-09", "10:01").toISOString());
  page = (await app.get("/")).text;
  assert.match(page, /No dates are posted right now/);
  assert.equal((await app.get("/admin/past")).location, "/admin/login", "the log-in lasts twelve hours, not days");
  await app.login();
  assert.match((await app.get("/admin/past")).text, /Sat, Mar 9, 2030/);
});

test("the administrator can close, cancel, change and delete a date", async () => {
  const app = start();
  const slot = await app.addDate();
  await app.post("/admin/sessions/1/status", { csrf: app.csrf, status: "closed" });
  assert.match((await app.get("/")).text, /Sign-up closed/);
  assert.equal((await app.get("/signup?slot=" + slot)).location, "/?m=gone");
  await app.post("/admin/sessions/1/status", { csrf: app.csrf, status: "open" });
  await app.signUp(slot);
  await app.post("/admin/sessions/1/status", { csrf: app.csrf, status: "cancelled" });
  assert.match((await app.get("/")).text, /Cancelled/);
  assert.equal((await app.post("/admin/sessions/1/delete", { csrf: app.csrf })).status, 422, "a date with sign-ups is not deleted by one click");
  assert.equal(app.rows("SELECT * FROM sessions").length, 1);

  const res = await app.post("/admin/sessions/1", { csrf: app.csrf, date: "2030-03-10", start_time: "08:00", end_time: "11:00", title: "Sunday outreach", place: "", details: "", ["slot_name_" + slot]: "Helper", ["slot_cap_" + slot]: "6", slots: "Driver | 2" });
  assert.equal(res.location, "/admin/sessions/1?m=saved");
  assert.deepEqual(app.rows("SELECT name, capacity FROM slots ORDER BY id").map((r) => [r.name, r.capacity]), [["Helper", 6], ["Driver", 2]]);
  assert.equal(app.rows("SELECT date FROM sessions")[0].date, "2030-03-10");

  await app.addDate({ date: "2030-04-01" });
  assert.equal((await app.post("/admin/sessions/2/delete", { csrf: app.csrf })).location, "/admin?m=deleted");
  assert.equal(app.rows("SELECT * FROM sessions").length, 1);
});

test("several dates can be changed at once; empty boxes keep what each date has", async () => {
  const app = start();
  await app.addDate({ repeat_count: "2", place: "Old corner" });          // three Saturdays: ids 1, 2, 3
  const first = app.rows("SELECT id FROM slots WHERE session_id = 1")[0].id;
  await app.signUp(first);

  const list = await app.get("/admin");
  assert.match(list.text, /name="id" value="1"/);
  assert.match(list.text, /Change the ticked dates/);
  assert.match((await app.get("/admin/sessions/new")).text, /Meeting Address/);
  assert.equal((await app.get("/admin/bulk")).location, "/admin?m=none-ticked");

  const form = await app.get("/admin/bulk?id=1&id=2");
  assert.equal(form.status, 200);
  assert.match(form.text, /Change 2 dates/);
  assert.doesNotMatch(form.text, /value="3"/, "only the ticked dates are on the form");
  assert.match((await app.get("/admin/bulk?all=1")).text, /Change 3 dates/);

  const blank = { start_time: "", end_time: "", title: "", place: "", details: "", slots: "", status: "" };
  const send = (fields) => app.post("/admin/bulk", [["id", "1"], ["id", "2"], ["csrf", app.csrf], ...Object.entries({ ...blank, ...fields })]);

  let res = await send({});
  assert.equal(res.status, 422);
  assert.match(res.text, /Nothing was changed/);
  res = await send({ start_time: "11:00" });
  assert.equal(res.status, 422, "an end time before the start is refused");
  assert.match(res.text, /end time would not be after the start time/);
  assert.equal(app.rows("SELECT start_time FROM sessions WHERE id = 1")[0].start_time, "07:00", "nothing is saved when the form is refused");

  res = await send({ place: "St. Olaf parking lot", slots: "volunteer | 8\nDriver | 2", status: "closed" });
  assert.equal(res.location, "/admin?m=bulk&n=2");
  const rows = app.rows("SELECT id, title, place, status, start_time FROM sessions ORDER BY id");
  assert.deepEqual(rows.map((r) => [r.id, r.place, r.status]), [[1, "St. Olaf parking lot", "closed"], [2, "St. Olaf parking lot", "closed"], [3, "Old corner", "open"]]);
  assert.ok(rows.every((r) => r.title === "Saturday morning outreach" && r.start_time === "07:00"), "empty boxes kept each date's own values");
  assert.deepEqual(app.rows("SELECT name, capacity FROM slots WHERE session_id = 1 ORDER BY position").map((r) => [r.name, r.capacity]), [["Volunteer", 8], ["Driver", 2]]);
  assert.equal(app.rows("SELECT COUNT(*) AS n FROM signups WHERE status = 'active'")[0].n, 1, "the person signed up is still on");
  assert.deepEqual(app.rows("SELECT name FROM slots WHERE session_id = 3").map((r) => r.name), ["Volunteer"]);
  assert.match(app.rows("SELECT * FROM log ORDER BY id DESC LIMIT 1")[0].action, /Changed 2 dates at once/);
  assert.match((await app.get("/admin?m=bulk&n=2")).text, /Changed 2 dates\./);

  app.csrf = "wrong";
  assert.equal((await send({ title: "Anything" })).status, 403, "the form's own token is still needed");
});

test("a date with sign-ups can be deleted for good, after a ticked box, and a record is kept", async () => {
  const app = start();
  const slot = await app.addDate();
  const other = await app.addDate({ date: "2030-03-16" });
  await app.signUp(slot);                                                       // online, this date only
  await app.signUp([slot, other], { first_name: "Otto", last_name: "Other", email: "otto@example.test" });   // online, both dates
  await app.post("/admin/sessions/1/add", { csrf: app.csrf, first_name: "Jo", last_name: "Walker", email: "", phone: "", slot_id: String(slot), waiver: "none", show_name: "1" });
  await app.post("/admin/sessions/2/add", { csrf: app.csrf, first_name: "Kit", last_name: "Stays", email: "", phone: "", slot_id: String(other), waiver: "none", show_name: "1" });
  const removed = app.rows("SELECT g.id FROM signups g JOIN registrations r ON r.id = g.registration_id WHERE r.first_name = 'Jo'")[0].id;
  await app.post(`/admin/signups/${removed}/remove`, { csrf: app.csrf });

  const ask = (await app.get("/admin/sessions/1/delete")).text;
  assert.match(ask, /2 people are signed up, and 1 more cancelled or was removed/);
  assert.match(ask, /name="confirm" value="1" required/);
  assert.match(ask, /cancel it instead/);
  assert.equal(app.rows("SELECT * FROM sessions").length, 2, "asking deletes nothing");
  assert.equal((await app.post("/admin/sessions/1/delete", { csrf: app.csrf })).status, 422);
  assert.equal((await app.post("/admin/sessions/1/delete", { csrf: app.csrf, confirm: "1" })).location, "/admin?m=deleted");

  assert.deepEqual(app.rows("SELECT date FROM sessions").map((r) => r.date), ["2030-03-16"]);
  assert.equal(app.rows("SELECT * FROM slots").length, 1);
  assert.equal(app.rows("SELECT * FROM signups").length, 2, "only the other date's sign-ups are left");
  const left = app.rows("SELECT first_name, waiver_method FROM registrations ORDER BY first_name").map((r) => r.first_name + ":" + r.waiver_method);
  assert.deepEqual(left, ["Kit:none", "Maria:online", "Otto:online"], "online waivers are kept; a hand-added person left with no dates is not");
  const schedule = (await app.get("/")).text;
  assert.ok(!schedule.includes("March 9, 2030") && schedule.includes("March 16, 2030"));
  const log = (await app.get("/admin/log")).text;
  assert.match(log, /Deleted a date: 2030-03-09 07:00: Saturday morning outreach\. 3 sign-ups deleted with it: Maria Sample \(active; waiver online/);
  assert.match(log, /Jo Walker \(removed; waiver none\)/);
  assert.match((await app.get("/admin/sessions/2")).text, /href="\/admin\/sessions\/2\/delete">Delete/);
  assert.equal((await app.get("/admin/sessions/1")).status, 404);
});

test("the roster shows private details only to the administrator, with waiver status", async () => {
  const app = start();
  const slot = await app.addDate();
  await app.signUp(slot);
  await app.post("/admin/sessions/1/add", { csrf: app.csrf, first_name: "Jo", last_name: "Walker", email: "", phone: "", slot_id: String(slot), waiver: "none", show_name: "1" });
  let roster = (await app.get("/admin/sessions/1")).text;
  assert.match(roster, /maria@example\.test/);
  assert.match(roster, /Online, version/);
  assert.match(roster, /None on file/);
  assert.match((await app.get("/admin/sessions/1/print")).text, /NEEDED/);
  const reg = app.rows("SELECT id FROM registrations WHERE first_name = 'Jo'")[0].id;
  await app.post(`/admin/registrations/${reg}/paper`, { csrf: app.csrf, back: "1" });
  roster = (await app.get("/admin/sessions/1")).text;
  assert.match(roster, /Paper, on file/);
  assert.match((await app.get("/")).text, /<li>Maria S\.<\/li><li>Jo W\.<\/li>/);

  const signup = app.rows("SELECT id FROM signups ORDER BY id DESC")[0].id;
  await app.post(`/admin/signups/${signup}/remove`, { csrf: app.csrf });
  assert.match((await app.get("/")).text, /1 of 3 spots filled/);
  await app.post(`/admin/signups/${signup}/restore`, { csrf: app.csrf });
  assert.match((await app.get("/")).text, /2 of 3 spots filled/);

  const file = await app.get("/admin/sessions/1.csv");
  assert.match(file.headers.get("Content-Type"), /text\/csv/);
  assert.match(file.text, /2030-03-09,07:00,10:00,Saturday morning outreach,Volunteer,Maria,Sample,maria@example\.test/);
  assert.match((await app.get("/admin/export.csv")).text, /Jo,Walker/);
  const log = (await app.get("/admin/log")).text;
  assert.match(log, /Signed up/);
  assert.match(log, /Marked a paper waiver received/);
});

test("a spreadsheet never runs a volunteer's note as a formula", () => {
  assert.equal(csv([["=HYPERLINK(1)", 'say "hi"', "a,b"]]), "'=HYPERLINK(1),\"say \"\"hi\"\"\",\"a,b\"\r\n");
});

test("the calendar file gives the right moment in Central time, winter and summer", async () => {
  const app = start();
  await app.addDate({ date: "2030-01-12" });
  await app.addDate({ date: "2030-07-13" });
  const winter = (await app.get("/calendar/1.ics")).text;
  assert.match(winter, /DTSTART:20300112T130000Z/);
  assert.match(winter, /DTEND:20300112T160000Z/);
  assert.match((await app.get("/calendar/2.ics")).text, /DTSTART:20300713T120000Z/);
  assert.match(winter, /SUMMARY:Mercy Works Outreach: Saturday morning outreach/);
});

test("email is sent only when it is switched on, and reminders go once", async () => {
  const sent = [];
  const EMAIL = { send: async (m) => { sent.push(m); return { messageId: "x" }; } };
  const off = start({ EMAIL, EMAIL_FROM: "info@example.test", NOTIFY_TO: "director@example.test" });
  let slot = await off.addDate();
  await off.signUp(slot);
  assert.deepEqual(sent.map((m) => m.to), ["director@example.test"], "the directors are told; the volunteer is not emailed");
  assert.ok(!sent[0].text.includes("maria@") && !sent[0].text.includes("Sample"));

  sent.length = 0;
  const on = start({ EMAIL, EMAIL_FROM: "info@example.test", EMAIL_VOLUNTEERS: "on" });
  slot = await on.addDate();
  const res = await on.signUp(slot);
  assert.match(res.location, /&e=1/);
  const landed = (await on.get(res.location)).text;
  assert.match(landed, /class="notice" role="status"><p><strong>Check your email, and your spam folder\.<\/strong> We have sent a confirmation to <strong>maria@example\.test<\/strong>/);
  assert.ok(!(await on.get(res.location.split("?")[0])).text.includes("spam folder"), "only on the confirmation, not every later visit");
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "maria@example.test");
  assert.ok(sent[0].text.includes(ORIGIN + res.location.split("?")[0]));
  sent.length = 0;
  on.env.NOTIFY_TO = "director@example.test";
  on.setNow(wallToMoment("America/Chicago", "2030-03-07", "09:00").toISOString());
  assert.equal((await daily(on.env)).sent, 0, "two days before is too early");
  assert.equal(sent.length, 0, "and nothing is reported when nothing was due");
  on.setNow(wallToMoment("America/Chicago", "2030-03-08", "09:00").toISOString());
  assert.deepEqual(await daily(on.env), { on: true, sent: 1, failed: 0 }, "the day before");
  assert.equal(sent[0].to, "maria@example.test");
  assert.match(sent[0].text, /signed up for tomorrow, Saturday, March 9, 2030/);
  assert.equal(sent[1].to, "director@example.test", "the directors are told the reminders went");
  assert.match(sent[1].subject, /Reminders for Sat, Mar 9, 2030: 1 sent/);
  assert.equal((await daily(on.env)).sent, 0, "no second reminder");
  await on.login();
  assert.match((await on.get("/admin/log")).text, /Reminders for 2030-03-09: 1 sent/);
  assert.match((await on.get("/admin/sessions/1")).text, /reminded Mar 8, 2030, 9:00 a\.m\./);
  assert.equal((await on.post("/admin/reminders", { csrf: on.csrf })).location, "/admin?m=none-due");
  assert.equal((await off.post("/admin/reminders", { csrf: off.csrf })).location, "/admin?m=email-off");
});

test("a reminder that fails is reported, and the administrator can send it again", async () => {
  const sent = [];
  let broken = true;
  const EMAIL = { send: async (m) => { if (broken && m.subject.startsWith("Reminder:")) throw new Error("down"); sent.push(m); return { messageId: "x" }; } };
  const app = start({ EMAIL, EMAIL_FROM: "info@example.test", EMAIL_VOLUNTEERS: "on", NOTIFY_TO: "director@example.test" });
  const slot = await app.addDate();
  await app.signUp(slot);
  sent.length = 0;
  app.setNow(wallToMoment("America/Chicago", "2030-03-08", "09:00").toISOString());
  assert.deepEqual(await daily(app.env), { on: true, sent: 0, failed: 1 });
  assert.match(sent[0].subject, /1 could NOT be sent/);
  broken = false;
  app.cookie = ""; await app.login();
  assert.equal((await app.post("/admin/reminders", { csrf: app.csrf })).location, "/admin?m=reminded&sent=1&failed=0");
  assert.match((await app.get("/admin?m=reminded&sent=1&failed=0")).text, /Reminders: 1 sent\./);
  assert.match((await app.get("/")).text, /href="\/admin">Administrator log-in/);
});

test("the waiver page on the site is exactly what waiver.js makes", () => {
  const onDisk = readFileSync(new URL("../../../volunteer/waiver/index.html", import.meta.url), "utf8");
  assert.equal(onDisk, waiverPage(), "run: node tools/signup/make-waiver.mjs");
  assert.ok(onDisk.includes(WAIVER.accept.replace(/&/g, "&amp;")));
  assert.match(WAIVER.version, /^\d{4}-\d{2}-\d{2}[a-z]?$/);
});
