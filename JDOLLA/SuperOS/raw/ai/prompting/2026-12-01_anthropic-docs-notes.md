# Notes from Anthropic's own docs (read 2026-12-01)

Source material, append only. Quoted or paraphrased from the pages below on 2026-12-01; pages change, so re-read before relying on a number.

## Prompting (https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Role: "Setting a role in the system prompt focuses Claude's behavior and tone for your use case. Even a single sentence makes a difference."
- Examples: "Include 3–5 examples for best results." Make them relevant and diverse, wrapped in `<example>` tags (`<examples>` for several).
- Structure: "XML tags help Claude parse complex prompts unambiguously." Use consistent tag names; put long documents near the top, the question below.
- Chaining: explicit prompt chaining is still useful when you need to inspect intermediate outputs; the common pattern is draft, review, refine.
- Thinking: on recent models use adaptive thinking; a general instruction such as "think thoroughly" often works better than a hand-written step plan.
- Temperature: not covered on the pages read.

## Agent Skills (https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- A skill is a folder with a `SKILL.md` that has YAML frontmatter: `name` (max 64, lowercase letters, digits, hyphens) and `description` (max 1,024; must say what the skill does and when to use it).
- Only name and description are loaded up front; the body is read when the skill is triggered; other files load when referenced.
- In Claude Code skills live in `~/.claude/skills/` (personal) or `.claude/skills/` (project).

## Models (https://platform.claude.com/docs/en/about-claude/models/overview)
- Current: Fable 5.2 (`claude-fable-5-2`), Opus 5.5 (`claude-opus-5-5`), Sonnet 5.5 (`claude-sonnet-5-5`), Haiku 5.5 (`claude-haiku-5-5`); 1M-token context each. Older ones (Opus 4.5, Sonnet 4.5, Haiku 4.5) list 200K.
- Haiku is the fastest, for high-volume latency-sensitive work; Sonnet is "the best combination of speed and intelligence".

## Hooks (https://code.claude.com/docs/en/hooks)
- The page documents about 34 events (for example PreToolUse, PostToolUse, SubagentStop, Stop). A PreToolUse hook can block a tool call; PostToolUse cannot, because the tool has already run.
