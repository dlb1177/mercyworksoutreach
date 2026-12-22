// Every page the sign-up shows. Plain HTML, styled by the main site's one stylesheet.
// No script is sent to the browser: the pages work with links and ordinary forms.

import { html, raw, longDate, shortDate, timeRange, stamp, publicName } from "./lib.js";
import { WAIVER } from "./waiver.js";

const ORG_EMAIL = "info@mercyworksoutreach.org";

// ---------- The frame every page shares (the same masthead and footer as the site) ----------

export function layout(env, { title, body, wide = false, hidden = false, admin = false }) {
  const site = env.SITE;
  const year = new Date().getUTCFullYear();
  return "<!DOCTYPE html>\n" + html`<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} — Mercy Works Outreach</title>
  ${hidden ? raw('<meta name="robots" content="noindex, nofollow">') : raw('<meta name="description" content="Sign up to volunteer with Mercy Works Outreach.">')}
  <link rel="icon" href="${site}/favicon.ico" sizes="any">
  <link rel="icon" href="${site}/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" sizes="180x180" href="${site}/apple-touch-icon.png">
  <meta name="theme-color" content="#2A5599">
  <link rel="stylesheet" href="${site}/style.css">
</head>
<body>
  <div class="page${wide ? " page-wide" : ""}">

    <header class="masthead">
      <p class="logo"><a href="${site}/"><img src="${site}/logo.svg" alt="Mercy Works Outreach" width="230" height="217"></a></p>
      <p class="tagline">Called to Love. Sent to Serve.</p>
      <nav aria-label="Site">
        <a href="${site}/">Home</a>
        <a href="${site}/volunteer/" aria-current="true">Volunteer</a>
        <a href="${site}/records/">Records</a>
        <a href="${site}/support/" class="support">Support</a>
      </nav>
    </header>

    <main class="signup${admin ? " signup-admin" : ""}">
${body}
    </main>

  </div>

  <footer class="site-footer">
    <p class="org">Mercy Works Outreach</p>
    <p>A Minnesota nonprofit corporation and <span class="nowrap">501(c)(3) public charity</span> &middot; EIN 43-3046884</p>
    <p>323 Washington Ave N, Ste 200, Minneapolis, MN 55401</p>
    <p class="contact"><a href="${site}/contact/">Contact</a></p>
    <p>&copy; ${year} Mercy Works Outreach</p>
  </footer>
</body>
</html>
`;
}

const notice = (text, kind = "") => html`<div class="notice${kind ? " " + kind : ""}" role="status"><p>${text}</p></div>`;

function errorBox(errors) {
  if (!errors || !errors.length) return "";
  return html`<div class="notice problem" role="alert"><div><p><strong>Please check ${errors.length === 1 ? "one thing" : "a few things"}.</strong></p><ul>${errors.map((e) => html`<li>${e}</li>`)}</ul></div></div>`;
}

// "4 of 10 spots filled", "Full", or "4 signed up" when there is no limit.
export function fillText(slot) {
  if (!slot.capacity) return slot.filled === 1 ? "1 signed up" : `${slot.filled} signed up`;
  if (slot.filled >= slot.capacity) return `Full (${slot.capacity} of ${slot.capacity})`;
  return `${slot.filled} of ${slot.capacity} spots filled`;
}
const isFull = (slot) => slot.capacity > 0 && slot.filled >= slot.capacity;

function sessionLine(s) {
  return [timeRange(s.start_time, s.end_time), s.place].filter(Boolean).join(" · ");
}
function paragraphs(text) {
  return String(text || "").split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean).map((p) => html`<p>${p}</p>`);
}

// ---------- The waiver, as HTML (also used to make the page on the main site) ----------

export function waiverBlocks(blocks) {
  return blocks.map((b) =>
    typeof b === "string" ? html`<p>${b}</p>`
    : b.caps ? html`<p><strong>${b.caps}</strong></p>`
    : html`<ul>${b.list.map((i) => html`<li>${i}</li>`)}</ul>`);
}
export function waiverSections(w = WAIVER, { paper = false } = {}) {
  return html`${w.sections.map((s, i) => html`<h3>${i + 1}. ${s.title}</h3>
${waiverBlocks(s.blocks)}
`)}<h3>${w.sections.length + 1}. ${paper ? w.paperAcceptTitle : w.acceptTitle}</h3>`;
}

// ---------- Public: the schedule ----------

export function schedulePage(env, { sessions, flash }) {
  const anyOpen = sessions.some((s) => s.state === "open" && s.slots.some((x) => !isFull(x)));
  const body = html`      <h1 class="title">Volunteer Sign-Up</h1>
      <p>Tick the dates you can come, then choose <strong>Continue</strong>. You will be asked for your name and how to reach you, and to read and accept the <a href="${env.SITE}${WAIVER.page}">volunteer waiver</a>.</p>
      <p class="note"><strong>Already signed up?</strong> <a href="/mine">See or cancel your dates</a> with the email address you signed up with.</p>
      ${flash ? notice(flash) : ""}

      <h2 id="upcoming">Upcoming</h2>
      ${sessions.length === 0 ? html`<p>No dates are posted right now. Please check back soon, or write to <a href="mailto:${ORG_EMAIL}">${ORG_EMAIL}</a>.</p>` : html`
      <form method="get" action="/signup">
        ${sessions.map((s) => html`
        <section class="session${s.state === "cancelled" ? " session-off" : ""}" aria-labelledby="s${s.id}">
          <h3 class="session-date" id="s${s.id}">${longDate(s.date)}</h3>
          <p class="session-meta">${sessionLine(s)}</p>
          <p class="session-title">${s.title}${s.state === "cancelled" ? html` <span class="tag">Cancelled</span>` : s.state === "closed" ? html` <span class="tag">Sign-up closed</span>` : s.state === "started" ? html` <span class="tag">Under way</span>` : ""}</p>
          ${s.state === "cancelled" ? "" : html`<div class="session-details">${paragraphs(s.details)}</div>
          <ul class="slots">
            ${s.slots.map((x) => html`
            <li class="slot">
              <span class="slot-name">${x.name}</span>
              <span class="slot-count">${fillText(x)}</span>
              ${s.state === "open" && !isFull(x) ? html`<label class="slot-pick"><input type="checkbox" name="slot" value="${x.id}" aria-label="Sign up: ${x.name}, ${longDate(s.date)}"> Sign up</label>` : ""}
              ${x.people.length ? html`<ul class="slot-people" aria-label="Signed up for ${x.name}">${x.people.map((p) => html`<li>${publicName(p)}</li>`)}</ul>` : html`<p class="slot-people none">${s.state === "open" ? "No one yet. Be the first." : "No one signed up."}</p>`}
            </li>`)}
          </ul>`}
        </section>`)}
        ${anyOpen ? html`<div class="signup-bar"><button class="button" type="submit">Continue</button></div>` : ""}
      </form>`}

      <p class="note"><strong>Under 18?</strong> A parent or guardian must sign the consent in the <a href="${env.SITE}${WAIVER.pdf}" target="_blank" rel="noopener">signable waiver</a> before a minor takes part, and a responsible adult must come along.</p>
      <p class="note"><a href="/admin">Administrator log-in</a></p>`;
  return layout(env, { title: "Volunteer Sign-Up", body });
}

// ---------- Public: the sign-up form ----------

export function signupPage(env, { chosen, values = {}, errors = [], formToken }) {
  const v = values;
  const body = html`      <h1 class="title">Sign Up</h1>
      ${errorBox(errors)}
      <form method="post" action="/signup" class="form">
        <input type="hidden" name="t" value="${formToken}">
        <p class="visually-hidden" aria-hidden="true"><label>Leave this box empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></p>

        <h2>Your dates</h2>
        <ul class="picked">
          ${chosen.map((c) => html`<li><label class="check"><input type="checkbox" name="slot" value="${c.slot.id}" checked> <span><strong>${longDate(c.session.date)}</strong><br>${sessionLine(c.session)}<br>${c.session.title}${c.showSlot ? html` · ${c.slot.name}` : ""}</span></label></li>`)}
        </ul>
        <p class="note"><a href="/">Choose different dates</a></p>

        <h2>About you</h2>
        <div class="field-row">
          <p class="field"><label for="first_name">First name</label><input id="first_name" name="first_name" type="text" required maxlength="60" autocomplete="given-name" value="${v.first_name}"></p>
          <p class="field"><label for="last_name">Last name</label><input id="last_name" name="last_name" type="text" required maxlength="60" autocomplete="family-name" value="${v.last_name}"></p>
        </div>
        <div class="field-row">
          <p class="field"><label for="email">Email</label><input id="email" name="email" type="email" required maxlength="254" autocomplete="email" value="${v.email}"></p>
          <p class="field"><label for="phone">Mobile phone</label><input id="phone" name="phone" type="tel" required maxlength="30" autocomplete="tel" value="${v.phone}"></p>
        </div>
        <div class="field-row">
          <p class="field"><label for="emergency_name">Emergency contact <span class="optional">optional</span></label><input id="emergency_name" name="emergency_name" type="text" maxlength="120" value="${v.emergency_name}"></p>
          <p class="field"><label for="emergency_phone">Their phone <span class="optional">optional</span></label><input id="emergency_phone" name="emergency_phone" type="tel" maxlength="30" value="${v.emergency_phone}"></p>
        </div>
        <p class="field"><label for="note">Anything we should know <span class="optional">optional</span></label><textarea id="note" name="note" rows="3" maxlength="500">${v.note}</textarea></p>
        <p><label class="check"><input type="checkbox" name="show_name" value="1"${v.show_name === false ? "" : raw(" checked")}> <span>Show my first name and last initial on the public schedule. Untick this to be listed as &ldquo;Volunteer&rdquo;.</span></label></p>
        <p class="note">Each adult signs up for themselves, because each person accepts the waiver.</p>

        <h2>The waiver</h2>
        <p>This is direct outreach on the street, and it carries real risk. By signing up you agree to the <a href="${env.SITE}${WAIVER.page}" target="_blank" rel="noopener">${WAIVER.name}</a>. These are its key points. The full text is what you agree to.</p>
        <ul class="highlights">
          ${WAIVER.highlights.map((h) => html`<li>${h}</li>`)}
        </ul>
        <details class="fulltext">
          <summary>Read the full waiver here</summary>
          <div class="waiver">
            <p>${WAIVER.intro}</p>
            ${waiverSections()}
            <p>${WAIVER.accept}</p>
          </div>
        </details>
        <p class="note">The full waiver is also on <a href="${env.SITE}${WAIVER.page}" target="_blank" rel="noopener">its own page</a>, where it can be downloaded to sign on paper. Version ${WAIVER.version}.</p>

        <p class="accept"><label class="check"><input type="checkbox" name="accept" value="${WAIVER.version}" required> <span>${WAIVER.accept}</span></label></p>

        <p class="note"><strong>What we keep.</strong> Your name, how to reach you, the dates you chose, and a record of when you accepted the waiver and from which internet address. Only the people who run the outreach can see your details. They are never sold or shared, and this page uses no tracking. So that there is nothing to remember, your dates can be seen and cancelled by entering your email address on this site.</p>

        <p class="form-end"><button class="button" type="submit">Sign me up</button></p>
      </form>`;
  return layout(env, { title: "Sign Up", body, hidden: true });
}

// ---------- Public: a volunteer's private page ----------

export function myPage(env, { reg, items, flash, isNew, emailed }) {
  const active = items.filter((i) => i.status === "active");
  const ended = items.filter((i) => i.status !== "active");
  const body = html`      <h1 class="title">${isNew ? "You’re signed up" : "Your sign-up"}</h1>
      ${flash ? notice(flash) : ""}
      <p>${isNew ? "Thank you" : "Hello"}, ${reg.first_name}. ${active.length ? "Here is what you are signed up for." : "You have no dates right now."}</p>
      ${isNew && emailed ? html`<div class="notice" role="status"><p><strong>Check your email, and your spam folder.</strong> We have sent a confirmation to <strong>${reg.email}</strong> from ${ORG_EMAIL}. If it is not in your inbox within a few minutes, look in your spam or junk folder, and mark it &ldquo;not spam&rdquo; so the reminder the day before reaches you too.</p></div>` : ""}
      ${isNew && !emailed ? html`<div class="notice" role="status"><p><strong>You are signed up, but we could not email your confirmation.</strong> Nothing more is needed from you. To see your dates again, choose &ldquo;See or cancel your dates&rdquo; on the schedule.</p></div>` : ""}
      <p class="note">To come back later, choose <a href="/mine">See or cancel your dates</a> on the schedule and enter your email address.</p>

      <h2>Your dates</h2>
      ${active.length ? html`<ul class="rows mine">
        ${active.map((i) => html`<li>
          <span><strong>${longDate(i.date)}</strong><br>${timeRange(i.start_time, i.end_time)}${i.place ? html` · ${i.place}` : ""}<br>${i.title}${i.slot_name !== "Volunteer" ? html` · ${i.slot_name}` : ""}${i.session_status === "cancelled" ? html`<br><span class="tag">This date has been cancelled</span>` : ""}</span>
          <span class="row-actions"><a href="/calendar/${i.session_id}.ics">Add to calendar</a>${i.canCancel ? html` <a href="/my/${reg.token}/cancel/${i.id}">Cancel</a>` : ""}</span>
        </li>`)}
      </ul>` : html`<p><a href="/">See the upcoming dates</a></p>`}
      ${ended.length ? html`<p class="note">No longer on your list: ${ended.map((i) => shortDate(i.date)).join("; ")}.</p>` : ""}
      <p class="note">To add another date, <a href="/">go back to the schedule</a> and sign up again.</p>

      <h2>Your waiver</h2>
      ${reg.waiver_method === "online" ? html`<p>You accepted the ${WAIVER.name}, version ${reg.waiver_version}, on ${stamp(env.TIMEZONE, reg.waiver_accepted_at)} Central time. <a href="/waiver/${reg.waiver_version}">Read the text you accepted</a>.</p>`
      : reg.waiver_method === "paper" ? html`<p>Your signed paper waiver is on file.</p>`
      : html`<p>We do not have a waiver from you yet. Please <a href="${env.SITE}${WAIVER.page}">read the waiver</a> and bring a signed copy with you, or sign up again here to accept it online.</p>`}

      <p class="note">Questions, or a change you cannot make here? Write to <a href="mailto:${ORG_EMAIL}">${ORG_EMAIL}</a>.</p>`;
  return layout(env, { title: "Your sign-up", body, hidden: true });
}

// Look up your own dates with the email address you signed up with. No link or password.
export function minePage(env, { email = "", items = null, errors = [] }) {
  const body = html`      <h1 class="title">Your dates</h1>
      ${errorBox(errors)}
      ${items && items.length ? html`
      <p>Upcoming dates signed up with <strong>${email}</strong>:</p>
      <ul class="rows mine">
        ${items.map((i) => html`<li>
          <span><strong>${longDate(i.date)}</strong><br>${timeRange(i.start_time, i.end_time)}${i.place ? html` · ${i.place}` : ""}<br>${i.title}${i.slot_name !== "Volunteer" ? html` · ${i.slot_name}` : ""}${i.session_status === "cancelled" ? html`<br><span class="tag">This date has been cancelled</span>` : ""}</span>
          <span class="row-actions"><a href="/calendar/${i.session_id}.ics">Add to calendar</a>${i.canCancel ? html` <a href="/my/${i.token}/cancel/${i.id}">Cancel</a>` : ""}</span>
        </li>`)}
      </ul>
      <p class="note">To add another date, <a href="/">go back to the schedule</a> and sign up again. To look up a different address, <a href="/mine">start over</a>.</p>`
      : html`
      ${items ? notice(html`We found no upcoming dates for <strong>${email}</strong>. Check the spelling, or try another address you may have used.`) : html`<p>Enter the email address you signed up with to see your dates or cancel one. There is no link or password to remember.</p>`}
      <form method="post" action="/mine" class="form">
        <p class="field"><label for="email">Email</label><input id="email" name="email" type="email" required maxlength="254" autocomplete="email" value="${email}"></p>
        <p><label class="check"><input type="checkbox" name="mine" value="1" required> <span>This is my own email address, and I am looking up my own sign-ups.</span></label></p>
        <p class="form-end"><button class="button" type="submit">Show my dates</button> <a class="button quiet" href="/">Back to the schedule</a></p>
      </form>`}
      <p class="note">Something you cannot change here? Write to <a href="mailto:${ORG_EMAIL}">${ORG_EMAIL}</a>.</p>`;
  return layout(env, { title: "Your dates", body, hidden: true });
}

export function cancelPage(env, { reg, item }) {
  const body = html`      <h1 class="title">Cancel this date?</h1>
      <p><strong>${longDate(item.date)}</strong><br>${timeRange(item.start_time, item.end_time)} · ${item.title}</p>
      <p>Your spot will be given back so someone else can take it.</p>
      <form method="post" action="/my/${reg.token}/cancel/${item.id}">
        <p class="form-end"><button class="button" type="submit">Yes, cancel my spot</button> <a class="button quiet" href="/my/${reg.token}">Keep it</a></p>
      </form>`;
  return layout(env, { title: "Cancel a date", body, hidden: true });
}

export function waiverCopyPage(env, { version, text, current }) {
  const body = html`      <h1 class="title">Volunteer Waiver</h1>
      <p>This is the exact text of version ${version}, as accepted online.${current ? html` It is the current version; the <a href="${env.SITE}${WAIVER.page}">waiver page</a> shows the same words.` : html` A newer version is now in use; see the <a href="${env.SITE}${WAIVER.page}">waiver page</a>.`}</p>
      <pre class="waiver-copy">${text}</pre>`;
  return layout(env, { title: "Volunteer Waiver, version " + version, body, hidden: true });
}

export function messagePage(env, { title, text, link = "/", linkText = "Go to the volunteer schedule" }) {
  const body = html`      <h1 class="title">${title}</h1>
      <p>${text}</p>
      <p><a href="${link}">${linkText}</a></p>`;
  return layout(env, { title, body, hidden: true });
}

// ---------- Administrator pages ----------

const adminNav = (csrf) => html`      <form method="post" action="/admin/logout" class="admin-nav">
        <a href="/admin">Dates</a> <a href="/admin/sessions/new">Add a date</a> <a href="/admin/past">Past dates</a> <a href="/admin/log">Activity</a> <a href="/admin/export.csv">Download all</a> <a href="/">Public page</a>
        <input type="hidden" name="csrf" value="${csrf}"><button class="linkbutton" type="submit">Log out</button>
      </form>`;

export function loginPage(env, { error, ready }) {
  const body = html`      <h1 class="title">Administrator</h1>
      ${!ready ? notice("The administrator password has not been set in Cloudflare yet, so no one can log in.") : html`
      ${error ? errorBox([error]) : ""}
      <form method="post" action="/admin/login" class="form">
        <p class="field"><label for="password">Password</label><input id="password" name="password" type="password" required autocomplete="current-password"></p>
        <p class="form-end"><button class="button" type="submit">Log in</button></p>
      </form>`}`;
  return layout(env, { title: "Administrator", body, hidden: true });
}

const statusTag = (s) => html`<span class="tag">${{ open: "Open", closed: "Sign-up closed", cancelled: "Cancelled", started: "Under way", past: "Over" }[s.state] || s.status}</span>`;
const totals = (s) => {
  const filled = s.slots.reduce((n, x) => n + x.filled, 0);
  const cap = s.slots.every((x) => x.capacity) ? s.slots.reduce((n, x) => n + x.capacity, 0) : 0;
  return cap ? `${filled} of ${cap}` : String(filled);
};

export function dashboardPage(env, { sessions, csrf, flash, past = false }) {
  const body = html`${adminNav(csrf)}
      <h1 class="title">${past ? "Past dates" : "Volunteer dates"}</h1>
      ${flash ? notice(flash) : ""}
      ${past ? "" : html`<p><a class="button" href="/admin/sessions/new">Add a date</a></p>`}
      ${sessions.length === 0 ? html`<p>${past ? "No past dates." : "No upcoming dates. Add the first one."}</p>` : past ? html`
      <table class="fin-table stack">
        <thead><tr><th>Date</th><th>Time</th><th>What</th><th class="num">Signed up</th><th>Status</th></tr></thead>
        <tbody>
          ${sessions.map((s) => html`<tr>
            <td class="desc"><a href="/admin/sessions/${s.id}">${shortDate(s.date)}</a></td>
            <td data-label="Time">${timeRange(s.start_time, s.end_time)}</td>
            <td data-label="What">${s.title}</td>
            <td class="num" data-label="Signed up">${totals(s)}</td>
            <td data-label="Status">${statusTag(s)}</td>
          </tr>`)}
        </tbody>
      </table>` : html`
      <form method="get" action="/admin/bulk">
      <table class="fin-table stack">
        <thead><tr><th><span class="visually-hidden">Tick to change</span></th><th>Date</th><th>Time</th><th>What</th><th class="num">Signed up</th><th>Status</th></tr></thead>
        <tbody>
          ${sessions.map((s) => html`<tr>
            <td class="pick"><label class="check"><input type="checkbox" name="id" value="${s.id}"><span class="visually-hidden">Tick ${shortDate(s.date)}</span></label></td>
            <td class="desc"><a href="/admin/sessions/${s.id}">${shortDate(s.date)}</a></td>
            <td data-label="Time">${timeRange(s.start_time, s.end_time)}</td>
            <td data-label="What">${s.title}</td>
            <td class="num" data-label="Signed up">${totals(s)}</td>
            <td data-label="Status">${statusTag(s)}</td>
          </tr>`)}
        </tbody>
      </table>
      <p class="form-end"><button class="button quiet" type="submit">Change the ticked dates</button> <a href="/admin/bulk?all=1">or change every upcoming date</a></p>
      </form>`}
      ${past ? "" : html`<form method="post" action="/admin/reminders" class="note">
        <input type="hidden" name="csrf" value="${csrf}">
        <strong>Reminders.</strong> Everyone who signed up online is emailed a reminder at about 9 a.m. the day before their date. Each time, the Activity page records it and a note is sent to the info@ address. If one did not go out, <button class="linkbutton" type="submit">send reminders now</button> for tomorrow&rsquo;s dates; no one is ever sent a second one.
      </form>`}`;
  return layout(env, { title: past ? "Past dates" : "Volunteer dates", body, wide: true, hidden: true, admin: true });
}

// Change several dates at once (Dylan asked, Nov 29, 2026). Every box left empty keeps
// what each date already has, so one form can change, say, only the meeting address.
export function bulkPage(env, { sessions, values = {}, errors, csrf }) {
  const v = values;
  const n = sessions.length;
  const body = html`${adminNav(csrf)}
      <h1 class="title">Change ${n === 1 ? "1 date" : n + " dates"}</h1>
      ${errorBox(errors)}
      <ul class="plain">
        ${sessions.map((s) => html`<li><strong>${shortDate(s.date)}</strong> · ${timeRange(s.start_time, s.end_time)} · ${s.title}${s.place ? html` · ${s.place}` : ""} ${statusTag(s)}</li>`)}
      </ul>
      <p class="note"><strong>Leave a box empty to keep what each date already has.</strong> Whatever you fill in is given to every date listed above. To change one date only, or a date's day, open that date from the list.</p>
      <form method="post" action="/admin/bulk" class="form">
        <input type="hidden" name="csrf" value="${csrf}">
        ${sessions.map((s) => html`<input type="hidden" name="id" value="${s.id}">`)}
        <div class="field-row">
          <p class="field"><label for="start_time">Starts <span class="optional">optional</span></label><input id="start_time" name="start_time" type="time" value="${v.start_time || ""}"></p>
          <p class="field"><label for="end_time">Ends <span class="optional">optional</span></label><input id="end_time" name="end_time" type="time" value="${v.end_time || ""}"></p>
        </div>
        <p class="field"><label for="title">What it is <span class="optional">optional</span></label><input id="title" name="title" type="text" maxlength="120" value="${v.title || ""}"></p>
        <p class="field"><label for="place">Meeting Address <span class="optional">optional</span></label><input id="place" name="place" type="text" maxlength="200" value="${v.place || ""}"><span class="hint">Shown publicly. Give the meeting place only, never where the people we serve are staying.</span></p>
        <p class="field"><label for="details">Details <span class="optional">optional</span></label><textarea id="details" name="details" rows="4" maxlength="2000">${v.details || ""}</textarea><span class="hint">Replaces each date&rsquo;s details.</span></p>
        <p class="field"><label for="slots">Spots <span class="optional">optional</span></label><textarea id="slots" name="slots" rows="2">${v.slots || ""}</textarea><span class="hint">One on each line, as a name, a bar and a number: <code>Volunteer | 12</code>. A kind of spot a date already has gets the new number; one it does not have is added. Nothing is removed.</span></p>
        <p class="field"><label for="status">Sign-up <span class="optional">optional</span></label><select id="status" name="status">
          ${[["", "Leave as each date is"], ["open", "Open"], ["closed", "Close sign-up"], ["cancelled", "Cancel the dates"]].map(([k, t]) => html`<option value="${k}"${(v.status || "") === k ? raw(" selected") : ""}>${t}</option>`)}
        </select><span class="hint">A cancelled date stays on the schedule marked Cancelled. No one is emailed.</span></p>
        <p class="form-end"><button class="button" type="submit">Save changes to ${n === 1 ? "1 date" : n + " dates"}</button> <a class="button quiet" href="/admin">Cancel</a></p>
      </form>`;
  return layout(env, { title: "Change dates", body, hidden: true, admin: true });
}

export function sessionFormPage(env, { session, values, errors, csrf }) {
  const v = values;
  const editing = Boolean(session);
  const body = html`${adminNav(csrf)}
      <h1 class="title">${editing ? "Edit date" : "Add a date"}</h1>
      ${errorBox(errors)}
      <form method="post" action="${editing ? `/admin/sessions/${session.id}` : "/admin/sessions"}" class="form">
        <input type="hidden" name="csrf" value="${csrf}">
        <div class="field-row three">
          <p class="field"><label for="date">Date</label><input id="date" name="date" type="date" required value="${v.date}"></p>
          <p class="field"><label for="start_time">Starts</label><input id="start_time" name="start_time" type="time" required value="${v.start_time}"></p>
          <p class="field"><label for="end_time">Ends</label><input id="end_time" name="end_time" type="time" required value="${v.end_time}"></p>
        </div>
        <p class="field"><label for="title">What it is</label><input id="title" name="title" type="text" required maxlength="120" value="${v.title}"><span class="hint">Shown on the public schedule, such as &ldquo;Saturday morning outreach&rdquo;.</span></p>
        <p class="field"><label for="place">Meeting Address <span class="optional">optional</span></label><input id="place" name="place" type="text" maxlength="200" value="${v.place}"><span class="hint">Shown publicly. Give the meeting place only, never where the people we serve are staying.</span></p>
        <p class="field"><label for="details">Details <span class="optional">optional</span></label><textarea id="details" name="details" rows="5" maxlength="2000">${v.details}</textarea><span class="hint">What to expect, what to bring, where to park.</span></p>

        <h2>Spots</h2>
        ${editing ? html`
        <table class="fin-table">
          <thead><tr><th>Name</th><th>Spots (0 for no limit)</th><th>Signed up</th><th>Remove</th></tr></thead>
          <tbody>
            ${session.slots.map((x) => html`<tr>
              <td><input name="slot_name_${x.id}" type="text" required maxlength="80" value="${v["slot_name_" + x.id] ?? x.name}" aria-label="Name"></td>
              <td><input name="slot_cap_${x.id}" type="number" min="0" max="500" required value="${v["slot_cap_" + x.id] ?? x.capacity}" aria-label="Spots"></td>
              <td>${x.filled}</td>
              <td>${x.filled ? "Has sign-ups" : html`<label class="check"><input type="checkbox" name="slot_del_${x.id}" value="1"> <span>Remove</span></label>`}</td>
            </tr>`)}
          </tbody>
        </table>
        <p class="field"><label for="slots">Add more kinds of spot <span class="optional">optional</span></label><textarea id="slots" name="slots" rows="2">${v.slots}</textarea><span class="hint">One on each line, as a name, a bar and a number: <code>Driver | 2</code></span></p>`
        : html`
        <p class="field"><label for="slots">Kinds of spot</label><textarea id="slots" name="slots" rows="3" required>${v.slots}</textarea><span class="hint">One on each line, as a name, a bar and the number of spots: <code>Volunteer | 10</code>. Use 0 for no limit. Most dates need only one line; add lines such as <code>Driver | 2</code> if you want people to choose a job.</span></p>

        <h2>Repeat</h2>
        <div class="field-row">
          <p class="field"><label for="repeat_count">Also add this many later dates</label><input id="repeat_count" name="repeat_count" type="number" min="0" max="52" value="${v.repeat_count}"></p>
          <p class="field"><label for="repeat_every">Spaced</label><select id="repeat_every" name="repeat_every">
            ${[[1, "Every week"], [2, "Every 2 weeks"], [4, "Every 4 weeks"]].map(([n, t]) => html`<option value="${n}"${String(v.repeat_every) === String(n) ? raw(" selected") : ""}>${t}</option>`)}
          </select></p>
        </div>
        <p class="note">Leave the first box at 0 to add just this one date. Each date added can be changed or cancelled by itself afterwards.</p>`}

        <p class="form-end"><button class="button" type="submit">${editing ? "Save changes" : "Add"}</button> <a class="button quiet" href="${editing ? `/admin/sessions/${session.id}` : "/admin"}">Cancel</a></p>
      </form>`;
  return layout(env, { title: editing ? "Edit date" : "Add a date", body, hidden: true, admin: true });
}

function waiverCell(env, p, csrf, sessionId) {
  if (p.waiver_method === "online") return html`Online, version ${p.waiver_version}<span class="rowid">${stamp(env.TIMEZONE, p.waiver_accepted_at)}</span>`;
  if (p.waiver_method === "paper") return html`Paper, on file<span class="rowid">marked ${stamp(env.TIMEZONE, p.waiver_accepted_at)}</span>`;
  return html`<strong>None on file</strong>
    <form method="post" action="/admin/registrations/${p.registration_id}/paper"><input type="hidden" name="csrf" value="${csrf}"><input type="hidden" name="back" value="${sessionId}"><button class="linkbutton" type="submit">Mark paper waiver received</button></form>`;
}

export function rosterPage(env, { session, ended, csrf, flash, errors, values = {} }) {
  const s = session;
  const emails = [...new Set(s.slots.flatMap((x) => x.people.map((p) => p.email)).filter(Boolean))];
  const subject = encodeURIComponent(`Mercy Works Outreach: ${shortDate(s.date)}`);
  const body = html`${adminNav(csrf)}
      <h1 class="title">${longDate(s.date)}</h1>
      ${flash ? notice(flash) : ""}
      ${errorBox(errors)}
      <p>${timeRange(s.start_time, s.end_time)} · ${s.title}${s.place ? html` · ${s.place}` : ""} ${statusTag(s)}</p>
      <div class="session-details">${paragraphs(s.details)}</div>
      <p class="admin-actions">
        <a href="/admin/sessions/${s.id}/edit">Edit</a>
        <a href="/admin/sessions/${s.id}/print">Sign-in sheet</a>
        <a href="/admin/sessions/${s.id}.csv">Download</a>
        ${emails.length ? html`<a href="mailto:?bcc=${emails.map(encodeURIComponent).join(",")}&subject=${raw(subject)}">Email everyone</a>` : ""}
        <a href="/admin/sessions/new?copy=${s.id}">Copy to a new date</a>
        <a href="/admin/sessions/${s.id}/delete">Delete</a>
      </p>
      <form method="post" action="/admin/sessions/${s.id}/status" class="admin-actions">
        <input type="hidden" name="csrf" value="${csrf}">
        ${s.status === "open" ? html`<button class="linkbutton" name="status" value="closed">Close sign-up</button>` : ""}
        ${s.status !== "open" ? html`<button class="linkbutton" name="status" value="open">${s.status === "cancelled" ? "Un-cancel and reopen" : "Reopen sign-up"}</button>` : ""}
        ${s.status !== "cancelled" ? html`<button class="linkbutton" name="status" value="cancelled">Cancel this date</button>` : ""}
      </form>

      ${s.slots.map((x) => html`
      <h2>${x.name} <span class="count">${fillText(x)}</span></h2>
      ${x.people.length === 0 ? html`<p>No one yet.</p>` : html`
      <table class="fin-table stack">
        <thead><tr><th>Name</th><th>Reach them</th><th>Emergency contact</th><th>Note</th><th>Waiver</th><th>Signed up</th><th></th></tr></thead>
        <tbody>
          ${x.people.map((p) => html`<tr>
            <td class="desc">${p.first_name} ${p.last_name}${p.show_name ? "" : html`<span class="rowid">listed as Volunteer</span>`}</td>
            <td data-label="Reach them">${p.email ? html`<a href="mailto:${p.email}">${p.email}</a>` : ""}${p.phone ? html`<span class="rowid"><a href="tel:${p.phone}">${p.phone}</a></span>` : ""}</td>
            <td data-label="Emergency">${p.emergency_name}${p.emergency_phone ? html`<span class="rowid">${p.emergency_phone}</span>` : ""}</td>
            <td data-label="Note">${p.note}</td>
            <td data-label="Waiver">${waiverCell(env, p, csrf, s.id)}</td>
            <td data-label="Signed up">${stamp(env.TIMEZONE, p.created_at)}<span class="rowid">${p.source === "admin" ? "added by an administrator" : "online"}</span>${p.reminded_at ? html`<span class="rowid">reminded ${stamp(env.TIMEZONE, p.reminded_at)}</span>` : ""}</td>
            <td><form method="post" action="/admin/signups/${p.id}/remove"><input type="hidden" name="csrf" value="${csrf}"><button class="linkbutton" type="submit">Remove</button></form></td>
          </tr>`)}
        </tbody>
      </table>`}`)}

      <h2>Add a volunteer by hand</h2>
      <p>For someone who signed up another way. They get no private link, and no waiver is recorded unless you say a signed paper copy is on file.</p>
      <form method="post" action="/admin/sessions/${s.id}/add" class="form">
        <input type="hidden" name="csrf" value="${csrf}">
        <div class="field-row">
          <p class="field"><label for="first_name">First name</label><input id="first_name" name="first_name" type="text" required maxlength="60" value="${values.first_name}"></p>
          <p class="field"><label for="last_name">Last name</label><input id="last_name" name="last_name" type="text" maxlength="60" value="${values.last_name}"></p>
        </div>
        <div class="field-row">
          <p class="field"><label for="email">Email <span class="optional">optional</span></label><input id="email" name="email" type="email" maxlength="254" value="${values.email}"></p>
          <p class="field"><label for="phone">Phone <span class="optional">optional</span></label><input id="phone" name="phone" type="tel" maxlength="30" value="${values.phone}"></p>
        </div>
        <div class="field-row">
          <p class="field"><label for="slot_id">Spot</label><select id="slot_id" name="slot_id">${s.slots.map((x) => html`<option value="${x.id}">${x.name} (${fillText(x)})</option>`)}</select></p>
          <p class="field"><label for="waiver">Waiver</label><select id="waiver" name="waiver"><option value="none">None on file yet</option><option value="paper">Signed paper waiver on file</option></select></p>
        </div>
        <p><label class="check"><input type="checkbox" name="show_name" value="1" checked> <span>Show their first name and last initial on the public schedule</span></label></p>
        <p class="form-end"><button class="button" type="submit">Add</button></p>
      </form>

      ${ended.length ? html`<details class="fulltext"><summary>Cancelled or removed (${ended.length})</summary>
        <ul class="plain">${ended.map((p) => html`<li>${p.first_name} ${p.last_name}, ${p.slot_name}: ${p.status === "cancelled" ? "cancelled their spot" : "removed by an administrator"} ${stamp(env.TIMEZONE, p.ended_at)}
          <form method="post" action="/admin/signups/${p.id}/restore"><input type="hidden" name="csrf" value="${csrf}"><button class="linkbutton" type="submit">Put back</button></form></li>`)}</ul>
      </details>` : ""}`;
  return layout(env, { title: shortDate(s.date), body, wide: true, hidden: true, admin: true });
}

// Deleting a date for good. A date with sign-ups asks for a ticked box first.
export function deletePage(env, { session, active, ended, csrf, errors }) {
  const s = session;
  const total = active + ended;
  const body = html`${adminNav(csrf)}
      <h1 class="title">Delete this date?</h1>
      ${errorBox(errors)}
      <p><strong>${longDate(s.date)}</strong><br>${timeRange(s.start_time, s.end_time)} · ${s.title} ${statusTag(s)}</p>
      ${total === 0 ? html`<p>No one has signed up for it. It will be taken off the schedule.</p>` : html`
      <p>${active === 1 ? "1 person is" : `${active} people are`} signed up${ended ? html`, and ${ended} more cancelled or ${ended === 1 ? "was" : "were"} removed` : ""}. Deleting takes the date off the schedule and removes ${total === 1 ? "that sign-up" : `all ${total} sign-ups`} for good. It cannot be undone.</p>
      <ul class="plain">
        <li><strong>No one is told.</strong> If this is a real date that will not happen, <a href="/admin/sessions/${s.id}">cancel it instead</a>: it stays on the schedule marked Cancelled, and you can email everyone.</li>
        ${s.state === "past" ? html`<li><strong>This date has already taken place.</strong> Its roster is the record of who came and which date each waiver covered. <a href="/admin/sessions/${s.id}.csv">Download it</a> first.</li>` : ""}
        <li><strong>What is kept:</strong> a line on the Activity page naming everyone who was on it, and the record of each waiver that was accepted online.</li>
      </ul>`}
      <form method="post" action="/admin/sessions/${s.id}/delete" class="form">
        <input type="hidden" name="csrf" value="${csrf}">
        ${total ? html`<p><label class="check"><input type="checkbox" name="confirm" value="1" required> <span>Yes, delete this date and ${total === 1 ? "its sign-up" : `its ${total} sign-ups`} for good.</span></label></p>` : ""}
        <p class="form-end"><button class="button" type="submit">Delete${total ? " for good" : ""}</button> <a class="button quiet" href="/admin/sessions/${s.id}">Keep it</a></p>
      </form>`;
  return layout(env, { title: "Delete a date", body, hidden: true, admin: true });
}

export function printPage(env, { session }) {
  const s = session;
  const body = html`      <p class="admin-nav"><a href="/admin/sessions/${s.id}">Back</a> Use your browser&rsquo;s Print command to print this page.</p>
      <h1 class="title">Sign-in: ${longDate(s.date)}</h1>
      <p>${timeRange(s.start_time, s.end_time)} · ${s.title}${s.place ? html` · ${s.place}` : ""}</p>
      ${s.slots.map((x) => html`
      <h2>${x.name} <span class="count">${x.people.length}</span></h2>
      <table class="fin-table sheet">
        <thead><tr><th>Here</th><th>Name</th><th>Phone</th><th>Emergency contact</th><th>Waiver</th></tr></thead>
        <tbody>
          ${x.people.map((p) => html`<tr><td class="box"></td><td>${p.first_name} ${p.last_name}</td><td>${p.phone}</td><td>${[p.emergency_name, p.emergency_phone].filter(Boolean).join(", ")}</td><td>${p.waiver_method === "online" ? "Online" : p.waiver_method === "paper" ? "Paper" : "NEEDED"}</td></tr>`)}
          ${[1, 2, 3].map(() => html`<tr><td class="box"></td><td>&nbsp;</td><td></td><td></td><td></td></tr>`)}
        </tbody>
      </table>`)}
      <p class="note">This sheet has private details. Keep it with you and shred it afterwards.</p>`;
  return layout(env, { title: "Sign-in sheet", body, wide: true, hidden: true, admin: true });
}

export function logPage(env, { rows, csrf }) {
  const body = html`${adminNav(csrf)}
      <h1 class="title">Activity</h1>
      <p>The latest ${rows.length} things that happened, newest first.</p>
      <table class="fin-table stack">
        <thead><tr><th>When</th><th>Who</th><th>What</th></tr></thead>
        <tbody>${rows.map((r) => html`<tr><td class="date">${stamp(env.TIMEZONE, r.at)}</td><td data-label="Who">${r.actor}</td><td data-label="What">${r.action}${r.detail ? html`: ${r.detail}` : ""}</td></tr>`)}</tbody>
      </table>`;
  return layout(env, { title: "Activity", body, wide: true, hidden: true, admin: true });
}
