// `npm run ffmpeg:check` (bridge/ffmpeg-check.ts) with a fake ffmpeg and ffprobe (bridge/fake-ffmpeg.ts). Every expected
// value was measured with the real FFmpeg 6.1.1, which passes every row (see the PR); CI has no FFmpeg it can rely on.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Spawn } from "./blender-check.ts";
import { findFfmpeg, parseFfmpegVersion, runFfmpegCheck, wingetLink, type FfFindDeps, type FfFound } from "./ffmpeg-check.ts";
import { TOOL_FRESH_DAYS, checkFfmpeg, type DoctorDeps } from "./doctor.ts";
import { LocalConfigSchema } from "./config.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FAKE = path.join(HERE, "fake-ffmpeg.ts");
const fake = (mode: string, probe = true): FfFound => ({
  ffmpeg: { cmd: process.execPath, prefixArgs: [FAKE, "ffmpeg", mode] },
  ffprobe: probe ? { cmd: process.execPath, prefixArgs: [FAKE, "ffprobe", mode] } : null,
  path: "/fake/ffmpeg", probePath: probe ? "/fake/ffprobe" : null, source: "PATH",
});
const tmpRoot = () => mkdtempSync(path.join(tmpdir(), "ff-root-"));
const byId = (r: { checks: Array<{ id: string; status: string; value: string }> }) => Object.fromEntries(r.checks.map((c) => [c.id, c]));

describe("the check, against a fake FFmpeg", () => {
  it("passes every row with the values the real 6.1.1 gave, uses libx264, and removes its temp folder (control)", async () => {
    const root = tmpRoot();
    const r = await runFfmpegCheck(fake("ok"), { tmpRoot: root });
    assert.equal(r.ok, true, JSON.stringify(r.checks));
    assert.deepEqual([r.version, r.encoder], ["7.1", "libx264"]);
    const c = byId(r);
    assert.deepEqual(Object.keys(c), ["version", "exit-code", "video", "duration", "size", "frames", "frame", "audio", "time"]);
    assert.match(c["exit-code"]!.value, /a missing input exits 254/);
    assert.match(c["duration"]!.value, /^1\.000 s/);
    assert.match(c["frame"]!.value, /64 × 64 PNG, \d+\+? distinct colours/);
    assert.match(c["audio"]!.value, /440 Hz WAV: 1\.000 s at 48000 Hz/);
    assert.deepEqual(readdirSync(root), []);
  });

  it("the exit-code control: if a missing input exits 0, every other row is SKIP", async () => {
    const r = await runFfmpegCheck(fake("noexit"), { tmpRoot: tmpRoot() });
    const c = byId(r);
    assert.equal(r.ok, false);
    assert.match(c["exit-code"]!.value, /exits 0 \(must be non-zero\)/);
    for (const id of ["video", "duration", "size", "frames", "frame", "audio"]) assert.equal(c[id]!.status, "skip", id);
  });

  it("a wrong duration, size, flat frame or bad audio each fails only its own row", async () => {
    const cases: Array<[string, string, RegExp]> = [
      ["duration", "duration", /2\.500 s \(want 1\.0 ± 0\.1\)/],
      ["size", "size", /32 × 32 \(want 64 × 64\)/],
      ["flat", "frame", /1 distinct colour \(one flat colour\)/],
      ["audio", "audio", /at 44100 Hz \(want/],
    ];
    for (const [mode, id, value] of cases) {
      const r = await runFfmpegCheck(fake(mode), { tmpRoot: tmpRoot() });
      const c = byId(r);
      assert.equal(c[id]!.status, "fail", `${mode}: ${id}`);
      assert.match(c[id]!.value, value);
      const others = r.checks.filter((x) => x.id !== id);
      assert.ok(others.every((x) => x.status === "pass"), `${mode}: only ${id} fails (${JSON.stringify(others.filter((x) => x.status !== "pass"))})`);
    }
  });

  it("without libx264 the test video uses mpeg4; without ffprobe the measuring rows fail and say why", async () => {
    const r = await runFfmpegCheck(fake("nox264"), { tmpRoot: tmpRoot() });
    assert.equal(r.encoder, "mpeg4");
    assert.equal(r.ok, true);
    const n = await runFfmpegCheck(fake("ok", false), { tmpRoot: tmpRoot() });
    const c = byId(n);
    for (const id of ["duration", "size", "frames", "audio"]) { assert.equal(c[id]!.status, "fail", id); assert.match(c[id]!.value, /ffprobe not found/); }
    assert.equal(c["frame"]!.status, "pass", "the PNG is read here, not by ffprobe");
  });

  it("one time limit for the whole check: a run that never ends is stopped, and the temp folder is still removed", async () => {
    const root = tmpRoot();
    const t0 = Date.now();
    const r = await runFfmpegCheck(fake("hang"), { tmpRoot: root, timeoutMs: 3000 });
    assert.ok(Date.now() - t0 < 10_000);
    const c = byId(r);
    assert.equal(r.ok, false);
    assert.match(c["video"]!.value, /timed out \(limit 3 s\)/);
    assert.deepEqual(readdirSync(root), []);
  });

  it("runs ffmpeg and ffprobe by argv with shell: false, never reads stdin, and makes every input itself (no network)", async () => {
    const calls: Array<{ cmd: string; args: string[]; shell: unknown }> = [];
    const spy = ((cmd: string, args: string[], o: { shell?: unknown }) => { calls.push({ cmd, args, shell: o.shell }); return spawn(cmd, args, o as Parameters<typeof spawn>[2]); }) as unknown as Spawn;
    await runFfmpegCheck(fake("ok"), { spawn: spy, tmpRoot: tmpRoot() });
    assert.ok(calls.length >= 8 && calls.every((c) => c.shell === false && c.cmd === process.execPath));
    const ff = calls.filter((c) => c.args[1] === "ffmpeg").map((c) => c.args.slice(3));
    assert.deepEqual(ff[0], ["-version"]);
    assert.ok(ff.slice(1).every((a) => a[0] === "-hide_banner" && a[1] === "-nostdin"), "every other ffmpeg run has -hide_banner -nostdin");
    const inputs = ff.flatMap((a) => (a.includes("-i") ? [a[a.indexOf("-i") + 1]!] : []));
    assert.ok(inputs.some((i) => i === "testsrc=size=64x64:rate=10") && inputs.some((i) => i === "sine=frequency=440:sample_rate=48000:duration=1"));
    assert.ok(inputs.every((i) => !/^(https?|rtmp|rtsp|ftp|udp|tcp):/i.test(i)), "no network input");
    const video = ff.find((a) => a.includes("testsrc=size=64x64:rate=10"))!;
    assert.deepEqual(video.slice(video.indexOf("-c:v"), video.indexOf("-c:v") + 4), ["-c:v", "libx264", "-pix_fmt", "yuv420p"]);
    const probes = calls.filter((c) => c.args[1] === "ffprobe").map((c) => c.args.slice(3));
    assert.equal(probes.length, 2);
    assert.ok(probes[0]!.includes("-count_frames"));
  });
});

describe("finding FFmpeg", () => {
  const win = (files: string[], over: Partial<FfFindDeps> = {}): FfFindDeps => ({ platform: "win32", env: { PATH: "C:\\Tools", LOCALAPPDATA: "C:\\Users\\jay\\AppData\\Local" }, exists: (p) => files.includes(p), localFfmpegBin: () => undefined, ...over });
  const link = "C:\\Users\\jay\\AppData\\Local\\Microsoft\\WinGet\\Links\\ffmpeg.exe";
  it("os.local.json, then FFMPEG, then PATH, then the WinGet Links folder; ffprobe beside it, else PATH", () => {
    assert.equal(wingetLink(win([])), link);
    const all = ["E:\\mine\\ffmpeg.exe", "E:\\mine\\ffprobe.exe", "D:\\ff\\ffmpeg.exe", "C:\\Tools\\ffmpeg.exe", "C:\\Tools\\ffprobe.exe", link];
    assert.equal(findFfmpeg(win(all, { localFfmpegBin: () => "E:\\mine\\ffmpeg.exe", env: { PATH: "C:\\Tools", FFMPEG: "D:\\ff\\ffmpeg.exe" } }))?.source, "os.local.json");
    const fromEnv = findFfmpeg(win(all, { env: { PATH: "C:\\Tools", FFMPEG: "D:\\ff\\ffmpeg.exe" } }))!;
    assert.deepEqual([fromEnv.source, fromEnv.probePath], ["FFMPEG", "C:\\Tools\\ffprobe.exe"], "no ffprobe beside D:\\ff, so the one on PATH");
    assert.equal(findFfmpeg(win(all))?.path, "C:\\Tools\\ffmpeg.exe");
    const wg = findFfmpeg(win([link, link.replace("ffmpeg.exe", "ffprobe.exe")], { env: { PATH: "", LOCALAPPDATA: "C:\\Users\\jay\\AppData\\Local" } }))!;
    assert.deepEqual([wg.source, wg.probePath], ["WinGet", link.replace("ffmpeg.exe", "ffprobe.exe")]);
    assert.equal(findFfmpeg(win([], { env: { PATH: "" } })), null, "not found");
    assert.equal(findFfmpeg(win(all, { localFfmpegBin: () => "E:\\gone\\ffmpeg.exe" })), null, "a set path that is wrong is never quietly replaced");
  });
  it("os.local.json accepts ffmpegBin and still refuses unknown keys", () => {
    assert.deepEqual(LocalConfigSchema.parse({ ffmpegBin: "C:\\ff\\ffmpeg.exe" }), { ffmpegBin: "C:\\ff\\ffmpeg.exe" });
    assert.throws(() => LocalConfigSchema.parse({ ffmpeg: "x" }));
  });
  it("the version line is parsed for every build style", () => {
    assert.deepEqual(parseFfmpegVersion("ffmpeg version 6.1.1-3ubuntu5 Copyright (c) 2000-2023"), { raw: "6.1.1-3ubuntu5", version: "6.1.1" });
    assert.deepEqual(parseFfmpegVersion("ffmpeg version 7.1-full_build-www.gyan.dev Copyright"), { raw: "7.1-full_build-www.gyan.dev", version: "7.1" });
    assert.deepEqual(parseFfmpegVersion("ffmpeg version N-113745-gabc Copyright"), { raw: "N-113745-gabc", version: null });
    assert.deepEqual(parseFfmpegVersion("something else"), { raw: null, version: null });
  });
  it("the command exits 2 when FFmpeg is not found, and says where it looked and how to install it", () => {
    const env: NodeJS.ProcessEnv = { ...process.env, PATH: "", LOCALAPPDATA: mkdtempSync(path.join(tmpdir(), "nolad-")) };
    delete env["FFMPEG"];
    const r = spawnSync(process.execPath, [path.join(HERE, "ffmpeg-check.ts")], { env, encoding: "utf8" });
    assert.equal(r.status, 2, r.stderr);
    assert.match(r.stderr, /FFmpeg not found .*WinGet Links folder/);
    assert.match(r.stderr, /winget install --id Gyan\.FFmpeg -e/);
  });
});

describe("the doctor's FFmpeg row reads the report only", () => {
  const doc = (report: unknown): DoctorDeps => ({
    platform: "linux", env: {}, vault: "/v", now: new Date("2026-11-28T12:00:00Z"),
    exists: (p: string) => report !== undefined && p === "/v/logs/ffmpeg-check.json",
    readText: () => JSON.stringify(report),
  }) as unknown as DoctorDeps;
  it("PASS within 30 days, WARN when missing or older, FAIL when the last check failed", () => {
    assert.deepEqual([checkFfmpeg(doc({ ok: true, version: "7.1", at: "2026-11-28T08:00:00Z", checks: [] })).status, checkFfmpeg(doc({ ok: true, version: "7.1", at: "2026-11-28T08:00:00Z", checks: [] })).detail], ["pass", "FFmpeg 7.1 passed today"]);
    assert.equal(checkFfmpeg(doc({ ok: true, version: "7.1", at: "2026-10-29T12:00:00Z", checks: [] })).status, "pass", `exactly ${TOOL_FRESH_DAYS} days`);
    assert.equal(checkFfmpeg(doc({ ok: true, version: "7.1", at: "2026-10-28T12:00:00Z", checks: [] })).status, "warn");
    const missing = checkFfmpeg(doc(undefined));
    assert.deepEqual([missing.status, missing.fix], ["warn", "PC-SETUP §3.5: npm run ffmpeg:check"]);
    const failed = checkFfmpeg(doc({ ok: false, version: "7.1", at: "2026-11-28T08:00:00Z", checks: [{ id: "frame", status: "fail" }] }));
    assert.deepEqual([failed.status, failed.detail], ["fail", "FFmpeg 7.1: the last check failed (frame), today"]);
  });
});

describe("the video-knowledge skill verifies first", () => {
  it("runs npm run ffmpeg:check and reads the version before using FFmpeg", () => {
    const skill = readFileSync(path.resolve(HERE, "..", "..", "..", "..", ".claude", "skills", "video-knowledge", "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
    const line = skill.split("\n").find((l) => /Verify first/.test(l));
    assert.ok(line, "a Verify first line");
    for (const must of ["npm run ffmpeg:check", "ffmpeg -version", "winget install --id Gyan.FFmpeg -e"]) assert.ok(line.includes(must), must);
  });
});
