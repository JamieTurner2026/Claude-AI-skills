// Loads and validates os/config/os.config.json and os/.env. Every external input goes through zod.
import { readFileSync, writeFileSync, renameSync, existsSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { MSG_BAD_BRANCH, isValidBranch } from "../backup/remote.ts";

export const LayoutItemSchema = z.object({
  widget: z.string().regex(/^[a-z][a-z0-9-]{0,39}$/),
  span: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});
export const LayoutSchema = z.array(LayoutItemSchema).max(40);

export const ConfigSchema = z.object({
  owner: z.string().min(1).max(80),
  brand: z.string().min(1).max(80),
  timezones: z.array(z.string().min(1).max(64)).min(1).max(6),
  engine: z.object({
    t2: z.object({ model: z.string(), effort: z.string(), maxBudgetUsd: z.number().positive().max(5).default(0.05) }),
    t3: z.object({ model: z.string(), effort: z.string(), permissionMode: z.string(), maxBudgetUsd: z.number().positive().max(100) }),
    /** Scheduled routines: total spend per day (owner's time zone) and the most one routine run may cost. */
    routines: z.object({ dailyCapUsd: z.number().positive().max(100), maxBudgetUsd: z.number().positive().max(100) }).prefault({ dailyCapUsd: 1, maxBudgetUsd: 1 }),
    /** Give runs read-only search over the vault through the second brain (superos-brain MCP server). */
    brain: z.object({ enabled: z.boolean() }).prefault({ enabled: true }),
    /** Give runs the safe script tools in os/tools/ (allowed by name in skills.policy.json). */
    tools: z.object({ enabled: z.boolean() }).prefault({ enabled: true }),
    /** Learning loop: a run that fails, is blocked or hits its cap gets a proposal, drafted by a small read-only diagnosis run. */
    learning: z.object({
      enabled: z.boolean(),
      diagnosisBudgetUsd: z.number().positive().max(1),
      dailyCapUsd: z.number().positive().max(10),
      /** A T2 answer that used the brain but names no vault note gets a proposal (no diagnosis run, no cost). */
      citations: z.object({ enabled: z.boolean() }).prefault({ enabled: true }),
    }).prefault({ enabled: true, diagnosisBudgetUsd: 0.05, dailyCapUsd: 0.25 }),
    /** Vault backup (Phase 9c): the one private GitHub repo the vault may be pushed to. Empty means no backup (the routine refuses). */
    backup: z.object({ remote: z.string().max(300).default(""), branch: z.string().refine(isValidBranch, MSG_BAD_BRANCH).default("main") }).prefault({ remote: "", branch: "main" }),
    /** Optional path to the Claude Code CLI. Default: "claude" ("claude.exe" on Windows), found on PATH. */
    claudeBin: z.string().min(1).max(260).optional(),
  }),
  artifactRoots: z.array(z.string().regex(/^[a-z][a-z0-9_-]*$/)).max(10),
  pinnedSkills: z.array(z.string()).max(50),
  layout: LayoutSchema,
});
export type OsConfig = z.infer<typeof ConfigSchema>;

export type Paths = { vault: string; os: string; config: string; cache: string };

export function pathsFor(osDir: string): Paths {
  const os = path.resolve(osDir);
  return { vault: path.dirname(os), os, config: path.join(os, "config", "os.config.json"), cache: path.join(os, ".cache") };
}

export function loadConfig(p: Paths): OsConfig {
  return ConfigSchema.parse(JSON.parse(readFileSync(p.config, "utf8")));
}

/**
 * This PC's own settings, in os/config/os.local.json. Git ignores the file, so setting it never leaves a changed file that
 * `npm run update` would refuse to pull over (os.config.json is tracked). Only the keys below are allowed.
 */
export const LocalConfigSchema = z.strictObject({
  /** Path to the Claude Code CLI on this PC (its cli.js, for an npm install). Wins over engine.claudeBin in os.config.json. */
  claudeBin: z.string().min(1).max(260).optional(),
  /** Path to blender.exe on this PC, for `npm run blender:check` and the Blender skills. Wins over BLENDER and PATH. */
  blenderBin: z.string().min(1).max(260).optional(),
  /** Path to ffmpeg.exe on this PC, for `npm run ffmpeg:check` and the video skills. Wins over FFMPEG and PATH. */
  ffmpegBin: z.string().min(1).max(260).optional(),
});
export type LocalConfig = z.infer<typeof LocalConfigSchema>;
export const localConfigPath = (p: Paths): string => path.join(p.os, "config", "os.local.json");

/** {} when the file is absent. A file that is there but unreadable or wrong throws, so a typo is never silently ignored. */
export function loadLocalConfig(p: Paths): LocalConfig {
  const f = localConfigPath(p);
  if (!existsSync(f)) return {};
  return LocalConfigSchema.parse(JSON.parse(readFileSync(f, "utf8")));
}

/** The Claude CLI setting to use: os.local.json first, then engine.claudeBin in os.config.json, else none (PATH). */
export function claudeBinSetting(p: Paths, config: OsConfig): string | undefined {
  return loadLocalConfig(p).claudeBin ?? config.engine.claudeBin;
}

/** Write via a temp file and rename, so a crash never leaves half a config. */
export function saveConfig(p: Paths, config: OsConfig): void {
  const tmp = p.config + ".tmp";
  writeFileSync(tmp, JSON.stringify(ConfigSchema.parse(config), null, 2) + "\n");
  renameSync(tmp, p.config);
}

const EnvSchema = z.object({
  SUPEROS_PORT: z.coerce.number().int().min(1024).max(65535).default(4317),
  SUPEROS_SCHEDULER: z.enum(["on", "off"]).default("on"),
  SUPEROS_VOICE: z.enum(["on", "off"]).default("off"),
});
export type OsEnv = z.infer<typeof EnvSchema>;

/** Reads os/.env if present (the server's own settings file), then the process environment. */
export function loadEnv(p: Paths, base: NodeJS.ProcessEnv = process.env): OsEnv {
  const fromFile: Record<string, string> = {};
  const file = path.join(p.os, ".env");
  if (existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = /^([A-Z][A-Z0-9_]{0,63})=(.*)$/.exec(line.trim());
      if (m?.[1] !== undefined && m[2] !== undefined) fromFile[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  const pick = (k: string) => base[k] ?? fromFile[k] ?? undefined;
  return EnvSchema.parse({
    SUPEROS_PORT: pick("SUPEROS_PORT") || undefined,
    SUPEROS_SCHEDULER: pick("SUPEROS_SCHEDULER") || undefined,
    SUPEROS_VOICE: pick("SUPEROS_VOICE") || undefined,
  });
}

/** Windows: %LOCALAPPDATA%\JDOLLA\logs. Elsewhere: <vault>/logs (git-ignored). */
export function logDir(p: Paths, env: NodeJS.ProcessEnv = process.env, platform: string = process.platform): string {
  if (platform === "win32" && env["LOCALAPPDATA"]) return path.join(env["LOCALAPPDATA"], "JDOLLA", "logs");
  return path.join(p.vault, "logs");
}
