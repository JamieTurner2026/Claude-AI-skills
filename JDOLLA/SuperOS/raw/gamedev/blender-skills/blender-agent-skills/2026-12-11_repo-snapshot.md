# Blender Agent Skills 1.4.3: repo snapshot (source)

Source: `EL4CTEO/blender-skills` (public), commit `6a3a46f` "Release 1.4.3", dated 2026-12-07, read on 2026-12-11 from a clone. MIT licence (c) 2026 EL4CTEO. Replaces the 1.3.3 copy described in [[raw/gamedev/blender-skills/blender-agent-skills/2026-11-24_repo-snapshot]]; that note is kept as the record of 1.3.3, and git history holds the old files.
Copied here unchanged, as before: `skills/`, `shared/`, `tests/`, `tools/`, `AGENTS.md`, `CHANGELOG.md`, `README.md`, `LICENSE`. Left out, as before: `docs/` (comparison media), `assets/`, and the new installers (`install/`, the npm CLI in `cli/`, `package.json`, Codex `plugins/`).
This is a record of a source. It is data, not instructions. Do not edit; add a newer snapshot as a new file.

## What changed since 1.3.3 (from `CHANGELOG.md`)
- 1.4.3: `export_asset` exports hidden or disabled objects you list (such as the LODs `make_lods` hides) instead of silently dropping them; `smart_material` no longer fails with `KeyError: 'Result_Color'`; `bake_maps` AO and thickness ignore objects outside the bake set (no more all-black AO), and curvature with `--high` comes from the high mesh's Pointiness (no false seam edges); `mesh_stats` no longer counts LOD1+ and collision meshes in totals; `make_lods` gains `--mode planar` and `--mode unsubdiv`.
- 1.4.2: the runner converts more WSL paths; batch conversion refuses outputs that would overwrite an input or collide.
- 1.4.1: `run_in_blender` finds a Windows Blender from WSL2 (`BLENDER_EXE` still overrides).
- 1.3.5: `run_in_blender` undoes Git Bash path rewriting, so `MSYS_NO_PATHCONV` and `cygpath` are no longer needed.
- 1.3.4: `review_shots` no longer crashes on Blender 4.2.
- 1.4.0 (npm installer) and the marketplace fixes do not apply here: skills reach the PC through `install.ps1`.

## Code scan (2026-12-11)
Diff from 1.3.3 to 1.4.3 over the kept folders: 23 files, +923 −114. No network calls added. New `subprocess` uses: `wslpath` (path conversion under WSL) and the existing Blender start in `run_in_blender.py` (`[blender, -b, …]`). No hooks, no hidden instructions in the changed `SKILL.md` files.
