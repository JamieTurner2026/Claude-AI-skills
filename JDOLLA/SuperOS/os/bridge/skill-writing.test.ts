// docs/SKILL-WRITING.md: the required parts hold for every skill in skills/ (frontmatter, Department line, numbered Steps, Rules or Never),
// and the checker itself catches what it should.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const VAULT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The problems with one SKILL.md, as plain sentences; empty when it follows the required parts. */
export function problems(dir: string, text: string): string[] {
  const out: string[] = [];
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text.replace(/\r\n/g, "\n"));
  if (!fm) return ["no frontmatter"];
  const name = /^name: (.+)$/m.exec(fm[1]!)?.[1]?.trim();
  const description = /^description: (.+)$/m.exec(fm[1]!)?.[1]?.trim();
  if (name !== dir) out.push(`name is "${name}", the folder is "${dir}"`);
  if (!/^[a-z0-9-]{1,64}$/.test(dir)) out.push("folder name is not lowercase letters, digits and hyphens (max 64)");
  if (!description) out.push("no description");
  else {
    if (description.length > 1024) out.push(`description is ${description.length} characters (max 1024)`);
    if (!/\bUse when\b/.test(description)) out.push('description does not say when to use it ("Use when ...")');
  }
  const body = text.replace(fm[0], "").replace(/\r\n/g, "\n");
  if (!/^# .+\n+(?:.*\n)*?Department: /m.test(body)) out.push("no `Department:` line under the title");
  if (!/^## Steps\n(?:.*\n)*?1\. /m.test(body)) out.push("no numbered `## Steps`");
  if (!/^## (Rules|Never)\n/m.test(body)) out.push("no `## Rules` or `## Never` section");
  return out;
}

test("every skill in skills/ follows the required parts of docs/SKILL-WRITING.md", () => {
  const dirs = readdirSync(path.join(VAULT, "skills"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  assert.ok(dirs.length >= 13, `control: the skills were found (${dirs.length})`);
  for (const d of dirs) assert.deepEqual(problems(d, readFileSync(path.join(VAULT, "skills", d, "SKILL.md"), "utf8")), [], d);
});

test("the checker catches what it should (control)", () => {
  const good = "---\nname: x-y\ndescription: Does a thing. Use when Jay asks.\n---\n# X\n\nDepartment: AI.\n\n## Steps\n1. Do it.\n\n## Rules\n- Never.\n";
  assert.deepEqual(problems("x-y", good), []);
  assert.match(problems("other", good)[0]!, /name is "x-y"/);
  assert.ok(problems("x-y", good.replace("Use when Jay asks.", "")).some((p) => /when to use/.test(p)));
  assert.ok(problems("x-y", good.replace("Department: AI.\n", "")).some((p) => /Department/.test(p)));
  assert.ok(problems("x-y", good.replace("1. Do it.", "Do it.")).some((p) => /Steps/.test(p)));
  assert.ok(problems("x-y", good.replace("## Rules", "## Notes")).some((p) => /Rules/.test(p)));
  assert.ok(problems("x-y", good.replace("Does a thing.", "x".repeat(1100))).some((p) => /1024/.test(p)));
  assert.deepEqual(problems("x-y", "# no frontmatter"), ["no frontmatter"]);
});
