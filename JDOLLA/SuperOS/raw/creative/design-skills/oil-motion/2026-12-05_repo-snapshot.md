# Oil Motion: repo snapshot (source)

Source: `oil-oil/oil-motion` (public), commit `ac8e5a9` dated 2026-11-29, read on 2026-12-05 from a shallow clone. MIT licence (c) Lin Zhihuang. Docs are in Chinese. Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: `SKILL.md` description, README, `references/api-key-setup.md`, `scripts/image_job.py` header. Copied here unchanged: text files (skill, references, scripts, TS assets).
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- Turns AI-generated or existing video and image sequences into web animation driven by scroll, pointer, drag, touch, device tilt, audio or data: plans the motion, makes keyframes and video, packs them into atlases or video, compiles a timeline and wires a runtime. Product teardowns, camera fly-throughs, one-take transitions, green-screen clean-up.
- Needs: Python 3.10+ and FFmpeg for local work. AI generation goes through **ZenMux** (`zenmux.ai`, paid), key entered on a local setup page and kept in the OS keychain.

## Security review (2026-12-05)
- No hidden or overriding instructions found in the parts read. No hooks.
- Network: `zenmux.ai/api/v1` only when generating. Local video work needs no key.
