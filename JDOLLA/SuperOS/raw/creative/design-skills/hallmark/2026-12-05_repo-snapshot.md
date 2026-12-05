# Hallmark: repo snapshot (source)

Source: `Nutlope/hallmark` (public), commit `04977e1` dated 2026-11-11, read on 2026-12-05 from a shallow clone. Version 2.0.0, MIT licence. "Powered by Together AI." Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: `SKILL.md` (the Floor, Flow, pre-flight), `references/flow.md`, `references/imagery.md`, `scripts/install-hook.mjs`, `scripts/lint-hook.mjs`. Copied here unchanged: `skills/hallmark/` text files; images left out.
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- New pages only, unless named (`/hallmark redesign <path>`, `/hallmark audit <path>`). A 16-rule "Floor" that cannot be waived (tokens for every colour and font, no `transition: all`, focus-visible everywhere, reduced-motion fallbacks, no invented metrics or testimonials, no purple-to-blue gradients, hero fits 1280 x 800, about 80 words per screen), then "Reflex" gates waivable with a reason.
- Flow: read the project, ask once (material, audience, use, tone), deal a theme so consecutive builds differ, build, then run `sloplint.mjs --render` until clean.
- Respects a root `DESIGN.md` as a locked system (pairs with Awesome DESIGN.md).
- Needs: Node for `sloplint`. Optional `TOGETHER_API_KEY` for generated comps and images (paid Together AI).

## Security review (2026-12-05)
- No hidden or overriding instructions. The one "silently" is about inferring a genre without asking.
- **Optional hook.** `node scripts/install-hook.mjs` adds a PostToolUse hook to `~/.claude/settings.json` or the project's `.claude/settings.json` that lints UI files after writes. Only if run.
- Network: Wikimedia and Google Fonts/Fontshare for page assets; `api.together.xyz` only when `TOGETHER_API_KEY` is set and generated images were asked for.
