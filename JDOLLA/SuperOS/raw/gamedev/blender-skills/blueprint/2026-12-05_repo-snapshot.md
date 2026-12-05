# Blueprint: repo snapshot (source)

Source: `Nyxera0x/blueprint` (public), commit `2d3463e` dated 2026-11-24, read on 2026-12-05 from a shallow clone. MIT licence. Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: `SKILL.md` description, README, `kit/bkit.py` header, `tools/music.py`. Copied here unchanged: text files (skill, kit, house scripts, sound kit). Audio samples and renders left out.
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- Turns a floor plan, pen sketch or reference images into a photoreal 3D house in Blender (every footing, post, board, tatami mat and roof panel its own object), checks stills against the references, then films the house building itself on top of the input and walks inside.
- Needs: Blender 4.2+, Python 3 with Pillow (plus OpenCV and NumPy to read a plan image), ffmpeg. CC0 materials downloaded once from Poly Haven into `~/.blueprint/polyhaven`.

## Security review (2026-12-05)
- No hidden or overriding instructions. No hooks.
- Network: Poly Haven API (free CC0 assets). `tools/music.py` calls ElevenLabs only with Jay's own key, for an optional music track; the sound effects are made in code.
