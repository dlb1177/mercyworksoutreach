# Mercy Works Outreach — Project Context

Read this before making any change to this repo. It is written so that a session that can see only the repo can pick the work up: what the organization is, how the site and the books are built, what has been decided and why, what must never be done, and what is still open.

> **This file is public.** The repo is public (GitHub Pages on a free account requires it), so this file is readable by anyone, including at `mercyworksoutreach.org/context.md`. Never put anything private here: no personal phone numbers, home addresses, personal email addresses or bank details, and nothing about other people that they have not agreed to publish.

**Contents:** 0. Start here · 1. The organization · 2. The five tenets · 3. The website · 4. Publishing documents and redaction · 5. The books · 6. Zeffy (online gifts) · 7. Hosting and deploy · 8. Never do · 9. In progress and undecided · 10. Volunteer sign-up and waiver

---

## 0. Start here

**Who you are working for.** Dylan Brown, CPA, is the founder, a director, and the secretary and treasurer. He is an accountant, not a web developer: explain things in plain words, say what you decided and why, and flag anything he should check. JM is the co-founder and president; where his wording for the site differs from Dylan's, his takes priority.

**How Dylan works.** He sends short requests, usually one change at a time, and expects each to be finished, committed and pushed. He hands over documents and expects them to be read for private details and redacted before anything is published, without being asked each time. He would rather be told about a problem than have it quietly worked around. If a document he calls "signed" is not signed, do not publish it; say so.

**What is in this repo and what is not.** Everything the public site serves is here. These folders exist only on Dylan's Mac, are git-ignored, and are **not visible to a session that sees only the repo**:

| Folder | What it holds | What that means without it |
|---|---|---|
| `Books/` | Private accounting records: original bank statements and receipts, donor acknowledgment letters, and the donor record and Zeffy files kept up to Nov 21, 2026 (now an archive; section 6) | The donor-name check only warns. Nothing else needs it: online gifts are entered from Zeffy without it. |
| `Formation_Docs/` | Unredacted originals of every published document, the ledger spec PDF | Published copies are the only copies you can see. Never try to "restore" redacted text. |
| `Document_Inbox/` | Where Dylan drops documents to be added | Documents will reach you some other way, usually attached to his message. |
| `MercyWorksOutreach_BrandKit/` | The brand kit | Its rules are written out in section 3; the logo, icons and fonts are already in the repo. |

**First commands** (all from the repo root; Python 3 standard library only, nothing to install):
```
python3 -m unittest tools/test_ledger.py tools/test_zeffy.py    31 tests, should all pass
python3 tools/ledger.py check                                    should print "check passed"
python3 tools/ledger.py summary                                  the books at a glance
node --test tools/signup/test/signup.test.mjs                    26 tests of the volunteer sign-up (needs Node 22.5 or later)
```
Without `Books/`, `check` also prints one warning that donor names could not be checked against opt-ins. That is expected.

**Where the work is done.** Dylan works in two ways, and either may be the session reading this:
- **Claude Code on his Mac** (from VS Code or the terminal), in `~/_Projects/mercy`. It sees the private folders above directly. **Pull before you start** (`git pull --ff-only origin main`): the daily Zeffy sync and cloud sessions push to `main` without touching the Mac, so the Mac copy is often behind. It was last brought level on Nov 28, 2026.
- **A cloud session** attached to the repo on GitHub, which commits and pushes for him. It reaches the Mac folder only while the Claude desktop app is open there.
GitHub is the working copy of the site (his decision, Nov 23, 2026). Private records stay on the Mac and are not backed up by GitHub.

**Scheduled tasks** in his Claude account (managed at claude.ai, not visible from a local session):
- **"Mercy Works: daily Zeffy sync"**, 3:56 PM Central every day, in the cloud. It enters new online gifts and pushes to `main` by itself (section 6). Running.
- **"Mercy Works: IRS 1023-EZ watch"**, 4:47 PM Central, reads the IRS Tax Exempt Organization Search and the IRS processing-date page and reports only when something changes. **Paused** (turned off Nov 24, 2026, after its first run; the organization was not on the IRS search then). **No longer needed:** the determination letter arrived Dec 22, 2026, so it can be deleted.

**After every change:** update this file if a fact, rule or status changed; commit with a short, clear message; push to `main`. GitHub Pages deploys by itself (section 7).

---

## 1. The organization

- **Name:** Mercy Works Outreach (decided Nov 18, 2026). It replaces the earlier working name "Face of Jesus Ministry."
- **What it is:** an independent, volunteer-run ministry rooted in the Catholic faith, serving people experiencing homelessness in the Twin Cities (Minneapolis, Minnesota and the surrounding area).
- **Legal form:** a Minnesota nonprofit corporation, incorporated Nov 18, 2026 (file number 1691131200023). Dylan Brown CPA LLC was the sole incorporator.
- **Public address and EIN (in the footer of every page):** 323 Washington Ave N, Ste 200, Minneapolis, MN 55401 (the registered office). EIN 43-3046884.
- **Public contact:** info@mercyworksoutreach.org. It is handled by Cloudflare Email Routing and forwarded to the directors; the forwarding addresses are not recorded here. There is **no phone number**: the ministry is volunteer-run, and email and mail go to a shared office rather than to one person.
- **Bank:** one checking account at Sunrise Banks, opened Nov 20, 2026. Online gifts are taken through Zeffy (section 6).

### Purpose (bylaws Section 1.3, summarized)
The main work is giving out food, clothing, blankets and hygiene items to people in need. Volunteers also offer prayer, Bibles and devotional materials to anyone who wants them. The bylaws word the purpose a little more broadly than today's work, to leave room to grow later.

### How an outreach morning runs (from the Nov 19 minutes)
Volunteers attend 7:00 a.m. Mass with the Missionaries of Charity at their convent, then drive out to give out supplies, finishing by about 10:00 a.m. The work began in August 2025, before the organization existed.

### Governance
- **Directors (since Nov 19, 2026):** JM, Dylan Brown and Amara Miller. Bylaws: 3 to 7 directors, staggered two-year terms, a majority not related to each other.
- **Officers (elected Nov 19, 2026):** JM, president; Dylan Brown, secretary and treasurer. One person may be both secretary and treasurer, but the president cannot be the treasurer.
- **Money safeguards**, adopted as board policy in the written action authorizing the bank account (Nov 19, 2026): any payment over $500 needs both signers; no one approves a payment to themselves, a relative or their own business; the president reviews and initials the bank statement each month; any director may see the records.
- **Bylaws adopted Dec 22, 2026,** by a unanimous written action of all three directors under bylaws Section 4.8 and Minn. Stat. § 317A.239, signed through Adobe Acrobat Sign (JM Dec 14, Dylan Brown Dec 14, Amara Miller Dec 22; effective on the last signature). Before signing, at JM's request, two sentences were reworded for plain English (4.4 Notice: what attending a meeting means for notice; 9.3 Gifts: gifts for a specific purpose). **The conflict-of-interest policy is part of the bylaws:** Section 7.1 makes Sections 7.2 to 7.5 the written policy (Minn. Stat. § 317A.255), effective on adoption, with no separate document. Section 7.1 also asks each director and officer to disclose possible conflicts on taking office and at each annual meeting, recorded in the minutes.

### Formation status (as of Dec 22, 2026)
| # | Step | Status |
|---|------|--------|
| 1 | Choose a name | ✅ Done |
| 2 | File Articles of Incorporation with the MN Secretary of State ($90) | ✅ Filed Nov 18, 2026 |
| 3 | Get an EIN from the IRS | ✅ Assigned Nov 18, 2026 |
| 4 | Choose the board of directors | ✅ Done: three initial directors |
| 5 | Incorporator's written action electing the board | ✅ Signed by the incorporator and all three directors Nov 19, 2026; published |
| 6 | Organize the board: adopt bylaws and a conflict-of-interest policy, elect officers, approve a bank account | ✅ Done. An introductory meeting was held Nov 19, 2026 (no votes); officers were elected and the bank account authorized by written actions the same day. The bylaws, which include the conflict-of-interest policy (Section 7.1), were adopted by unanimous written action effective Dec 22, 2026; published |
| 7 | Open a bank account | ✅ Opened at Sunrise Banks Nov 20, 2026, with a $100.00 deposit |
| 8 | Apply for 501(c)(3) recognition on IRS Form 1023-EZ ($275) | ✅ Filed Nov 19, 2026. ✅ **Approved:** IRS determination letter (Letter 947) dated Dec 8, 2026, received Dec 22, 2026: exempt under 501(c)(3) effective Nov 18, 2026; public charity under 170(b)(1)(A)(vi); contributions deductible; Form 990-series filing required; no addendum. Published on Tax Documents |
| 9 | Minnesota Attorney General, and Minnesota sales tax exemption | Attorney General: ✅ the Charitable Organization Exemption Form (used in place of registration while yearly contributions stay under $25,000) was emailed Nov 21, 2026 with a financial statement. The organization must tell the Attorney General if it stops qualifying. **Sales tax exemption:** ⏳ Form ST16 (charitable organization) mailed to the Minnesota Department of Revenue Dec 22, 2026; approval takes up to 60 days. Once approved, give vendors Form ST3. Purchases a director makes and is paid back for stay taxable even then |
| 10 | Get insurance quotes | ⏳ Not yet |

Update this table whenever a step is completed.

### The tax-status rule
**The IRS determination letter has arrived** (dated Dec 8, 2026; Dylan gave it on Dec 22, 2026). The site may now say that Mercy Works Outreach is a 501(c)(3) public charity, exempt from federal income tax, and that gifts are tax-deductible "to the extent the law allows". Say only what the letter says: exempt under section 501(c)(3), **effective November 18, 2026** (the day of incorporation, so every gift in the books is covered), a public charity under section 170(b)(1)(A)(vi), contributions deductible under section 170. Never call it a private foundation, never say a gift made before Nov 18, 2026 is deductible, and never promise a donor a particular tax result. "Incorporated" and "Minnesota nonprofit corporation" stay accurate. The Minnesota "exemption" form is about charity registration, not taxes; never let that word be read as tax-exempt status.

---

## 2. The five core tenets (in Dylan's words, lightly condensed)

In priority order, most important first. The site lists them in this order. The rules for the site and the books follow from them.

1. **Fearless without being careless.** Never let fear get in the way of serving people directly. Approach every person the way Jesus would: get down to their level, don't be afraid to touch them or talk with them closely, and treat them with dignity, one to one, like a member of your own family. Always stay aware of your surroundings and put safety first.
2. **Focused on the core mission.** Do exactly what Section 1.3 of the bylaws says and nothing more. Expand only if every corner of Minneapolis and the surrounding area has been served as fully as possible, which is unlikely.
3. **Highly efficient.** No money goes to fundraising, advertising or administration beyond the essentials. Choose simple systems over complex ones. Learn from the Missionaries of Charity's careful use of resources.
4. **100% volunteer-run.** Zero payroll, ever. The limit keeps the ministry small and personal.
5. **Radical transparency.** Outsiders can see the formation documents, the minutes, and every single transaction, down to the penny. That is far more than nonprofits must disclose.

**Design inspiration:** Warren Buffett's Berkshire Hathaway website: no frills, text first, with links to every past document. Take that model with a slightly updated design.

---

## 3. The website

### Rules
- **Plain HTML and CSS only.** No frameworks, no build step, no npm, no static-site generator. Every page is a hand-editable `.html` file. Why: tenet 3, simple over complex. **One exception:** `tools/ledger.py` writes the pages under `financials/` and `inventory/`, and that output is committed, so GitHub Pages still serves plain static files. Never edit those generated pages by hand (each says so in a comment at the top). **A second exception, at Dylan's request (Nov 28, 2026):** the volunteer waiver page is written by `tools/signup/make-waiver.mjs`, and the volunteer sign-up is a small program that runs at Cloudflare (section 10).
- **No JavaScript in the browser** unless a feature truly cannot work without it. There is none today, on the site or on the sign-up: the sign-up's program runs on Cloudflare's side and sends visitors plain HTML with links and ordinary forms. The General Ledger can be sorted and filtered with HTML and CSS alone (section 5), so it did not need any.
- **No tracking, analytics, cookies, ads, pop-ups, or third-party scripts, fonts or embeds.** A plain link to another site is fine. This is why the fonts are self-hosted and the map is a static image. **One exception, at Dylan's request (Nov 21 and 23, 2026):** Zeffy's giving forms and progress bars are shown in frames on the Support page (see Support below), so that page, and only that page, loads content from zeffy.com for every visitor. They are plain frames: no script of Zeffy's runs in our own pages.
- **Free hosting only:** GitHub Pages for the site, and Cloudflare for the volunteer sign-up (section 10). No paid services, **with one exception Dylan approved on Nov 28, 2026: Cloudflare's Workers Paid plan, $5 a month,** so the sign-up can email volunteers a confirmation and a reminder. Nothing else paid without his say-so.
- **Honest copy:** short, factual, warm. No marketing language and nothing that is not true yet.
- **Accessible and fast:** semantic HTML, good contrast, works on phones, light-only (no dark mode). Check a change at a desktop width and at about 390 px.

### Brand (brand kit v1, November 2026)
- **Logo:** the "I Thirst" cup with a drop of water. `/logo.svg` is the stacked full-color version. At least 150 px wide with clear space; never recolor, stretch or add effects.
- **Colors:** Mercy Blue `#2A5599` (logo, links), Deep Blue `#1D3F75` (headings, hover), Water Blue `#7FA3D6` (thin rules and accents only, never text), Slate `#5B6472` (secondary text), Mist `#EEF3F9` (light panels), White (most of every page). They are CSS variables at the top of `style.css`.
- **Type:** EB Garamond Medium for headings; EB Garamond Regular for the tagline, the vision statement, the prayer and titles on the board page; Source Sans 3 Regular for body and SemiBold for small uppercase labels. Served from `/fonts` with their licenses. **Never load fonts from Google Fonts.**
- **One plain 6 px band of Mercy Blue across the top of every page.** Keep it a single solid band. JM suggested a border like the blue and white stripes of the Missionaries of Charity saris; it was not built because that three-stripe border is their registered trademark and this ministry is not affiliated with them. Revisit only with their written permission.
- **Mother Teresa:** never pair the logo with her name or image, and never use her image. At Dylan's direction the home page's Inspiration section names the Missionaries of Charity and "St. Teresa of Calcutta" (JM's preferred form; spelled Teresa, not Theresa) and quotes one of her prayers, opening with "Mercy Works Outreach is not affiliated with the Missionaries of Charity." Keep that sentence, and keep her name out of the masthead, footer and logo lockups.

### Pages
```
/index.html                 Home
/volunteer/index.html       Volunteer: what an outreach morning is, the sign-up button, the waiver, the form
/records/index.html         Records: the books and the governing documents (the Finance and Governance lists)
/contact/index.html         Contact, with contact/map.jpg
/support/index.html         Support
/board/index.html           Current Board Leadership           (opened from Records)
/board-actions/index.html   Board Actions and Meeting Minutes  (opened from Records)
/tax-documents/index.html   Tax Documents                      (opened from Records)
/financials/                Financial Ledger and the books     (opened from Records; generated, section 5)
/inventory/                 Inventory, with the inventory log  (opened from Records; generated, section 5)
/info/index.html, /links/index.html, /documents/index.html   Only forward those old addresses to /records/
/documents/                 Published PDFs: articles-of-incorporation.pdf, board-actions/, tax/, volunteer/
/volunteer/waiver/index.html   Volunteer Waiver, in full, with the button to the signable PDF   (opened from Volunteer; generated, section 10)
/impact/distribution-log.csv   One row per outreach (no page of its own yet; each outreach shows on the Inventory page beside the kits given out)
/style.css                  The one stylesheet shared by every page
/logo.svg, /fonts/, favicons, site.webmanifest, open-graph-share-image-1200x630.png
/tools/                     ledger.py, zeffy.py, their tests and fixtures, mac/ (helper scripts), and signup/ (section 10)
```
The volunteer sign-up itself is not a file in this list: it is served at `volunteer.mercyworksoutreach.org` by the program in `tools/signup/` once that is deployed (section 10).
**To add a page:** copy an existing one of the same kind (for a list page, `tax-documents/index.html`) and keep its `<head>`, masthead and footer exactly. Every page has the same masthead (logo, tagline, menu) and the same full-width Mist footer with the name, "A Minnesota nonprofit corporation and 501(c)(3) public charity · EIN 43-3046884" (since Dec 22, 2026; "501(c)(3) public charity" is in a `nowrap` span so it never breaks inside on a phone), the address, a link to the Contact page and the copyright line. The menu and footer are written in four places that must be kept the same: the hand-written pages, `tools/ledger.py` (`HEAD` and `FOOT`), `tools/signup/make-waiver.mjs`, and `tools/signup/src/pages.js` (the sign-up, which then has to be deployed).

**Menu on every page:** Home, Volunteer, Records, Support. "Support" is a solid blue pill to set it apart. The current page's item has `aria-current="page"`; on pages opened from Records the Records item has `aria-current="true"`, and on the waiver page and every page of the sign-up the Volunteer item has it (both kinds are underlined). **Contact is not in the menu: it is a link in the footer of every page.**

**How the menu came to be this (Dylan, Nov 28, 2026).** It was Home, Info, Contact, Support, with everything else on one "Info" page (called "Links" until Nov 20, 2026) in four sections. Once the sign-up existed he found that page cluttered and "Info" a poor word, and asked for a recommendation. He chose this: split Info by what people come to do, **Volunteer** and **Records**; move Contact to the footer so the menu stays at four items and fits a phone on one line; and stop listing things that do not exist yet. The ledger spec had once asked for a "Financials" menu item; the ledger is still reached from Records. The menu's size and spacing are reduced under 480 px and again under 350 px so the four items stay on one line; check both widths if an item is ever renamed.

**Tagline:** "Called to Love. Sent to Serve." under the logo on every page. JM proposed it as a trial, so it may change.

**Which links open in a new tab (Dylan, Nov 19, 2026):** links to documents (PDFs) and to other websites carry `target="_blank" rel="noopener"`. Links to other pages of this site, the menu, the logo and `mailto:` links stay in the same tab.

**Things that do not exist yet are not listed as rows.** Until Nov 28, 2026 each was a row of plain text marked "Coming", and half the Info page was such rows. Now the Volunteer page and the Records page each end with one small line, "Still to come", naming what is planned. When a thing exists, add its row and take it out of that line. Never a dead link. (The Tax Documents page still has one "Coming" row, Annual Tax Returns; he was not asked about it.)

#### Home
- Opens with one statement, centered in a Mist panel like the prayer: "Mercy Works Outreach is an independent, volunteer-run ministry rooted in the Catholic faith, serving people experiencing homelessness in the Twin Cities. We provide food, clothing, blankets, and hygiene items, free of charge, to one person at a time."
- Say **"Catholic," not "Christian."** In lists of what is given, **food comes first**. (The Articles say "Christian faith"; that is the legal text and stays as filed.)
- "What we do" carries JM's vision as a pull-quote: the ministry is not seeking to solve homelessness; it dignifies each person by name, with a momentary break from hunger, thirst and cold, and from despair, invisibility and hopelessness.
- "What we hold to" lists the five tenets with JM's edits. Tenet 2 links to the Articles of Incorporation. Tenet 3 says administration is limited to "the essentials, such as the fees the law requires, insurance and the small cost of this website" (JM asked how insurance and web fees fit "only the fees the law requires"). Tenet 5 links "every transaction, down to the penny" to `/financials/`. Tenet 1 no longer has a sentence about fear and safety; JM removed it (see section 9).
- "Inspiration" explains the cup (John 19:28, Matthew 25:35), the not-affiliated statement, and the prayer.
- The city is not repeated under the logo; the address is in the footer. The home page does not show the formation checklist.

#### Volunteer
Added Nov 28, 2026. A short, deliberately general paragraph ("Volunteers go out together to bring food and supplies to our neighbors on the street. There is nothing to bring and no experience is needed. Each date on the schedule says when and where to meet."). **Keep it general: no times, no Mass, no list of items, no place.** The first version gave those, and Dylan had them taken out the same day because the format may change (an afternoon, or no Mass first); what a particular date involves belongs on that date in the sign-up. Then a button, "See dates and sign up", to the organization's own sign-up at `https://volunteer.mercyworksoutreach.org/` (same tab: it is the organization's own site; section 10); then three rows: See or Cancel Your Dates (the sign-up's look-up by email), Volunteer Waiver (the page at `/volunteer/waiver/`, marked "Working draft" until the board adopts it), and Distribution Log Form (a fillable PDF, section 5). Two small notes: who must agree to the waiver, and "Still to come" (an orientation video, and a page on what a volunteer day looks like). 

Until Nov 28, 2026 the sign-up and schedule links went to a legacy SignUpGenius page that predated the organization, with a note saying its volunteers were not affiliated. Dylan asked for both to be taken off the site that day. **Do not link to SignUpGenius again.**

#### Records
The old Info page without its volunteer and impact sections (Nov 28, 2026). A visible heading and one sentence ("The books and the governing documents of Mercy Works Outreach, open to anyone."), then two sections. (A "New and still forming" notice, an inline SVG warning triangle in Mercy Blue, sat under the sentence until Dec 22, 2026; Dylan had it removed because the organization now has a good amount of data and history. Do not add it back.)
1. **Finance:** Financial Ledger, Inventory, Tax Documents.
2. **Governance** (called "Documents" until Nov 20, 2026): Articles of Incorporation, Bylaws (added Dec 22, 2026), Current Board Leadership, Board Actions and Meeting Minutes. Names only, no descriptions.
Then one line, "Still to come": impact updates and newsletters, quarterly financial reports, guiding principles and organization policies. The Impact section will come back as its own section when there is a first update to show.

#### Contact
Reached from the footer of every page, not from the menu (Nov 28, 2026). Email and mailing address only, with a sentence that there is no phone number and that both go to a shared office. The map is a static image made once from OpenStreetMap tiles with a pin at the office, so no map service loads on the site. Keep the "© OpenStreetMap contributors" credit under it. Never embed Google Maps or any live map; the plain link to Google Maps is fine.

#### Support
Rebuilt on Nov 23, 2026. Dylan asked for the page to show Zeffy's embedded version of things, to show the two campaigns on his Zeffy page, to give people a way to that page, and to be a better page overall. It is a wide page (`page-wide`), like the financial pages. In order:
- **One opening paragraph:** run by volunteers, no salaries, nothing spent on fundraising or advertising, gifts taken through Zeffy with no fees, two campaigns.
- **Two campaign cards, side by side** (one under the other on a narrow screen), each closed to a small row until it is opened, in the order of the Zeffy page: "Give 1,000 Winter Care Kits" (he renamed it in Zeffy on Nov 23, 2026 from "Give 1,000 Winter Comfort Packages"; its address on Zeffy still has the old words and has not changed) and "Help Launch Mercy Works Outreach". Each card has, top to bottom: the campaign's banner (our own copy, in `support/`); the campaign's title exactly as it is on Zeffy; a short paragraph; **Zeffy's own progress bar** (`https://www.zeffy.com/embed/thermometer/<campaign>`); **Zeffy's own giving form** (`https://www.zeffy.com/embed/donation-form/<campaign>`); and a link that opens the campaign on Zeffy. The frame addresses come from each campaign's Share dialog in Zeffy ("Thermometer" and "Embedded form").
  - **Nothing about money raised or progress is typed into this page.** Dylan chose Zeffy's embedded progress bar over figures written by hand, so the page cannot go stale or disagree with Zeffy. An earlier version (the morning of Nov 23) rebuilt his banner as text with a hand-typed "10% there"; he preferred the embedded version and it was removed.
  - The winter kit card's paragraph is from his campaign description, including "Gifts to this campaign buy winter care kits." Under it, one small line links to the Inventory (the first 100 are packed) and to Donated Goods (what they cost). The launch card's paragraph says what gifts to it pay for, in the words of tenet 3.
  - **The banners.** `winter-kit-banner.jpg` is the banner Dylan made, from the file he sent, with the progress bar it then had taken off to match the one on Zeffy. `launch-banner.png` was redrawn from the brand kit's reversed logo to match the launch banner on Zeffy, because the original file was not at hand; replace it if he sends the original. Both carry their words in the `alt` text.
  - **Each card starts as one small row** (a small picture, the title, one line and a "Give" button) and opens to the full card when clicked or tapped; clicking again closes it. He asked for this on phones first (Nov 23, 2026) and then for every screen size, because he liked it better. It is done without a script: the row is a `<label>` for a hidden checkbox at the top of the card, and the style sheet shows the rest of the card (`.campaign-full`) only when the box is ticked. Both cards start closed. On a wide screen the two rows sit side by side and each card opens in its own column. The heading inside each card is kept for screen readers and hidden from view, since the row shows the title.
  - **Plain frames, no script.** Do not paste Zeffy's own embed code: it adds a script from zeffy.com to our page, which the no-JavaScript rule does not allow. Without it a form cannot resize itself, so each is a fixed 640 px tall (`.give-frame`) and scrolls inside; the progress bar is 120 px (`.campaign-meter`), the height Zeffy's code uses. All four frames have `loading="lazy"`.
  - **When a campaign is added, renamed, closed or replaced in Zeffy, change its card.** The session cannot open zeffy.com pages in a browser (a bot check stops it), so it reads campaigns through the Zeffy connector: titles, descriptions, goals, banner addresses and share links.
- **A button to the organization's page on Zeffy** (`https://www.zeffy.com/en-US/organizations/mercy-works-outreach`), in a new tab, with a line saying both campaigns are there, and a note that the progress bars and forms are Zeffy's and load from zeffy.com.
- **Two columns under that:** "Before You Give" (Zeffy may suggest a tip; tax status; every gift is in the public ledger by date and amount and a donor is named only if they ask; questions to the info@ address) and "Other Ways to Help" (volunteer, share, pray, in the words of his campaign description, and give goods, whose list is still to come). The Volunteer line links to the sign-up at `volunteer.mercyworksoutreach.org` (Dylan asked, Nov 28, 2026; it said to write to the info@ address before). It used to say "outreach night"; the outreaches on the schedule are mornings, so it now says "Join us on an outreach." There was a "For Our Donors" placeholder for a video here; Dylan said on Nov 23, 2026 that no video is planned for this page, and it was removed. Do not add it back. **The tax note follows the tax-status rule.** Until Dec 22, 2026 it said the IRS had not yet decided; since then it is headed "Your gift is tax-deductible" and says the IRS recognized the organization as a 501(c)(3) public charity effective Nov 18, 2026 (so every gift received is covered), deductible to the extent the law allows, with the EIN and a link to the letter on Tax Documents.

#### Current Board Leadership
Kept very basic: one sentence, then one list of the directors with no separate officers section. Each name is in the heading face (EB Garamond Medium, Deep Blue) with a title under it in the tagline's face (EB Garamond Regular, Slate): the officer's role, or "Director". Names and roles only.

#### Board Actions and Meeting Minutes
One row per written action or set of minutes, in date order with the **newest first** (Dylan asked, Nov 23, 2026; it was oldest first before; documents of the same date are listed with the later one first), each with the date of the meeting or the date the action took effect. Only signed documents are published. A document that is out for signature is listed by name without a link, marked "Pending signatures". Published: Unanimous Written Action: Adoption of Bylaws (Dec 22, 2026; it is the signature page of the bylaws, so the row links to the same file as the Bylaws row on Records, `documents/bylaws.pdf`). Dated Nov 19, 2026: Written Action of the Sole Incorporator; Unanimous Written Action: Election of Officers; Unanimous Written Action: Authorization of Bank Account. **The Minutes of the Introductory Meeting of the Initial Directors (Nov 19, 2026) were taken off the site on Dec 17, 2026 at Dylan's direction, with their file;** the signed original is kept privately. Minutes of later meetings are published as usual.

#### Tax Documents
One row per filing with the IRS or the State of Minnesota, and the IRS's answer, oldest first, with the date filed or issued. Published: Form 1023-EZ (filed Nov 19, 2026), the Minnesota Charitable Organization Exemption Form (filed Nov 21, 2026) and the IRS Determination Letter (issued Dec 8, 2026; added Dec 22, 2026, at `documents/tax/2026-12-08-irs-determination-letter.pdf`). Placeholder: Annual Tax Returns. The Minnesota form is not a tax filing; it is here because this is the one page for government filings, and the note under the list says so. A note for each document, in list order; the note on the letter gives its terms. Link each year's Form 990-N confirmation here once filed.

---

## 4. Publishing documents and redaction

- **Read every document for private details before publishing it.** Publish only a redacted copy; the original is never committed.
- **Only signed documents are published as executed.** Check the signature lines yourself. A file can be called "signed" and not be.
- **File names:** lowercase, hyphenated, `YYYY-MM-DD-short-title.pdf`, in `documents/board-actions/`, `documents/tax/` or `documents/volunteer/`. Receipts and statements have their own naming (section 5). The two governing documents are the exception and sit undated in `documents/`: `articles-of-incorporation.pdf` and `bylaws.pdf`. If the bylaws are ever amended, publish the signed amendment under `documents/board-actions/` and replace `bylaws.pdf` with the restated text only once it is signed.
- **A filing is published as one file showing what was actually sent,** in the order sent (for the Minnesota form: the cover email, the signed form with its signing record, and the financial statement).

### What to remove
| Kind of document | Remove | Keep |
|---|---|---|
| Any | Home addresses; personal email addresses; personal phone and fax numbers | The organization's own address, EIN and info@ address; names and titles of directors and officers |
| E-signature audit pages (Adobe Acrobat Sign) | Every signer's and sender's email address | Names, timestamps, the transaction id |
| Emails Dylan sent for the organization | His firm email address and the phone number in his signature (the site says the organization has no phone) | His name, title, firm name and license numbers |
| Receipts | The payer's name, address, email and phone; card numbers except the last 4; loyalty numbers | Vendor (including the vendor's own address and email), date, items, tax, total |
| Bank statements | Full account and routing numbers; donor names in deposit lines; home addresses | Last 4 of the account, dates, amounts, balances, the president's initials |
| Donor acknowledgment letters | Never published | |

**In anything about money, a director is never named.** See "No names" in section 5.

### How to redact
**Redaction must remove the content, not cover it.** A black box drawn over text leaves the text selectable underneath. The method used so far:
1. Flatten every page that needs a redaction to an image, with black boxes drawn over the private parts. Pages that need nothing are copied as they are.
2. Write the result as a fresh PDF, so the original's metadata and form data do not come along.
3. **A phone scan or photo carries hidden camera data even when nothing printed on it is private. Flatten it too.**
4. Verify, every time: extract the text of the result and confirm none of the removed values can be found; search the raw bytes for them as well; then open the result and look at every page.

The scripts that do this are in `tools/mac/` and **run only on macOS** (they use Apple's PDFKit through Swift): `redact.swift` (black out strings, or boxes with `rect:PAGE:X,Y,W,H` when text wraps across lines; `ALLOW_AT=1` when a vendor's or agency's email address must stay), `pages.swift` (render pages to PNG for a look), `join.swift` (join redacted PDFs or chosen pages into one). Each file's first lines say how to build and run it. **On another system, use whatever tool is available that truly removes content, and do the same four steps.** Do not use PDFKit to add form fields to a PDF: it leaves out the form dictionary that Adobe Reader needs.

### Already published, with what was removed
- **Form 1023-EZ:** the three directors' home street addresses and the contact phone and fax numbers.
- **The three written actions, the bylaws (Dec 22, 2026; page 10, the Adobe audit report, nine addresses) and the Minnesota form:** all email addresses on the signing records; on the Minnesota filing also Dylan's firm email and signature phone number.
- **Opening receipts and the donated-goods invoice:** the payer's name, address, phone and email.
- **Receipts for the gifts of goods of Nov 24 and Dec 3, 2026 (G2026-005 to -018):** taken off the site on Dec 17, 2026 at Dylan's direction, with their files. The originals are kept in `Books/`.
- **Cloudflare invoice of Nov 28, 2026 (receipt 2026-010):** the name, home address and email address under "Bill to" on page 1. Cloudflare's own address and email addresses stay.
- **Cloudflare invoice of Dec 28, 2026 (receipt 2026-031):** the same details on page 1, and the live "View invoice online" link, which opens the unredacted invoice at the payment company. Check for that link every month.
- The IRS EIN letter is **not** published (removed at Dylan's request); the EIN is in the footer instead.
- **IRS determination letter (Letter 947, Dec 8, 2026):** nothing removed. It shows the organization's office address "c/o" a director by name, which the table above keeps, and the IRS's own contact. The Xerox scan was rendered to a black-and-white image at 200 dpi and written as a fresh one-page PDF, so the scanner's metadata did not come along.

---

## 5. The books

Built Nov 20, 2026 from Dylan's "Ledger & Accounting Spec (for Claude Code)", then changed at his direction. Where the two differ, the decisions below win. The rules are also written at the top of `tools/ledger.py` and `tools/zeffy.py`.

**What it is.** A public ledger that is itself the organization's books. There is no accounting software. One general ledger file is the book of record, git history is the audit trail, and `tools/ledger.py` checks the numbers and writes the pages. This carries out tenet 5.

### Decisions, and why
- **Cash basis, calendar year, with one exception.** One checking account, one debit card; all cash deposited intact; no petty cash. **The exception (Dylan, Dec 11, 2026): a reimbursement owed to a director is recorded when the expense is incurred, not when the bank pays it back.** The expense row uses method `owed`; until it is repaid it is a payable that lowers the balance but not the cash in the bank, and the summary page says how much is owed. Dylan asked for this so the books show the cost of goods bought for the organization as soon as they are bought.
- **One cumulative general ledger** (`financials/general-ledger.csv`), every transaction since inception. Dylan does not want it broken into a file per year, as the spec first had it. The summary page still shows one year at a time.
- **The balance moves on every row.** It is all funds: cash in the bank plus online gifts Zeffy has not paid out. A bill a donor paid directly raises it and the matching expense lowers it again. (The spec first had such rows leave the balance unchanged; Dylan asked for this instead, knowing the balance is then not the bank balance mid-pair.) "Cash in the bank" on the page is worked out from the `bank` rows alone.
- **Ids are permanent and rows stay in date order.** A row gets the next unused number for its year when it is entered (`2026-008`) and keeps it forever; ids are never reused. A row entered late goes in at its date, so ids do not always run in order down the file, and the balances after it are worked out again. Why: gifts and bank rows arrive at different times, and renumbering would break receipt file names and references.
- **No names in the public books (Dylan, Nov 20, 2026).** A gift from a director is shown as "Donor". Any other mention of a director or officer, such as a payment to one, is "Director". Other donors are "Individual donor", "Foundation", "Church" or "Government" unless they have asked to be named (`public_name_ok = yes` in the private donor record). The script fails if a director's name appears in a public CSV or page, and receipts are redacted to match.
- **What is given out is described in general terms (Dylan, Dec 17, 2026).** In public files, goods bought or given for an outreach that are not stock are described as "Outreach supplies", not item by item, and their itemized receipts are kept in `Books/`, not published. Amounts, dates and quantities stay exact. The mission statement and the site's description of the work are unchanged. For a purchase with the organization's own money, the row says "Outreach supplies" with its exact amount and date, the category says what was bought, and `receipt` is `Books`: the itemized receipt is kept in `Books/` and not published. `check` allows that only on a spending row whose description starts "Outreach supplies"; the General Ledger page shows "On file" for it.
- **Goods are not cash.** Donated goods stay out of the general ledger, in the gift log, valued when given (for new goods, the price the donor paid before sales tax). Goods someone bought personally and then handed over are a gift of goods on the handover date, not a paid-directly pair. Donated goods count with cash toward the Form 990-N and Attorney General warnings (Claude's reading of those rules; Dylan has not confirmed it).
- **A inventory log, built like the money ledger.** Everything received traces to a gift-log line or a ledger purchase; everything given out traces to an outreach in the distribution log. Counted in units, from a short fixed item list. Never publish where stock is kept or who received what.
- **The $395.90 of formation fees** a director paid before the bank account existed is recorded as contributions (paid directly), not as reimbursements.
- **Salaries and fundraising** are both shown on the summary page, and both are expected to read $0.00.
- **The category list is fixed.** Adding a category is a change Dylan approves. `Transfers` was added Nov 21, 2026 for Zeffy payouts. `Other income` and `Other expense` (Management and general) were added Dec 1, 2026 at Dylan's request, for the odd item no other category fits; the first was a one-cent credit from Stripe.

### Files
```
financials/general-ledger.csv     book of record: id, date, category, counterparty, description, amount,
                                  method, balance, receipt, ref, approval
financials/categories.csv         category, kind (in | out | transfer), form_990_function
financials/reconciliations.csv    one row per closed month: month, statement_ending_balance,
                                  president_reviewed_on, statement_file
financials/receipts/YYYY/<id>.pdf     redacted receipt, named by ledger id
financials/statements/YYYY-MM.pdf     redacted bank statement initialed by the president (none yet)
financials/zeffy-log.csv          one line per Zeffy payment the daily sync has seen (section 6); never edit by hand
financials/donated-goods.csv      the gift log: id (G2026-001), date, description, quantity, estimated_value,
                                  valuation_basis, donor_type, document
financials/donated-goods/<id>.pdf     redacted support for a gift, named by its first line's id
inventory/items.csv               item, unit, category
inventory/inventory-log.csv           id (S2026-001), date, item, type (received | distributed | packed | adjustment),
                                  quantity, on_hand, ref, note
impact/distribution-log.csv       one row per outreach: date, area, volunteers, people_served_estimate, items
                                  (area is a general neighborhood, never an exact place; never names or photos)
documents/volunteer/distribution-log.pdf   the fillable form volunteers complete after each outreach

Generated by tools/ledger.py build; never edit by hand:
financials/index.html             Financial Ledger: summary of the latest year
financials/YYYY.html              the same summary for each year
financials/ledger.html            General Ledger: every transaction, newest first, with choices to sort and filter
financials/donated-goods.html     Donated Goods: every gift of goods
inventory/index.html              Inventory: what is on hand, and under it the inventory log (one page)
```
Always read and write the CSV files with Python's `csv` module (some text contains commas).

### The ledger columns
- `amount`: positive is money in, negative is money out, two decimals, never 0.
- `method`: `bank` (on the bank statement), `paid-directly` (someone paid the organization's bill with their own money and does not want it back), `zeffy` (given online, not yet paid out; section 6), or `owed` (a director paid the organization's bill and is to be paid back; a payable until the bank pays it).
- `receipt`: required on every spending row, as `receipts/YYYY/<id>.pdf`, except that a row described as "Outreach supplies" takes `Books` (receipt kept privately; section 5). A money-in row may carry one too, such as a bank deposit receipt.
- `ref`: links the second row of a pair to the first, or a correction to the row it reverses.
- `approval`: required on any payment over $500.00 and any payment to a director or officer (counterparty "Director"); it names the approval, such as "Written action 2027-02-03".
- **A paid-directly gift is two rows on the same date:** a Contributions row for +X, then the expense for −X with `ref` set to the contribution's id, both `paid-directly`.
- **Reimbursements are discouraged.** When one happens, the expense is entered on the day it is incurred: category = what was bought, counterparty "Director", method `owed`, the vendor named in the description, the redacted receipt, and `approval` naming the two disinterested directors' written approval. If the approval has been asked for but not given, write `Pending: ...` in `approval`; `check` then warns on every run until it is filled in.
- **Paying a reimbursement back** is a pair of `Transfers` rows on the date the money leaves the bank: −X with method `bank` and counterparty "Director", then +X with method `owed` and `ref` to the bank row. `check` refuses the bank row while its approval is blank or pending (rule 8), and refuses paying back more than is owed (rule 6). When the approval arrives, fill in the expense row's `approval` too (the month is still open; if it has been closed, leave the row and note the approval on the payment pair).
- **Closed months are append-only.** A mistake in a closed month is fixed with a row that reverses it (`ref` to the wrong row, description starting "Reverses") plus a correct row. Rows in a month that is not closed may be edited normally. A balance that does not tie is found and fixed, never forced with a plug row.

### The script
```
python3 tools/ledger.py check       run all 13 rules; write nothing; exit 1 if any problem
python3 tools/ledger.py build       check, then write the six kinds of page above (refuses if check fails)
python3 tools/ledger.py build --receipts-pending    as build, but a receipt not yet published shows "Pending"
python3 tools/ledger.py summary [YYYY]    year-to-date totals, the payout receivable, stock on hand, warnings
python3 tools/ledger.py support     public support percentage; reads Books/donors.csv; prints only, writes nothing
```
`check` prints each problem with its file, its row, the rule number and a plain fix. The rules:

| # | Rule |
|---|---|
| 1 | Header and format: exact columns in order, real ISO dates, two-decimal amounts, valid method |
| 2 | Ids: `YYYY-NNN` with the year of the row's date; unique; within a year the numbers run 001 to n with no gaps |
| 3 | Dates never earlier than the row above |
| 4 | Category exists; "in" is positive and "out" negative, except on a correction |
| 5 | Each balance is the balance above plus the amount, starting from 0.00 |
| 6 | Pairs: every paid-directly expense matches a paid-directly contribution; every Zeffy payout is a matched pair of Transfers rows; Zeffy never pays out more than was given |
| 7 | Every spending row has its receipt file; every file under `receipts/` and `donated-goods/` belongs to a row |
| 8 | Approval on payments over $500.00 and payments to a director or officer |
| 9 | Each closed month's bank rows add up to the statement balance; the president's review date is filled; the statement file exists; no month is skipped |
| 10 | Privacy: no email addresses, phone numbers, runs of 9 or more digits, or directors' names in the public CSVs and generated pages; a donor is named only if opted in |
| 11 | Nothing under `Books/`, `Document_Inbox/` or `Formation_Docs/` is tracked by git, and `.gitignore` lists all three |
| 12 | Inventory log: ids, dates, items and types valid; received positive, distributed negative; each on-hand count adds up and never goes below zero; an adjustment has a note |
| 13 | Inventory links: goods received trace to a gift or a ledger purchase and add up to the quantity given; goods distributed trace to an outreach on that date; goods packed point to the row for the packs they went into |

Warnings (printed, do not fail): contributions over $20,000 in a year (Attorney General registration is required within 30 days of passing $25,000); gross receipts over $40,000 (Form 990-N is for $50,000 or less); any Fundraising row; `Books/donors.csv` not on this machine.

**Keep the `INSIDERS` list at the top of `tools/ledger.py` current** when the board changes. It is what the name check uses.

**To enter rows, call `ledger.add_rows(root, [...])`** rather than appending by hand. It gives each row its id, puts it at its date, works out every balance again, and refuses a date in a closed month. Its docstring shows the row format (`receipt: "auto"`, `ref: "@0"` for the first row of the batch).

### Tests
```
python3 -m unittest tools/test_ledger.py tools/test_zeffy.py
```
`tools/fixtures/clean/` is a small made-up set of books (all dated 2030, with invented names) that passes every rule. Each folder in `tools/fixtures/broken/` holds only the files that differ from the clean set (and `remove.txt` lists files to delete), and breaks exactly one rule; its name starts with that rule's number. One test runs every broken fixture and requires that it breaks only its own rule, so a new check must not make an old fixture fail a second rule. **When you add a rule, add a broken fixture for it.** The Zeffy tests write their own small made-up feed.

### The pages
- The Financial Ledger page is a summary: the year at a glance (Received, Spent, Cash in the bank, Share spent on programs, Paid in salaries, Spent on fundraising), a line for online gifts on their way to the bank, totals by category (one line per group, Received, Program, Management and general and Fundraising, each showing its total and closed at first; opening one shows its categories; plain `<details>`, Dylan's request of Dec 1, 2026), a link to the General Ledger, the monthly bank check, donated goods, and downloads (General Ledger, Monthly Bank Checks, Donated Goods Log).
- The transactions are on their own page so the summary stays short (Dylan chose a separate page over a collapsible section).
- "Share spent on programs" is program spending divided by all spending. It reads 0% now because the formation fees are the only costs so far.
- **Removed at Dylan's request, do not add back:** a "How to read this page" section; a link labeled "Every change to these books" to the GitHub history; a download of the category list; a note that the bank account was not open.
- **Never link to or mention the GitHub history anywhere on the site.**
- Short footnotes under the General Ledger explain "Paid directly by donor" and "Given online". Dylan has seen them and has not objected.
- **The General Ledger is newest first and can be sorted and filtered** (Dylan asked, Nov 21, 2026). Above the table are rows of choices: Sort by (newest, oldest, largest amount, smallest amount, category, counterparty), Show (everything, money received, money spent, and transfers once there are any), Category (only the categories in use), and Year once there is more than one. A link under them puts everything back. How it works with no script: the choices are radio buttons inside labels; CSS `:has()` rules in `style.css` reorder the rows with `order` and hide the ones that do not match; `tools/ledger.py` writes the page newest first, gives each row its place under every other order (`--o`, `--a`, `--s`, `--c`, `--p` in the row's `style`), and writes the per-category and per-year rules into a small `<style>` block in the page. Table rows cannot be reordered, so on a wide screen the table is laid out as a CSS grid and on a narrow one as a column of blocks; the `role` attributes keep it a table for screen readers. Things that follow from this:
  - The running balance only means something in date order, so the Balance column is hidden under the other sorts. Month headings are hidden whenever a sort other than date or any filter is on, which is why each date shows its year.
  - A browser without `:has()` (before about 2023) shows no choices, only the ledger, newest first.
  - Sorting moves rows on the screen only. A screen reader still reads them newest first, whatever sort is chosen; the filters do apply to it. Checked on the live page Nov 21, 2026.
  - The id that other pages link to (`ledger.html#r2026-004`) is on the row's date cell, not the row, so the link still scrolls there.
  - **What CSS cannot do:** search by words, totals of what is shown, or a message when nothing matches. Those would need JavaScript; the CSV download is there for anyone who wants their own totals. Do not add a script for them unless Dylan asks.
  - The rules apply only to the table with the class `sortable`. They were first written for `.ledger`, a class the inventory log and Donated Goods tables share, which put the inventory log's columns out of line on wide screens from the evening of Nov 21 until it was caught and fixed on Nov 22, 2026. Give a new table the class `sortable` only if `tools/ledger.py` also writes the choices and the row places for it.
  - Checked in Chrome at desktop and phone widths (every sort and filter, by a script that reads where each row lands). Not checked in Safari or Firefox by the session that built it; Dylan was asked to try it on his iPhone.
  - The Donated Goods page and the inventory log still list the newest month first with the oldest row first inside each month. He asked only for the General Ledger.

### The Distribution Log form, and stock
- The form is one page, fillable, and deliberately generic: it lists no stock items, so it never changes when the inventory does. Volunteers fill one in after each outreach and Dylan passes it on.
- **Stock is given out as packages (Dylan, Nov 22, 2026).** He packed everything on hand into packages, first called Winter Comfort Care Packages and since Nov 23, 2026 called Winter Care Kits, and wants the site to show packages, not loose items, because it is easier and it scales. From now on an outreach records **the number of packages given out**, as one line, and not the things inside them.
- **When a filled form arrives:** add one row to `impact/distribution-log.csv`; add one `distributed` row to the inventory log for each item on the form that is a stock item, which today means one row for `Winter Care Kit` with the number given out (match the volunteer's wording to `inventory/items.csv`; ask Dylan if a match is unclear). Things that are not stock items, such as supplies donated on the day, go only in the distribution log's `items` text. Then `check` and `build`. The filled form itself is not published.
- **When goods arrive:** a gift gets one gift-log line per kind of item and a `received` row in the inventory log; a purchase gets its ledger row and a `received` row pointing to it. Add a new kind of item to `inventory/items.csv` first.
- **One page and one name (Dylan, Nov 23, 2026).** There used to be an Inventory page for the totals and a separate "Stock Log" page for the movements, over a file called `stock-log.csv`. He found the two names confusing and asked for one thing. Now the Inventory page shows what is on hand and, under it, the **inventory log**: every time something was added or given out. The file is `inventory/inventory-log.csv`, the Stock Log page is gone, and rules 12 and 13 are called "Inventory log" and "Inventory links". **Say "inventory log" for the record and "Inventory page" for the page; do not bring back "stock log".** Inside `tools/ledger.py` some names still say stock (`STOCK`, `books.stock`, `check_stock`); they are not seen by anyone and were left. The ids still begin with S.
- A count that differs from the book is an `adjustment` row with a note. Never edit old rows to make a count fit.
- **One name: Winter Care Kit.** On Nov 23, 2026 Dylan renamed the campaign on Zeffy to "Give 1,000 Winter Care Kits" and asked for the inventory to match, in the log itself. The item `Winter Comfort Care Package` (unit: packages) became `Winter Care Kit` (unit: kits) in `inventory/items.csv` and in the one inventory log row that names it (S2026-005, whose note now begins "Each kit"). Nothing else in that row changed: not the date, the quantity or the links. This is the only time a inventory log row has been changed, and it was at his request. Renaming an item is the one change to an old row that can be right, because the name is a label and not a fact about what moved; do it only when he asks.
- **Packing loose goods into packages.** Add the package to `inventory/items.csv` if it is new. In the inventory log, on the day of packing, add one `packed` row for the packages made (positive quantity, ref blank, the note saying what goes in each) and under it one `packed` row for each item used (negative quantity, ref set to the id of the row for the packages). Nothing already in the log is changed or removed, so every package still traces back through its contents to the gift or purchase (rule 13). If the same packages are made again later from new goods, do the same again.
- **What the page lists.** The Inventory page lists only what can be given out or has been: an item whose whole stock went into packages, or that has never moved, is left off, and so are its rows in the log on the page. Dylan asked that the site not show the loose items or the packing. A row for packages made shows as "Packed", with a link to where its contents came from (Donated goods, purchases, or both); its note is not shown. **The downloadable `inventory-log.csv` and the Donated Goods page are not trimmed:** the file is the full record, and Donated Goods is the record of what was given, item by item, with its value and invoice. Dylan was told this on Nov 22, 2026.
- The Inventory page's first number column is "Added" (received plus packed), so that Added less Given out, plus any adjustment, is On hand.
- The form is made by `tools/mac/make-distribution-form.py`: Chromium prints the page to PDF, then the script appends a standard PDF form (AcroForm) in plain Python. Set the `CHROME` environment variable to a Chromium binary; only its last, optional checking step needs a Mac.

### Monthly close
Close each month within 15 days of the statement date, even a quiet month; the reconciliation is the proof the books are right.
1. Dylan provides the bank statement and every receipt for the month.
2. Enter one row per statement line, with category, counterparty and description (use `add_rows`).
3. For each Zeffy deposit on the statement, clear the payout with `zeffy.py payout`, giving the deposit's amount with `--amount` and its posting date with `--posted` (section 6). Online gifts themselves are already in the ledger from the daily sync.
4. Donors are recorded in Zeffy, not here. Check that every gift on the statement that did not come through the online form is entered in Zeffy by hand. The public row uses a generic label.
5. Publish redacted receipts as `financials/receipts/YYYY/<id>.pdf`.
6. The president reviews and initials the statement. Its redacted copy goes to `financials/statements/YYYY-MM.pdf`.
7. Add the month to `reconciliations.csv` with the statement's ending balance and the date of the president's review. (Rule 9 fails while that date is blank, so the row can only be added once the review is done.)
8. `check` until it passes, `build`, look at the pages against the statement.
9. Commit with a message that says what changed, such as "Close 2026-12: 14 rows, ties to statement $1,240.17", and push.
10. Dylan sends a written acknowledgment for any single gift of $250 or more.

### Year-end and reporting
- Each board meeting: treasurer's report from `summary`.
- By January 31: written acknowledgment to each donor of a single gift of $250 or more (date, amount, and that no goods or services were given in return; if the donor is an officer, another officer signs).
- January: close December. The ledger and the other logs simply continue into the new year.
- By May 15: IRS Form 990-N (e-Postcard) while gross receipts are normally $50,000 or less.
- Within 30 days of passing $25,000 in a year's contributions: register with the Minnesota Attorney General (the exemption form no longer applies).
- By December 31, 2027, then yearly: Minnesota Secretary of State annual renewal.
- Public support test (one-third of support from the public over five years, each household counted up to 2%): `support` prints it from the private donor record. It reads about 2% while one donor has given everything, which is expected this early.

### Where the books stand (Dec 1, 2026)
- Online gifts are entered by the daily sync, so this snapshot goes out of date; `ledger.py summary` and `zeffy.py status` are always current.
- **General ledger: 13 rows.** Six opening rows (three paid-directly pairs for the $395.90 of formation fees), the $100.00 opening deposit by check (2026-007), two gifts given online: $250.00 on Nov 20 (2026-008) and $30.00 on Nov 21 (2026-009, the first gift the daily sync entered by itself), and the first payment from the bank account: $5.00 to Cloudflare on Nov 28 (2026-010, the Workers Paid plan the volunteer sign-up's email needs; section 10). The first Zeffy payout, $280.00 for those two gifts, reached the bank on Nov 30 and was cleared on Dec 1 as the Transfers pair 2026-011 and 2026-012. A one-cent RTP credit from Stripe (Zeffy's payment processor, most likely checking that the account can take payouts) arrived the same day and is entered as Other income (2026-013). Received $775.91, spent $400.90, balance $375.01: **cash in the bank $375.01, payout receivable $0.00,** which matches the bank's online balance on Dec 1. All five receipts are published.
- **Posting dates seen online (Dec 1):** the $100.00 check deposit posted Nov 23 (the ledger has Nov 20, the day it was made), and the $5.00 Cloudflare charge posted Nov 30 (the ledger has Nov 28). Both are in November, so the November reconciliation is not affected.
- **Checked against the bank's online activity on Dec 22, 2026:** every bank line from the opening deposit through Dec 21 is in the ledger, and the ledger's cash in the bank equals the bank's balance, **$880.44**. The Dec 21 Zeffy payout of $470.00 was cleared that day (2026-029, 2026-030), so the payout receivable was $0.00. This was a check of the online activity, not a monthly close.
- **No month has been closed.** No bank statement has arrived.
- **Row 2026-010 was entered before it reached the bank.** Dylan gave the invoice on Nov 28, 2026, the day it was issued, and said the organization's bank account is what pays it though it had not cleared yet. It is entered on the invoice date. At the close, find it on the statement: if it posted in December, move the row to its posting date (the month is open, so the row may be edited; `check` will say if the balances need working out again), and if it was not charged to the organization's account after all, say so to him rather than leaving it. The published receipt is the invoice, which reads "due", not "paid"; if Cloudflare issues a paid receipt, it may replace it.
- **Row 2026-031, the December Cloudflare invoice ($5.00, Dec 28, 2026), was also entered before it reached the bank,** on the invoice date and as a `bank` row, the same way as 2026-010. The invoice reads "due" and does not say what paid it. At the December close, find it on the statement and treat it as the note above says; if it posted in January, move the row to its posting date (it would then need a 2027 id and receipt name). Until it posts, the ledger's cash in the bank is $5.00 below the bank's balance.
- **Row 2026-032, the Dec 30 BagsInBulk order ($280.70), was also entered before it reached the bank,** on the order date, as a `bank` row. Supplies for 50 more Winter Care Kits. The receipt shows a Mastercard ending 4801, not the card used for the Dec 11 order, and it is **taken to be the organization's debit card until Dylan confirms it.** If it was a personal card, change the row to a reimbursement (counterparty "Director", method `owed`, approval pending) or a gift in kind, as he chooses. If it posts in January, treat it as the 2026-031 note above says. The receipt page does not list the items: the cart prepared for the order held 1 case each of 2 oz hand sanitizer (50), hand-warmer 2-packs (100) and black winter sets (50), $255.00 before tax. If Dylan gives an itemized confirmation, redact it and replace the receipt.
- **The same $5.00 comes every month,** on about the 28th, while the Workers Paid plan is on. Each month's invoice needs a row and a redacted receipt. The Cloudflare account, and so the invoice, is in a director's name; the payment is from the organization's account.
- **Gift log: 4 lines**, $585.00 of goods given Nov 20, 2026, with the redacted invoice. Packed into **100 Winter Care Kits** on Nov 22, 2026 (100 hand sanitizers, 100 emergency blankets, 100 winter sets and 200 hand-warmer 2-packs: one of each in a kit, and two of the hand warmers). No loose items are left.
- **Gift log, Nov 24, 2026: 7 lines, $106.70 (G2026-005 to -011).** Outreach supplies the same director bought on Nov 24 ($77.12 and $29.58 before tax), each line described as "Outreach supplies". Dylan gave the receipts on Dec 4, 2026 and asked for the same treatment as the Dec 3 gift, dated as the receipts are. The receipts are kept in `Books/`, not published (Dec 17, 2026). Recorded in Zeffy the same day, the same way: in-kind, $106.70, dated Nov 24, on "Help Launch Mercy Works Outreach", confirmation email sent, no tax receipt.
- **Gift log, Dec 3, 2026: 7 more lines, $98.05 (G2026-012 to -018).** Outreach supplies a director bought on Dec 2 for the Saturday outreach, each line described as "Outreach supplies", valued at the price paid before sales tax ($68.47 and $29.58). The director was first to be reimbursed; on Dec 4, 2026 Dylan decided to treat it as a gift in kind instead, dated Dec 3, the day after the purchase. The receipts are kept in `Books/`, not published (Dec 17, 2026). (The lines were G2026-005 to -011 until the Nov 24 gift was put ahead of them in date order on Dec 4, 2026.) These are supplies for the outreach, not stock, so they are not in the inventory log. Recorded in Zeffy on Dec 4, 2026 as an in-kind gift of $98.05 dated Dec 3 on "Help Launch Mercy Works Outreach" (no tax receipt; Zeffy's confirmation email sent to the donor). Since Dec 10, 2026 the daily sync ties it to these Donated Goods lines (section 6).
- **Gift log, Dec 18, 2026: 9 more lines, $83.92 (G2026-019 to -027).** Outreach supplies a director bought at a Walmart on the evening of Dec 18 for the Dec 19 outreach (30 items, $83.92 before $2.26 sales tax), each line described as "Outreach supplies", one line per kind of item on the receipt, dated as the receipt is. All were given out on Dec 19. Dylan gave the receipt on Dec 19, 2026 and asked for the same treatment as the Nov 24 and Dec 3 gifts. The receipt is kept in `Books/`, not published. Recorded in Zeffy on Dec 22, 2026 the same way: in-kind, $83.92, dated Dec 18, on "Help Launch Mercy Works Outreach", confirmation email sent, no tax receipt; the daily sync ties it to these lines.
- **First outreach: Nov 27, 2026,** Cedar Riverside / Lake Street (Minneapolis), 10 volunteers, about 100 people served. **All 100 Winter Care Kits were given out** (inventory log S2026-010), so nothing is on hand. Other supplies donated on the day were also handed out; they were never inventory, and are only in the distribution log's `items` text. The filled form came from Dylan and is not published.
- **Second recorded outreach: Dec 19, 2026,** Cedar Riverside (Minneapolis), about 9 volunteers, about 60 people served (Dylan, Dec 22, 2026). **All 50 Winter Care Kits were given out** (inventory log S2026-020), with the director's Dec 18 outreach supplies (G2026-019 to -027). The 50 loose emergency blankets were not handed out and are still on hand.
- Contributions so far, cash and goods: $1,360.90. Every gift except the $30.00 came from one director.

---

## 6. Zeffy (online gifts)

Zeffy is the online donation platform **and the organization's donor record** (Dylan, Nov 21, 2026). The names, email addresses and home addresses of donors live in Zeffy and nowhere in this repo. Dylan also enters gifts that did not come through the online form (cheque, cash, in kind) into Zeffy by hand, so it holds every gift.

**A scheduled task reads Zeffy once a day and enters what is new,** with no one watching and whether or not Dylan's Mac is on. It runs at 3:56 PM Central; Dylan starts a run by hand from the scheduled task when he wants one sooner. It ran once an hour at first; Dylan changed it to once a day on Nov 21, 2026, because that is often enough. Nothing else about the run changed, and the command it runs is still called `hourly`. On Nov 21, 2026 it replaced the hand export and the private log that used to live in `Books/`. Why: Zeffy already holds the donor details, so the books only need facts that are public anyway, and a run that needs nothing private can run anywhere.

### How a gift moves through the books
1. **Given.** The daily run enters it in the ledger on the day it was given (the date in the organization's time zone, America/Chicago), as a Contributions row with method `zeffy`, description "Gift given online". It is now a **payout receivable**: part of the balance, not yet cash in the bank.
2. **Paid out.** When Zeffy shows a payout date for the gift, the daily run records the date in the log and reports which payout to look for on the bank statement. It enters nothing in the ledger.
3. **Cleared.** When the bank statement shows the deposit, **a person** runs `payout`, which enters a pair of `Transfers` rows on the bank's posting date: the amount leaving Zeffy (method `zeffy`, negative), then the same amount reaching the bank (method `bank`, positive, `ref` to the first). This step is never done by the daily run, so the date is the bank's and the monthly reconciliation stays right.

### The daily run, step by step
The scheduled task's own instructions point here. A session doing the run follows these steps exactly and does nothing else.

1. Work in a fresh clone of `main`. Read `CLAUDE.md` and this section.
2. Read Zeffy through the Zeffy connector (read tools only): `get_reporting_context` for the time zone, then `list_payments` for every payment created in the last 90 days, 100 to a page, following `next_cursor` until `has_more` is false.
3. Write the feed to `/tmp/zeffy-feed.json`, **outside the repo**, as `{"payments": [...]}` with one object per payment and exactly these fields:

   | Field | Where it comes from |
   |---|---|
   | `id` | the payment's `id`, copied exactly |
   | `created` | the payment's `created` number, copied exactly (the script works out the date) |
   | `amount_cents` | `amount` |
   | `currency` | `currency` |
   | `type` | `type`: `online`, `manual` or `imported` |
   | `method` | `payment_method.type`, such as `card` or `cheque` |
   | `status` | `status`: `succeeded`, `failed` or `pending` |
   | `refunded_cents` | `0` when `refund_status` is `none`; otherwise the amounts in `refunds` added together |
   | `disputed` | `true` if `dispute` is not null, else `false` |
   | `from` | `organization` if the buyer is a company (`is_corporate`, or a company name is given); `director` if the buyer's first and last name match a current director (the `INSIDERS` list at the top of `tools/ledger.py`), ignoring capitals; otherwise `individual` |
   | `payout_date` | the payout date Zeffy shows for the payment (under `table` in the result), as `YYYY-MM-DD`; `""` if it is blank, "Upcoming" or not a real date |

   Nothing else goes in the feed. **No name, email address, home address or card detail is written to any file,** not even a scratch file. The script refuses a feed with any other field.
4. Run `python3 tools/zeffy.py hourly /tmp/zeffy-feed.json`, as one command by itself. It makes a practice push that sends nothing (to prove this session may push to `main`), runs the tests, enters what is new, runs the check, rebuilds the pages, confirms that only the ledger, the Zeffy log and the generated pages changed, and deletes the feed. Its last lines are `RESULT:` and `NOTIFY:`.
5. Act on `RESULT`:
   - `nothing-new`: commit nothing. Done.
   - `ready`: commit every change with the message printed after `COMMIT MESSAGE:`, push to `main`, and confirm the push succeeded. If the push is rejected because `main` moved, start again from step 1 once; never force-push.
   - `stopped`: commit nothing and push nothing. The script has already put every file back.
6. Report. If `NOTIFY` is `yes`, tell Dylan in plain words what was entered or what needs him, with dates and amounts and **no donor names**. If it is `no`, the report is only the lines the script printed above `RESULT:` (such as "Nothing new from Zeffy." and how many payments it read).

**The run never** edits a file by hand, fixes a problem it finds, runs `payout`, `match` or `enter`, changes `context.md`, or uses a Zeffy tool that changes data. If anything is unclear or fails, it stops, pushes nothing and tells Dylan.

### Commands
```
python3 tools/zeffy.py hourly <feed.json>     the whole daily run (step 4 above); never commits or pushes
python3 tools/zeffy.py sync <feed.json>       only enter what is new in a feed
python3 tools/zeffy.py status                 what Zeffy still owes, and anything waiting on a person
python3 tools/zeffy.py payout YYYY-MM-DD [--posted YYYY-MM-DD] [--amount 0.00]
                                              clear a payout that is on the bank statement; with --amount it
                                              refuses unless the deposit equals what the books expect
python3 tools/zeffy.py match <fingerprint> <ledger ids>    say which ledger rows a payment is recorded as
python3 tools/zeffy.py enter <fingerprint> "<label>"       enter a waiting online gift under a public label
```
`status` prints the first letters of a fingerprint for anything waiting; that is what `match` and `enter` take. After `payout`, `match` or `enter`: `ledger.py check`, `build`, look at the pages, commit and push.

### What the sync does and does not do
- **It never enters a gift twice.** `financials/zeffy-log.csv` has one line per Zeffy payment it has seen. If the ledger has Zeffy rows the log does not know about, the sync stops and enters nothing.
- The public row says only "Donor" (the giver is a director) or "Individual donor", with the date and amount.
- **Payments Dylan entered into Zeffy by hand** (cheque, cash, in kind) never pass through Zeffy. They are **not** entered from the feed; they reach the books from the deposit slip or receipt. The sync ties each to an existing ledger row when the amount and date make it unambiguous, and tries again at every run, so one that is waiting is tied by itself once its row exists. `match` ties one by hand.
- **A gift in kind is tied to the Donated Goods log, not the ledger** (Dec 10, 2026). Goods are never in the general ledger, so a payment recorded in Zeffy as in kind is tied to the Donated Goods lines of one gift (same day and document) when their values add up to the payment and the dates are within five days. Outreach supplies have no published document, so since Dec 22, 2026 all of one day's lines without a document count as one gift. If two such gifts share a day, both wait until a person ties one with `match`; the next run then ties the other. The log's `ledger_ids` then holds those lines' ids (`G2026-001 ...`). Until the lines exist it is listed as waiting, and it is tied by itself at the next run once they do. `match` also takes Donated Goods ids.
- **Left for a person, reported once with "ATTENTION" and then listed by `status`:** refunds, failed and disputed payments, a gift from an organization (it needs a public label: `enter`), and a gift dated in a closed month. A payment still processing is not entered or logged until it succeeds.
- Zeffy charges the organization no fees, so a payout equals the sum of the gifts in it.
- A refund or dispute on a payment more than 90 days old is outside the daily run's window. Run a sync over a longer period by hand if one is suspected.

### The public log
`financials/zeffy-log.csv`: `fingerprint, date, amount, kind (online | manual), method, status, refund, payout_date, ledger_ids (ledger rows, or Donated Goods lines for a gift in kind), cleared_ids, waiting_on (deposit | label | person), first_seen`. The fingerprint is a one-way scramble of Zeffy's payment id, in letters only; it cannot be turned back into the id and identifies no one. The file is public like everything else here and is scanned by rule 10. Never edit it by hand; `match` and `enter` are the way to change it.

### What changed on Nov 21, 2026
- `tools/zeffy.py import <export.xlsx>` was removed. Do not bring it back alongside the sync: an export has no payment id, so the two could not tell they had entered the same gift.
- `Books/zeffy-log.csv` and `Books/donors.csv` on Dylan's Mac are no longer updated. They are an archive of the books up to that day.
- The three payments already in Zeffy were carried into the public log: the online gift (ledger 2026-008), the cheque (2026-007) and the formation costs entered in kind (2026-001, 2026-003, 2026-005).

### Where Zeffy stands (Dec 1, 2026)
- **Two campaigns,** both on the Support page: "Help Launch Mercy Works Outreach" (goal $2,500) and "Give 1,000 Winter Care Kits" (goal $5,850; renamed Nov 23 from "Give 1,000 Winter Comfort Packages", and its link still ends in `give-1000-winter-comfort-packages`; do not change the link, a printed flyer's QR code points to it).
- **Two online gifts** ($250.00 Nov 20 and $30.00 Nov 21) are entered, and both were **paid out on Nov 30** in one $280.00 deposit. The daily run of Nov 30 recorded the payout date by itself and entered nothing, as it should; checked by hand Dec 1, so step 2 above has now worked with a real payout. Zeffy pays out weekly.
- The sync has pushed a real gift by itself (the $30.00, entered Nov 22 as 2026-009). Until Dec 10, 2026 its runs repeated an ATTENTION line for each gift in kind Dylan recorded in Zeffy by hand ($585.00, $106.70, $98.05), because the sync could only tie a payment to the general ledger. On Dec 10 the sync was taught to tie a gift in kind to its Donated Goods lines, and those three were tied (G2026-001 to -004, -005 to -011, -012 to -018). On Dec 22 the run could not tie the $83.92 gift of Dec 18, because it treated each line without a document as its own gift (the documents had been taken down on Dec 17). The script was corrected the same day, at Dylan's request, and the gift was tied (G2026-019 to -027). Nothing is waiting now.

---

## 7. Hosting and deploy

- **Repo:** `dlb1177/mercyworksoutreach` on GitHub, public.
- **Host:** GitHub Pages, from the `main` branch, root folder. `.nojekyll` tells GitHub to serve the files as they are. There is no build step and there are no GitHub Actions. One thing pushes to `main` with no one watching: the daily Zeffy sync, a scheduled task in Dylan's Claude account (section 6).
- **Custom domain:** `mercyworksoutreach.org`, registered at Cloudflare, connected through the `CNAME` file in the repo root. "Enforce HTTPS" is on; GitHub renews the certificate.
- **DNS at Cloudflare:** four A records for `@` to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and a CNAME for `www` to `dlb1177.github.io`. **They must stay "DNS only" (grey cloud), not proxied,** or GitHub cannot issue the certificate.
- **To deploy:** commit and push to `main`. The site is live in about a minute.
- **The volunteer sign-up is hosted separately,** on Cloudflare (a Worker and a D1 database) at `volunteer.mercyworksoutreach.org`. A push to `main` does **not** deploy it; section 10 says how. It does not touch the records above: Cloudflare adds its own record for the `volunteer` name.
- **To confirm a deploy:** `gh api repos/dlb1177/mercyworksoutreach/pages/builds/latest --jq '.status+" "+.commit'` shows `built` and the commit. The CDN caches pages for about ten minutes, so check the live site with a throwaway query string, such as `curl -s "https://mercyworksoutreach.org/records/?v=123"`.
- **Do not change the Pages custom-domain setting unless something is broken.** Saving it through GitHub's settings or API makes GitHub commit to `CNAME` on the remote, and the next push needs `git pull --rebase origin main` first.
- Because the whole repo is served, everything in it is public at its path, including this file, `CLAUDE.md` and `tools/`.

---

## 8. Never do

1. **Never overstate the tax status.** The determination letter arrived Dec 22, 2026 (section 1, "The tax-status rule"): say only what it says, and never promise a donor a particular tax result.
2. **Never commit or publish private data:** originals of redacted documents; bank account or routing numbers; donor names without consent; home addresses, personal emails or phone numbers; anything identifying the people served, including names, photos and exact locations.
3. **Never commit anything from `Books/`, `Document_Inbox/` or `Formation_Docs/`,** and never remove them from `.gitignore`.
4. **Never name a director or officer in the financial files or pages.** Use "Donor" or "Director".
5. **Never publish a redaction that only covers text.** Remove it, and verify.
6. **Never publish an unsigned document as executed.**
7. **Never add** tracking, analytics, cookies, third-party scripts, fonts or embeds (including Google Fonts and Google Maps), a framework, or a build step beyond `tools/ledger.py`. The only embeds are Zeffy's giving forms and progress bars, in plain frames on Support (section 3).
8. **Never edit the generated pages** under `financials/` and `inventory/` by hand.
9. **Never link to or mention the GitHub history on the site.**
10. **Never add blue stripes resembling the Missionaries of Charity sari border, never use Mother Teresa's image, and never pair the logo with her name.**
11. **Never edit or delete a ledger row in a closed month, reuse an id, or force a balance with a plug row.**
12. **Never enter an online gift by hand, and never bring back the export import.** Online gifts are entered only by `tools/zeffy.py`, which checks the log first so no gift is entered twice. **Never write a donor's name, email address or home address to any file,** in the repo or out of it; they stay in Zeffy (section 6).
13. **Never add a donate button, a ledger category, or a menu item** without Dylan asking, and never rename a menu item. (He asked for the giving button and box on Support on Nov 21, 2026; do not add giving buttons to other pages. He chose the present menu on Nov 28, 2026.)
14. **Never publish where stock is stored.**
15. **Never rewrite git history or force-push** without Dylan's explicit say-so (see section 9).
16. **Never put private details in this file or in `CLAUDE.md`.** Both are public.
17. **Never write a volunteer's name, email address or phone number to any file in the repo,** including test data, seed files and screenshots. Volunteers' details live in the Cloudflare database only. Tests and previews use made-up people.
18. **Never change the words of the waiver without giving it a new version,** and never edit `volunteer/waiver/index.html` by hand (section 10). People's acceptances are stored by version.
19. **Never add a script, a cookie for the public, or anything loaded from a third party to the sign-up pages,** and never put the administrator password in the repo.
20. **Never list outreach supplies item by item in a public file or page, and never publish their itemized receipts** (section 5, Dec 17, 2026). Describe them as "Outreach supplies"; amounts, dates and quantities stay exact.

---

## 9. In progress and undecided

### Needs a decision from Dylan
- **The volunteer sign-up and waiver (built Nov 28, 2026; section 10).** Things he was told that day and has not yet answered:
  - *The waiver is a working draft.* The document he supplied is headed "Draft for board and legal review" and ends with a note that a Minnesota attorney should review it. The page and the PDF are marked "Working draft, under review by the board". Before the sign-up goes live the board should adopt it; then set `status` to `""` in `tools/signup/src/waiver.js`, run `make-waiver.mjs`, change the label on the Volunteer page's waiver row, and deploy.
  - *The paper copy's closing words were adapted by Claude.* The source was written for acceptance online only. Section 11 on the PDF ("Acknowledgment and Signature") says the agreement takes effect when signed and applies to the service dates written on it; section 9 still speaks of electronic acceptance. An attorney should look at both.
  - *The legacy SignUpGenius sign-ups for future dates were copied on Nov 28, 2026,* at his request: the two future dates then on that page (Dec 5 and Dec 19, 2026, 7:00 to 10:00 a.m., 8 spots each, both full), 16 sign-ups by 12 people. They were entered straight into the database as people added by an administrator, with an email address or phone number only where the list he supplied had one, and **with no waiver on file,** so each shows "None on file" on the roster and "NEEDED" on the sign-in sheet until a paper waiver is marked received. The title, meeting place and details of the two dates were written by the session from the SignUpGenius description and can be edited. The SignUpGenius page itself still exists (it belongs to the president's account, not to this repo) and is no longer linked from the site; anyone who signs up or cancels there after that day is not in the database, so he was advised to have it closed. **Decided the same day: people added by hand never get a reminder and can never accept the waiver online, even when they have an email address. Both are only for people who sign themselves up online; someone added by hand signs the paper waiver in person.** Do not change either without his asking. His test date of Nov 30, 2026 ("Not a real event") was still on the schedule when the site began linking to it, so the session closed sign-up on it (reopening is one click on its roster page); it drops off once it has passed, and he can now delete it.
  - *Email is on (Nov 28, 2026).* He chose Cloudflare's paid Workers plan ($5 a month) over a free plan at a separate email company, upgraded, and set the domain up for sending. He confirmed the confirmation email and the note to info@ both arrive. **Still to confirm: the first reminder from the daily timer,** due the morning of Nov 29, 2026 (section 10). He also said nothing else sends mail as the info@ address today (it only forwards), so the DMARC record Cloudflare added, `p=reject`, is right for now; if another service is ever to send as the domain, look at that record first.
  - *Names on the public schedule* are a first name and last initial, and a volunteer may untick a box to be listed as "Volunteer". SignUpGenius shows names in the same way.
  - *An emergency contact is asked for but not required.* The waiver draft's administrative note says to collect it.
  - *The internet address a volunteer signed up from is kept* with the record of their acceptance, as evidence of the electronic signature. The form says so.
  - *How long to keep the records.* Nothing is ever deleted today. Ask the attorney and the insurer.
- **The words on the Zeffy form differ from the site.** The campaign description in Zeffy says "ministry in Minneapolis" (the site says rooted in the Catholic faith, in the Twin Cities), lists food last (the site lists it first), says the only other costs are "the minimum administrative fees the law requires" (the site, after JM's question, says the essentials such as fees, insurance and the website), and says gifts made now "would be deductible" if the IRS approves. It can only be edited in the Zeffy dashboard. He was told Nov 21, 2026. **Since the IRS approved on Dec 8, 2026, that last sentence is out of date** and should say gifts are tax-deductible; it is being handled outside the repo.
- **The financial statement sent to the Attorney General** ran through Nov 20, 2026 and shows contributions of $1,080.90. The ledger now also shows a $250.00 online gift dated the evening of Nov 20, which was not in it. It does not affect the exemption. He was told and has not replied.
- **A director's name is in the repo's public git history.** The first version of the ledger, live for about half an hour on Nov 20, 2026, named the donor on the opening rows. Removing it means rewriting history; he was told and has not asked for it.
- **Tenet 1 on the site** no longer mentions fear or safety, though its title is "Fearless without being careless". JM deleted the sentence; Dylan was asked whether that was intended and has not said.
- **The home page's opening statement** is 1.35rem on desktop (his choice) and 1.42rem on phones. Offered to align; no answer.
- **Whether donated goods count toward the Form 990-N gross receipts figure.** The script assumes they do. He has not confirmed.
- **The winter care kit campaign,** things he was asked on Nov 23, 2026 and has not answered:
  - *$5.85* is the price the donor paid before sales tax. Until Minnesota approves the sales tax exemption (Form ST16, mailed Dec 22, 2026), the organization may pay sales tax on some of the items when it buys them itself, so a kit could cost it a little more.
  - *Gifts to this campaign are for kits only.* Its description says "Gifts to this campaign buy winter care kits." The general ledger does not record which campaign an online gift came through: the daily sync enters every online gift as "Gift given online" under Contributions. If gifts restricted to kits must be tracked apart from other gifts, the feed and the ledger need a way to say so. Nothing has been changed.
  - *The $585.00 shown as raised on the kit campaign* is the donated goods, which he recorded in Zeffy by hand. They are in the Donated Goods log, not the general ledger, and since Dec 10, 2026 the daily sync ties that entry to its Donated Goods lines (section 6), so it is no longer reported.
- **Telling donors their gift is listed.** With the daily sync, a gift appears in the public ledger within a day, by date and amount and without a name. With few donors, someone who knows a person gave that day can see the amount. The Support page says so since Nov 21, 2026. The Zeffy form itself does not; adding a line there was suggested and he has not decided.
- **A budget file** for actual-versus-budget reports (the spec raised it for 2027). Not built.
- **Inventory ideas he heard but did not choose:** a "loaded minus returned" tally per outreach; a monthly stock count shown like the monthly bank check; driving the Support page's "items we need" list from target stock levels.

### Waiting on something
- **The sign-up's footer** (`tools/signup/src/pages.js`) was changed on Dec 22, 2026 to "A Minnesota nonprofit corporation and 501(c)(3) public charity" with the rest of the site, but a push does not deploy the sign-up. It shows the old line until the next deploy (section 10, "Later deploys"). Nothing else in the sign-up changed.
- **The donor record after Nov 21, 2026.** `ledger.py support` (the public support test) and the donor opt-in check still read `Books/donors.csv`, which is no longer updated. When the test or the $250 acknowledgment letters are next needed, take the donors from Zeffy, and rework `support` to do the same.
- **The November bank statement,** to close the first month.
- **The Dec 30, 2026 BagsInBulk order (2026-032) to arrive.** UPS Ground, estimated 2 to 6 business days. No stock is entered until Dylan says the boxes have come and what was in them; then enter the goods as received (ref 2026-032) and, once packed with the 50 loose blankets on hand, the kits (section 5).
- **Conflict-of-interest disclosures (bylaws Section 7.1):** each director and officer is to disclose possible conflicts on taking office and at each annual meeting, recorded by the secretary in the minutes. None has been recorded yet; the first board meeting after adoption (planned for early January 2027) is the natural place. The bylaws themselves were adopted Dec 22, 2026 and are published (section 1, Governance).
- **Minnesota sales tax exemption:** Form ST16 mailed Dec 22, 2026; waiting on the Department of Revenue (up to 60 days). **Insurance quotes:** not started.
- **An acknowledgment letter** to the director who gave, covering the formation gifts, the cheque, the online gift and the goods, signed by the president.
- **The Distribution Log form** has been filled and checked on a Mac only. Dylan was asked to try it in Adobe Reader and on a phone.
- **Supplies donated on the day of an outreach** (Nov 27, 2026). Some most likely came from the director's gift of Nov 24, now in the log (section 5); the rest are not in it, because they have no recorded value or donor. Dylan was asked on Nov 27, 2026 whether gifts like that should be recorded as gifts in kind.
- **The date the packages were made** was entered as Nov 22, 2026, the day Dylan said they were done. He was asked to say if it was another day.
- **A reimbursement to a director, paid back Dec 16, 2026 (bought Dec 11, 2026).** A director bought supplies for 50 Winter Care Kits from BagsInBulk on Dec 11, 2026 with a personal card: 1 case each of 2 oz hand sanitizer (50), mylar blankets (100), hand-warmer 2-packs (100) and hat, gloves and scarf sets (50, black), $330.00 plus $33.12 sales tax, free shipping, **$363.12**. It is a reimbursement, not a gift in kind, and is **in the ledger as 2026-019** (Other program supplies, method `owed`, receipt published redacted), entered on Dylan's instruction before the approvals came in.
  - *Approval: given.* Both directors who are not being paid approved it in writing by email on Dec 11, 2026, in reply to the request that carried the receipt (the bank account written action requires it: no one approves a payment to themselves). The replies are kept in Dylan's email with the receipt. 2026-019's `approval` says so, without names.
  - *Paid back:* by check 2346, written Dec 16, 2026 after Zeffy's Dec 14 payout of $398.55 reached the bank. The repayment pair is 2026-020 (bank, with the same approval) and 2026-021 (owed). It is dated the day the check was written, on Dylan's instruction, before the check cleared. The check cleared the bank on Dec 17, 2026 for $363.12 (bank's online activity, Dec 22), so it is in December either way and the pair's date stands.
  - *Stock:* the boxes arrived and were entered on Dec 16, 2026, the day Dylan said they had come (S2026-011 to -014, ref 2026-019), and packed the same day into **50 Winter Care Kits** (S2026-015 to -019; Dylan asked for 50 kits in the inventory, and the packing date is taken as the arrival date). 50 emergency blankets are left over, loose, for the next batch.

### Not on the site yet, to add when the thing exists
Named in the "Still to come" lines (section 3): impact updates; newsletters; an orientation video for new volunteers; what a volunteer day looks like; quarterly financial reports; guiding principles; organization policies. Also: Annual Tax Returns (a "Coming" row on Tax Documents) and the list of goods we need on the Support page ("Give goods" under Other Ways to Help). An optional `/about/` page with a longer statement of the tenets was once planned; do not build it unless asked.

### Small things a new session might trip on
- The tagline is a trial and may change.
- The email forwarding to a second director was set up by Dylan in Cloudflare and has never been verified from this side.
- `tools/mac/` scripts need macOS; `tools/ledger.py`, `tools/zeffy.py` and the tests run anywhere with Python 3.9 or later and git.
- The daily sync commits to `main` at about 3:56 PM Central, and whenever Dylan starts a run by hand. Pull before starting work in another copy, and expect `git pull --rebase origin main` before a push now and then.
- The brand kit's own CSS file starts with a Google Fonts `@import`. It is not used and must not be.

---

## 10. Volunteer sign-up and waiver

Built Nov 28, 2026, at Dylan's request: the organization's own sign-up, to replace SignUpGenius, with the waiver accepted as part of signing up. **Status (Nov 28, 2026): in use.** It is deployed at `https://volunteer.mercyworksoutreach.org`, the administrator password is set, email and the daily timer are on, the two future dates from SignUpGenius are in it, and the site's Volunteer page links to it in place of SignUpGenius. Still open: the waiver is marked a working draft (section 9), and the first reminder sent by the timer has not yet been seen. Update this line when that changes.

### What it is
- **The waiver** has one source, `tools/signup/src/waiver.js`. From it come the waiver page on the site (`/volunteer/waiver/`), the signable PDF (`/documents/volunteer/volunteer-waiver.pdf`, four pages: Part 1 with signature lines, Part 2 for a parent or guardian), and the words the sign-up shows and stores. The original Word file stays in `Document_Inbox/`; its administrative and legal-review notes are not part of the agreement and are not published.
- **The sign-up** is a small program (a Cloudflare Worker, `tools/signup/src/`) with a database (Cloudflare D1). It is the first part of the site that has to remember what people type, which a static page cannot do. It is served at `volunteer.mercyworksoutreach.org`, wears the main site's masthead, footer and style sheet (`style.css` holds its rules; its menu underlines Volunteer), and sends no script to the browser.
- **Why a separate name and not a page of the main site:** the main site is served by GitHub Pages, and its DNS records must stay "DNS only" (section 7), so Cloudflare cannot run a program at `mercyworksoutreach.org/...`. A name of its own leaves the site's hosting untouched.

### What a volunteer sees
1. **The schedule** (`/`): each upcoming date with its time, meeting place, details, how many spots are filled and who is coming (first name and last initial, each a small white tag). Each date is a filled box in Mist, the same as the home page's opening line; a cancelled date is a white box with a dashed edge (Dylan, Nov 29, 2026). They tick one or more dates and choose Continue. At the foot is a small "Administrator log-in" link, which Dylan asked for on Nov 28, 2026 so he need not bookmark the administrator page.
2. **The form** (`/signup`): name, email, mobile phone, an optional emergency contact and note; the waiver's key points in plain words; the full text in a box that opens on the page; a link to the waiver page; and **a required box, unticked, beside the exact words of the waiver's section 11.** No box, no sign-up. Each adult signs up for themselves, since each accepts the waiver. Anyone under 18 needs Part 2 on paper. **Any number of dates, but one role on each (Dylan, Nov 28, 2026):** a person may tick as many dates as they like, but only one kind of spot on any one date. Ticking two on one date shows an error at the top of the form naming the date and the roles ("You can sign up for only one role on each day..."), and nothing is saved until all but one is unticked. Coming back later for a second role on a date already held, with the same email address, is refused the same way; they cancel the first role to switch. The rule is applied to each date on the schedule, so two separate dates entered for the same day would each allow one role; he was told. An administrator adding someone by hand is not held to it.
3. **Their own page** (`/my/<long random link>`), shown as soon as they sign up: their dates, a calendar file for each, a way to cancel, and the record of the waiver they accepted with a link to its exact text (`/waiver/<version>`). Right after signing up it carries a notice in a panel, **"Check your email, and your spam folder"**, with the address the confirmation went to and a request to mark it "not spam" so the reminder arrives too (Dylan asked for this to be prominent, Nov 28, 2026: the domain is new to sending mail). If Cloudflare did not accept the message, the panel says instead that they are signed up but the confirmation could not be sent. The panel shows only on that first view.
4. **Look-up by email** (`/mine`, linked from the top of the schedule as "See or cancel your dates"): they type the email address they signed up with, tick a box saying it is their own, and see every upcoming date under that address, each with a calendar file and Cancel. **No link or password to remember. Dylan asked for this on Nov 28, 2026,** after trying the first version, which made a volunteer keep a private link: he did not want anyone to have to remember anything, and said this information is not sensitive enough to need protecting. So it is deliberately not a secret: anyone who knows a volunteer's email address can see that person's dates and cancel them. What limits the harm: the page shows dates only (never a name, phone number, emergency contact or note); look-ups are limited to 12 in fifteen minutes from one connection; a cancellation is logged and an administrator can put the person back; and the sign-up form tells volunteers their dates can be seen and cancelled this way. **Do not add a password, a code or an emailed link in front of it unless he asks.** The administrator side stays behind its password.

### What an administrator can do (`/admin`, one shared password)
Add a date, or a run of dates every 1, 2 or 4 weeks; give a date one or more kinds of spot with a number of places ("Volunteer | 10", "Driver | 2"; 0 is no limit); edit, close, reopen, cancel, copy or delete a date; **change several dates at once** (below); see each date's roster with contact details, emergency contact, note and **waiver status** (online with version and time, paper on file, or none); add someone by hand; mark a paper waiver received; remove someone and put them back; print a sign-in sheet; start an email to everyone on a date in his own mail program; download a date or everything as a spreadsheet file; and read a log of everything that happened.

### Changing several dates at once
Dylan asked on Nov 29, 2026 to be able to edit dates in bulk instead of one by one. On the dates list each upcoming date has a tick-box; "Change the ticked dates" (or "or change every upcoming date") opens `/admin/bulk`, which lists the chosen dates and has one form. **Every box left empty keeps what each date already has**, so the same form can change only the meeting address, only the times, and so on. What it can change: start time, end time, what it is, meeting address, details, sign-up (open, close or cancel), and spots. Spots are lines like the add form's: a kind a date already has (matched by name, ignoring capitals) gets the new number; one it lacks is added; nothing is removed, and no one signed up is moved. What it cannot do: change a date's day, empty a box (open that date to do either), or remove a kind of spot. If any date would end up with its end time not after its start, or more than 12 kinds of spot, nothing is saved and the page says which date. One line on the Activity page records the dates and what changed. No one is emailed. Tested in `signup.test.mjs`; looked at in Chromium at desktop width and 390 px with made-up dates.

**"Meeting Address"** is the label for a date's meeting place on the add, edit and bulk forms (Dylan, Nov 29, 2026; it said "Where volunteers meet"). The database column is still `place`.

### Deleting a date
Any date can be deleted for good, sign-ups and all (Dylan asked on Nov 28, 2026; at first a date that had had sign-ups could only be cancelled, and he wanted to be able to remove one outright). Delete on a date's roster page opens a page that says how many people are on it and what will go; with sign-ups, a box must be ticked before the button works. **Cancel and Delete are different on purpose:** a cancelled date stays on the schedule marked Cancelled, so the people on it can see it, and can be reopened; a deleted date is gone and no one is told. What deleting keeps: one line on the Activity page naming everyone who was on the date with each person's status and waiver, and the registration row of everyone who accepted the waiver online (their signature record). What it removes: the date, its spots, every sign-up on it, and anyone added by hand who is left with no dates. For a date that has already taken place the page says to download the roster first, because it is the record of who came and which date each waiver covered.

### What is stored, and where
Only in the Cloudflare database, never in this repo: each registration (name, email, phone, emergency contact, note, whether to show the name), the dates it holds, and the waiver record (version, the words beside the box, the time, the internet address and browser). The exact text of every waiver version anyone has accepted is kept in the database and never changed. The public gets no cookie; the only cookie is the administrator's log-in, which lasts 12 hours.

### Guards
Every value typed by a visitor is escaped before it is shown. A spot is taken in one database step that checks it is still open and not full, so two people cannot take the last place. The same email address cannot hold the same spot twice, or two roles on one date. Sign-up closes when a date starts. Forms posted by programs are turned away (a hidden box, a signed time stamp, and a limit of 40 posts an hour from one connection). Look-ups by email are limited to 12 in fifteen minutes from one connection. Password guesses are limited to 8 in fifteen minutes. Every administrator change needs a token from the page it was made on. Pages carry a strict Content-Security-Policy, are never cached, and are never passed on to another site as a referrer. **The referrer setting must stay `same-origin`, not `no-referrer`:** under `no-referrer` a browser sends `Origin: null` with our own forms, and on the first day (Nov 28, 2026) that made every administrator change fail with "That request could not be checked" until it was fixed. The tests did not catch it because they named the origin themselves; one now sends `null`.

### Files
```
tools/signup/src/waiver.js      the waiver's words, version and status; the key points shown on the form
tools/signup/src/worker.js      the program: every address it answers, the rules, the database work
tools/signup/src/pages.js       the HTML of every page it shows
tools/signup/src/lib.js         helpers: safe HTML, dates, tokens, calendar files, spreadsheet files
tools/signup/schema.sql         the database tables (safe to run again)
tools/signup/wrangler.toml      Cloudflare settings: the name, the address, the database, the daily timer
tools/signup/make-waiver.mjs    writes the waiver page and the signable PDF from waiver.js
tools/signup/dev.mjs            runs the sign-up on this computer with made-up dates, to look at it
tools/signup/test/              26 tests, and a stand-in database for them
```
No packages are installed and there is no `package.json`: the code is plain JavaScript, the tests use Node's own test runner and SQLite, and Cloudflare's command-line tool is run with `npx wrangler` when needed.

### To change the waiver
1. Edit the words in `tools/signup/src/waiver.js` and **give it a new `version`** (the date of the new text; add a letter for a second one the same day). Check that `highlights` still says what the sections say.
2. `node tools/signup/make-waiver.mjs` (needs a Chromium browser for the PDF, as the Distribution Log form does), then look at the page and every page of the PDF.
3. `node --test tools/signup/test/signup.test.mjs`. One test fails if the page on disk is not what `waiver.js` makes.
4. Commit and push (the site), **and deploy the sign-up** (below), so all three copies change together. Earlier acceptances keep their own version and text.

### To deploy (first time)
From `tools/signup/`, on Dylan's Mac.
1. `npx wrangler login`: a browser window opens; he allows it. (Done Nov 28, 2026. The log-in is kept on the Mac and may need doing again after some weeks.)
2. `npx wrangler d1 create mercy-volunteers`, and put the `database_id` it prints into `wrangler.toml` (the id is not a secret). (Done Nov 28, 2026. Do not run it again: the database exists.)
3. `npx wrangler d1 execute mercy-volunteers --remote --file=schema.sql` (Done Nov 28, 2026: eight tables.)
4. `npx wrangler deploy`. Cloudflare makes the `volunteer` DNS record and its certificate by itself. (Done Nov 28, 2026. The first deploys could not register the daily timer, because the account had never opened Workers & Pages in the dashboard, which is what gives an account its `workers.dev` name. Dylan opened it and the timer registered the same day; a good deploy prints `schedule: 0 15 * * *`.)
5. `npx wrangler secret put ADMIN_PASSWORD`: **Dylan types the password himself** (12 characters or more; the administrator page stays shut until it is set). It is never written to a file or said in a chat.
6. Open `https://volunteer.mercyworksoutreach.org/admin`, log in, add the dates, and try a sign-up from a phone.
7. Then link the site to it, remove the SignUpGenius links and note, and update this section, section 3 and section 9. (Done Nov 28, 2026.)

**Later deploys** are step 4 alone. A change to `schema.sql` also needs step 3.

### Email (on since Nov 28, 2026)
Dylan asked for it that day and approved the cost: Cloudflare's Workers Paid plan, $5 a month for the account, with 3,000 emails a month included (the free plan delivers only to addresses verified on the account). He upgraded the plan and set the domain up for Email Sending in the dashboard (Compute, Email Service, Email Sending, Onboard Domain). Everything is sent from the info@ address through the `EMAIL` binding in `wrangler.toml`.
- **To a volunteer who signs up online:** a confirmation at once, with their dates, a link to their page and to the waiver text they accepted. The page they land on says "We have also emailed you a link" only when Cloudflare accepted the message.
- **The day before a date,** at 15:00 UTC (9 or 10 a.m. Central), a reminder to everyone who signed up online and is still on the list, once each. The daily timer does this; if a deploy ever reports an error about cron schedules, reminders will not go out until it is fixed.
- **How to know the reminders went (Dylan asked, Nov 28, 2026).** Each time any are due, the run writes a line in the Activity page ("Reminders for 2026-12-05: 6 sent"), sends the info@ address a short note with the same count, and marks each person's row on the roster "reminded" with the time. If any could not be sent, both say so. The dates page has a "send reminders now" button that does the same run on demand, for tomorrow's dates only, and never sends anyone a second one; it is the fallback if the timer did not fire. **A morning before a date with no note at info@ by about 10 a.m. means the timer did not run: press the button, then find out why.**
- **To the info@ address** (`NOTIFY_TO`, which forwards to the directors): one short message for each sign-up and each cancellation by a volunteer, with a first name, last initial and the date. No contact details.
- People an administrator adds by hand are never emailed, whether or not they have an email address (Dylan's decision, Nov 28, 2026).
- **To turn volunteer email off:** `EMAIL_VOLUNTEERS = "off"` and deploy. To stop the messages to info@: remove `NOTIFY_TO` and deploy.
- **DNS:** Cloudflare added its sending records under `cf-bounce`, and a DMARC record at `_dmarc` with `p=reject`, which tells other mail systems to refuse mail claiming to be from the domain that Cloudflare did not send. That is right while nothing else sends as the domain. **Before any other service sends mail as the domain, change that record or the mail may be refused.** The forwarding records and the website's records were not changed (checked Nov 28, 2026).
- **Seen to work (Nov 28, 2026):** Dylan signed up with his own address and said both emails came, the confirmation and the note to info@. **Not yet seen: a reminder sent by the timer.** The first is due the morning of Nov 29, 2026, for the date he entered for Nov 30; he was asked to say whether it came. The service was in beta. A failed send is written to the Worker's log in the Cloudflare dashboard and never stops a sign-up.
- **The free alternative, not chosen,** was a separate email company (Resend's free plan: 3,000 emails a month, 100 a day).

### Looking after it
- **Cost and limits:** $5 a month, for the Workers Paid plan that email needs (above). Its allowances are far beyond a volunteer sheet.
- **Back up:** every so often, and before any change to the database, use "Download all" on the administrator page and keep the file with the private records on the Mac (never in the repo).
- **A volunteer who wants to see or cancel their dates** uses "See or cancel your dates" with their email address. Someone added by hand with no email address has to ask; an administrator can remove their spot.
- **To change the password:** step 5 again. Everyone logged in is logged out.
- **To look at it without deploying:** `node tools/signup/dev.mjs`, then `http://localhost:8788`. (Written Nov 28, 2026 but not yet run: the session that wrote it was not allowed to start a local server, and looked at the pages as files instead. Try it before relying on it.)
- **To read the legacy SignUpGenius page:** it fills itself in with its own scripts, so a plain fetch returns an empty shell. Loading it in the headless Chromium on Dylan's Mac with `--dump-dom --virtual-time-budget=25000` gives the dates and names. Keep what it returns out of the repo.
- **To put many people in at once** (as for the SignUpGenius copy): write the SQL to a file **outside the repo**, run it with `npx wrangler d1 execute mercy-volunteers --remote --file=...`, check the counts and the public schedule, and delete the file. Give each registration a random token of 24 URL-safe characters, `source` 'admin' and `waiver_method` 'none'.
- **Not built** (SignUpGenius has them; add only if asked): a waiting list for a full spot, swapping spots between volunteers, signing up several people at once (each adult must accept the waiver themselves), and a search of past volunteers.
- **Checked:** by the tests, and by looking at every page at a desktop width and at 390 px in Chromium, from files, with made-up people. On the real service (Nov 28, 2026): the empty schedule loads with the site's styles and fonts, the safety headers are sent, no cookie is set, and the administrator page is shut while no password is set. Dylan logged in and used the administrator pages that day and said it seemed to be working. The look-up page was checked live with a made-up address. He then signed up himself and said it works. **Not checked by the session itself on the real service: a sign-up from start to finish, and anything in Safari.**
