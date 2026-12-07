# Mandi Sir's Adda — Learn from the Mandi (local rebuild, student-first design)

A working local replacement for the broken Lovable app `mandi-sir-knowledge-compass.lovable.app`,
rebuilt from the owner's two reference screenshots (landing page + chat page, 2026-11-10).

**Subject:** Dr. Prasad Teegalapally — “Mandi Sir”, Professor of Student Start-ups, IIM Mumbai (erstwhile NITIE Mumbai), creator of the Maha Mandi pedagogy (Sell–Think–Learn).

## Run locally
```bash
cd ~/dr-prasad-mandi-site
python3 -m http.server 8765
# open http://localhost:8765
```
No build step, no dependencies. Chat is saved only in your browser (localStorage), max 2000 chars — same promise as the original.

## Files
- `index.html` — professional editorial design: hero with market-ticket motifs, audience finder (Student/Teacher/Founder/Parent), interactive learning paths, searchable knowledge library, about timeline, sourced chat, FAQ
- `styles.css` — "market bulletin" design system (paper cream, ink-brown, marigold/orange, leaf-green stamps, dashed tickets, ticker)
- `knowledge.js` — 12 source-grounded knowledge entries (paraphrases, with real source links; no invented quotes)
- `app.js` — library search/filter, saved learning-path progress, keyword chat search with “Searched the transcripts ✓ Completed” UI, sources + labelled interpretation + copy-notes, Telugu toggle
- `brain.js` — **Mandi Adda** (right-side panel, bottom-right ☕ pill): a student-corner chat that teaches in Mandi Sir's documented style — Measure (tailor) → Fit → Sell (market test) → Debrief homework — over the same sourced knowledge base. Presented as a student-made corner inspired by his classes, not Mandi Sir himself
- `assets/mandi-art.jpg` — mandi illustration cropped from the owner's reference screenshot
- Audience-card icons are hand-drawn inline **flat 2D SVG illustrations** (graduation cap + books, apple + book, rocket, adult + child) in a Google Material style — no emojis there, and no photos anywhere on the page (owner's choice: the mandi illustration is the hero visual)

## Sources baked in
ContraMinds Ep065 “Why Markets Make The Best Classrooms” · HeadRock Show HRS16 · The Brand Called You (tailor → professor) · VenturEdu Mentor Sprints · T. Prasad (2004) “MANDI: Learning Management Through Field Sales Experience” · IIM Mumbai faculty profile · PaGaLGuY 2005 / DNA reports / student testimonials.

## Honesty notes
- Independent assistant — not Mandi Sir himself, not affiliated with IIM Mumbai.
- Scaling: his documented sources cover scaling the *pedagogy and student ventures*, not a step-by-step operations playbook. The assistant says so instead of inventing one.
- “33 podcasts / 20 testimonials / 19 videos” from the old Lovable hero were unverifiable externally, so the hero now shows verified milestones (1998 / 2004 / 2007).

## Next steps (optional)
- Deploy: any static host (Vercel/Netlify) — just upload this folder.
- Add a real LLM backend later: point `app.js` search at your API while keeping the same source-citation UI.
