#!/usr/bin/env node
/**
 * Renders the hero background reel: four code-drawn scenes joined by ffmpeg
 * transitions, looping seamlessly.
 *
 *   1. Code wall  — floating editor panels with React/TypeScript, one typing
 *   2. Data globe — a rotating sphere of points with network links and arcs
 *   3. Neon grid  — a perspective grid rushing to a glowing horizon
 *   4. Hyperspace — stars streaking towards the camera
 *
 * The loop point sits inside scene 1: the reel starts at its middle and ends
 * with its first half, so the last frame flows straight into the first.
 *
 * Needs ffmpeg on PATH (or FFMPEG=...) and @napi-rs/canvas, which is not a
 * project dependency (keeps Vercel installs lean). Install it once with:
 *   npm i --no-save @napi-rs/canvas
 * Usage: npm run render:video
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

let canvasLib;
try {
  canvasLib = await import("@napi-rs/canvas");
} catch {
  console.error("Missing @napi-rs/canvas. Run: npm i --no-save @napi-rs/canvas");
  process.exit(1);
}
const { createCanvas, GlobalFonts } = canvasLib;

const FFMPEG = process.env.FFMPEG || "ffmpeg";
const W = 1280;
const H = 720;
const FPS = 24;
const SCENE_SECONDS = 4.5;
const SCENE_FRAMES = Math.round(SCENE_SECONDS * FPS);
const TRANSITION = 0.8;
const TAU = Math.PI * 2;
const OUT_DIR = resolve("public/video");
const NAME = "hero-reel";

// Monospace font for the code scene: Consolas on Windows, else the default.
const CONSOLAS = "C:/Windows/Fonts/consola.ttf";
if (existsSync(CONSOLAS)) GlobalFonts.registerFromPath(CONSOLAS, "ReelMono");
const MONO = existsSync(CONSOLAS) ? "ReelMono" : "monospace";

const BG = "#030305";
const ACCENT = [138, 99, 248];
const BLUE = [90, 140, 255];
const PINK = [240, 171, 252];
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Soft round light, pre-rendered once and stamped with drawImage. */
function makeGlow(color, size = 128) {
  const c = createCanvas(size, size);
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, rgba(color, 1));
  grad.addColorStop(0.25, rgba(color, 0.45));
  grad.addColorStop(1, rgba(color, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}
const GLOW = { accent: makeGlow(ACCENT), blue: makeGlow(BLUE), pink: makeGlow(PINK), white: makeGlow([255, 255, 255]) };
function stamp(ctx, glow, x, y, r, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ */
/* Scene 1: code wall                                                  */
/* ------------------------------------------------------------------ */
const CODE = [
  "export default function Portfolio() {",
  "  const { t, locale } = useLanguage();",
  "  const projects = useProjects(locale);",
  "",
  "  return (",
  "    <main className=\"hero\">",
  "      <Hero title=\"Software Developer\" />",
  "      <Projects items={projects} />",
  "    </main>",
  "  );",
  "}",
  "",
  "// app/api/contact/route.ts",
  "export async function POST(req: Request) {",
  "  const body = contactSchema.parse(await req.json());",
  "  await resend.emails.send({ to, subject: body.name });",
  "  return Response.json({ ok: true }, { status: 200 });",
  "}",
  "",
  "SELECT s.title, a.name, COUNT(p.id) AS plays",
  "FROM songs s JOIN albums a ON a.id = s.album_id",
  "GROUP BY s.id ORDER BY plays DESC LIMIT 10;",
  "",
  "const answer = await rag.query({ question, topK: 5 });",
  "docker compose up --build frontend backend db",
];
const KEYWORDS = new Set(["export", "default", "function", "const", "return", "async", "await", "new",
  "SELECT", "FROM", "JOIN", "ON", "AS", "GROUP", "BY", "ORDER", "DESC", "LIMIT", "COUNT", "import"]);

function drawCodeLine(ctx, line, x, y, size, alpha) {
  ctx.font = `${size}px ${MONO}`;
  if (line.trim().startsWith("//")) {
    ctx.fillStyle = `rgba(120, 118, 150, ${alpha})`;
    ctx.fillText(line, x, y);
    return;
  }
  const parts = line.split(/("[^"]*"|\b\w+\b)/);
  let cx = x;
  for (const part of parts) {
    if (!part) continue;
    let color = [214, 214, 230];
    if (part.startsWith('"')) color = [125, 211, 252];
    else if (KEYWORDS.has(part)) color = [196, 167, 255];
    else if (/^[A-Z]\w*$/.test(part)) color = PINK;
    else if (/^\d+$/.test(part)) color = [250, 204, 21];
    else if (/^\w+$/.test(part) && /\(/.test(line.slice(line.indexOf(part) + part.length, line.indexOf(part) + part.length + 1))) color = BLUE;
    ctx.fillStyle = rgba(color, alpha);
    ctx.fillText(part, cx, y);
    cx += ctx.measureText(part).width;
  }
}

const PANELS = (() => {
  const r = rng(11);
  const list = [];
  for (let i = 0; i < 9; i++) {
    const depth = 0.45 + r() * 0.75; // 0.45 far .. 1.2 near
    list.push({
      x: 0.28 + r() * 0.72,
      y: r() * 1.4 - 0.2,
      depth,
      start: Math.floor(r() * CODE.length),
      count: 6 + Math.floor(r() * 6),
      name: ["Hero.tsx", "route.ts", "query.sql", "rag.py", "page.tsx", "schema.ts"][i % 6],
    });
  }
  return list.sort((a, b) => a.depth - b.depth);
})();
const BOKEH = (() => {
  const r = rng(5);
  return Array.from({ length: 60 }, () => ({ x: r(), y: r(), s: 2 + r() * 10, v: 0.02 + r() * 0.05, a: 0.1 + r() * 0.35 }));
})();

function drawPanel(ctx, panel, px, py, scale, alpha, typed) {
  const lineH = 24 * scale;
  const pw = 520 * scale;
  const ph = (panel.count + 1.6) * lineH + 14 * scale;
  ctx.save();
  ctx.translate(px, py);
  ctx.transform(1, -0.05, -0.12, 1, 0, 0); // slight 3D tilt
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(16, 12, 34, 0.72)";
  ctx.strokeStyle = rgba(ACCENT, 0.45);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(0, 0, pw, ph, 12 * scale);
  ctx.fill();
  ctx.stroke();
  // title bar
  for (const [k, c] of ["#ff5f57", "#febc2e", "#28c840"].entries()) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc((16 + k * 14) * scale, 14 * scale, 4 * scale, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(200, 196, 230, 0.7)";
  ctx.font = `${12 * scale}px ${MONO}`;
  ctx.fillText(panel.name, 70 * scale, 18 * scale);
  ctx.globalAlpha = 1;
  // code
  let remaining = typed ?? Infinity;
  for (let i = 0; i < panel.count; i++) {
    let line = CODE[(panel.start + i) % CODE.length];
    const y = (2.2 + i) * lineH;
    if (remaining <= 0) break;
    if (remaining < line.length) {
      line = line.slice(0, remaining);
      drawCodeLine(ctx, line, 16 * scale, y, 15 * scale, alpha);
      // cursor
      ctx.font = `${15 * scale}px ${MONO}`;
      const cw = ctx.measureText(line).width;
      ctx.fillStyle = rgba(ACCENT, alpha);
      ctx.fillRect(16 * scale + cw + 2, y - 13 * scale, 8 * scale, 16 * scale);
    } else {
      drawCodeLine(ctx, line, 16 * scale, y, 15 * scale, alpha);
    }
    remaining -= line.length;
  }
  ctx.restore();
}

function sceneCode(ctx, t) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  stamp(ctx, GLOW.accent, W * 0.72, H * 0.4, 520, 0.28);
  stamp(ctx, GLOW.blue, W * 0.92, H * 0.85, 380, 0.16);

  for (const b of BOKEH) {
    const y = ((b.y - b.v * t) % 1 + 1) % 1;
    stamp(ctx, GLOW.accent, b.x * W, y * H, b.s * 3, b.a * 0.5);
  }

  const camX = -t * 14; // slow camera drift
  for (const p of PANELS) {
    const scale = p.depth;
    const px = p.x * W + camX * p.depth;
    const py = ((p.y - t * 0.035 * p.depth) * H);
    const alpha = 0.25 + 0.75 * clamp01((p.depth - 0.45) / 0.75);
    if (p.depth < 0.75) ctx.filter = `blur(${(0.75 - p.depth) * 6}px)`;
    drawPanel(ctx, p, px, py, scale, alpha);
    ctx.filter = "none";
  }
  // hero panel, typing, in front on the right
  const hero = { name: "Portfolio.tsx", start: 0, count: 11 };
  const typed = Math.floor(((t + 0.0) * 38) % 420);
  drawPanel(ctx, hero, W * 0.56 - t * 6, H * 0.2, 1.15, 1, typed);
}

/* ------------------------------------------------------------------ */
/* Scene 2: data globe                                                 */
/* ------------------------------------------------------------------ */
const GLOBE_N = 1100;
const GLOBE = (() => {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < GLOBE_N; i++) {
    const y = 1 - (i / (GLOBE_N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    pts.push([Math.cos(golden * i) * r, y, Math.sin(golden * i) * r]);
  }
  const links = [];
  const maxD2 = 0.115 * 0.115;
  for (let i = 0; i < GLOBE_N; i++) {
    for (let j = i + 1; j < GLOBE_N; j++) {
      const dx = pts[i][0] - pts[j][0];
      const dy = pts[i][1] - pts[j][1];
      const dz = pts[i][2] - pts[j][2];
      if (dx * dx + dy * dy + dz * dz < maxD2) links.push([i, j]);
    }
  }
  const r = rng(7);
  const arcs = Array.from({ length: 9 }, (_, k) => ({
    a: Math.floor(r() * GLOBE_N),
    b: Math.floor(r() * GLOBE_N),
    start: (k / 9) * SCENE_SECONDS * 0.9,
    label: ["200 OK", "GET /api", "42 ms", "POST /contact", "SELECT", "gRPC", "cache hit", "deploy OK", "WS"][k],
  }));
  return { pts, links, arcs };
})();

function sceneGlobe(ctx, t) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  const cx = W * 0.68;
  const cy = H * 0.52;
  const R = H * 0.4;
  stamp(ctx, GLOW.accent, cx, cy, R * 2.2, 0.5);
  stamp(ctx, GLOW.blue, cx + R * 0.4, cy - R * 0.5, R * 1.2, 0.18);

  const rotY = 0.6 + t * 0.42;
  const tilt = 0.38;
  const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
  const cosX = Math.cos(tilt), sinX = Math.sin(tilt);
  const project = ([x, y, z], lift = 1) => {
    const x1 = (x * cosY + z * sinY) * lift;
    const z1 = (-x * sinY + z * cosY) * lift;
    const y1 = y * lift;
    const y2 = y1 * cosX - z1 * sinX;
    const z2 = y1 * sinX + z1 * cosX;
    const persp = 3 / (3 - z2);
    return [cx + x1 * R * persp, cy + y2 * R * persp, z2];
  };
  const P = GLOBE.pts.map((p) => project(p));

  // orbit ring
  ctx.strokeStyle = rgba(ACCENT, 0.25);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cy, R * 1.45, R * 0.38, -0.25, 0, TAU);
  ctx.stroke();
  const sat = t * 1.1;
  const sx = cx + Math.cos(sat) * R * 1.45 * Math.cos(-0.25) - Math.sin(sat) * R * 0.38 * Math.sin(-0.25);
  const sy = cy + Math.cos(sat) * R * 1.45 * Math.sin(-0.25) + Math.sin(sat) * R * 0.38 * Math.cos(-0.25);
  stamp(ctx, GLOW.white, sx, sy, 14, 0.9);

  // links
  ctx.lineWidth = 0.8;
  for (const [i, j] of GLOBE.links) {
    const a = P[i], b = P[j];
    const depth = (a[2] + b[2]) / 2;
    if (depth < -0.3) continue;
    ctx.strokeStyle = rgba([170, 140, 255], 0.08 + 0.45 * clamp01((depth + 0.3) / 1.3));
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  // points
  for (const [x, y, z] of P) {
    const f = clamp01((z + 1) / 2);
    ctx.fillStyle = `rgba(${200 + 55 * f}, ${190 + 50 * f}, 255, ${0.12 + 0.8 * f})`;
    const s = 0.8 + 2.2 * f;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
  // data arcs
  ctx.font = `13px ${MONO}`;
  for (const arc of GLOBE.arcs) {
    const life = (t - arc.start) / 1.6;
    if (life < 0 || life > 1.4) continue;
    const A = GLOBE.pts[arc.a], B = GLOBE.pts[arc.b];
    const head = clamp01(life);
    const tail = clamp01(life - 0.4);
    const N = 40;
    let prev = null;
    ctx.lineWidth = 2;
    for (let k = 0; k <= N; k++) {
      const s = tail + (head - tail) * (k / N);
      const m = [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, A[2] + (B[2] - A[2]) * s];
      const len = Math.hypot(...m) || 1;
      const lift = 1 + 0.35 * Math.sin(Math.PI * s);
      const p = project([m[0] / len, m[1] / len, m[2] / len], lift);
      if (prev) {
        ctx.strokeStyle = rgba(PINK, 0.15 + 0.75 * (k / N));
        ctx.beginPath();
        ctx.moveTo(prev[0], prev[1]);
        ctx.lineTo(p[0], p[1]);
        ctx.stroke();
      }
      prev = p;
    }
    if (life <= 1 && prev) {
      stamp(ctx, GLOW.pink, prev[0], prev[1], 16, 0.9);
      ctx.fillStyle = `rgba(240, 220, 255, ${0.85 * Math.sin(Math.PI * head)})`;
      ctx.fillText(arc.label, prev[0] + 12, prev[1] - 10);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Scene 3: neon grid                                                  */
/* ------------------------------------------------------------------ */
const STARS = (() => {
  const r = rng(3);
  return Array.from({ length: 160 }, () => ({ x: r(), y: r() * 0.55, s: r() * 1.6 + 0.3, tw: r() * TAU }));
})();
const MOUNTAINS = (() => {
  const r = rng(9);
  const make = (n, base, amp) => Array.from({ length: n + 1 }, (_, i) => [i / n, base - r() * amp]);
  return [make(14, 0.0, 0.16), make(18, 0.0, 0.1)];
})();

function sceneGrid(ctx, t) {
  const horizon = H * 0.56;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#030208");
  sky.addColorStop(1, "#1d0c3d");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon);
  for (const s of STARS) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.35 * Math.sin(s.tw + t * 3)})`;
    ctx.fillRect(s.x * W, s.y * H, s.s, s.s);
  }
  // sun
  const sunX = W * 0.66;
  const sunR = 150;
  stamp(ctx, GLOW.pink, sunX, horizon - 30, sunR * 2.4, 0.4);
  const sunGrad = ctx.createLinearGradient(0, horizon - sunR, 0, horizon);
  sunGrad.addColorStop(0, "#f9a8d4");
  sunGrad.addColorStop(0.5, "#c084fc");
  sunGrad.addColorStop(1, "#6d4cf0");
  ctx.save();
  ctx.beginPath();
  ctx.arc(sunX, horizon, sunR, Math.PI, 0);
  ctx.clip();
  ctx.fillStyle = sunGrad;
  ctx.fillRect(sunX - sunR, horizon - sunR, sunR * 2, sunR);
  ctx.fillStyle = "#1d0c3d";
  for (let k = 0; k < 7; k++) {
    const y = horizon - sunR * 0.55 + k * 13 + ((t * 18) % 13);
    ctx.fillRect(sunX - sunR, y, sunR * 2, 2 + k * 0.9);
  }
  ctx.restore();
  // mountains
  MOUNTAINS.forEach((poly, idx) => {
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (const [x, y] of poly) ctx.lineTo(x * W, horizon + y * H);
    ctx.lineTo(W, horizon);
    ctx.closePath();
    ctx.fillStyle = idx === 0 ? "#0c0620" : "#110830";
    ctx.fill();
    ctx.strokeStyle = rgba(ACCENT, idx === 0 ? 0.5 : 0.8);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
  // floor
  ctx.fillStyle = "#06030e";
  ctx.fillRect(0, horizon, W, H - horizon);
  const vpX = W * 0.62;
  const camH = 140;
  const f = 1.2;
  const speed = 1.4;
  const drawLine = (x1, y1, x2, y2, a) => {
    ctx.strokeStyle = rgba(ACCENT, a * 0.25);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = rgba([196, 167, 255], a);
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };
  for (let k = 0; k < 40; k++) {
    const z = 0.35 + k * 0.5 - ((t * speed) % 0.5);
    const y = horizon + (camH * f) / z;
    if (y > H + 10) continue;
    drawLine(0, y, W, y, clamp01(1.2 - z / 14));
  }
  for (let i = -22; i <= 22; i++) {
    const xNear = vpX + i * 160;
    drawLine(vpX + (xNear - vpX) * 0.02, horizon, xNear + (xNear - vpX) * 4, H + 400, 0.7);
  }
  // horizon haze
  const haze = ctx.createLinearGradient(0, horizon - 40, 0, horizon + 60);
  haze.addColorStop(0, "rgba(192,132,252,0)");
  haze.addColorStop(0.5, "rgba(192,132,252,0.35)");
  haze.addColorStop(1, "rgba(192,132,252,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizon - 40, W, 100);
}

/* ------------------------------------------------------------------ */
/* Scene 4: hyperspace                                                 */
/* ------------------------------------------------------------------ */
const WARP = (() => {
  const r = rng(21);
  return Array.from({ length: 1700 }, () => ({
    x: (r() * 2 - 1) * 1.6,
    y: (r() * 2 - 1) * 1.0,
    z: r(),
    c: r() < 0.6 ? [255, 255, 255] : r() < 0.5 ? ACCENT : BLUE,
  }));
})();

function sceneWarp(ctx, t) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  const vx = W * 0.64;
  const vy = H * 0.5;
  const u = t / SCENE_SECONDS;
  // distance travelled: accelerating
  const travel = 0.25 * t + 0.9 * u * u * u * SCENE_SECONDS;
  const speed = 0.25 + 2.7 * u * u;
  stamp(ctx, GLOW.accent, vx, vy, 300 + 260 * u, 0.5 + 0.35 * u);
  stamp(ctx, GLOW.white, vx, vy, 40 + 60 * u, 0.25 + 0.4 * u);
  ctx.lineCap = "round";
  for (const s of WARP) {
    const z = ((s.z - travel * 0.35) % 1 + 1) % 1 + 0.02;
    const zPrev = z + speed * 0.03 + 0.01;
    const px = vx + (s.x / z) * 260;
    const py = vy + (s.y / z) * 260;
    const qx = vx + (s.x / zPrev) * 260;
    const qy = vy + (s.y / zPrev) * 260;
    if (px < -50 || px > W + 50 || py < -50 || py > H + 50) continue;
    const a = clamp01(1.25 - z * 0.9);
    ctx.strokeStyle = rgba(s.c, a);
    ctx.lineWidth = Math.max(0.8, 3 * (1 - z));
    ctx.beginPath();
    ctx.moveTo(qx, qy);
    ctx.lineTo(px, py);
    ctx.stroke();
  }
  // tunnel rings
  for (let k = 0; k < 6; k++) {
    const z = ((k / 6 - travel * 0.5) % 1 + 1) % 1 + 0.05;
    ctx.strokeStyle = rgba(ACCENT, 0.18 * clamp01(1 - z));
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(vx, vy, 220 / z, 140 / z, 0, 0, TAU);
    ctx.stroke();
  }
}

/* ------------------------------------------------------------------ */
/* Shared finishing pass: keep the text side dark, vignette, fade      */
/* ------------------------------------------------------------------ */
function finish(ctx) {
  const left = ctx.createLinearGradient(0, 0, W * 0.6, 0);
  left.addColorStop(0, "rgba(3,3,5,0.62)");
  left.addColorStop(1, "rgba(3,3,5,0)");
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, W, H);
  const vig = ctx.createRadialGradient(W * 0.6, H * 0.5, H * 0.35, W * 0.6, H * 0.5, W * 0.75);
  vig.addColorStop(0, "rgba(3,3,5,0)");
  vig.addColorStop(1, "rgba(3,3,5,0.55)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

const SCENES = [sceneCode, sceneGlobe, sceneGrid, sceneWarp];

/* ------------------------------------------------------------------ */
/* Pipeline                                                            */
/* ------------------------------------------------------------------ */
function run(args, feed) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], {
      stdio: [feed ? "pipe" : "ignore", "inherit", "inherit"],
    });
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolvePromise() : reject(new Error(`ffmpeg exited with ${code}`))));
    if (feed) feed(child.stdin).catch((err) => child.stdin.destroy(err));
  });
}

async function renderScene(index, file) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");
  await run(
    ["-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-",
     "-c:v", "ffv1", "-pix_fmt", "yuv444p", file],
    async (stdin) => {
      for (let f = 0; f < SCENE_FRAMES; f++) {
        const t = f / FPS;
        ctx.save();
        SCENES[index](ctx, t);
        ctx.restore();
        finish(ctx);
        const data = ctx.getImageData(0, 0, W, H).data;
        if (!stdin.write(Buffer.from(data.buffer, data.byteOffset, data.byteLength))) {
          await new Promise((r) => stdin.once("drain", r));
        }
      }
      stdin.end();
    }
  );
  process.stdout.write(`scene ${index + 1}/${SCENES.length} rendered\n`);
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const work = mkdtempSync(join(tmpdir(), "hero-reel-"));
  try {
    const files = SCENES.map((_, i) => join(work, `scene${i + 1}.mkv`));
    for (let i = 0; i < SCENES.length; i++) await renderScene(i, files[i]);

    // Loop: [scene1 second half] → 2 → 3 → 4 → [scene1 first half].
    const half = SCENE_SECONDS / 2;
    const T = TRANSITION;
    const lenAfter = (len, next) => len + next - T;
    let len = half;
    const offsets = [];
    for (const next of [SCENE_SECONDS, SCENE_SECONDS, SCENE_SECONDS, half]) {
      offsets.push((len - T).toFixed(3));
      len = lenAfter(len, next);
    }
    const graph = [
      `[0:v]split[s1x][s1y]`,
      `[s1x]trim=start=${half},setpts=PTS-STARTPTS[s1b]`,
      `[s1y]trim=end=${half},setpts=PTS-STARTPTS[s1a]`,
      `[s1b][1:v]xfade=transition=zoomin:duration=${T}:offset=${offsets[0]}[x1]`,
      `[x1][2:v]xfade=transition=smoothup:duration=${T}:offset=${offsets[1]}[x2]`,
      `[x2][3:v]xfade=transition=circleopen:duration=${T}:offset=${offsets[2]}[x3]`,
      `[x3][s1a]xfade=transition=fadeblack:duration=${T}:offset=${offsets[3]},format=yuv420p[out]`,
    ].join(";");
    const master = join(work, "master.mkv");
    await run([...files.flatMap((f) => ["-i", f]), "-filter_complex", graph, "-map", "[out]",
      "-c:v", "ffv1", master]);
    console.log(`reel length ${len.toFixed(2)} s`);

    const webm = join(OUT_DIR, `${NAME}.webm`);
    const mp4 = join(OUT_DIR, `${NAME}.mp4`);
    const poster = join(OUT_DIR, `${NAME}-poster.webp`);
    await run(["-i", master, "-c:v", "libvpx-vp9", "-crf", "44", "-b:v", "0", "-row-mt", "1",
      "-deadline", "good", "-cpu-used", "2", "-g", String(FPS * 4), "-an", webm]);
    await run(["-i", master, "-c:v", "libx264", "-crf", "29", "-preset", "slow", "-pix_fmt", "yuv420p",
      "-g", String(FPS * 4), "-movflags", "+faststart", "-an", mp4]);
    await run(["-i", master, "-frames:v", "1", "-c:v", "libwebp", "-quality", "70", poster]);

    for (const old of ["hero-aurora.webm", "hero-aurora.mp4", "hero-aurora-poster.webp"]) {
      const p = join(OUT_DIR, old);
      if (existsSync(p)) unlinkSync(p);
    }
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
