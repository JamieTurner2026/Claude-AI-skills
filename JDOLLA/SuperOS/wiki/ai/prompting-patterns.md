---
title: Prompting patterns that fit the Super OS
dept: ai
type: howto
sources:
  - raw/ai/prompting/2026-12-01_anthropic-docs-notes.md
updated: 2026-12-01
last_used: 2026-12-01
---
# Prompting patterns that fit the Super OS

What Anthropic's docs recommend, and where the OS already does it. Source: [[raw/ai/prompting/2026-12-01_anthropic-docs-notes]]. Checklist for writing a skill: `docs/SKILL-WRITING.md`.

- **Say the role in one sentence.** The skills open with a `Department:` line and a tier; a role sentence is optional but cheap.
- **Fixed output format.** Name the sections in order. The read-only report skills do this and a test pins the headings.
- **Examples help most when they are few and relevant** (Anthropic suggests 3-5). The OS's classifier prompts (inbox triage, learning diagnosis) give a format, not examples; adding one example each is the first thing to try if their output drifts.
- **Fence untrusted text and tag it** (`<untrusted-data>`). Anthropic recommends XML tags to separate parts of a prompt; the OS uses one tag for data it must not obey.
- **Chain draft, review, improve** only when you want to inspect the middle step. The OS does this across runs (a report, then the weekly review), not inside one prompt.
- **Temperature, hooks and per-run settings are not set in a skill.** Runs start with `--restricted`; the tier sets the model and effort.
