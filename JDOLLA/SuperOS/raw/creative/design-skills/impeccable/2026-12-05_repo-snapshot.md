# Impeccable: repo snapshot (source)

Source: `pbakaus/impeccable` (public), commit `fd00b34` dated 2026-12-04, read on 2026-12-05 from a shallow clone. Version 4.13.1, Apache-2.0 licence. Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: the Claude plugin's `SKILL.md` in full, `reference/hooks.md`, `plugin/hooks/hooks.json`, the `scripts/impeccable` launcher. Copied here unchanged: `plugin/skills/impeccable/` text files (references, scripts, checksums). The other 15 harness copies (Cursor, Gemini, Devin and others) and the Rust engine source (`crates/`) were left out.
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- One skill, `/impeccable`, with 24 sub-commands: `shape`, `init` (writes PRODUCT.md), `document` (writes DESIGN.md), `critique`, `audit`, `polish`, `bolder`, `quieter`, `distill`, `harden`, `animate`, `colorize`, `typeset`, `layout`, `delight`, `overdrive`, `clarify`, `adapt`, `optimize`, `live`, `generate` and more. Four page modes: Persuade, Operate, Read, Experience.
- Covers redesigns and app UI as well as new pages, including native iOS/Android screens.
- Needs: the `impeccable` engine, a native binary the launcher downloads from the repo's GitHub releases on first run into a local cache, checked against `engine-checksums.txt` (sha256). Screenshots through its own `shot` command.

## Security review (2026-12-05)
- No hidden or overriding instructions in `SKILL.md` or the references read.
- **Runs a downloaded binary.** The engine is a compiled program fetched from GitHub releases; the checksum guards against a corrupted download, not against the author. Trust level = trust in the author (Paul Bakaus, well known).
- **Optional hook.** `/impeccable hooks on` writes a PostToolUse hook into `.claude/settings.local.json` (project) or `~/.claude/settings.json` (user) that runs the detector after edits to UI files. The Claude plugin form ships `hooks/hooks.json`. Off unless turned on; `hooks off` / `reset` removes it.
- Network: GitHub releases (engine download) only.
