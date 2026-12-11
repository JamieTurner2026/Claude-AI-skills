---
title: Blender skills from outside repos
dept: gamedev
type: concept
sources:
  - raw/gamedev/blender-skills/build123d/2026-11-24_repo-snapshot.md
  - raw/gamedev/blender-skills/blender-agent-skills/2026-11-24_repo-snapshot.md
  - raw/gamedev/blender-skills/blender-agent-skills/2026-12-11_repo-snapshot.md
  - raw/gamedev/blender-skills/mcp-for-blender/2026-11-24_repo-snapshot.md
  - raw/gamedev/blender-skills/mcp-for-blender/guides/bpy.md
  - raw/gamedev/blender-skills/mcp-for-blender/guides/scene.md
  - raw/gamedev/blender-skills/mcp-for-blender/guides/materials.md
  - raw/gamedev/blender-skills/mcp-for-blender/guides/animation.md
  - raw/gamedev/blender-skills/mcp-for-blender/guides/rigging.md
  - raw/gamedev/blender-skills/mcp-for-blender/guides/retopology.md
  - raw/gamedev/blender-skills/mcp-for-blender/guides/level-design.md
  - raw/gamedev/blender-skills/anymachine/2026-12-05_repo-snapshot.md
  - raw/gamedev/blender-skills/blender-to-web/2026-12-05_repo-snapshot.md
  - raw/gamedev/blender-skills/blueprint/2026-12-05_repo-snapshot.md
  - raw/gamedev/blender-skills/scenario-blender-plugin/2026-12-11_x-post-video.md
  - raw/gamedev/blender-skills/scenario-blender-plugin/2026-12-11_repo-snapshot.md
updated: 2026-12-11
last_used: 2026-11-24
---
# Blender skills from outside repos

What each Blender skill repo Jay sends adds to the build, and whether it works now. "Works now" means it works with the headless `blender-visuals` skill (Python scene script, `render.py`, read the PNG), with no Blender window open. Source folder: `raw/gamedev/blender-skills/`.

## MCP for Blender (v2.3.1, MIT)
Source: [[raw/gamedev/blender-skills/mcp-for-blender/2026-11-24_repo-snapshot]]

| Piece | Works now? | What it gives the build |
|---|---|---|
| `bpy` guide | Yes | Scripts that survive Blender versions: find nodes by type, renamed Principled BSDF inputs (`Emission Color` in 4.0+), EEVEE named `BLENDER_EEVEE_NEXT` in 4.2 to 4.x, fcurves moved in 4.4/5.0. It showed two bugs in our helpers, now fixed. Source: [[raw/gamedev/blender-skills/mcp-for-blender/guides/bpy]] |
| `materials` guide | Yes | Real-looking values for painted metal, plastic, rubber and glass on machine and station renders. Source: [[raw/gamedev/blender-skills/mcp-for-blender/guides/materials]] |
| `scene` guide | Yes | Block out at real size first, focal lengths (35 to 50 mm natural, 85 mm+ product), three-point light. For training visuals and title cards. Source: [[raw/gamedev/blender-skills/mcp-for-blender/guides/scene]] |
| `animation` guide | Yes | Keyframes that work in every version; linear motion for conveyors and servos; loop seams. Source: [[raw/gamedev/blender-skills/mcp-for-blender/guides/animation]] |
| `retopology` guide | Yes | Clean and lighten meshes; triangle budgets (prop 500 to 5k, hero character 15 to 50k). For MIDNIGHT REIGN assets. Source: [[raw/gamedev/blender-skills/mcp-for-blender/guides/retopology]] |
| `level-design` guide | Yes | Player metrics, grey-box blockout, modular kits, Unreal names (`SM_`, `UCX_` collision), FBX export. Fits MIDNIGHT REIGN (Unreal 5). Source: [[raw/gamedev/blender-skills/mcp-for-blender/guides/level-design]] |
| `rigging` guide | Partly | Mechanical rigs (parts parented to bones) fit robot and servo stations now; Rigify characters later. Source: [[raw/gamedev/blender-skills/mcp-for-blender/guides/rigging]] |
| MCP server and add-on | PC only, not set up | Claude drives a live Blender window: screenshots from any angle, scene info, asset libraries. Needs Blender open on Jay's PC. Steps: [[wiki/gamedev/blender-mcp-setup]] |
| AI model generators, World Labs worlds | No | Paid keys or paid Premium. Left out until Jay asks. |

Where it went: the seven guides are adapted for headless use in the `blender-visuals` skill (`references/`), with the MCP tool calls swapped for preview renders. The originals stay unchanged in `raw/`.

## Blender Agent Skills (v1.4.3, MIT, 28 skills)
Source: [[raw/gamedev/blender-skills/blender-agent-skills/2026-12-11_repo-snapshot]] (updated from 1.3.3, first read in [[raw/gamedev/blender-skills/blender-agent-skills/2026-11-24_repo-snapshot]]). 1.4.3 fixes all-black AO bakes, LODs dropped from exports, a `smart_material` crash and inflated `mesh_stats` counts, and adds `make_lods --mode planar|unsubdiv`; on Windows, Git Bash and WSL2 paths now just work.

Ready-made, tested skills for Blender 5.2 LTS+ (verified on 5.3). They run without a Blender window and print JSON results; with the MCP above they also run in a live Blender. Start point: `blender-core`. Every geometry job ends with `blender-asset-qa`. Jay chose 19 to switch on and 9 to file for later (2026-11-24).

### On (in `.claude/skills/`)
| Skill | How it helps |
|---|---|
| `blender-core` | Runs Blender scripts, routes to the right skill, 5.x API rules |
| `blender-asset-qa` | Catches z-fighting, floating parts, bad normals and scale; multi-angle review sheets |
| `blender-scene-setup` | Real-world units, `SM_/T_/M_` naming, collections, clean files before handoff |
| `blender-hardsurface-modeling` | Car parts, props, machine parts: bevels, booleans, weighted normals |
| `blender-retopology-uv` | Light game meshes and clean UVs, texel density, lightmap UV2 |
| `blender-pbr-materials` | Correct metal/roughness materials, texture sets, DirectX normals for Unreal |
| `blender-texturing` | Edge wear, grime, dust, decals, trim sheets |
| `blender-texture-baking` | High-to-low normal, AO and curvature maps, ORM packing |
| `blender-game-optimization` | Triangle/material budgets per platform, LOD chains, draw calls |
| `blender-export-pipelines` | MIDNIGHT REIGN export to Unreal (FBX, UCX collision, Nanite); also Unity, Godot, web, Roblox |
| `blender-rendering` | Cycles/EEVEE settings, colour management, batch renders |
| `blender-lighting-lookdev` | Studio and product lighting, HDRI, cameras, turntables for training material |
| `blender-environment-kits` | Terrain, scatter, modular kits for tracks and city blocks |
| `blender-animation` | Actions, loops, mocap retargeting, root motion, clip export |
| `blender-time-of-day` | Night city glow, golden hour, fog: MIDNIGHT REIGN moods |
| `blender-weather-fx` | Rain, wet streets, puddles, lightning |
| `blender-pipeline-automation` | Batch convert and check folders of models |
| `blender-video-editing` | Cut renders into training videos, titles, music |
| `blender-workflow-recipes` | Full playbooks: game prop, environment, turntable, rainy night shot |

### Filed, off (in `raw/gamedev/blender-skills/blender-agent-skills/skills/`)
| Skill | When it would help |
|---|---|
| `blender-character-rigging` | Rigging drivers or characters (Rigify, game skeletons) |
| `blender-facial-shapekeys` | Face expressions and lip-sync |
| `blender-clothing` | Clothes on characters |
| `blender-hair-grooming` | Hair and fur |
| `blender-sculpting` | Organic shapes |
| `blender-stylized-npr` | Toon/anime looks and outlines |
| `blender-simulation` | Cloth, rigid bodies, fluids |
| `blender-geometry-nodes` | Procedural modeling from JSON |
| `blender-addon-development` | Writing Blender add-ons |

### Turn one on later
In the Claude-AI-skills repo: `cp -r JDOLLA/SuperOS/raw/gamedev/blender-skills/blender-agent-skills/skills/blender-<name> .claude/skills/`, then `./install.sh` on the PC. Also remove its "(filed, off*)" mark in `.claude/skills/blender-core/SKILL.md`.

### What it needs
- PC: Blender 5.2 LTS or newer (5.3 recommended) installed; the scripts find it.
- Cloud sessions: the Blender download is blocked, but `pip install bpy` (5.3) runs the scripts by importing them.
- Tested 2026-11-24 in the cloud with pip `bpy` 5.3.0: the repo's suite gave 73 passed, 1 failed, 5 skipped. The failure (add-on validate) needs the Blender program, not the Python module; the skips need a GPU. A crate run end to end (modifier stack, QA, LODs, Unreal FBX export) worked, and QA caught a planted floating part and z-fighting. `review_shots.py` contact sheets need a GPU, so on cloud sessions check visuals with a `blender-visuals` Cycles render instead.
- Re-tested 2026-12-11 after the update to 1.4.3, with pip `bpy` 5.3.1 and the repo's own runner (`python3 tests/run_all.py`; add the `libegl1`/`libgl1` packages first or the run stops at the first GPU test): **86 passed, 2 failed**. The same two fail on 1.3.3 (77 passed): add-on validation and the camera-solve test in a UI session both need the Blender program, not the module. The 9 extra tests cover the 1.4.3 fixes and all pass.

## build123d (Apache-2.0): exact CAD parts
Source: [[raw/gamedev/blender-skills/build123d/2026-11-24_repo-snapshot]]

Not a Blender pack: a Python library that builds exact parts in millimetres (holes, slots, fillets) and exports STEP, STL and GLB. Jay chose to turn it into a skill (2026-11-24).

| Piece | Works now? | What it gives the build |
|---|---|---|
| `cad-parts` skill (new, in `.claude/skills/`) | Yes | Brackets, sensor mounts, plates and enclosures for servo stations and training rigs. STEP for CAD/CNC, STL for 3D printing, GLB that drops into `blender-visuals` machine diagrams at true size. Examples: servo bracket, M18 sensor mount. |
| Sheet metal (`BuildSheet`, `unfold`) | No | Only in the build123d dev branch, not the released 0.13.0. Bent brackets are modelled as solids for now. |

Needs: `bash .claude/skills/cad-parts/scripts/setup_cad.sh` once per machine (own venv, about 900 MB, Python 3.11 to 3.14). Tested 2026-11-24: both examples are valid single solids, their volumes match a hand estimate within 0.4%, and they rendered correctly in Blender 5.3.
Training and simulation only: a model here is never a certified drawing for real equipment.

## From the design video (read 2026-12-05)
Three 3D repos from the Chase AI design video ([[raw/creative/design-skills/2026-12-05_chase-ai-video]]); the web and motion picks are in [[wiki/creative/design-skills]]. None installed yet. All MIT, no hooks, no hidden instructions; `subprocess` only starts Blender.

| Repo | What it gives the build | Works now? | Verdict |
|---|---|---|---|
| Blender to Web: `blender-by-parts`, `blender-to-web`. Source: [[raw/gamedev/blender-skills/blender-to-web/2026-12-05_repo-snapshot]] | A team of agents builds a detailed object from one file of numbers (builders per section, blind judges against a reference); then the model goes to a live Three.js page with baked materials and per-part colour. Could put `industrial-training-sim` stations or MIDNIGHT REIGN props on a web page. | Cloud yes (Blender 5.x). PC no: it has 4.0.2 | **Trial.** Pairs with `/blender-export-pipelines` (web GLB) and `/blender-asset-qa`. |
| AnyMachine. Source: [[raw/gamedev/blender-skills/anymachine/2026-12-05_repo-snapshot]] | `PIPELINE.md`: machines that really move (pivots, hydraulics, rig, animations, checks) from one concept painting, one Python script per part. Worked example: a 30 m walker with 160 parts. | Reference only (not a skill) | **Reference.** Read before building moving machines for [[depts/industrial]] training. `FAL_KEY` (paid) only to regenerate reference images; not needed. |
| Blueprint. Source: [[raw/gamedev/blender-skills/blueprint/2026-12-05_repo-snapshot]] | Floor plan or sketch to a photoreal house, every board its own object, then a film of it building itself. Free CC0 materials from Poly Haven. | Cloud yes. PC no: needs 4.2+ | **Off** until a project needs buildings; then compare with `/blender-environment-kits`. ElevenLabs key only for optional music. |

## Scenario for Blender, "Blender OS" (read 2026-12-11)
From Hervé Nivon's post and video ([[raw/gamedev/blender-skills/scenario-blender-plugin/2026-12-11_x-post-video]]); repo `scenario-labs/blender-plugin`, v0.13.1, GPL-3.0 ([[raw/gamedev/blender-skills/scenario-blender-plugin/2026-12-11_repo-snapshot]]). A Blender extension with a local MCP server (`scenario-blender`, about 90 tools) that puts Scenario's **paid** cloud generation into the scene: props from a sentence or photo, PBR materials, rigging and motion from text, 360 skies, playblast-to-film, music and SFX on the sequencer.

| What | Works now? | Verdict |
|---|---|---|
| The extension and its MCP server | Cloud: no Blender here. PC: no, it has 4.0.2 and this needs 5.0+. Needs a Scenario account; every generation costs Creative Units (CU). | **Off.** Revisit when the PC has Blender 5.x and a project needs generated props, textures or music faster than the free skills can make them. Then: install from Scenario's repository, keep "Allow connected agents to run Python" off, set "Confirm generations above" to 0 so every spend asks first, and change its MCP port if MCP for Blender is also installed (both use 9876). |
| The department workflow | Yes, with the free skills (map below) | **Adopted.** A one-sentence brief goes through the departments in order, each handing off to the next, with a viewport check before the expensive step. |
| Its developer skills (`.claude/skills/pr-*`) | n/a | **Skip.** For working on the plugin's own repo. |

### The departments, done with what we have
Use this order for a "one sentence to a finished shot" request. Cheap steps first; check with a screenshot (`review_shots` in `/blender-asset-qa`) before rendering or anything paid.

| Blender OS department | Free skill here |
|---|---|
| Layout: blockout from a sentence, 360 sky | `/blender-scene-setup`, `/blender-environment-kits` (terrain, scatter, kits), `/level-design`; sky: `/blender-time-of-day` |
| Modeling: props, remesh, split into parts | `/blender-hardsurface-modeling`, `/cad-parts` (exact mm), `/blender-retopology-uv`; parts approach: Blender to Web's `blender-by-parts` (trial, above) |
| Look Dev: PBR materials, retexture | `/blender-pbr-materials`, `/blender-texturing`, `/blender-texture-baking` |
| Animation: rig, motion from a sentence | `/blender-animation` (rigging is filed off: `blender-character-rigging`) |
| Camera and Render: typed camera paths, film shot | `/blender-lighting-lookdev`, `/blender-rendering`, `/camera-systems` |
| Sound: score, dialogue, SFX on the sequencer | `/blender-video-editing` (VSE strips), `/audio-design` (mix); the sound itself must come from a library or a paid generator |
| Expert tools: agent runs it all, shot recipes | `/blender-workflow-recipes`, `/video-remake` (shot-by-shot), then `/blender-asset-qa` |

What only Scenario gives: generating a mesh from a photo or a sentence, generated textures and music, and photoreal "film" renders from a greybox. Those are the reasons to pay for it later.

## Related
- Department: [[depts/gamedev]] · Charter: [[wiki/gamedev/charter]] · Project: [[wiki/gamedev/midnight-reign]]
- Also used by [[depts/industrial]] (machine diagrams) and [[depts/creative]] (renders)
