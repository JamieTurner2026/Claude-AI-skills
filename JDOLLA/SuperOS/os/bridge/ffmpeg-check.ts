// `npm run ffmpeg:check`: does the FFmpeg on this PC do what the video skills assume? Verify first, never assume. The same
// pattern as `npm run blender:check` (bridge/blender-check.ts): the same runner (argv, shell: false), PNG reader and report.
// FFmpeg is found in this order: os/config/os.local.json `ffmpegBin`, then the FFMPEG variable, then PATH, then
// %LOCALAPPDATA%\Microsoft\WinGet\Links\ffmpeg.exe (where `winget install --id Gyan.FFmpeg -e` puts it). ffprobe is taken
// from the same folder, else PATH. Everything runs in a temp folder that is always removed, 60 s at most in all, and
// with no network: every input is made by FFmpeg itself (lavfi testsrc and sine).
// Checks, each with a measured value (expected values measured with FFmpeg 6.1.1):
//   - version: `ffmpeg -version`;
//   - exit-code control: a missing input file must exit non-zero (6.1.1 exits 254), or no other row is trusted;
//   - a 1 s 64 × 64 test video at 10 fps, with libx264 when `-encoders` lists it, else mpeg4;
//   - ffprobe on it: duration 1.0 ± 0.1 s, size 64 × 64, 10 frames;
//   - one frame extracted to PNG and decoded here: 64 × 64 and not one flat colour (6.1.1: 741 colours);
//   - a 1 s 440 Hz WAV from `sine`: ffprobe says 1.0 ± 0.1 s at 48000 Hz;
//   - the total time.
// It writes ffmpeg-check.json in the log folder (version, paths, encoder, checks, time, date) for the doctor's
// "FFmpeg (optional)" row. Exit 0 = every check passed, 1 = a check failed, 2 = FFmpeg not found.
import { spawn as nodeSpawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pngStats, runOnce, type BlenderBin as Bin, type CheckRow, type Spawn } from "./blender-check.ts";
import { findOnPath } from "./doctor.ts";

export const TIMEOUT_MS = 60_000;
export const REPORT_FILE = "ffmpeg-check.json";
export const SIZE = 64, FPS = 10, SECONDS = 1, TONE_HZ = 440, RATE = 48000;
const DURATION_TOL = 0.1;

export type FfFound = { ffmpeg: Bin; ffprobe: Bin | null; path: string; probePath: string | null; source: "os.local.json" | "FFMPEG" | "PATH" | "WinGet" };
export type FfReport = { ok: boolean; version: string | null; path: string; probePath: string | null; source: FfFound["source"]; encoder: string | null; checks: CheckRow[]; durationMs: number; at: string };
export type FfFindDeps = { platform: string; env: NodeJS.ProcessEnv; exists: (p: string) => boolean; localFfmpegBin: () => string | undefined };

// ---------- finding FFmpeg ----------

export function wingetLink(d: Pick<FfFindDeps, "platform" | "env">): string | null {
  if (d.platform !== "win32" || !d.env["LOCALAPPDATA"]) return null;
  return path.win32.join(d.env["LOCALAPPDATA"], "Microsoft", "WinGet", "Links", "ffmpeg.exe");
}

export function findFfmpeg(d: FfFindDeps): FfFound | null {
  const win = d.platform === "win32";
  const p = win ? path.win32 : path.posix;
  const exe = (n: string) => (win ? `${n}.exe` : n);
  const with_ = (ff: string, source: FfFound["source"]): FfFound => {
    const beside = p.join(p.dirname(ff), exe("ffprobe"));
    const probe = d.exists(beside) ? beside : findOnPath(exe("ffprobe"), d);
    return { ffmpeg: { cmd: ff, prefixArgs: [] }, ffprobe: probe ? { cmd: probe, prefixArgs: [] } : null, path: ff, probePath: probe, source };
  };
  const local = d.localFfmpegBin();
  if (local) return d.exists(local) ? with_(local, "os.local.json") : null; // a set path that is wrong is never quietly replaced
  const env = d.env["FFMPEG"];
  if (env) return d.exists(env) ? with_(env, "FFMPEG") : null;
  const onPath = findOnPath(exe("ffmpeg"), d);
  if (onPath) return with_(onPath, "PATH");
  const link = wingetLink(d);
  if (link && d.exists(link)) return with_(link, "WinGet");
  return null;
}

// ---------- the check ----------

/** "ffmpeg version 6.1.1-3ubuntu5" → 6.1.1; "7.1-full_build-www.gyan.dev" → 7.1; a git build "N-113745-g…" → null. */
export function parseFfmpegVersion(out: string): { raw: string | null; version: string | null } {
  const raw = /^ffmpeg version (\S{1,80})/m.exec(out)?.[1] ?? null;
  return { raw, version: raw ? /^(\d+(?:\.\d+){0,2})/.exec(raw)?.[1] ?? null : null };
}

type Probe = { streams?: Array<{ codec_name?: string; width?: number; height?: number; nb_read_frames?: string; sample_rate?: string }>; format?: { duration?: string } };

export async function runFfmpegCheck(found: FfFound, opts: { spawn?: Spawn; timeoutMs?: number; now?: () => Date; tmpRoot?: string } = {}): Promise<FfReport> {
  const spawn = opts.spawn ?? nodeSpawn, budget = opts.timeoutMs ?? TIMEOUT_MS, now = opts.now ?? (() => new Date());
  const t0 = Date.now();
  const left = () => budget - (Date.now() - t0);
  const checks: CheckRow[] = [];
  const row = (id: string, label: string, ok: boolean | "skip", value: string) => checks.push({ id, label, status: ok === "skip" ? "skip" : ok ? "pass" : "fail", value });
  const tmp = mkdtempSync(path.join(opts.tmpRoot ?? tmpdir(), "ffmpeg-check-"));
  const ff = (args: string[]) => runOnce(spawn, found.ffmpeg, ["-hide_banner", "-nostdin", ...args], left());
  const why = (r: { code: number | null; timedOut: boolean; error?: string; signal?: string | null }) => (r.timedOut ? `timed out (limit ${budget / 1000} s)` : r.error ? `could not start: ${r.error.slice(0, 80)}` : r.code === null ? `crashed (${r.signal ?? "no exit code"})` : `exited ${r.code}`);
  const probe = async (file: string, entries: string[]): Promise<Probe | string> => {
    if (!found.ffprobe) return "ffprobe not found next to ffmpeg or on PATH";
    const r = await runOnce(spawn, found.ffprobe, ["-v", "error", ...entries, "-of", "json", file], left());
    if (r.code !== 0) return `ffprobe ${why(r)}`;
    try { return JSON.parse(r.out.slice(r.out.indexOf("{"), r.out.lastIndexOf("}") + 1)) as Probe; } catch { return "ffprobe printed no JSON"; }
  };
  let version: string | null = null, encoder: string | null = null;
  try {
    // 1. Version.
    const v = await runOnce(spawn, found.ffmpeg, ["-version"], left());
    const pv = parseFfmpegVersion(v.out);
    version = pv.version;
    row("version", "Version", v.code === 0 && pv.raw !== null, pv.raw ? `ffmpeg ${pv.raw}` : `no version line (${why(v)})`);

    // 2. The exit-code control: a missing input must fail, or a "success" proves nothing.
    const ctl = await ff(["-i", path.join(tmp, "missing.mp4"), "-f", "null", "-"]);
    const ctlOk = !ctl.timedOut && !ctl.error && ctl.code !== 0 && ctl.code !== null;
    row("exit-code", "Exit-code control", ctlOk, ctl.timedOut || ctl.error ? why(ctl) : `a missing input exits ${ctl.code}${ctl.code === 0 ? " (must be non-zero)" : ""}`);
    const SKIP = "not run: the exit-code control failed, so no result can be trusted";
    const ids: Array<[string, string]> = [["video", "Test video"], ["duration", "Video duration"], ["size", "Video size"], ["frames", "Frame count"], ["frame", "Frame to PNG"], ["audio", "Test tone"]];
    if (!ctlOk) for (const [id, label] of ids) row(id, label, "skip", SKIP);
    else {
      // 3. The test video, with libx264 when this build has it.
      const enc = await ff(["-encoders"]);
      encoder = /^\s*V\S*\s+libx264\s/m.test(enc.out) ? "libx264" : "mpeg4";
      const mp4 = path.join(tmp, "test.mp4");
      const made = await ff(["-y", "-f", "lavfi", "-i", `testsrc=size=${SIZE}x${SIZE}:rate=${FPS}`, "-t", String(SECONDS), "-c:v", encoder, ...(encoder === "libx264" ? ["-pix_fmt", "yuv420p"] : []), mp4]);
      const madeOk = made.code === 0 && existsSync(mp4);
      row("video", "Test video", madeOk, madeOk ? `${SECONDS} s ${SIZE} × ${SIZE} at ${FPS} fps with ${encoder}` : `${why(made)}, no test.mp4`);
      // 4. ffprobe on it.
      const pr = madeOk ? await probe(mp4, ["-count_frames", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height,nb_read_frames:format=duration"]) : "no video to measure";
      if (typeof pr === "string") for (const [id, label] of ids.slice(1, 4)) row(id, label, false, pr);
      else {
        const s = pr.streams?.[0] ?? {};
        const dur = Number(pr.format?.duration);
        row("duration", "Video duration", Number.isFinite(dur) && Math.abs(dur - SECONDS) <= DURATION_TOL, `${Number.isFinite(dur) ? dur.toFixed(3) : "?"} s (want ${SECONDS.toFixed(1)} ± ${DURATION_TOL})`);
        row("size", "Video size", s.width === SIZE && s.height === SIZE, `${s.width ?? "?"} × ${s.height ?? "?"} (want ${SIZE} × ${SIZE})`);
        row("frames", "Frame count", Number(s.nb_read_frames) === FPS * SECONDS, `${s.nb_read_frames ?? "?"} frames (want ${FPS * SECONDS})`);
      }
      // 5. One frame out as PNG, decoded here.
      const png = path.join(tmp, "frame.png");
      const fr = madeOk ? await ff(["-y", "-i", mp4, "-frames:v", "1", png]) : null;
      if (!fr) row("frame", "Frame to PNG", false, "no video to take a frame from");
      else {
        try {
          const st = pngStats(readFileSync(png));
          row("frame", "Frame to PNG", st.width === SIZE && st.height === SIZE && st.colours > 1, `${st.width} × ${st.height} PNG, ${st.colours >= 1000 ? "1000+" : st.colours} distinct colour${st.colours === 1 ? " (one flat colour)" : "s"}`);
        } catch (e) { row("frame", "Frame to PNG", false, existsSync(png) ? `unreadable: ${(e as Error).message}` : `${why(fr)}, no frame.png`); }
      }
      // 6. The test tone.
      const wav = path.join(tmp, "tone.wav");
      const tone = await ff(["-y", "-f", "lavfi", "-i", `sine=frequency=${TONE_HZ}:sample_rate=${RATE}:duration=${SECONDS}`, wav]);
      const ap = tone.code === 0 && existsSync(wav) ? await probe(wav, ["-select_streams", "a:0", "-show_entries", "stream=codec_name,sample_rate:format=duration"]) : `${why(tone)}, no tone.wav`;
      if (typeof ap === "string") row("audio", "Test tone", false, ap);
      else {
        const dur = Number(ap.format?.duration), rate = Number(ap.streams?.[0]?.sample_rate);
        row("audio", "Test tone", Math.abs(dur - SECONDS) <= DURATION_TOL && rate === RATE, `${TONE_HZ} Hz WAV: ${Number.isFinite(dur) ? dur.toFixed(3) : "?"} s at ${Number.isFinite(rate) ? rate : "?"} Hz (want ${SECONDS.toFixed(1)} ± ${DURATION_TOL} s at ${RATE} Hz)`);
      }
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const durationMs = Date.now() - t0;
  row("time", "Total time", durationMs <= budget, `${(durationMs / 1000).toFixed(1)} s (limit ${budget / 1000} s)`);
  return { ok: checks.every((c) => c.status === "pass"), version, path: found.path, probePath: found.probePath, source: found.source, encoder, checks, durationMs, at: now().toISOString() };
}

export function formatFfReport(r: FfReport): string {
  const mark = { pass: "PASS", fail: "FAIL", skip: "SKIP" } as const;
  const w = Math.max(...r.checks.map((c) => c.label.length));
  return [`FFmpeg check: ${r.path} (${r.source}); ffprobe: ${r.probePath ?? "not found"}`, "", ...r.checks.map((c) => `  ${mark[c.status]}  ${c.label.padEnd(w)}  ${c.value}`), "",
    r.ok ? `PASS  FFmpeg ${r.version ?? "?"} does what the video skills need.` : "FAIL  Fix the FAIL rows before using the video skills (PC-SETUP §3.5)."].join("\n");
}

// ---------- the command ----------

if (import.meta.main) {
  const { loadLocalConfig, logDir, pathsFor } = await import("./config.ts");
  const paths = pathsFor(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
  let local: string | undefined;
  try { local = loadLocalConfig(paths).ffmpegBin; } catch (e) { console.error(`os/config/os.local.json is not valid: ${(e as Error).message.slice(0, 200)}`); process.exit(1); }
  const found = findFfmpeg({ platform: process.platform, env: process.env, exists: existsSync, localFfmpegBin: () => local });
  if (!found) {
    console.error(local || process.env["FFMPEG"] ? `FFmpeg not found at ${local ?? process.env["FFMPEG"]}.` : "FFmpeg not found (looked at os.local.json ffmpegBin, FFMPEG, PATH and the WinGet Links folder).");
    console.error("PC-SETUP §3.5: winget install --id Gyan.FFmpeg -e, open a new PowerShell, then run this again.");
    process.exit(2);
  }
  console.log(`Checking ${found.path} (found by ${found.source}); this takes a few seconds, ${TIMEOUT_MS / 1000} s at most...`);
  const report = await runFfmpegCheck(found);
  const dir = logDir(paths);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, REPORT_FILE), JSON.stringify(report, null, 2) + "\n");
  console.log(formatFfReport(report));
  console.log(`\nReport: ${path.join(dir, REPORT_FILE)}`);
  process.exitCode = report.ok ? 0 : 1;
}
