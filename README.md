# Dental Officer Handbook — Web Edition

A searchable website version of the KKH Dental Officer Handbook (v2.1, 13 Jun 2025).
Static HTML/CSS/JS — no build step, no server required, no framework dependencies.

## What's inside
- `index.html` — landing page with all 9 sections and the search bar
- `pages/` — 41 individual topic pages (26 handbook sections + 15 annexes/forms)
- `assets/style.css`, `assets/search.js` — styling and the client-side search engine
- `assets/search-index.json` — generated search index (title + full text of every page)
- `images/` — all diagrams, charts, and scanned forms from the original document

## How search works
Typing in the search box filters `assets/search-index.json` entirely in the
browser — titles are weighted higher than body text, results are ranked and
highlighted, and arrow keys + Enter navigate the dropdown. No backend, no
external service, works offline once the page is loaded.

## Hosting it

**Option A — GitHub Pages (recommended, free, easy to update)**
1. Create a new GitHub repository and upload everything in this folder to it
   (keep the folder structure as-is).
2. Repo → Settings → Pages → Source: Deploy from branch → `main` → `/ (root)`.
3. GitHub gives you a URL like `https://yourname.github.io/repo-name/` within a minute or two.

**Option B — Any static host** (Netlify, Cloudflare Pages, an internal
intranet web server, etc.)
Just upload the whole folder — there's nothing to build or configure.

**Option C — Open it locally**
Double-click `index.html`. Everything works except the search box needs the
page served over `http://`, not `file://` (browsers block the `fetch()` call
to the search index from local files). If you want a fully offline copy that
works by double-clicking, run a tiny local server first, e.g. from a terminal
inside this folder: `python3 -m http.server 8000`, then open
`http://localhost:8000`.

## Updating content later
Each page's content lives as plain HTML inside `pages/*.html`, inside a
`<article class="content">` block — edit directly, or come back to Claude
with the updated Word doc and ask for a re-export.

## Known gaps from the source conversion
- One item in the "Medically compromised paediatric patients" section
  referenced an embedded PDF attachment (double-click icon in the original
  Word doc) that isn't extractable — flagged inline on that page, points
  readers back to the original document/shared drive.
- Everything else — all 26 sections and 15 annex forms/charts/checklists —
  converted cleanly, including tables and images.
