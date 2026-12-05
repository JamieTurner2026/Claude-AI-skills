# Blender to Web: repo snapshot (source)

Source: `cth9191/blender-to-web` (public), commit `23c7eeb` dated 2026-12-03, read on 2026-12-05 from a shallow clone. MIT licence (c) Chase AI, the video's author. Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: both `SKILL.md` descriptions, README. Copied here unchanged: `skills/` text files (both skills, templates, tools). Examples and images left out.
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- `blender-by-parts`: builds a detailed object in headless Blender from one file of numbers with a team of agents: a lead that never models, one builder per section owning one Python file, fresh inspectors that check the numbers, fresh blind judges comparing with a reference.
- `blender-to-web`: takes a Blender model to a live Three.js page: cut what cannot be seen, bake the real materials, per-part colour, named section nodes, meshopt; page patterns (film hero, a still that dissolves into live 3D, view modes, teardown), fallbacks.
- Needs: Blender 5.x, Python 3.10+ with Pillow, Node.

## Security review (2026-12-05)
- No hidden or overriding instructions. No hooks, no keys. `subprocess` starts Blender; network only to a local preview server.
