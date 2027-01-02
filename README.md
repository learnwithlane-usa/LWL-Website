# Learn With Lane — Website

learnwithlane.com: GitHub Pages with Jekyll on. Pushes to `main` go live in about a minute.
Redesign plan and status: `G:/AI/Business/Learn With Lane/WEBSITE_REDESIGN_PLAN.md`.

## Pages (publisher-first since 2026-12-24)

| File | Purpose |
|------|---------|
| `index.html` | Home: hero, eight subjects (link to `workbooks.html#<subject>`), paperbacks, free-worksheets strip, About David |
| `main-idea-worksheets.html`, `making-inferences-worksheets.html`, `grade-3-reading-test-prep.html`, `rounding-worksheets.html`, `long-division-worksheets.html` | The five skill pages (2027-01-02, see below) |
| `class-list-confirmed.html` | Where Brevo's confirm link lands: "You're on the list" with the five sets. The name is fixed inside the Brevo form |
| `oklahoma-homeschool-classes.html` | Redirect stub to Home. Creature Card Lab was removed 2026-12-24 (0 sign-ups); the old pages are in git before that date |
| `workbooks.html` | Amazon shelf (`#paperbacks`), then paid TPT packs in eight subject sections |
| `free-phonics-worksheets.html` | Free TPT samplers only, as a filterable library (step 6, 2026-11-16). Paid tiles live on `workbooks.html` |
| `zh-tw/index.html` | English Lessons (the only ESL page): Conversational $15 / Structured $25, Cal.com booking, English summary. Own Chinese header/footer (not the shared include) |
| `intro.html`, `classroom.html`, `privacy.html`, `terms.html`, `404.html` | Older pages on the shared header/footer |
| `services-scheduling.html`, `schedule-a-class/` | Redirect stubs to `/zh-tw/` (English lessons moved there 2026-10-24) |
| `reading-tutor-oklahoma.html` | Redirect stub to Home (reading tutoring no longer offered, 2026-10-24) |
| `playbook.html`, `learning-tools/` | Redirect stubs to Free Worksheets. `playbook-access-f5a238088a20.html` stays live, unlinked, for direct buyers |

## How pages are built

- Every page except `zh-tw/` and the redirect stubs starts with front matter (`---` / `---`) and uses
  `{% include head-fonts.html %}`, `{% include header.html %}`, `{% include footer.html %}` from `_includes/`.
  A nav change is one edit in `_includes/header.html`.
- The gold header button reads `page.header_cta_text` / `page.header_cta_url` from front matter, default
  "Shop on TPT". The current page is underlined by `js/script.js`.
- Keep Liquid to those forms; `tools/preview.py` only understands them.

## Skill pages and the email sign-up (since 2027-01-02)

- Niche: small-group help for kids in grades 3-5 who are behind, reading first. Plan and the numbers behind it:
  `G:/AI/Business/Learn With Lane/SITE_PLAN.md`.
- PDFs (`downloads/worksheets/`) and page images (`images/skills/`) come from `python tools/build_topic_assets.py`. Rerun it
  whenever one of those free sets is rebuilt. **Only sets that are free on TPT (or made for the site) may go there**: TPT Exclusive
  forbids giving away a resource we charge for on TPT.
- `js/skills.js` runs the click-to-check questions (`.try`) and the problem makers (`.maker`, `data-maker="rounding"` or `"division"`).
- `_includes/skill-pages.html` is the list of skill pages (home, free page, confirm page, each skill page). Add a new page there, in the
  footer, in `sitemap.xml` and in `llms.txt`.
- `_includes/signup.html` is the Brevo form (list 5, double opt-in). Setup and test steps: `Business/Learn With Lane/Email/BREVO_SETUP.md`.
- GA4 events: `worksheet_download`, `worksheet_made`, `store_click` (tpt or amazon), `generate_lead` (sign-up).
- Changed `css/styles.css`, `js/script.js` or `js/skills.js`? Bump the `?v=` number where it is linked.

## Free page library (since 2026-11-16)

- A new free card needs `data-cat` (phonics, reading, grammar, morphology, math, ef) and its bullet list
  inside `<details class="ws-more"><summary>What&rsquo;s inside</summary> ... </details>`. Bump that chip's count
  and the "All" count in the `.ws-chips` bar. A card with no `data-cat` shows only under All.
- Chips deep-link: `/free-phonics-worksheets.html#reading`.
- The hero lead no longer lists skills (the meta description still does). Old `apply_site_card.py` scripts that
  assert on the lead's skill list need that assert removed.
- **Paid tiles go on `workbooks.html` only.** `launch_site_patch.py` scripts written before 11-16 anchor on the free
  page's `ws-pack` grid, which is gone; point copies at `workbooks.html` (same tile markup).

## Workbooks page (since 2026-12-24)

- Sections: `reading`, `fluency`, `word-study`, `phonics`, `grammar`, `math`, `study-skills`, `assessment`. Tile markup did not
  change, so `launch_site_patch.py` still works: anchor a new tile on a tile **in the same subject**.
- A new paperback goes on the shelf only once it shows Add to Cart: one `<li class="book">`, a 510 x 660 front cover in
  `images/books/`, the KDP price. A KDP price change means changing it here too. The home page states how many
  paperbacks there are and the price range ("Thirteen ... $9.99 to $14.99"): update both.

## No home location (since 2026-12-30)

No town, region or lake on any page, in schema or in `llms.txt`. "Oklahoma-certified" stays: it names the license.

## Local preview (no Ruby on this machine)

```
python tools/preview.py               # builds _preview/ and serves http://localhost:4000
python tools/preview.py --port 8770   # what G:/AI/.claude/launch.json "lwl-site" runs (8765 is held by another local service)
```

## Brand

Navy `#1d4e6f`, gold `#f5c542`, orange accent `#d8893f`, cream `#fffaf0`, line `#e6dcc8`.
Headings Baloo 2, accents Patrick Hand (Google Fonts), body system sans. Tokens live at the top of
`css/styles.css`. Owl art in `images/owl-*.svg` is copied from `G:/AI/Clipart/lwl_owl_color_*.svg`.
`images/share-home.png` comes from `TPT_Launch_Packs/_store_graphics/build_site_graphics.py` (`share_home()`).

## Deploy

1. Create / use repo `learnwithlane-usa/LWL-Website`, push these files to `main`.
2. **Settings → Pages →** Deploy from a branch → `main` / root.
3. DNS at your registrar: four `A` records for the apex (`185.199.108.153`,
   `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a `CNAME` for `www`
   pointing to `learnwithlane-usa.github.io`.
4. After DNS propagates, enable **Enforce HTTPS** in Settings → Pages.

Full step-by-step deployment notes are in `HANDOFF_GUIDE.md`.
