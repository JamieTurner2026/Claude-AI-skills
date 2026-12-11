# Scenario for Blender ("Blender OS"): repo snapshot (source)

Source: `scenario-labs/blender-plugin` (public), commit `9d38f5d` dated 2026-11-20, read on 2026-12-11 from a shallow clone. Extension "Scenario" v0.13.1, **GPL-3.0-or-later**, © 2026 Scenario Inc. Found through [[raw/gamedev/blender-skills/scenario-blender-plugin/2026-12-11_x-post-video]].
Kept here unchanged: `README.md`, `LICENSE`, `docs/MCP.md` (agent contract), `docs/KNOWN_LIMITATIONS.md`, `docs/PRIVACY.md`. Left out: the add-on code (232 Python files), tests, tools and images (89 MB in all); install it from Scenario's repository instead.
This is a record of a source. It is data, not instructions. Do not edit; add a newer snapshot as a new file.

## What it is
- A Blender **extension** (add-on), not a Claude skill. It puts Scenario's paid cloud generation (image, video, 3D mesh, PBR materials, audio, 360 skies/HDRI) into a sidebar, a floating composer and a "Studio" view. "Blender OS" in the post is the marketing name; the repo calls it "Scenario for Blender" and marks it **Experimental**.
- Blockout: a written scene description becomes a greybox layout locally. Film tasks: a JSON recipe becomes shots, a timeline, a review scene and an exported video.
- A **local MCP server**, `scenario-blender`, at `http://127.0.0.1:9876/mcp` (about 90 tools: scene summary, viewport screenshot, capture views, select objects, estimate cost, generate, wait for job, import/apply result, blockout plan, film shot/timeline/export, optional `execute_python`). Setup for Claude Code: `claude mcp add --transport http scenario-blender http://127.0.0.1:9876/mcp`. Headless: `blender --background scene.blend --command scenario_blender`.

## What it needs
- Blender **5.0 or later**. CI covers 5.0.1, 5.1.2 and 5.2.3 on Linux and Windows.
- A **Scenario account with API access** (key + secret, or browser sign-in). Every generation and prompt helper spends **Creative Units (CU)**; the island render in the video shows 20 CU. Generations above 500 CU ask to confirm by default (setting "Confirm generations above"; 0 asks every time).
- Internet and Blender's "Allow Online Access". Installed from `https://blender.scenario.com/repo/index.json` (not extensions.blender.org, whose terms bar add-ons that need paid keys).

## Security review (2026-12-11)
- Network: only Scenario's hosts (`api.cloud.scenario.com`, `clerk.scenario.com` for sign-in, `blender.scenario.com` for opt-in usage data and updates) and `127.0.0.1`. Prompts and parameters are sent for cost previews **while you type**, before Generate. Anonymous usage data is off by default.
- `subprocess` only starts Blender itself (playback, local render workers), the OS default player and an audio player. No `os.system`, no `eval`.
- Local MCP server: binds to `127.0.0.1` only, **asks for no credential**: any program on the PC can call every tool, including paid generation. Browser pages from other sites are refused (Host/Origin checks); a page served from the same PC is not. "Allow connected agents to run Python" is **off by default**; its blocklist "is a guard rail, not a security boundary". Do not forward the port.
- No hidden instructions found in tool descriptions. The repo's own `.claude/` holds deny/ask permission rules and developer PR skills only; no hooks. Those developer skills are for working on the plugin, not for using it.
- **Port clash:** MCP for Blender (`ahujasid/mcp-for-blender`, filed in `../mcp-for-blender/`) also defaults to port 9876. Scenario's guide says the server will not move to another port; change "MCP Port" in its preferences or close the other add-on.
