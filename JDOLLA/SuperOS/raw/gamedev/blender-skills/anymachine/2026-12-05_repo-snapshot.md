# AnyMachine: repo snapshot (source)

Source: `apekshik/anymachine` (public), commit `d7b9bbd` dated 2026-11-28, read on 2026-12-05 from a shallow clone. MIT licence. Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: README, `PIPELINE.md`, the per-machine script list. Copied here: README, `PIPELINE.md`, licence. The machine folders (stilt walker, quadruped, spider, backpacks, laptop, hard-surface; 270 MB with renders and GLBs) were left out.
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- Not a skill: a written pipeline (`PIPELINE.md`) an agent follows to build machines that move in Blender from one concept painting: each part from one Python script, real pivots and hydraulics, a rig, animations, checks, GLB export. Worked examples: a 30 m walker with 160 parts and a 104-bone rig, a quadruped, a spider.
- `FAL_KEY` (fal.ai, paid) only to regenerate reference images and motion clips; building, rendering and checks need no key.

## Security review (2026-12-05)
- `rm -rf` lines only clear each example's own output folders. `subprocess` starts Blender. No hooks.
