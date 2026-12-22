#!/usr/bin/env node
// Make the waiver page and the signable PDF from the one source, src/waiver.js.
//
//     node tools/signup/make-waiver.mjs
//
// It writes  volunteer/waiver/index.html                   (never edit that page by hand)
//      and   documents/volunteer/volunteer-waiver.pdf      (to print and sign)
//
// The PDF is printed by a Chromium browser. The path below is where Playwright put one
// on Dylan's Mac; set the CHROME environment variable to use another. With no browser
// the page is still written and the PDF is left as it was, with a warning.
// After a change to the waiver, also deploy the sign-up so all three copies agree.

import { writeFileSync, mkdirSync, mkdtempSync, existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir, homedir } from "node:os";
import { join, dirname } from "node:path";
import { html, raw } from "./src/lib.js";
import { waiverBlocks, waiverSections } from "./src/pages.js";
import { WAIVER } from "./src/waiver.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PAGE = join(ROOT, "volunteer/waiver/index.html");
const PDF = join(ROOT, "documents/volunteer/volunteer-waiver.pdf");
const CHROME = process.env.CHROME || join(homedir(), "Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64/chrome-headless-shell");

const versionLine = (w) => `Version ${w.version}${w.status ? " · " + w.status : ""}`;

// ---------- The page on the site ----------

export function waiverPage(w = WAIVER) {
  return "<!DOCTYPE html>\n" + html`<!-- Made by tools/signup/make-waiver.mjs from tools/signup/src/waiver.js. Do not edit by hand. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${w.shortName} — Mercy Works Outreach</title>
  <meta name="description" content="The waiver every Mercy Works Outreach volunteer agrees to, in full, with a copy to print and sign.">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta name="theme-color" content="#2A5599">
  <meta property="og:title" content="${w.shortName} — Mercy Works Outreach">
  <meta property="og:image" content="https://mercyworksoutreach.org/open-graph-share-image-1200x630.png">
  <link rel="stylesheet" href="../../style.css">
</head>
<body>
  <div class="page">

    <header class="masthead">
      <p class="logo"><a href="../../"><img src="../../logo.svg" alt="Mercy Works Outreach" width="230" height="217"></a></p>
      <p class="tagline">Called to Love. Sent to Serve.</p>
      <nav aria-label="Site">
        <a href="../../">Home</a>
        <a href="../../volunteer/" aria-current="true">Volunteer</a>
        <a href="../../records/">Records</a>
        <a href="../../support/" class="support">Support</a>
      </nav>
    </header>

    <main>
      <h1 class="title">${w.shortName}</h1>
      <p class="waiver-name">${w.name}</p>
      <p>Everyone who takes part in an outreach agrees to this waiver. Adults accept it online when they sign up, or sign a paper copy. Anyone under 18 also needs the consent of a parent or guardian, which is Part 2 and is always signed on paper.</p>
      <p class="waiver-get"><a class="button" href="../../documents/volunteer/volunteer-waiver.pdf" target="_blank" rel="noopener">Download Signable Waiver</a></p>
      <p class="note">A PDF to print and sign, with both parts. ${versionLine(w)}.</p>

      <div class="waiver">
        <h2>Part 1: Volunteer Disclaimer &amp; Electronic Waiver</h2>
        <p>${w.intro}</p>
        ${waiverSections(w)}
        <p>${w.accept}</p>
        <p class="note">Online, a volunteer ticks a required box beside the words of section ${w.sections.length + 1}. On the paper copy, the volunteer signs instead.</p>

        <h2>Part 2: ${w.minorTitle}</h2>
        <p>${w.minorIntro}</p>
        ${waiverBlocks(w.minorBlocks)}
        <p class="note">The signable waiver has the lines for the names, signatures and dates this part asks for.</p>
      </div>

      <p class="note">Questions about this waiver? Write to <a href="mailto:info@mercyworksoutreach.org">info@mercyworksoutreach.org</a>.</p>
    </main>

  </div>

  <footer class="site-footer">
    <p class="org">Mercy Works Outreach</p>
    <p>A Minnesota nonprofit corporation and <span class="nowrap">501(c)(3) public charity</span> &middot; EIN 43-3046884</p>
    <p>323 Washington Ave N, Ste 200, Minneapolis, MN 55401</p>
    <p class="contact"><a href="../../contact/">Contact</a></p>
    <p>&copy; 2026 Mercy Works Outreach</p>
  </footer>
</body>
</html>
`;
}

// ---------- The paper copy ----------

const blank = (label, wide = false) => html`<div class="blank${wide ? " wide" : ""}"><span class="line"></span><span class="label">${label}</span></div>`;

export function waiverPrintHtml(w = WAIVER) {
  const font = (f) => pathToFileURL(join(ROOT, "fonts", f)).href;
  const css = `
@font-face { font-family: "EB Garamond"; src: url("${font("EBGaramond-Medium.ttf")}"); font-weight: 500; }
@font-face { font-family: "EB Garamond"; src: url("${font("EBGaramond-Regular.ttf")}"); font-weight: 400; }
@font-face { font-family: "Source Sans 3"; src: url("${font("SourceSans3-Regular.ttf")}"); font-weight: 400; }
@font-face { font-family: "Source Sans 3"; src: url("${font("SourceSans3-SemiBold.ttf")}"); font-weight: 600; }
@page { size: 8.5in 11in; margin: 0.7in 0.8in 0.8in; @bottom-center { content: "Mercy Works Outreach · ${w.shortName} · version ${w.version} · page " counter(page) " of " counter(pages); font: 8pt "Source Sans 3", sans-serif; color: #5B6472; } }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font: 10pt/1.42 "Source Sans 3", sans-serif; color: #1F2430; }
header { display: flex; align-items: center; gap: 16pt; padding-bottom: 10pt; border-bottom: 1pt solid #7FA3D6; margin-bottom: 12pt; }
header img { width: 58pt; height: auto; }
h1 { margin: 0; font: 500 19pt/1.15 "EB Garamond", serif; color: #1D3F75; }
.sub { margin: 3pt 0 0; font-size: 9pt; color: #5B6472; }
h2 { margin: 16pt 0 6pt; font: 500 15pt/1.2 "EB Garamond", serif; color: #1D3F75; }
h3 { margin: 11pt 0 3pt; font: 600 10pt/1.3 "Source Sans 3", sans-serif; color: #1D3F75; break-after: avoid; }
p { margin: 0 0 6pt; }
ul { margin: 0 0 6pt; padding-left: 15pt; }
li { margin: 0 0 2pt; }
strong { font-weight: 600; }
.sign { break-inside: avoid; margin-top: 12pt; padding: 10pt 12pt 2pt; background: #EEF3F9; border-radius: 4pt; }
.blanks { display: flex; flex-wrap: wrap; gap: 0 18pt; }
.blank { flex: 1 1 40%; margin: 0 0 9pt; }
.blank.wide { flex-basis: 100%; }
.blank .line { display: block; height: 22pt; border-bottom: 0.75pt solid #1F2430; }
.blank .label { display: block; margin-top: 2pt; font-size: 7.5pt; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #5B6472; }
.part2 { break-before: page; }
.small { margin-top: 10pt; font-size: 8.5pt; color: #5B6472; }
`;
  return "<!DOCTYPE html>\n" + html`<html lang="en"><head><meta charset="utf-8"><title>Mercy Works Outreach: ${w.shortName} (version ${w.version})</title><style>${raw(css)}</style></head>
<body>
  <header>
    <img src="${pathToFileURL(join(ROOT, "logo.svg")).href}" alt="Mercy Works Outreach">
    <div>
      <h1>${w.name}</h1>
      <p class="sub">Mercy Works Outreach · Minneapolis, Minnesota · ${versionLine(w)}</p>
    </div>
  </header>

  <h2>Part 1: Volunteer Disclaimer &amp; Waiver</h2>
  <p>Please read this agreement in full before signing it.</p>
  ${waiverSections(w, { paper: true })}
  <p>${w.paperAccept}</p>
  <div class="sign">
    <div class="blanks">
      ${blank("Printed full name")}${blank("Service date(s)")}
      ${blank("Signature")}${blank("Date signed")}
      ${blank("Phone")}${blank("Email")}
      ${blank("Emergency contact (name)")}${blank("Emergency contact phone")}
    </div>
  </div>

  <div class="part2">
    <h2>Part 2: ${w.minorTitle}</h2>
    <p>${w.minorIntro}</p>
    ${waiverBlocks(w.minorBlocks)}
    <div class="sign">
      <div class="blanks">
        ${w.minorFields.map((row) => row.map((label) => blank(label, row.length === 1)))}
      </div>
    </div>
    <p class="small">Give the signed waiver to an outreach leader before taking part, or send a clear photo or scan of every page to info@mercyworksoutreach.org.</p>
  </div>
</body></html>
`;
}

// ---------- Run ----------

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync(dirname(PAGE), { recursive: true });
  writeFileSync(PAGE, waiverPage());
  console.log("wrote volunteer/waiver/index.html");
  if (!existsSync(CHROME)) {
    console.log("WARNING: no Chromium browser at " + CHROME + ", so the PDF was NOT remade. Set CHROME and run again.");
    process.exit(1);
  }
  const work = mkdtempSync(join(tmpdir(), "waiver-"));
  writeFileSync(join(work, "waiver.html"), waiverPrintHtml());
  execFileSync(CHROME, ["--headless", "--no-pdf-header-footer", `--print-to-pdf=${join(work, "waiver.pdf")}`, pathToFileURL(join(work, "waiver.html")).href], { stdio: "pipe" });
  mkdirSync(dirname(PDF), { recursive: true });
  writeFileSync(PDF, readFileSync(join(work, "waiver.pdf")));
  console.log("wrote documents/volunteer/volunteer-waiver.pdf");
  console.log("Now look at both, run the tests, and deploy the sign-up so its copy matches.");
}
