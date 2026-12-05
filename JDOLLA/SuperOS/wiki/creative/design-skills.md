---
title: Design skills from outside repos
dept: creative
type: concept
sources:
  - raw/creative/design-skills/2026-12-05_chase-ai-video.md
  - raw/creative/design-skills/impeccable/2026-12-05_repo-snapshot.md
  - raw/creative/design-skills/taste-skill/2026-12-05_repo-snapshot.md
  - raw/creative/design-skills/hallmark/2026-12-05_repo-snapshot.md
  - raw/creative/design-skills/awwwards-jury/2026-12-05_repo-snapshot.md
  - raw/creative/design-skills/site-clone/2026-12-05_repo-snapshot.md
  - raw/creative/design-skills/react-bits/2026-12-05_repo-snapshot.md
  - raw/creative/design-skills/awesome-design-md/2026-12-05_repo-snapshot.md
  - raw/creative/design-skills/oil-motion/2026-12-05_repo-snapshot.md
  - raw/creative/design-skills/animate/2026-12-05_repo-snapshot.md
  - raw/gamedev/blender-skills/anymachine/2026-12-05_repo-snapshot.md
  - raw/gamedev/blender-skills/blender-to-web/2026-12-05_repo-snapshot.md
  - raw/gamedev/blender-skills/blueprint/2026-12-05_repo-snapshot.md
updated: 2026-12-05
last_used: 2026-12-05
---
# Design skills from outside repos

The 10 picks (12 repos) from the Chase AI video "Seriously, Watch This Before You Design Anything With Claude Again" ([[raw/creative/design-skills/2026-12-05_chase-ai-video]]): what each adds, the security review, and whether it should be turned on. Nothing here is installed yet. Phase 3 (choose one default per job) and Phase 4 (install, list in the department routers) wait for Jay.

Verdicts: **Trial** = safe to install into a test project and compare. **Reference** = read it, nothing to install. **Off** = filed, not worth turning on yet (reason given).

## The three anti-slop skills (pick one in Phase 3)
All three stop the generic look a model falls into, check the result in a real browser and read a root `DESIGN.md` as a locked design system. No hidden or overriding instructions in any of them.

| Skill | Best at | Watch out for | Verdict |
|---|---|---|---|
| Impeccable v4.13.1 (Apache-2.0). Source: [[raw/creative/design-skills/impeccable/2026-12-05_repo-snapshot]] | Widest: new pages, redesigns, app UI and dashboards, native mobile, 24 sub-commands (`critique`, `audit`, `polish`, `typeset`, `layout`...). Four modes, so a dashboard is held to "Operate" rules, not landing-page flash. | Downloads and runs a compiled engine binary from the author's GitHub releases (checksum-checked). Optional edit hook, off unless `hooks on`. | **Trial.** Strongest fit for the SuperOS dashboard and existing apps. |
| Hallmark v2.0.0 (MIT). Source: [[raw/creative/design-skills/hallmark/2026-12-05_repo-snapshot]] | New pages. A strict 16-rule floor (no invented metrics or testimonials, focus and reduced-motion on everything, hero fits 1280 x 800), a dealt theme so builds don't all look alike, `sloplint` to check. | Leaves existing designs alone unless named. Optional `TOGETHER_API_KEY` (paid) for generated images; leave unset. Optional hook, only if its installer is run. | **Trial.** Strongest fit for new landing pages. |
| Taste Skill v2.5.1 (MIT). Source: [[raw/creative/design-skills/taste-skill/2026-12-05_repo-snapshot]] | Company marketing sites "at the level of figma.com and x.ai", a large component library, a browser checker at four widths. | Declares an **always-on Stop hook**: while installed, every turn's end runs its gate, which can block Claude from finishing until the page passes (capped). Very opinionated (one section per screen, no captions). Copy in `raw/` lacks images and fonts. | **Off for now.** Try only in a throwaway project if the other two disappoint. |

Not known: which one the video recommends (the spoken transcript could not be fetched).

## Judging and building award-level sites
| Skill | What it adds | Verdict |
|---|---|---|
| `/jury` (MIT). Source: [[raw/creative/design-skills/awwwards-jury/2026-12-05_repo-snapshot]] | Scores any site from evidence: screenshots (desktop, throttled phone, reduced motion), LCP, CLS, FPS, accessibility, SEO, then a critic that never sees the code gives scores and a ranked fix list. Stops at login walls and bot checks. | **Trial.** Complements [[wiki/creative/charter]]'s `creative-critic` draft: the critic checks Jay's taste, the jury checks measurements. Needs Node 22.20+ and Playwright in the site's project. |
| `/awwwards` (MIT). Same source | One line to a full award-style site (Next.js or Astro), with QA in a browser. | **Trial later.** Heavy; worth it for a portfolio or a game's landing page, not for app UI. |

## Building blocks
| Repo | What it adds | Verdict |
|---|---|---|
| Awesome DESIGN.md (MIT). Source: [[raw/creative/design-skills/awesome-design-md/2026-12-05_repo-snapshot]] | 134 real brands' design systems, one `DESIGN.md` each, in the format Impeccable and Hallmark read. All 134 are filed in `raw/`. | **Reference.** A starting point for a project's own `DESIGN.md`. Mix and change it; never ship a page that passes itself off as one of these brands. |
| React Bits (MIT + Commons Clause). Source: [[raw/creative/design-skills/react-bits/2026-12-05_repo-snapshot]] | 215+ animated React components and backgrounds, added per project from reactbits.dev. | **Reference.** Not a skill. Free in Jay's projects; the components themselves may not be resold. |
| Site Clone (MIT, four skills). Source: [[raw/creative/design-skills/site-clone/2026-12-05_repo-snapshot]] | Rebuilds a site's layout from exact CSS and captures its WebGL effects, then `remix-site` re-skins it with your brand and makes three directions. | **Trial, with a limit:** for studying layouts and effects. Always remix before publishing; never keep another company's logo, brand or text. |

## Motion
| Skill | What it adds | Verdict |
|---|---|---|
| Animate (MIT). Source: [[raw/creative/design-skills/animate/2026-12-05_repo-snapshot]] | Short explainer videos made in code (cut paper, ink, pixel art, isometric, maths styles) with a generated score, to MP4. Free. | **Trial.** Fits training explainers for [[depts/industrial]] and content for `content-cascade`. Different job from `/video-remake` (that one remakes a reference video in 3D). Needs Node, Playwright and FFmpeg (`npm run ffmpeg:check`). |
| Oil Motion (MIT). Source: [[raw/creative/design-skills/oil-motion/2026-12-05_repo-snapshot]] | Video and image sequences played by scroll, pointer or tilt on a web page (product teardowns, fly-throughs). | **Off.** AI generation needs a paid ZenMux key and the docs are in Chinese. The local part (your own video to a scroll animation) works with Python and FFmpeg; turn it on when a page needs it. |

## 3D (filed under Game Development)
AnyMachine, Blender to Web and Blueprint: verdicts in [[wiki/gamedev/blender-skills]], section "From the design video". In short: Blender to Web **Trial** (cloud now; on the PC after a Blender 5 upgrade), AnyMachine **Reference** (its pipeline suits machines for [[depts/industrial]] training), Blueprint **Off** until a project needs houses.

## Phase 3 test (next, waits for Jay)
Same brief (one landing page and one dashboard screen) through Impeccable and Hallmark, then `/jury` scores both. Keep the winner per job as the default; file the other as off.

## Related
- Department: [[depts/creative]] · Charter: [[wiki/creative/charter]] · Likes: [[wiki/creative/creative-likes]]
- Also used by [[depts/software]] (web apps, the SuperOS dashboard)
