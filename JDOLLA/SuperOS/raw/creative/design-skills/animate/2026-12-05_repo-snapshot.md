# Animate: repo snapshot (source)

Source: `cth9191/animate` (public), commit `7e5eb56` dated 2026-10-05, read on 2026-12-05 from a shallow clone. MIT licence. By the video's author. Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: `SKILL.md` description, README requirements, tool list. Copied here unchanged: `plugins/animate/skills/animate/` text files.
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- Short procedural animations (explainer, history, small story) as one canvas file with a synthesised score, rendered frame by frame to MP4. Styles: cut paper, crosshatch ink, riso print, sketchbook, manim-style maths, pixel art, isometric line art; new styles from references. Intake, then three check-ins.
- Needs: Node 18+, Playwright with Chromium, ffmpeg.

## Security review (2026-12-05)
- No hidden or overriding instructions. No hooks, no keys, no network beyond docs links. `execSync` runs ffmpeg and the renderer.
