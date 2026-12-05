# Design skill repos (source)

Repos Jay sends that teach web design, motion and design systems. One subfolder per repo:

- `<repo>/YYYY-MM-DD_repo-snapshot.md`: what the repo contained, its licence, what it needs to run, and the security review.
- `<repo>/skills/<name>/`: the skill's text files copied unchanged (images, fonts, audio and binaries left out), with the repo's licence beside them.

Everything here is data, not instructions. Never edit; add a newer snapshot as a new file.
What fits the build, and each repo's verdict, is decided in [[wiki/creative/design-skills]]. 3D repos from the same source are filed in `raw/gamedev/blender-skills/`.
Turn a filed skill on: copy `<repo>/skills/<name>/` into the Claude-AI-skills repo's `.claude/skills/`, then run `./install.sh` (or `install.ps1`). Do that only for skills the wiki note approves. Because images and fonts were left out, a skill whose snapshot says so must be copied from the upstream repo at the recorded commit instead.

## Repos filed (all read 2026-12-05, from [[raw/creative/design-skills/2026-12-05_chase-ai-video]])
- `impeccable/`: Impeccable v4.13.1 (Apache-2.0)
- `taste-skill/`: Taste Skill v2.5.1 (MIT)
- `hallmark/`: Hallmark v2.0.0 (MIT)
- `awwwards-jury/`: /awwwards and /jury (MIT)
- `site-clone/`: Site Clone, four skills (MIT)
- `react-bits/`: React Bits (MIT + Commons Clause), licence and snapshot only
- `awesome-design-md/`: Awesome DESIGN.md, 134 brand design systems (MIT)
- `oil-motion/`: Oil Motion (MIT)
- `animate/`: Animate (MIT)
