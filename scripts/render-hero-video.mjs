#!/usr/bin/env node
/**
 * Renders the hero background video: soft purple aurora bands drifting over
 * the dark page colour. Every motion term is periodic in LOOP_SECONDS, so the
 * frame after the last one equals the first and the loop has no seam.
 *
 * Needs ffmpeg on PATH (or FFMPEG=/path/to/ffmpeg).
 * Usage: npm run render:video
 * Output: public/video/hero-aurora.{webm,mp4} and hero-aurora-poster.webp
 */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const FFMPEG = process.env.FFMPEG || "ffmpeg";
const W = 640; // rendered small; the aurora is soft, ffmpeg upscales it
const H = 360;
const OUT_W = 1280;
const OUT_H = 720;
const FPS = 24;
const LOOP_SECONDS = 12;
const FRAMES = FPS * LOOP_SECONDS;
const TAU = Math.PI * 2;

const OUT_DIR = resolve("public/video");
const BASE = [3, 3, 5]; // --bg #030305

/**
 * Aurora bands. Temporal terms use whole numbers of cycles per loop
 * (`speed`, `drift`, `pulseSpeed`), which is what makes the loop seamless.
 */
const BANDS = [
  // centre (0 = top), two waves, colour, width above / below the centre line
  { y: 0.36, amp: 0.08, freq: 1.1, speed: 1, phase: 0.0, amp2: 0.035, freq2: 2.7, drift: -2, phase2: 1.3,
    color: [138, 99, 248], up: 0.26, down: 0.05, gain: 0.95, seed: 0.0, raySpeed: 1 },
  { y: 0.52, amp: 0.07, freq: 0.8, speed: -1, phase: 2.1, amp2: 0.03, freq2: 3.4, drift: 2, phase2: 0.4,
    color: [79, 70, 229], up: 0.22, down: 0.06, gain: 0.7, seed: 3.7, raySpeed: -1 },
  { y: 0.26, amp: 0.05, freq: 1.6, speed: 1, phase: 4.0, amp2: 0.025, freq2: 4.1, drift: -1, phase2: 2.2,
    color: [192, 132, 252], up: 0.18, down: 0.04, gain: 0.55, seed: 8.1, raySpeed: 2 },
];

/**
 * Uneven ray pattern along the band: non-harmonic spatial frequencies so the
 * rays don't read as regular stripes; temporal terms stay whole cycles.
 */
const RAY_TERMS = [
  { f: 6.3, s: 1, a: 0.32 },
  { f: 13.9, s: -1, a: 0.22 },
  { f: 29.7, s: 2, a: 0.14 },
  { f: 47.3, s: -3, a: 0.08 },
];

/** Soft ambient glow behind the aurora (right side, away from the text). */
const AMBIENT = { x: 0.8, y: 0.42, r: 0.42, color: [110, 80, 230], gain: 0.22 };

/** Overall brightness cap so the hero text stays readable. */
const MAX_GLOW = 0.78;

function renderFrame(frame, buffer) {
  const t = frame / FRAMES; // 0..1 over the loop
  const columns = BANDS.map((b) => {
    const centre = new Float32Array(W);
    const strength = new Float32Array(W);
    const height = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1);
      centre[x] =
        b.y +
        b.amp * Math.sin(TAU * (b.freq * u + b.speed * t) + b.phase) +
        b.amp2 * Math.sin(TAU * (b.freq2 * u + b.drift * t) + b.phase2);
      let ray = 0;
      for (const term of RAY_TERMS) {
        ray += term.a * Math.sin(TAU * (term.f * u + term.s * b.raySpeed * t) + b.seed * term.f);
      }
      const rays = Math.max(0, 0.62 + ray); // ~0..1.4
      // keep the left side (where the hero text sits) darker
      const side = 0.22 + 0.78 * Math.pow(u, 1.1);
      strength[x] = b.gain * (0.35 + 0.65 * rays) * side;
      // brighter rays reach higher, like aurora curtains
      height[x] = b.up * (0.55 + 0.6 * rays);
    }
    return { centre, strength, height };
  });

  const breathe = 0.85 + 0.15 * Math.sin(TAU * t);
  let i = 0;
  for (let y = 0; y < H; y++) {
    const v = y / (H - 1);
    // fade towards the bottom so the hero melts into the page
    const bottomFade = v > 0.72 ? Math.max(0, 1 - (v - 0.72) / 0.28) : 1;
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1);
      const ax = (u - AMBIENT.x) * (W / H);
      const ay = v - AMBIENT.y;
      const ambient =
        AMBIENT.gain * breathe * Math.exp(-(ax * ax + ay * ay) / (AMBIENT.r * AMBIENT.r));
      let r = AMBIENT.color[0] * ambient;
      let g = AMBIENT.color[1] * ambient;
      let bl = AMBIENT.color[2] * ambient;
      for (let k = 0; k < BANDS.length; k++) {
        const band = BANDS[k];
        const col = columns[k];
        const d = v - col.centre[x];
        const width = d < 0 ? col.height[x] : band.down;
        const glow = Math.exp(-(d * d) / (width * width)) * col.strength[x];
        r += band.color[0] * glow;
        g += band.color[1] * glow;
        bl += band.color[2] * glow;
      }
      const scale = MAX_GLOW * bottomFade;
      buffer[i++] = Math.min(255, BASE[0] + r * scale);
      buffer[i++] = Math.min(255, BASE[1] + g * scale);
      buffer[i++] = Math.min(255, BASE[2] + bl * scale);
    }
  }
}

function run(args, input) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], {
      stdio: [input ? "pipe" : "ignore", "inherit", "inherit"],
    });
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolvePromise() : reject(new Error(`ffmpeg exited with ${code}`))
    );
    if (input) input(child.stdin);
  });
}

async function writeFrames(stdin) {
  const buffer = Buffer.alloc(W * H * 3);
  for (let f = 0; f < FRAMES; f++) {
    renderFrame(f, buffer);
    if (!stdin.write(buffer)) await new Promise((r) => stdin.once("drain", r));
    if (f % FPS === 0) process.stdout.write(`\rrendering ${Math.round((f / FRAMES) * 100)}%`);
  }
  stdin.end();
  process.stdout.write("\rrendering 100%\n");
}

const LOOK = `scale=${OUT_W}:${OUT_H}:flags=bicubic,gblur=sigma=1`;

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const work = mkdtempSync(join(tmpdir(), "hero-aurora-"));
  const master = join(work, "master.mkv");
  try {
    // 1. lossless master at render size
    await run(
      ["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-",
       "-c:v", "ffv1", master],
      (stdin) => writeFrames(stdin).catch((err) => stdin.destroy(err))
    );

    const webm = join(OUT_DIR, "hero-aurora.webm");
    const mp4 = join(OUT_DIR, "hero-aurora.mp4");
    const poster = join(OUT_DIR, "hero-aurora-poster.webp");

    // 2. VP9 WebM
    await run(["-i", master, "-vf", `${LOOK},format=yuv420p`, "-c:v", "libvpx-vp9", "-crf", "40",
      "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-g", String(FPS * 4),
      "-an", webm]);
    // 3. H.264 MP4 fallback (Safari / older browsers)
    await run(["-i", master, "-vf", `${LOOK},format=yuv420p`, "-c:v", "libx264", "-crf", "27",
      "-preset", "slow", "-g", String(FPS * 4), "-movflags", "+faststart",
      "-an", mp4]);
    // 4. poster = first frame
    await run(["-i", master, "-vf", LOOK, "-frames:v", "1", "-c:v", "libwebp", "-quality", "72",
      poster]);

    for (const file of [webm, mp4, poster]) {
      console.log(`${file}  ${(statSync(file).size / 1024).toFixed(0)} KB`);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
