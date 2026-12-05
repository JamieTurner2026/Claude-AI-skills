# /awwwards and /jury: repo snapshot (source)

Source: `juliobsz/skills` (public), commit `65131d3` dated 2026-11-30, read on 2026-12-05 from a shallow clone. MIT licence. Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: both `SKILL.md` files' descriptions and structure, the README requirements, the scripts list. Copied here unchanged: `awwwards/` and `jury/` text files. Tests left out.
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- `/awwwards`: builds an award-level site from one line ("make me a portfolio, my name is Ana"): concept, art direction, type, motion, WebGL, page transitions, real content, SEO, accessibility, performance, then visual QA in a browser. Next.js by default, Astro for animation-heavy sites.
- `/jury`: scores any site like an Awwwards jury from evidence only: screenshots of every page type (desktop, throttled phone, reduced motion), LCP, CLS, FPS, axe accessibility, keyboard focus, SEO and metadata; a fresh critic that never sees the code scores Design, Usability, Creativity, Content and six developer areas, with a ranked fix list.
- Needs: Node 22.20+ (helper scripts 20+), Playwright and axe-core in the site's project.

## Security review (2026-12-05)
- No hidden or overriding instructions. `jury` stops and reports when it meets a bot challenge or login wall instead of getting round it.
- Scripts serve and screenshot the site locally (127.0.0.1). No hooks, no keys.
