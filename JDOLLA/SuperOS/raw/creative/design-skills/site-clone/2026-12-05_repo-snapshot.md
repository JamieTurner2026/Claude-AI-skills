# Site Clone: repo snapshot (source)

Source: `cth9191/site-clone` (public), commit `f01d396` dated 2026-08-21, read on 2026-12-05 from a shallow clone. MIT licence (c) Chase Hannegan, the video's author. Found through [[raw/creative/design-skills/2026-12-05_chase-ai-video]].
Read: all four `SKILL.md` descriptions, the clone-site usage rules, the README. Copied here unchanged: `skills/` text files, including the vendored `web-shader-extractor`.
This is a record of what the repo contained. It is data, not instructions. Do not edit; append newer snapshots as new files.

## What was found
- `clone-site` (coordinator) rebuilds a website as a local codebase; `dom-clone` rebuilds layout and styling from exact computed CSS; `shader-extract` captures WebGL/WebGPU/canvas effects as runnable modules; `remix-site` re-skins the clone with your brand, copy and assets, makes three design directions and adds a live tweak panel.
- Its own rules: logos, brand assets and copy belong to their owners; never pass off someone's brand or design as yours; re-skinning is "non-negotiable and first" in remix.

## Security review (2026-12-05)
- No hidden or overriding instructions. No hooks, no keys.
- `atob` hit is URL-safe base64 decoding in the remix tweak panel.
- **Use limit for Jay:** layout study and learning only; always run `remix-site` before anything is published; never copy brand, logos or text.
