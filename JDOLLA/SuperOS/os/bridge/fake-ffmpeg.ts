// Test stand-in for ffmpeg and ffprobe (bridge/ffmpeg-check.ts). Run as: node fake-ffmpeg.ts <ffmpeg|ffprobe> <mode> <args...>.
// It answers the commands the check runs, the way FFmpeg 6.1.1 did when measured: -version, -encoders, a missing input
// (exits 254), lavfi testsrc and sine (writes the output file), a frame to PNG (a real PNG), and ffprobe's JSON.
// Modes: ok, noexit (a missing input exits 0), duration (ffprobe says 2.5 s), size (32 × 32), flat (a one-colour frame),
// audio (44100 Hz), nox264 (no libx264 encoder), hang (making the test video never ends).
import { existsSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const [tool = "ffmpeg", mode = "ok", ...args] = process.argv.slice(2);
const last = args[args.length - 1] ?? "";

function crc32(buf: Buffer): number {
  let c = ~0;
  for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return ~c >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
/** A 64 × 64 RGB PNG (what ffmpeg writes for a frame): a gradient, or one flat colour. */
function png(flat: boolean): Buffer {
  const w = 64, rows: Buffer[] = [];
  for (let y = 0; y < w; y++) {
    const px = Buffer.alloc(w * 3);
    for (let x = 0; x < w; x++) px.set(flat ? [16, 16, 16] : [x * 4, y * 4, 200], x * 3);
    rows.push(Buffer.from([0]), px);
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(w, 4); ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]);
}

if (tool === "ffprobe") {
  if (!existsSync(last)) { process.stderr.write(`${last}: No such file or directory\n`); process.exit(1); }
  const audio = last.endsWith(".wav");
  const side = mode === "size" ? 32 : 64;
  const json = audio
    ? { streams: [{ codec_name: "pcm_s16le", sample_rate: mode === "audio" ? "44100" : "48000" }], format: { duration: "1.000000" } }
    : { streams: [{ codec_name: "h264", width: side, height: side, nb_read_frames: "10" }], format: { duration: mode === "duration" ? "2.500000" : "1.000000" } };
  process.stdout.write(JSON.stringify(json, null, 4) + "\n");
  process.exit(0);
}

if (args.includes("-version")) { process.stdout.write("ffmpeg version 7.1-full_build-www.gyan.dev Copyright (c) 2000-2024 the FFmpeg developers\n"); process.exit(0); }
if (args.includes("-encoders")) {
  process.stdout.write(`Encoders:\n V..... = Video\n ------\n${mode === "nox264" ? "" : " V....D libx264              libx264 H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10 (codec h264)\n"} V.S... mpeg4                MPEG-4 part 2\n`);
  process.exit(0);
}
const input = args[args.indexOf("-i") + 1] ?? "";
if (input.endsWith("missing.mp4")) { process.stderr.write(`${input}: No such file or directory\n`); process.exit(mode === "noexit" ? 0 : 254); }
if (input.startsWith("testsrc=")) {
  if (mode === "hang") setInterval(() => undefined, 1000);
  else { writeFileSync(last, "FAKEMP4"); process.exit(0); }
} else if (input.startsWith("sine=")) { writeFileSync(last, "RIFFFAKEWAVE"); process.exit(0); }
else if (args.includes("-frames:v")) { writeFileSync(last, png(mode === "flat")); process.exit(0); }
else { process.stderr.write(`fake-ffmpeg: unexpected arguments ${JSON.stringify(args)}\n`); process.exit(3); }
