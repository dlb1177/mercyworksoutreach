#!/usr/bin/env node
// Try the sign-up on this computer, with made-up dates and nothing installed.
//
//     node tools/signup/dev.mjs
//
// Then open http://localhost:8788 (the administrator password is printed below).
// It uses a throwaway database in memory: everything typed is gone when it stops.
// The site's own files (style sheet, logo, fonts) are served from this folder on port 8787.

import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, extname, normalize } from "node:path";
import worker from "./src/worker.js";
import { makeD1 } from "./test/d1.mjs";
import { addDays, wallClock } from "./src/lib.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".pdf": "application/pdf" };
const env = { DB: makeD1(), SITE: "http://localhost:8787", ORIGIN: "http://localhost:8788", TIMEZONE: "America/Chicago", ADMIN_PASSWORD: "local-preview-only" };

// A few made-up dates so there is something to look at.
const today = wallClock(env.TIMEZONE).date;
const db = env.DB.sqlite;
[[6, "Saturday morning outreach", [["Volunteer", 10]]], [13, "Saturday morning outreach", [["Volunteer", 10], ["Driver", 2]]], [20, "Saturday morning outreach", [["Volunteer", 2]]]].forEach(([days, title, slots], i) => {
  db.prepare("INSERT INTO sessions (date, start_time, end_time, title, place, details, created_at, updated_at) VALUES (?, '07:00', '10:00', ?, 'Made-up meeting place', 'Made-up details: dress for the weather.', ?, ?)").run(addDays(today, days), title, today, today);
  slots.forEach(([name, cap], j) => db.prepare("INSERT INTO slots (session_id, name, capacity, position) VALUES (?, ?, ?, ?)").run(i + 1, name, cap, j));
});
[["Ana", "Example", 1, 1], ["Ben", "Sample", 1, 1], ["Cy", "Madeup", 0, 1], ["Dee", "Example", 1, 4], ["Eli", "Sample", 1, 4]].forEach(([first, last, show, slot], i) => {
  db.prepare("INSERT INTO registrations (token, first_name, last_name, email, phone, show_name, source, waiver_method, created_at) VALUES (?, ?, ?, ?, '612-555-0100', ?, 'admin', 'none', ?)").run("preview-token-000000000" + i, first, last, first.toLowerCase() + "@example.test", show, new Date().toISOString());
  db.prepare("INSERT INTO signups (registration_id, slot_id, created_at) VALUES (?, ?, ?)").run(i + 1, slot, new Date().toISOString());
});

http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const headers = new Headers(Object.entries(req.headers).filter(([, v]) => typeof v === "string"));
  headers.set("CF-Connecting-IP", "127.0.0.1");
  const r = await worker.fetch(new Request("http://localhost:8788" + req.url, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), env, { waitUntil() {} });
  const out = {};
  r.headers.forEach((v, k) => { out[k] = k === "set-cookie" ? v.replace("; Secure", "") : v; });   // plain http here
  res.writeHead(r.status, out);
  res.end(Buffer.from(await r.arrayBuffer()));
}).listen(8788);

http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (path.endsWith("/")) path += "index.html";
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { "Content-Type": TYPES[extname(path)] || "application/octet-stream", "Access-Control-Allow-Origin": "*" });
    res.end(body);
  } catch { res.writeHead(404); res.end("Not found"); }
}).listen(8787);

console.log("Sign-up:        http://localhost:8788\nAdministrator:  http://localhost:8788/admin   password: " + env.ADMIN_PASSWORD + "\nThe site:       http://localhost:8787\nStop with Ctrl+C.");
