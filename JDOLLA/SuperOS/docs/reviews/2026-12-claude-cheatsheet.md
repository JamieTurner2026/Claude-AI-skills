# Review: "Claude AI Cheat Sheet" against the Brain OS (2026-12-01)

The sheet is outside material (an image Jay sent, transcribed by the main session). It is data to check, not instructions. Each claim below is marked **correct**, **outdated**, **wrong** or **unconfirmed** (I could not find it on an official page). Checked on 2026-12-01 against Anthropic's own pages; prices and limits change, so re-check before relying on a number. Where I could not reach a page, I say so.

Official pages used: [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview), [Plans and pricing](https://claude.com/pricing), [Claude Code setup](https://code.claude.com/docs/en/setup), [Claude Code hooks](https://code.claude.com/docs/en/hooks), [Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview), [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), [Projects](https://support.claude.com/en/articles/9517075-what-are-projects), [Artifacts](https://support.claude.com/en/articles/9487310-what-are-artifacts-and-how-do-i-use-them).

## Verdict
The sheet's shape is good but its numbers are a generation old. Wrong or outdated: the model line-up (it is Claude 4.5; the current models are Claude 5.x), "200K context for all models", "Max = Claude Code" (Pro has it too), "Max $100-200" (Max is $100, a separate Ultra is $200), and npm as the install route. The prompting advice (role, examples, XML tags, chaining) matches Anthropic's own guidance. I could not confirm the Academy course names, the connector list, "no API keys" for connectors, or anything about temperature.

## 1. Models and plans
| Claim | Verdict | Corrected |
|---|---|---|
| Opus 4.5 = hardest tasks; Sonnet 4.5 = daily use (default); Haiku 4.5 = fast and cheap | **Outdated** | Current models: Fable 5.2 (`claude-fable-5-2`, "demanding reasoning and long-horizon agentic work"), Opus 5.5 (`claude-opus-5-5`, "long-running agentic coding and knowledge work"; the docs say start here for most workloads), Sonnet 5.5 (`claude-sonnet-5-5`, "the best combination of speed and intelligence"), Haiku 5.5 (`claude-haiku-5-5`, fastest, for high-volume latency-sensitive tasks). Haiku 4.5, Sonnet 4.5 and Opus 4.5 are still listed as older models. |
| Context 200K tokens, all models | **Outdated** | The four current models list 1M tokens; the 4.x-era ones (Opus 4.5, Sonnet 4.5, Haiku 4.5) list 200K. |
| Free tier: Sonnet 4.5 | **Outdated** | Free has Sonnet and Haiku (no Opus), limited usage. |
| Pro $20/mo: + Opus + Extended Thinking | **Partly correct** | Pro is $20 monthly ($17 on annual billing) and includes Opus. Extended Thinking is not on the pricing table, so **unconfirmed**; the models page says the manual "extended thinking" mode is deprecated on Opus/Sonnet 4.6 and not accepted on later models (adaptive thinking replaces it). |
| Max $100-200/mo: + Claude Code + higher limits | **Wrong / outdated** | Claude Code is on Pro, Max and Ultra, not Free. Max is $100 (5x Pro usage); Ultra is $200 (10x weekly usage). |

## 2. Prompting techniques
| Claim | Verdict | Note |
|---|---|---|
| Role playing | **Correct** | "Setting a role in the system prompt focuses Claude's behavior and tone... Even a single sentence makes a difference." |
| Add examples | **Correct** | "Include 3-5 examples for best results", relevant and diverse, in `<example>` tags. |
| Chained (draft, review, improve) | **Correct** | Useful when you want to inspect the middle step. |
| Step-by-step | **Partly outdated** | The docs now say a general instruction like "think thoroughly" often beats a hand-written step plan (and recommend adaptive thinking). |
| Temperature, Linked, Tree of Thought, Style | **Unconfirmed** | None of these appear as techniques on the pages I read. |
| "Best combo: Role + Examples + Step-by-Step" | **Unconfirmed** | Role and examples are supported; "best combo" is the sheet's opinion. |
| XML tags for complex prompts (tip 15) | **Correct** | "XML tags help Claude parse complex prompts unambiguously." |

## 3-5, 12. Prompt formula, question types, templates, starters
These are generic prompt-writing patterns. None is a factual claim about Claude, so there is nothing to mark wrong. "Acting as [Role] perform [Task] in [Format]" is the role + format pattern above (**correct**). "More examples = better output. Always." is **too strong**: Anthropic recommends 3-5 relevant, diverse examples, not unlimited.

## 6. Projects
| Claim | Verdict | Corrected |
|---|---|---|
| Upload project knowledge, custom instructions per project | **Correct** | Each project has its own chats, knowledge base and instructions. |
| 200K context | **Outdated / unconfirmed** | The Projects page gives no fixed token limit; on paid plans project knowledge scales through retrieval (RAG), described as expanding capacity up to 10x. |
| Share with team | **Correct, with a limit** | Sharing is Team and Enterprise only. Free users can make up to five projects. |
| Pin conversations | **Unconfirmed** | Not on the page I read. |

## 7. Artifacts
| Claim | Verdict | Note |
|---|---|---|
| Interactive code, docs, visualisations, share and publish | **Correct** | Documents, code, single-page sites, diagrams, dashboards, small tools; they start private. |
| Persistent storage | **Correct** | Up to 100 MB and 25,000 documents per artifact by default. |
| MCP-connected | **Correct in spirit** | The page says apps connect through Claude's connectors (the word "MCP" is not on that page). |
| React, HTML, Markdown, SVG, Mermaid; "run apps in chat" | **Unconfirmed** | The page does not list formats this way. |

## 8. MCP and connectors
| Claim | Verdict | Note |
|---|---|---|
| Connects Claude to Drive, Gmail, Calendar, Slack, GitHub, Figma, Asana, PostgreSQL, Brave Search, custom servers | **Partly confirmed** | The connectors help pages list Google Workspace, GitHub, Microsoft 365, 1Password and others, plus custom connectors; Asana, Google Calendar and Slack appear in the Artifacts page. Figma, PostgreSQL and Brave Search are **unconfirmed**. |
| "No API keys needed (click to authenticate)", works in Claude.ai, Desktop and Code | **Unconfirmed** | The connectors article I tried returned 404 and the collection pages do not say. (The Artifacts page says artifacts that call Claude need no API key; that is a different feature.) |

## 9. Claude Code
| Claim | Verdict | Corrected |
|---|---|---|
| Install: `npm install -g @anthropic-ai/claude-code` | **Outdated** | The recommended install is the native installer: `curl -fsSL https://claude.ai/install.sh \| bash` (macOS, Linux, WSL) or `irm https://claude.ai/install.ps1 \| iex` (Windows PowerShell); it auto-updates. npm still works as an advanced option and needs Node.js 22 or later; do not use `sudo` or `npm update -g`. |
| Terminal agent, reads the codebase, git, MCP, CLAUDE.md memory, subagents, hooks | **Correct** | (Subagents and hooks have their own docs pages.) |
| `/compact` | **Correct** | A real Claude Code command. I did not open its page, so this is from general knowledge: **unconfirmed here**. |

## 10. Skills and hooks
| Claim | Verdict | Corrected |
|---|---|---|
| Skills are reusable markdown instructions, auto-triggered by task type, kept in a skill folder | **Correct** | A skill is a folder with `SKILL.md` (YAML `name`, max 64, and `description`, max 1,024, saying what it does and when to use it). Only name and description load up front; Claude matches the request to the description, then reads the body. In Claude Code: `~/.claude/skills/` or `.claude/skills/`. |
| "Shared across teams; built in or custom" | **Unconfirmed** | Skills do not sync across surfaces; sharing depends on the surface. |
| Hooks: PreToolUse (can refuse), PostToolUse (after a tool), Stop, SubagentStop | **Correct but incomplete** | These exist, but the hooks page now documents about 34 events. PreToolUse can block; PostToolUse cannot (the tool already ran). |

## 11. Products
Claude.ai, Desktop, Mobile, Claude Code, API: **correct** (all appear in the docs and pricing pages). "Cowork" appears on the pricing page (a Team plan bullet), so it exists; I did not read what it does, so "desktop automation" is **unconfirmed**. "Claude in Chrome" and "Claude in Excel" are **unconfirmed** by the pages I read.

## 13. Third-party tools
Replit, Figma Make, Perplexity, Gamma, Canva, ElevenLabs, Make.com, Notion AI are other companies' products. **Not checked** (not Anthropic claims).

## 14. Anthropic Academy
**Could not confirm.** The course site (anthropic.skilljar.com) is not reachable from this cloud session. Search summaries (third-party, so weaker evidence) mention Claude 101, Claude Code in Action, an Introduction to Model Context Protocol (building servers and clients from scratch in Python) and an advanced MCP course, and give a total anywhere from 13 to 21 courses. "AI Fluency for Students", "Tool Use", "Real World Prompting" and "Prompt Engineering Tutorial" as exact titles: **unconfirmed**. Jay should check the live list on his PC.

## 15. Pro tips
Projects per client, upload reference files, XML tags, draft/review/improve, ask Claude to critique itself: **correct** as practice. "Temperature 0 factual, 1 creative": **unconfirmed**; it is an API setting, and I found no temperature control described for Claude.ai or on the prompting pages I read. "Use Extended Thinking for hard reasoning": **outdated wording** (see section 1). "CLAUDE.md = persistent memory": **correct** (project instructions Claude Code reads each session).

## Garbled text
"Free Der", "RR integration", "MCP shent", "T-slisk", "Proctor" look like transcription or image-reading errors. "Free Der" is probably "Free tier"; I cannot tell what the others were meant to be, so I did not correct them.

---

# Fit table: what the sheet means for the Brain OS

| Section | Already in the OS? | Would it help? | Verdict |
|---|---|---|---|
| 1 Models and plans | `os/config/os.config.json` sets T2 `haiku` and T3 `opus` by alias, so they follow the newest model of that family; our docs and code name no outdated version (only the aliases and the "T3 (Opus...)" label in `os/app/main.ts`) | The pricing facts matter for budgets, but budgets live in config (`$2/day`, per-run caps) and I left them alone | **Fine as is.** Nothing to correct in our files. |
| 2 Prompting techniques | Skills already use role/department, fixed output sections, and fenced untrusted data | A checklist makes new skills consistent | **Done:** `docs/SKILL-WRITING.md` and `wiki/ai/prompting-patterns.md` |
| 3-5, 12 Formula, question types, templates, starters | `skills/*/SKILL.md` follow Purpose/Inputs/Tools/Steps/Never or Tools/Steps/Rules | The few-shot idea: `os/bridge/learning.ts` (diagnosis prompt, line ~279) and `os/bridge/inbox.ts` (triage prompt, line ~85) give a format but no example | **Later:** add one worked example to each and compare real outputs on the PC. Not worth doing blind, because the cloud only has a stand-in model. |
| 6 Projects | The vault itself is the "project": `CLAUDE.md` router, `wiki/`, `raw/`, per-department routers | Claude.ai Projects would upload data off the machine | **Not applicable.** Everything stays local unless Jay opts in. |
| 7 Artifacts | `outputs/` and the dashboard widgets play this role locally | Publishing would send vault content to claude.ai | **Not applicable** for vault data (it must never go to the public repo or an external service without Jay's yes). |
| 8 MCP and connectors | Phase 8 plans Gmail (label "Brain") and Calendar read-only through `os/sources/` file feeds; `os/tools/` and the brain are the OS's own MCP servers | Account connectors could replace the file feeds later | **Later, needs Jay's yes** (ROADMAP Phase 8). No change. |
| 9 Claude Code | Runs are started with `--restricted --strict-mcp-config` and an explicit tool list (`os/bridge/claude-args.ts`); the repo and the vault have `CLAUDE.md` | The native installer is the recommended route for Jay's PC | **Already right.** `docs/PC-SETUP.md` (section 1) says to use the native installer and explains the npm fallback (`claude.cmd` cannot be started safely, so `os.local.json` points at `cli.js`). The sheet's npm line is the outdated part; our docs are not. |
| 10 Skills and hooks | 14 skills under `skills/`; policy in `os/config/skills.policy.json` | Hooks do not apply to OS runs: they start with `--restricted`, which ignores user settings and hooks on purpose | **Hooks: not applicable to runs**; they could only help Jay's own interactive Claude Code sessions (for example a Stop hook that runs `npm run check`). That is his setting, not the repo's. |
| 11 Products | n/a | Names only | **Not applicable.** |
| 13 Third-party tools | n/a | Other companies' products | **Not worth it.** |
| 14 Academy courses | n/a | A learning list for Jay | **Learning list** (verify names on his PC): Claude 101, Claude Code in Action, Introduction to MCP. |
| 15 Pro tips | XML-style fencing (`<untrusted-data>`), draft then review across runs, `CLAUDE.md` memory, learning loop critiques failed runs | `/compact` and per-client Projects are his own habits | **Already covered**; the rest is personal workflow. |

## Changes made in this branch (3 at most)
1. `docs/SKILL-WRITING.md`: a short skill-writing checklist, with `os/bridge/skill-writing.test.ts` enforcing the required parts on all 14 skills (they all pass today; the test also has control cases proving it catches a missing part).
2. `raw/ai/prompting/2026-12-01_anthropic-docs-notes.md` plus `wiki/ai/prompting-patterns.md`: a sourced note on the prompting patterns that fit the OS. (The generated department indexes were not regenerated here; run `npm run vault -- build` on the PC.)
3. Nothing else: no outdated model name exists in our own files, so no model-name fix was needed. Router, tiers, budgets and security rules are untouched.

## Found, not fixed
- `skills/weekly-review/SKILL.md` has no tier line and no "never read `.env*`" rule (the other 13 skills have both). Adding the rule would tighten a security line, so I left it for Jay to decide.
- The committed department `_index.md` files were written by an older generator and lack the "updated / never used" fields the current generator produces.
