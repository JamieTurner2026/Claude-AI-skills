# Taste Skill: repo snapshot (source)

Source: `Leonxlnx/taste-skill` (public), commit `952435f` dated 2026-11-27, read on 2026-12-05 from a shallow clone. Version 2.5.1 (skill name `design-taste-frontend`), MIT licence. Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: `SKILL.md` (house rules, outline, frontmatter hook), `scripts/gate.mjs` header. Copied here unchanged: `skills/taste-skill/` text files, including `assets/` components (5.5 MB of JS/HTML/CSS). Images and fonts were left out, so the copy is for reading, not running.
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- Builds company websites "at the level of figma.com and x.ai": nine house rules (one section per screen, no captions under images, real photographs, hover micro-animations, shader scenes only on tech/gaming pages), a page plan chosen by the kind of business, a component library, and a checker plus "finish gate" that test the page in a real browser at 1440, 1024, 768 and 390 wide.
- Needs: Node 22+, Chrome/Edge/Chromium, ffmpeg optional.

## Security review (2026-12-05)
- No hidden or overriding instructions found.
- **Always-on Stop hook.** The `SKILL.md` frontmatter declares a `Stop` hook (timeout 600 s) that runs `scripts/gate.mjs --hook claude` whenever Claude tries to finish a turn. With no build "armed" (`.taste-skill/` absent) it allows silently. With a build armed it can block Claude from stopping until the page passes, capped (about 4 blocks per build, 30 per 6 hours). Not harmful, but it changes how every session ends while the skill is loaded.
- `eval(` hits are Playwright `page.eval` calls in screenshot scripts. `child_process` only starts the browser and ffmpeg.
- Network: stock photos (Unsplash, Wikimedia), Google Fonts, used by the pages it builds.
