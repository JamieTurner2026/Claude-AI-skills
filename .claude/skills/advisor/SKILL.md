---
name: advisor
description: Get a second opinion from the advisor (a read-only Fable 5.2 helper) on a plan, a pull request, a file or a decision. Use when Jay types /advisor, asks "what does the advisor think", or wants a review before a merge or a big change.
---
# Advisor

1. Work out what to review from the request: a plan file, a PR number, a file path or a question. If nothing is named, use the current plan or the change being discussed.
2. Start the `advisor` subagent (Agent tool, subagent_type `advisor`) with that target and one line of context: what is being decided and why.
3. Show its answer to Jay as it is, under the heading **Advisor**, then say in one line whether you agree and what you will do next.

The advisor only gives advice. It never edits files or runs commands, and its verdict never replaces Jay's own yes for anything that leaves the repo.
