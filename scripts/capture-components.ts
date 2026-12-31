/**
 * Headless Playwright component recorder + HD frame extractor (`bun run capture`).
 *
 * Atomic catalog (`docs/src/capture/specimens*.ts`): every ELEMENT (variant/instance) is its own
 * bare specimen mounted alone on `docs/capture.html` (no docs/workbench chrome, labels or notes).
 * For each specimen it opens headless Chromium and records a real-time 3 s take at three
 * magnification levels — `normal`, `cerca`, `muy-cerca` — saving a webm video per clip plus
 * evenly-spaced Full-HD (1920×1080) PNG frames extracted from each recording, ready to be
 * looked at.
 *
 * Every element × zoom is captured in three variants (`--variants=clean,xray,reglas`):
 *   - `clean`  : bare element with real-input interactions, recorded as a 3 s video + N frames.
 *   - `xray`   : static layout inspection overlay (boxes, center axes, centering deltas, content bbox).
 *   - `reglas` : static layout inspection overlay (px rulers, guides, margins, gaps, coordinates).
 * Layout variants are deterministic 1920×1080 PNG screenshots (1 frame) plus a static 3 s video
 * encoded from the PNG with a full ffmpeg build: hardware H.264 (NVIDIA NVENC → GPU) first, then
 * libx264 (CPU) and finally libvpx-vp9 (webm). Each component also carries a `layout` measurement
 * model (boxes, centers, deltas, insets, content bbox) in `manifest.json`.
 *
 * Performance: multi-threaded — `--concurrency` workers (default 4 on 16 GB machines; each worker
 * owns its own Chromium server recycled every `--recycle` clips); clean clips extract their 6
 * frames in ONE ffmpeg call (`select` filter on the full ffmpeg build) instead of 6 separate seeks;
 * layout stills are encoded on the GPU via NVENC when available. Robustness: every clip has a
 * watchdog + `--retries` attempts, browsers are recycled on failure, and empty/corrupt recordings
 * or transient ffmpeg failures are retried automatically.
 *
 * Output (default `.tmp/capturas-componentes/`):
 *   manifest.json                 machine-readable index (families, elements, variants, layout, paths, scales, frame times)
 *   index.html                    gallery grouped by family → element → zoom → variant (videos + frames + layout table)
 *   README.md                     how to read / regenerate
 *   <element>/<variant>/<zoom>/video.webm        clean take (VP9 webm)
 *   <element>/<variant>/<zoom>/video.mp4         xray/reglas static video (H.264, NVENC or libx264) — `.webm` fallback
 *   <element>/<variant>/<zoom>/frames/frame-01.png … frame-NN.png
 *
 * Usage:
 *   bun run capture
 *   bun run capture -- --comp=button,switch,dialog        # whole families (all their elements)
 *   bun run capture -- --comp=button-filled,switch-off    # single elements
 *   bun run capture -- --zooms=normal,cerca --frames=8 --duration=3 --concurrency=4
 *   bun run capture -- --variants=xray,reglas             # only layout inspection variants
 *   bun run capture -- --scheme=dark --seed=%23006874 --variant=expressive
 *   bun run capture -- --out=.tmp/capturas-componentes --skip-existing
 *   bun run capture -- --retries=3 --recycle=15           # per-clip attempts / browser recycle cadence
 *   bun run capture -- --list
 */

import { execFile } from 'node:child_process';
import { access, copyFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { extname, isAbsolute, join, relative, resolve } from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import {
  CAPTURE_VARIANTS,
  FAMILIES,
  FAMILY_BY_ID,
  SPECIMENS,
  ZOOM_LEVELS,
  type CaptureGeometry,
  type CaptureStep,
  type FamilyDef,
  type LayoutManifest,
  type LayoutModel,
  type Specimen,
  type VariantDef,
  type VariantId,
  type ZoomLevel,
} from '../docs/src/capture/specimens.ts';

/* -------------------------------------------------------------------------- */
/* CLI                                                                        */
/* -------------------------------------------------------------------------- */

const argv = process.argv.slice(2);

function flag(name: string): string | undefined;
function flag(name: string, fallback: string): string;
function flag(name: string, fallback?: string): string | undefined {
  const prefix = `--${name}=`;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a.startsWith(prefix)) return a.slice(prefix.length);
    if (a === `--${name}`) {
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) return next;
      return 'true';
    }
  }
  return fallback;
}
const hasFlag = (name: string): boolean => argv.includes(`--${name}`) || argv.some((a) => a.startsWith(`--${name}=`));

const root = resolve(import.meta.dir, '..');
const docsDir = resolve(root, 'docs');

const VIEWPORT = { width: 1920, height: 1080 } as const;
const FRAME_WIDTH = 1920;
const FRAME_HEIGHT = 1080;
/** Playwright's video recorder always holds the final frame for >= 1000 ms at the end of a clip. */
const TAIL_HOLD_SEC = 1.0;

interface Options {
  outDir: string;
  compIds: string[] | null;
  zooms: ZoomLevel[];
  variants: VariantId[];
  frames: number;
  durationMs: number;
  concurrency: number;
  /** Attempts per clip (1 = no retry). Empty/failed recordings are retried automatically. */
  retries: number;
  /** Recycle each worker's Chromium after this many clips (prevents long-lived browser degradation). */
  recycleEvery: number;
  scheme: 'light' | 'dark';
  seed: string;
  variant: string;
  motion: 'expressive' | 'standard';
  skipExisting: boolean;
  listOnly: boolean;
  keepRaw: boolean;
  ffmpegExe?: string;
  executablePath?: string;
}

function parseOptions(): Options {
  const zoomArg = flag('zooms');
  let zooms: ZoomLevel[];
  if (zoomArg) {
    const requested = zoomArg.split(',').map((z) => z.trim()).filter(Boolean);
    zooms = ZOOM_LEVELS.map((z) => z.id).filter((id) => requested.includes(id));
    if (zooms.length !== requested.length) {
      throw new Error(`--zooms inválido: "${zoomArg}". Valores: ${ZOOM_LEVELS.map((z) => z.id).join(', ')}`);
    }
  } else {
    zooms = ZOOM_LEVELS.map((z) => z.id);
  }

  const variantArg = flag('variants');
  let variants: VariantId[];
  if (variantArg) {
    const requested = variantArg.split(',').map((v) => v.trim()).filter(Boolean);
    variants = CAPTURE_VARIANTS.map((v) => v.id).filter((id) => requested.includes(id));
    if (variants.length !== requested.length) {
      throw new Error(`--variants inválido: "${variantArg}". Valores: ${CAPTURE_VARIANTS.map((v) => v.id).join(', ')}`);
    }
  } else {
    variants = CAPTURE_VARIANTS.map((v) => v.id);
  }

  const compArg = flag('comp');
  const compIds = compArg
    ? compArg
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : null;

  const outArg = flag('out', '.tmp/capturas-componentes');
  const frames = Math.max(1, Math.min(30, Number(flag('frames', '6')) || 6));
  const durationSec = Math.max(1, Math.min(15, Number(flag('duration', '3')) || 3));
  const concurrency = Math.max(1, Math.min(12, Number(flag('concurrency', '4')) || 4));
  const retries = Math.max(1, Math.min(5, Number(flag('retries', '2')) || 2));
  const recycleEvery = Math.max(1, Math.min(200, Number(flag('recycle', '10')) || 10));
  const scheme = flag('scheme', 'light') === 'dark' ? 'dark' : 'light';
  const seed = flag('seed', '#6750A4');
  const variant = flag('variant', 'expressive');
  const motion = flag('motion', 'expressive') === 'standard' ? 'standard' : 'expressive';

  return {
    outDir: isAbsolute(outArg) ? outArg : resolve(root, outArg),
    compIds,
    zooms,
    variants,
    frames,
    durationMs: Math.round(durationSec * 1000),
    concurrency,
    retries,
    recycleEvery,
    scheme,
    seed,
    variant,
    motion,
    skipExisting: hasFlag('skip-existing'),
    listOnly: hasFlag('list'),
    keepRaw: hasFlag('keep-raw'),
    ffmpegExe: flag('ffmpeg') ?? process.env.FFMPEG_PATH,
    executablePath: flag('executable') ?? process.env.CHROME_EXE ?? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  };
}

function selectSpecimens(compIds: string[] | null): Specimen[] {
  if (!compIds || compIds.length === 0) return [...SPECIMENS];
  const picked = new Set<Specimen>();
  const missing: string[] = [];
  for (const token of compIds) {
    // 1) exact specimen id (e.g. button-filled)
    const exact = SPECIMENS.find((s) => s.id === token);
    if (exact) {
      picked.add(exact);
      continue;
    }
    // 2) exact family id (e.g. button → all 10 button elements)
    if (FAMILY_BY_ID.has(token)) {
      for (const s of SPECIMENS) if (s.family === token) picked.add(s);
      continue;
    }
    // 3) fuzzy by specimen id, family id/title or element title
    const lower = token.toLowerCase();
    const fuzzy = SPECIMENS.filter((s) => {
      const fam = FAMILY_BY_ID.get(s.family);
      return (
        s.id.toLowerCase().includes(lower) ||
        s.family.toLowerCase().includes(lower) ||
        s.title.toLowerCase().includes(lower) ||
        (fam?.title.toLowerCase().includes(lower) ?? false)
      );
    });
    if (fuzzy.length === 0) missing.push(token);
    for (const s of fuzzy) picked.add(s);
  }
  if (missing.length > 0) {
    console.warn(`[capture] Sin coincidencias para: ${missing.join(', ')}`);
  }
  return SPECIMENS.filter((s) => picked.has(s));
}

/* -------------------------------------------------------------------------- */
/* Small utilities                                                            */
/* -------------------------------------------------------------------------- */

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const toPosix = (p: string) => p.replace(/\\/g, '/');
const round = (n: number, digits = 3) => Number(n.toFixed(digits));

/** Rejects if `promise` does not settle in time (prevents Playwright/context.close() hangs from blocking a worker forever). */
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timeout ${(ms / 1000).toFixed(0)}s en ${label}`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer !== undefined) clearTimeout(timer);
  });
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function execFileAsync(file: string, args: string[], timeoutMs = 120_000): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolvePromise, reject) => {
    execFile(file, args, { timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024, windowsHide: true }, (err, stdout, stderr) => {
      if (err) {
        const detail = String(stderr || err.message).trim().split('\n').slice(-4).join(' | ');
        reject(new Error(`${file} ${args.slice(0, 6).join(' ')} → ${detail}`));
        return;
      }
      resolvePromise({ stdout: String(stdout), stderr: String(stderr) });
    });
  });
}

function execFileRaw(file: string, args: string[], timeoutMs = 120_000): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolvePromise) => {
    execFile(file, args, { timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024, windowsHide: true }, (_err, stdout, stderr) => {
      resolvePromise({ stdout: String(stdout), stderr: String(stderr) });
    });
  });
}

/* -------------------------------------------------------------------------- */
/* ffmpeg + Chromium discovery                                                */
/* -------------------------------------------------------------------------- */

async function findFfmpeg(explicit?: string): Promise<string> {
  const candidates: string[] = [];
  if (explicit) candidates.push(explicit);
  const platformBin = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';

  // Playwright's bundled ffmpeg (downloaded with the browsers)
  const cacheDirs = [
    process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'ms-playwright') : '',
    join(homedir(), '.cache', 'ms-playwright'),
    join(homedir(), 'Library', 'Caches', 'ms-playwright'),
  ].filter((d): d is string => Boolean(d));
  for (const dir of cacheDirs) {
    try {
      const entries = await readdir(dir, { withFileTypes: true });
      const ffDirs = entries
        .filter((e) => e.isDirectory() && e.name.startsWith('ffmpeg-'))
        .map((e) => e.name)
        .sort()
        .reverse();
      for (const name of ffDirs) {
        try {
          for (const f of await readdir(join(dir, name))) {
            if (/^ffmpeg(?:-[\w-]+)?(?:\.exe)?$/i.test(f)) candidates.push(join(dir, name, f));
          }
        } catch {
          // ignore
        }
      }
    } catch {
      // ignore
    }
  }

  candidates.push(
    platformBin,
    join(homedir(), 'ffmpeg', platformBin),
    '/usr/bin/ffmpeg',
    '/usr/local/bin/ffmpeg',
    '/opt/homebrew/bin/ffmpeg',
  );

  for (const candidate of candidates) {
    try {
      const { stdout, stderr } = await execFileRaw(candidate, ['-version'], 10_000);
      if (/ffmpeg version/i.test(stdout + stderr)) return candidate;
    } catch {
      // try next
    }
  }
  throw new Error(
    'No se encontró ffmpeg. Instálalo en el PATH o define FFMPEG_PATH=/ruta/a/ffmpeg (Playwright también incluye uno en su caché).',
  );
}

function versionScore(name: string): number {
  const m = name.match(/(\d+)/);
  return m ? Number(m[1]) : 0;
}

async function discoverChromiumExecutable(): Promise<string | null> {
  const cacheDirs = [
    process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'ms-playwright') : '',
    join(homedir(), '.cache', 'ms-playwright'),
    join(homedir(), 'Library', 'Caches', 'ms-playwright'),
  ].filter(Boolean);

  const candidates: string[] = [];
  for (const dir of cacheDirs) {
    try {
      const entries = await readdir(dir, { withFileTypes: true });
      const chromiumDirs = entries
        .filter((e) => e.isDirectory() && e.name.startsWith('chromium-'))
        .map((e) => e.name)
        .sort((a, b) => versionScore(b) - versionScore(a));
      for (const name of chromiumDirs) {
        const base = join(dir, name);
        candidates.push(
          join(base, 'chrome-win64', 'chrome.exe'),
          join(base, 'chrome-win', 'chrome.exe'),
          join(base, 'chrome-linux64', 'chrome'),
          join(base, 'chrome-linux', 'chrome'),
          join(base, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
          join(base, 'chrome-mac-arm64', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
          join(base, 'chrome-mac-x64', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        );
      }
    } catch {
      // ignore
    }
  }

  // System browsers as last resort
  if (process.platform === 'win32') {
    candidates.push(
      join(process.env.PROGRAMFILES ?? 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
      join(process.env['PROGRAMFILES(X86)'] ?? 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
      join(process.env['PROGRAMFILES(X86)'] ?? 'C:\\Program Files (x86)', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    );
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    );
  } else {
    candidates.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser');
  }

  for (const candidate of candidates) {
    if (await exists(candidate)) return candidate;
  }
  return null;
}

type StaticVideoCodec = 'h264_nvenc' | 'libx264' | 'libvpx-vp9';

interface StaticVideoEncoder {
  exe: string;
  codec: StaticVideoCodec;
  ext: 'mp4' | 'webm';
}

interface FullFfmpegInfo {
  exe: string;
  encoders: Set<string>;
}

/**
 * Mutable shared across workers: index of the encoder currently preferred (degrades on failure),
 * codecs that actually produced videos, and a small semaphore so concurrent workers never exceed
 * the consumer-GPU NVENC session limit (3) and trigger spurious fallbacks.
 */
interface EncoderState {
  preferred: number;
  used: Set<StaticVideoCodec>;
  nvencActive: number;
  nvencQueue: Array<() => void>;
  /** Consecutive clips where the preferred encoder failed; degrade only after a real streak (not a transient blip). */
  failStreak: number;
}

/** Consecutive preferred-encoder failures before the run switches to the next fallback codec. */
const ENCODER_DEGRADE_AFTER = 3;

const NVENC_MAX_SESSIONS = 3;

async function acquireNvencSlot(state: EncoderState): Promise<void> {
  if (state.nvencActive < NVENC_MAX_SESSIONS) {
    state.nvencActive++;
    return;
  }
  // Slot is handed over by releaseNvencSlot (active count stays unchanged on handoff).
  await new Promise<void>((resolve) => state.nvencQueue.push(resolve));
}

function releaseNvencSlot(state: EncoderState): void {
  const next = state.nvencQueue.shift();
  if (next) next();
  else state.nvencActive--;
}

/**
 * Layout variants are static screenshots; their 3 s video is encoded from the PNG with a full
 * ffmpeg build (Playwright's bundled ffmpeg is probe/extract-only). The same binary is used as
 * fast batch extractor for clean frames (`select` filter). Candidate order is GPU-first.
 */
async function findFullFfmpeg(explicit?: string, ffmpegHint?: string): Promise<FullFfmpegInfo | null> {
  const candidates: string[] = [];
  const isPlaywrightBundled = (p: string): boolean => /ms-playwright[\\/]ffmpeg-/i.test(p);
  const add = (p?: string) => {
    if (p && !isPlaywrightBundled(p) && !candidates.includes(p)) candidates.push(p);
  };
  add(explicit);
  add(ffmpegHint);
  const platformBin = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  add(platformBin);
  add(join(homedir(), 'ffmpeg', platformBin));
  add('/usr/bin/ffmpeg');
  add('/usr/local/bin/ffmpeg');
  add('/opt/homebrew/bin/ffmpeg');

  for (const candidate of candidates) {
    try {
      const { stdout, stderr } = await execFileRaw(candidate, ['-hide_banner', '-encoders'], 10_000);
      const names = new Set<string>();
      for (const line of `${stdout}\n${stderr}`.split(/\r?\n/)) {
        const m = line.match(/^\s*[VAS][.A-Z]{5}\s+([a-z0-9_-]+)\s/);
        if (m) names.add(m[1]!);
      }
      if (names.size > 0) return { exe: candidate, encoders: names };
    } catch {
      // try next
    }
  }
  return null;
}

function staticEncodersFrom(info: FullFfmpegInfo | null): StaticVideoEncoder[] {
  if (!info) return [];
  const out: StaticVideoEncoder[] = [];
  if (info.encoders.has('h264_nvenc')) out.push({ exe: info.exe, codec: 'h264_nvenc', ext: 'mp4' });
  if (info.encoders.has('libx264')) out.push({ exe: info.exe, codec: 'libx264', ext: 'mp4' });
  if (info.encoders.has('libvpx-vp9')) out.push({ exe: info.exe, codec: 'libvpx-vp9', ext: 'webm' });
  return out;
}

function staticEncodeArgs(enc: StaticVideoEncoder, framePath: string, durSec: number, outPath: string): string[] {
  const common = ['-y', '-hide_banner', '-loglevel', 'error', '-loop', '1', '-framerate', '25', '-i', framePath, '-t', String(durSec)];
  if (enc.codec === 'h264_nvenc') {
    // Hardware H.264 on the GPU (constant-QP keeps the static layout overlays crisp).
    return [
      ...common,
      '-c:v', 'h264_nvenc', '-preset', 'p1', '-rc', 'constqp', '-qp', '20',
      '-pix_fmt', 'yuv420p', '-r', '25', '-movflags', '+faststart', '-an', outPath,
    ];
  }
  if (enc.codec === 'libx264') {
    return [
      ...common,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
      '-pix_fmt', 'yuv420p', '-r', '25', '-movflags', '+faststart', '-an', outPath,
    ];
  }
  return [
    ...common,
    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '26', '-pix_fmt', 'yuv420p',
    '-deadline', 'realtime', '-cpu-used', '5', '-row-mt', '1', '-an', outPath,
  ];
}

/** Encodes the still PNG into a 3 s video, degrading along the candidate chain (NVENC → libx264 → VP9). */
async function encodeStaticVideo(
  encoders: readonly StaticVideoEncoder[],
  state: EncoderState,
  framePath: string,
  durSec: number,
  clipDir: string,
  outDir: string,
  notes: string[],
): Promise<string | null> {
  const start = state.preferred;
  for (let i = start; i < encoders.length; i++) {
    const enc = encoders[i]!;
    const outPath = resolve(clipDir, `video.${enc.ext}`);
    let lastErr = '';
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const runEncode = () => execFileAsync(enc.exe, staticEncodeArgs(enc, framePath, durSec, outPath), 30_000);
        if (enc.codec === 'h264_nvenc') {
          await acquireNvencSlot(state);
          try {
            await runEncode();
          } finally {
            releaseNvencSlot(state);
          }
        } else {
          await runEncode();
        }
        const st = await stat(outPath).catch(() => null);
        if (st && st.size > 1024) {
          state.used.add(enc.codec);
          if (i === start) {
            state.failStreak = 0;
          } else {
            state.failStreak++;
            if (state.failStreak >= ENCODER_DEGRADE_AFTER) {
              console.warn(
                `[capture] encoder estático degradado a ${enc.codec} (.${enc.ext}) tras ${state.failStreak} fallos seguidos de ${encoders[start]!.codec}`,
              );
              state.preferred = i;
              state.failStreak = 0;
            }
          }
          return toPosix(relative(outDir, outPath));
        }
        lastErr = `archivo vacío (${st?.size ?? 0} bytes)`;
      } catch (err) {
        lastErr = err instanceof Error ? err.message.split('\n')[0] ?? err.message : String(err);
      }
      await rm(outPath, { force: true }).catch(() => undefined);
      await sleep(200);
    }
    notes.push(`encoder ${enc.codec} falló: ${lastErr}`);
    await rm(outPath, { force: true }).catch(() => undefined);
  }
  state.failStreak++;
  notes.push('video estático no generado (ningún encoder disponible funcionó)');
  return null;
}

interface WorkerBrowser {
  browser: Browser;
  /** Graceful close raced with a hard `BrowserServer.kill()` so a wedged browser never blocks a worker. */
  dispose: () => Promise<void>;
}

/**
 * Each capture worker owns its own Chromium server. Long-lived shared browsers degrade under
 * sustained 1080p recording (GPU/screencast crash → empty WebMs for every later clip), so workers
 * recycle their browser periodically and always on failure.
 */
async function launchWorkerBrowser(opts: Options, versionSink: (version: string) => void): Promise<WorkerBrowser> {
  const args = ['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--hide-scrollbars'];
  const launch = (executablePath?: string) => chromium.launchServer({ headless: true, executablePath, args });

  let server;
  if (opts.executablePath) {
    server = await launch(opts.executablePath);
  } else {
    try {
      server = await launch();
    } catch (firstError) {
      const discovered = await discoverChromiumExecutable();
      if (!discovered) {
        throw new Error(
          `No se pudo lanzar Chromium con Playwright (${firstError instanceof Error ? firstError.message.split('\n')[0] : firstError}). ` +
            'Ejecuta `bunx playwright install chromium` o define CHROME_EXE=/ruta/a/chrome.',
        );
      }
      server = await launch(discovered);
    }
  }

  const browser = await chromium.connect(server.wsEndpoint());
  versionSink(browser.version());
  let disposed = false;
  const dispose = async () => {
    if (disposed) return;
    disposed = true;
    try {
      await withTimeout(server.close(), 2_500, 'browserServer.close()');
    } catch {
      // Wedged browser (renderer/GPU crash): kill the whole process tree.
      try {
        await withTimeout(server.kill(), 4_000, 'browserServer.kill()');
      } catch {
        // last resort: continue without waiting
      }
    }
    try {
      await withTimeout(browser.close(), 800, 'browser.close()').catch(() => undefined);
    } catch {
      // connection already closed
    }
  };
  return { browser, dispose };
}

/* -------------------------------------------------------------------------- */
/* Static server for docs/                                                    */
/* -------------------------------------------------------------------------- */

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
};

function startServer() {
  return Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    async fetch(req) {
      const u = new URL(req.url);
      const rel = u.pathname === '/' ? '/index.html' : decodeURIComponent(u.pathname);
      const filePath = resolve(docsDir, `.${rel}`);
      if (filePath !== docsDir && !filePath.startsWith(docsDir + (process.platform === 'win32' ? '\\' : '/'))) {
        return new Response('Forbidden', { status: 403 });
      }
      const f = Bun.file(filePath);
      if (!(await f.exists())) return new Response('Not Found', { status: 404 });
      return new Response(f, {
        headers: {
          'Content-Type': MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream',
          'Cache-Control': 'no-store',
        },
      });
    },
  });
}

/* -------------------------------------------------------------------------- */
/* Real-input steps                                                           */
/* -------------------------------------------------------------------------- */

async function boxOf(page: Page, target: string) {
  const loc = page.locator(target).first();
  await loc.waitFor({ state: 'visible', timeout: 2500 });
  const box = await loc.boundingBox();
  if (!box || box.width < 1 || box.height < 1) throw new Error(`Elemento no medible: ${target}`);
  return box;
}

/** Coordinates outside the real viewport cannot receive real mouse input (zoomed clips crop targets). */
const insideViewport = (x: number, y: number, margin = 3): boolean =>
  x >= margin && y >= margin && x <= VIEWPORT.width - margin && y <= VIEWPORT.height - margin;

async function execStep(page: Page, step: CaptureStep): Promise<void> {
  switch (step.type) {
    case 'click': {
      const box = await boxOf(page, step.target);
      const x = box.x + box.width * (step.point?.[0] ?? 0.5);
      const y = box.y + box.height * (step.point?.[1] ?? 0.5);
      if (!insideViewport(x, y)) return;
      await page.mouse.move(x, y, { steps: 5 });
      await sleep(130);
      await page.mouse.down();
      await sleep(step.hold ?? 120);
      await page.mouse.up();
      break;
    }
    case 'hover': {
      const box = await boxOf(page, step.target);
      const x = box.x + box.width * (step.point?.[0] ?? 0.5);
      const y = box.y + box.height * (step.point?.[1] ?? 0.5);
      if (!insideViewport(x, y)) return;
      await page.mouse.move(x, y, { steps: 6 });
      break;
    }
    case 'move': {
      await page.mouse.move(step.to[0] * VIEWPORT.width, step.to[1] * VIEWPORT.height, { steps: 8 });
      break;
    }
    case 'drag': {
      const box = await boxOf(page, step.target);
      const x0 = box.x + step.from[0] * box.width;
      const y0 = box.y + step.from[1] * box.height;
      const x1 = box.x + step.to[0] * box.width;
      const y1 = box.y + step.to[1] * box.height;
      if (!insideViewport(x0, y0) || !insideViewport(x1, y1)) return;
      const duration = Math.max(120, step.duration ?? 600);
      const steps = Math.max(6, Math.min(24, Math.round(duration / 40)));
      await page.mouse.move(x0, y0, { steps: 4 });
      await sleep(80);
      await page.mouse.down();
      const dragStart = Date.now();
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        // easeInOutCubic for a natural finger drag
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        await page.mouse.move(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e);
        const wait = dragStart + (duration * i) / steps - Date.now();
        if (wait > 0) await sleep(wait);
      }
      await sleep(60);
      await page.mouse.up();
      break;
    }
    case 'type': {
      await page.keyboard.type(step.text, { delay: step.delay ?? 90 });
      break;
    }
    case 'key': {
      await page.keyboard.press(step.key);
      break;
    }
    case 'wheel': {
      const box = await boxOf(page, step.target);
      const wx = box.x + box.width / 2;
      const wy = box.y + box.height / 2;
      if (!insideViewport(wx, wy)) return;
      await page.mouse.move(wx, wy, { steps: 4 });
      await sleep(60);
      await page.mouse.wheel(step.deltaX ?? 0, step.deltaY ?? 120);
      break;
    }
  }
}

async function runSteps(page: Page, steps: readonly CaptureStep[], takeStart: number, durationMs: number): Promise<string[]> {
  const notes: string[] = [];
  const sorted = [...steps].sort((a, b) => a.at - b.at);
  for (const step of sorted) {
    const wait = takeStart + step.at - Date.now();
    if (wait > 0) await sleep(wait);
    if (Date.now() - takeStart > durationMs - 40) {
      notes.push(`step "${step.type}" @${step.at}ms omitido (fuera de la toma)`);
      continue;
    }
    try {
      await execStep(page, step);
    } catch (err) {
      notes.push(`step "${step.type}" @${step.at}ms falló: ${err instanceof Error ? err.message.split('\n')[0] : err}`);
    }
  }
  return notes;
}

/* -------------------------------------------------------------------------- */
/* Recording + frame extraction                                               */
/* -------------------------------------------------------------------------- */

interface ClipResult {
  component: string;
  variant: VariantId;
  zoom: ZoomLevel;
  /** Relative path to the webm (clean takes always have one; static layout clips may omit it). */
  video: string | null;
  /** true = static layout inspection screenshot (+ optional static video encoded from the PNG). */
  static: boolean;
  durationSec: number;
  takeOffsetSec: number;
  frames: string[];
  frameTimesSec: number[];
  frameOffsetsSec: number[];
  geometry: CaptureGeometry;
  width: number;
  height: number;
  notes: string[];
}

interface Task {
  spec: Specimen;
  variant: VariantId;
  zoom: ZoomLevel;
}

interface TaskOutcome {
  clip?: ClipResult;
  skipped?: boolean;
  error?: string;
}

/** Layout summary serialized into the manifest (page model without the duplicated `annotated` array). */
function toLayoutManifest(raw: LayoutModel | null | undefined): LayoutManifest | null {
  if (!raw || !raw.root || !Array.isArray(raw.boxes) || raw.boxes.length === 0) return null;
  return {
    origin: raw.origin,
    size: { width: raw.root.w, height: raw.root.h },
    tolerancePx: raw.tolerancePx,
    content: raw.content,
    boxes: raw.boxes,
  };
}

async function readPngSize(path: string): Promise<{ width: number; height: number } | null> {
  try {
    const buf = await readFile(path);
    if (buf.length < 24) return null;
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    for (let i = 0; i < sig.length; i++) if (buf[i] !== sig[i]) return null;
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  } catch {
    return null;
  }
}

interface VideoProbe {
  durationSec: number;
  /** Wall-clock origin of the video timeline (Playwright embeds it as `creation_time`). */
  creationMs: number | null;
  width: number;
  height: number;
  /** Container frame rate (Playwright records at 25 fps); used to address frames by index. */
  fps: number;
}

/** Playwright's video recorder cadence; `probeVideo` reads the real value from the container. */
const DEFAULT_VIDEO_FPS = 25;

/** Index of the video frame shown at `tSec` (constant frame rate): the frame at/after that time. */
function frameIndexAt(tSec: number, fps: number): number {
  return Math.max(0, Math.ceil(tSec * fps - 0.000001));
}

async function probeVideo(ffmpeg: string, videoPath: string): Promise<VideoProbe> {
  const { stderr } = await execFileRaw(ffmpeg, ['-hide_banner', '-i', videoPath], 20_000);
  const dur = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  const durationSec = dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + parseFloat(dur[3]!) : 0;
  const created = stderr.match(/creation_time\s*:\s*([^\r\n]+)/);
  let creationMs: number | null = null;
  if (created) {
    const iso = created[1]!.trim().replace(/(\.\d{3})\d+/, '$1');
    const parsed = Date.parse(iso);
    if (Number.isFinite(parsed)) creationMs = parsed;
  }
  const size = stderr.match(/Stream #0:0.*?Video:.*?(\d{2,5})x(\d{2,5})/);
  const fpsMatch = stderr.match(/Video:.*?(\d+(?:\.\d+)?)\s*fps/);
  const fps = fpsMatch ? Number(fpsMatch[1]) : DEFAULT_VIDEO_FPS;
  return {
    durationSec,
    creationMs,
    width: size ? Number(size[1]) : FRAME_WIDTH,
    height: size ? Number(size[2]) : FRAME_HEIGHT,
    fps: Number.isFinite(fps) && fps > 0 ? fps : DEFAULT_VIDEO_FPS,
  };
}

async function captureClip(
  browser: Browser,
  baseUrl: string,
  task: Task,
  opts: Options,
  ffmpeg: string,
  fullFfmpeg: FullFfmpegInfo | null,
  rawRoot: string,
): Promise<{ clip: ClipResult; layout: LayoutManifest | null }> {
  const { spec, zoom } = task;
  const clipDir = resolve(opts.outDir, spec.id, 'clean', zoom);
  const framesDir = resolve(clipDir, 'frames');
  const videoPath = resolve(clipDir, 'video.webm');
  const rawDir = resolve(rawRoot, `${spec.id}-${zoom}-${Date.now().toString(36)}`);

  await rm(framesDir, { recursive: true, force: true });
  await mkdir(framesDir, { recursive: true });
  await mkdir(rawDir, { recursive: true });

  const query = new URLSearchParams({
    comp: spec.id,
    zoom,
    scheme: opts.scheme,
    seed: opts.seed,
    variant: opts.variant,
    motion: opts.motion,
    overlay: 'clean',
    record: '1',
  });
  const url = `${baseUrl}/capture.html?${query.toString()}`;

  const context: BrowserContext = await withTimeout(
    browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
      recordVideo: { dir: rawDir, size: { width: VIEWPORT.width, height: VIEWPORT.height } },
      colorScheme: opts.scheme,
      reducedMotion: 'no-preference',
      locale: 'es-CL',
    }),
    15_000,
    'newContext',
  );

  const pageErrors: string[] = [];
  const notes: string[] = [];
  let geometry: CaptureGeometry | null = null;
  let layout: LayoutManifest | null = null;
  let takeStartWall = 0;

  try {
    const page = await withTimeout(context.newPage(), 10_000, 'newPage');
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') pageErrors.push(`console: ${msg.text()}`);
    });

    await page.goto(url, { waitUntil: 'commit', timeout: 30_000 });
    await page.waitForFunction(
      () => Boolean((window as unknown as { __CAPTURE__?: { ready?: boolean } }).__CAPTURE__?.ready),
      undefined,
      { timeout: 12_000 },
    );

    const state = await page.evaluate(() => {
      const cap = (window as unknown as { __CAPTURE__: { state: () => Record<string, unknown> } }).__CAPTURE__;
      return cap.state();
    });
    if (state.setupError) throw new Error(`setup falló para "${spec.id}": ${String(state.setupError)}`);

    // Resting-state layout model (camera transform is still at its initial framing; the bridge
    // measures with the transform disabled, so coordinates are world px).
    const rawLayout = await page.evaluate(() => {
      const cap = (window as unknown as { __CAPTURE__: { layout: () => LayoutModel | null } }).__CAPTURE__;
      return cap.layout();
    });
    layout = toLayoutManifest(rawLayout);

    geometry = await page.evaluate((z) => {
      const cap = (window as unknown as { __CAPTURE__: { setZoom: (lvl: ZoomLevel) => CaptureGeometry } }).__CAPTURE__;
      return cap.setZoom(z);
    }, zoom);
    await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    await sleep(120);

    /* ---- 3 s take: real-time input steps driven by Playwright ---- */
    const takeStart = Date.now();
    takeStartWall = takeStart;
    notes.push(
      ...(await withTimeout(runSteps(page, spec.steps ?? [], takeStart, opts.durationMs), opts.durationMs + 12_000, 'runSteps')),
    );
    const remaining = opts.durationMs - (Date.now() - takeStart);
    if (remaining > 0) await sleep(remaining);

    const video = page.video();
    if (!video) throw new Error('Playwright no devolvió handle de video (recordVideo no activo)');
    const errorsBeforeClose = [...pageErrors];
    // Playwright can hang on context.close() if the page renderer died mid-recording → nunca bloquear el worker.
    await withTimeout(context.close(), 10_000, 'context.close()');

    // Connected browsers cannot expose video.path(); saveAs() copies the finalized recording to disk.
    if (await exists(videoPath)) await rm(videoPath, { force: true });
    await withTimeout(video.saveAs(videoPath), 10_000, 'video.saveAs()');
    if (!(await exists(videoPath))) throw new Error('Playwright no generó el archivo de video');
    const videoStat = await stat(videoPath);
    if (videoStat.size < 4096) {
      throw new Error(`video vacío o inválido (${videoStat.size} bytes): la grabación no produjo frames`);
    }

    if (errorsBeforeClose.length > 0) {
      notes.push(`page errors: ${errorsBeforeClose.join(' ; ')}`);
    }

    /* ---- Probe video + extract HD frames ----
     * Playwright writes a Matroska timeline whose t=0 is the recorder launch wall-clock time
     * (`creation_time` metadata) and, on stop, holds the last frame for >= 1000 ms.
     * The take's position inside the clip is therefore: (takeStartWall - creationMs) / 1000. */
    const probe = await probeVideo(ffmpeg, videoPath);
    if (!(probe.durationSec > 0.5)) {
      throw new Error(`video sin duración válida (${probe.durationSec.toFixed(2)}s): grabación incompleta`);
    }
    const takeDur = opts.durationMs / 1000;
    const total = probe.durationSec;
    const takeOffsetSec =
      probe.creationMs !== null ? (takeStartWall - probe.creationMs) / 1000 : Math.max(0, total - takeDur - TAIL_HOLD_SEC);
    const lastUseful = Math.max(0.02, total - TAIL_HOLD_SEC - 0.02);
    const frameTimesSec: number[] = [];
    const frameOffsetsSec: number[] = [];
    for (let i = 0; i < opts.frames; i++) {
      // Intended take-time of the frame (evenly spaced midpoints: 0.25, 0.75 … for 6 frames / 3 s)
      const offset = (takeDur * (i + 0.5)) / opts.frames;
      // Video-time to seek: if the take's end was not repainted, the last frame is held — clamp to it.
      const t = Math.min(Math.max(0.02, takeOffsetSec + offset), lastUseful);
      frameTimesSec.push(round(t));
      frameOffsetsSec.push(round(offset));
    }
    if (takeOffsetSec < -0.05) {
      notes.push(`el grabador arrancó ${(-takeOffsetSec).toFixed(2)}s después del inicio de la toma (se recortó ese inicio)`);
    }

    const extractFrame = async (t: number, out: string, name: string): Promise<void> => {
      let lastError: unknown;
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          await execFileAsync(
            ffmpeg,
            ['-y', '-hide_banner', '-loglevel', 'error', '-ss', t.toFixed(3), '-i', videoPath, '-frames:v', '1', out],
            45_000,
          );
          const st = await stat(out).catch(() => null);
          if (st && st.size > 100) return;
          lastError = new Error(`frame vacío (${st?.size ?? 0} bytes)`);
        } catch (err) {
          lastError = err;
        }
        await sleep(300);
      }
      throw new Error(
        `ffmpeg no extrajo ${name} (t=${t}s): ${lastError instanceof Error ? lastError.message.split('\n')[0] : String(lastError)}`,
      );
    };

    const frameNames = frameTimesSec.map((_, i) => `frame-${String(i + 1).padStart(2, '0')}.png`);
    /**
     * Fast path: ONE ffmpeg process decodes the clip once and emits every sampled frame with a
     * `select` filter (≈110 ms vs ≈580 ms for N separate `-ss` seeks with Playwright's bundled
     * ffmpeg). Falls back to per-frame extraction if the batch call fails or yields wrong count.
     */
    const extractAllFrames = async (): Promise<void> => {
      if (fullFfmpeg) {
        const indices = frameTimesSec.map((t) => frameIndexAt(t, probe.fps));
        const unique = [...new Set(indices)].sort((a, b) => a - b);
        const prefix = '.sel-';
        const pattern = resolve(framesDir, `${prefix}%02d.png`);
        const expr = unique.map((n) => `eq(n\\,${n})`).join('+');
        try {
          await execFileAsync(
            fullFfmpeg.exe,
            [
              '-y', '-hide_banner', '-loglevel', 'error',
              '-i', videoPath,
              '-vf', `select='${expr}'`,
              '-fps_mode', 'passthrough',
              pattern,
            ],
            60_000,
          );
          const tmpFiles = (await readdir(framesDir)).filter((f) => f.startsWith(prefix)).sort();
          if (tmpFiles.length !== unique.length) {
            throw new Error(`select devolvió ${tmpFiles.length} frames (esperados ${unique.length})`);
          }
          const sourceByIndex = new Map<number, string>();
          for (let u = 0; u < unique.length; u++) {
            const src = resolve(framesDir, tmpFiles[u]!);
            const st = await stat(src).catch(() => null);
            if (!st || st.size <= 100) throw new Error(`frame temporal vacío (${tmpFiles[u]}, ${st?.size ?? 0} bytes)`);
            sourceByIndex.set(unique[u]!, src);
          }
          for (let i = 0; i < frameNames.length; i++) {
            const src = sourceByIndex.get(indices[i]!)!;
            const out = resolve(framesDir, frameNames[i]!);
            await rm(out, { force: true }).catch(() => undefined);
            await copyFile(src, out);
          }
          await Promise.all(tmpFiles.map((f) => rm(resolve(framesDir, f), { force: true }).catch(() => undefined)));
          return;
        } catch (err) {
          notes.push(
            `extracción en lote falló (${err instanceof Error ? err.message.split('\n')[0] : String(err)}); usando extracción por frame`,
          );
          await Promise.all(
            (await readdir(framesDir).catch(() => [] as string[]))
              .filter((f) => f.startsWith(prefix))
              .map((f) => rm(resolve(framesDir, f), { force: true }).catch(() => undefined)),
          );
        }
      }
      await Promise.all(
        frameTimesSec.map(async (t, i) => {
          const name = frameNames[i]!;
          await extractFrame(t, resolve(framesDir, name), name);
        }),
      );
    };
    await extractAllFrames();
    const frames = frameNames;

    return {
      clip: {
        component: spec.id,
        variant: 'clean',
        zoom,
        video: toPosix(relative(opts.outDir, videoPath)),
        static: false,
        durationSec: round(total),
        takeOffsetSec: round(takeOffsetSec),
        frames: frames.map((name) => toPosix(relative(opts.outDir, resolve(framesDir, name)))),
        frameTimesSec,
        frameOffsetsSec,
        geometry,
        width: probe.width,
        height: probe.height,
        notes,
      },
      layout,
    };
  } catch (err) {
    try {
      await withTimeout(context.close(), 3_000, 'context.close() cleanup');
    } catch {
      // context may already be closed or hung after a renderer crash
    }
    throw err;
  } finally {
    if (!opts.keepRaw) {
      await rm(rawDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}

/**
 * Static layout variant (`xray` / `reglas`): deterministic resting-state 1920×1080 PNG screenshot
 * of the overlay + a static 3 s video encoded from that PNG (GPU NVENC when available, then
 * libx264, then VP9). No interactions are run so the overlay always matches the measured layout.
 */
async function captureStaticClip(
  browser: Browser,
  baseUrl: string,
  task: Task,
  opts: Options,
  encoders: readonly StaticVideoEncoder[],
  encoderState: EncoderState,
): Promise<{ clip: ClipResult; layout: LayoutManifest | null }> {
  const { spec, zoom, variant } = task;
  const clipDir = resolve(opts.outDir, spec.id, variant, zoom);
  const framesDir = resolve(clipDir, 'frames');
  const frameName = 'frame-01.png';
  const framePath = resolve(framesDir, frameName);

  await rm(framesDir, { recursive: true, force: true });
  await mkdir(framesDir, { recursive: true });
  // A re-capture may switch container (webm ↔ mp4): drop any stale static video first.
  await rm(resolve(clipDir, 'video.webm'), { force: true }).catch(() => undefined);
  await rm(resolve(clipDir, 'video.mp4'), { force: true }).catch(() => undefined);

  const query = new URLSearchParams({
    comp: spec.id,
    zoom,
    scheme: opts.scheme,
    seed: opts.seed,
    variant: opts.variant,
    motion: opts.motion,
    overlay: variant,
    record: '1',
  });
  const url = `${baseUrl}/capture.html?${query.toString()}`;

  const context: BrowserContext = await withTimeout(
    browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
      colorScheme: opts.scheme,
      reducedMotion: 'no-preference',
      locale: 'es-CL',
    }),
    15_000,
    'newContext',
  );

  const pageErrors: string[] = [];
  const notes: string[] = [];
  let geometry: CaptureGeometry | null = null;
  let layout: LayoutManifest | null = null;

  try {
    const page = await withTimeout(context.newPage(), 10_000, 'newPage');
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') pageErrors.push(`console: ${msg.text()}`);
    });

    await page.goto(url, { waitUntil: 'commit', timeout: 30_000 });
    await page.waitForFunction(
      () => Boolean((window as unknown as { __CAPTURE__?: { ready?: boolean } }).__CAPTURE__?.ready),
      undefined,
      { timeout: 12_000 },
    );

    const state = await page.evaluate(() => {
      const cap = (window as unknown as { __CAPTURE__: { state: () => Record<string, unknown> } }).__CAPTURE__;
      return cap.state();
    });
    if (state.setupError) throw new Error(`setup falló para "${spec.id}": ${String(state.setupError)}`);

    const rawLayout = await page.evaluate(() => {
      const cap = (window as unknown as { __CAPTURE__: { layout: () => LayoutModel | null } }).__CAPTURE__;
      return cap.layout();
    });
    layout = toLayoutManifest(rawLayout);

    geometry = await page.evaluate((z) => {
      const cap = (window as unknown as { __CAPTURE__: { setZoom: (lvl: ZoomLevel) => CaptureGeometry } }).__CAPTURE__;
      return cap.setZoom(z);
    }, zoom);
    await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    await sleep(140);

    await page.screenshot({ path: framePath, type: 'png', animations: 'disabled' });
    const frameStat = await stat(framePath).catch(() => null);
    if (!frameStat || frameStat.size < 4096) {
      throw new Error(`captura estática vacía o inválida (${frameStat?.size ?? 0} bytes)`);
    }
    const png = await readPngSize(framePath);

    const errorsBeforeClose = [...pageErrors];
    await withTimeout(context.close(), 10_000, 'context.close()');
    if (errorsBeforeClose.length > 0) {
      notes.push(`page errors: ${errorsBeforeClose.join(' ; ')}`);
    }

    const durSec = Math.max(1, opts.durationMs / 1000);
    let videoRel: string | null = null;
    if (encoders.length > 0) {
      videoRel = await encodeStaticVideo(encoders, encoderState, framePath, durSec, clipDir, opts.outDir, notes);
    } else {
      notes.push('sin ffmpeg completo con encoder (NVENC/libx264/VP9): la variante estática solo incluye PNG');
    }

    return {
      clip: {
        component: spec.id,
        variant,
        zoom,
        video: videoRel,
        static: true,
        durationSec: videoRel ? round(durSec) : 0,
        takeOffsetSec: 0,
        frames: [toPosix(relative(opts.outDir, framePath))],
        frameTimesSec: [0],
        frameOffsetsSec: [0],
        geometry,
        width: png?.width ?? FRAME_WIDTH,
        height: png?.height ?? FRAME_HEIGHT,
        notes,
      },
      layout,
    };
  } catch (err) {
    try {
      await withTimeout(context.close(), 3_000, 'context.close() cleanup');
    } catch {
      // context may already be closed
    }
    throw err;
  }
}

/* -------------------------------------------------------------------------- */
/* Manifest, gallery & README                                                 */
/* -------------------------------------------------------------------------- */

interface ManifestClipEntry {
  label: string;
  variant: VariantId;
  variantLabel: string;
  static: boolean;
  factor: number;
  zoomFactor: number;
  scale: number;
  video: string | null;
  durationSec: number;
  takeOffsetSec: number;
  frames: string[];
  frameTimesSec: number[];
  frameOffsetsSec: number[];
  resolution: { width: number; height: number };
  focus: [number, number];
}

type ManifestVariantClips = Partial<Record<ZoomLevel, ManifestClipEntry>>;

interface StaticVideoConfig {
  codec: string;
  codecs: string[];
  fps: number;
  durationSec: number;
  source: 'png';
}

interface RunResult {
  clips: ClipResult[];
  layouts: Map<string, LayoutManifest>;
  failures: Array<{ component: string; variant: VariantId; zoom: ZoomLevel; error: string }>;
  skipped: string[];
  ffmpeg: string;
  /** Static-video config (null = no static clips with video in the manifest). */
  staticVideo: StaticVideoConfig | null;
  chromium: string;
}

const VARIANT_BY_ID: ReadonlyMap<VariantId, VariantDef> = new Map(CAPTURE_VARIANTS.map((v) => [v.id, v]));
const LAYOUT_FRAMES_PER_CLIP = 1;

function clipEntry(clip: ClipResult): ManifestClipEntry {
  const zoomDef = ZOOM_LEVELS.find((z) => z.id === clip.zoom)!;
  const variantDef = VARIANT_BY_ID.get(clip.variant)!;
  return {
    label: zoomDef.label,
    variant: clip.variant,
    variantLabel: variantDef.label,
    static: clip.static,
    factor: zoomDef.factor,
    zoomFactor: zoomDef.factor,
    scale: round(clip.geometry.scale, 4),
    video: clip.video,
    durationSec: clip.durationSec,
    takeOffsetSec: clip.takeOffsetSec,
    frames: clip.frames,
    frameTimesSec: clip.frameTimesSec,
    frameOffsetsSec: clip.frameOffsetsSec,
    resolution: { width: clip.width, height: clip.height },
    focus: clip.geometry.focus.map((n) => round(n, 4)) as [number, number],
  };
}

function buildManifest(opts: Options, run: RunResult, elapsedMs: number) {
  const byComponent = new Map<string, ClipResult[]>();
  for (const clip of run.clips) {
    const list = byComponent.get(clip.component) ?? [];
    list.push(clip);
    byComponent.set(clip.component, list);
  }
  const components = SPECIMENS.filter((s) => byComponent.has(s.id)).map((spec) => {
    const family = FAMILY_BY_ID.get(spec.family);
    const clips = byComponent.get(spec.id)!;
    const variants: Partial<Record<VariantId, ManifestVariantClips>> = {};
    for (const v of CAPTURE_VARIANTS) {
      const vClips = clips.filter((c) => c.variant === v.id);
      if (vClips.length === 0) continue;
      const map: ManifestVariantClips = {};
      for (const z of ZOOM_LEVELS) {
        const clip = vClips.find((c) => c.zoom === z.id);
        if (clip) map[z.id] = clipEntry(clip);
      }
      variants[v.id] = map;
    }
    const normal =
      clips.find((c) => c.variant === 'clean' && c.zoom === 'normal') ?? clips.find((c) => c.zoom === 'normal') ?? clips[0]!;
    return {
      id: spec.id,
      family: spec.family,
      familyTitle: family?.title ?? spec.family,
      title: spec.title,
      category: spec.category,
      description: spec.description,
      fitScale: round(normal.geometry.fitScale, 4),
      specimenRect: {
        x: Math.round(normal.geometry.rect.x),
        y: Math.round(normal.geometry.rect.y),
        width: Math.round(normal.geometry.rect.width),
        height: Math.round(normal.geometry.rect.height),
      },
      interactions: (spec.steps ?? []).map((s) => ({ atMs: s.at, type: s.type, ...('target' in s ? { target: s.target } : {}) })),
      layout: run.layouts.get(spec.id) ?? null,
      /** Alias de `variants.clean` (compatibilidad con consumidores anteriores). */
      clips: variants.clean ?? {},
      variants,
    };
  });
  const families: Array<FamilyDef & { elements: string[] }> = FAMILIES.map((f) => ({
    ...f,
    elements: components.filter((c) => c.family === f.id).map((c) => c.id),
  })).filter((f) => f.elements.length > 0);

  return {
    generator: 'scripts/capture-components.ts',
    schemaVersion: 2,
    generatedAt: new Date().toISOString(),
    elapsedSec: round(elapsedMs / 1000, 1),
    config: {
      viewport: VIEWPORT,
      frameResolution: { width: FRAME_WIDTH, height: FRAME_HEIGHT },
      durationMs: opts.durationMs,
      framesPerClip: opts.frames,
      layoutFramesPerClip: LAYOUT_FRAMES_PER_CLIP,
      scheme: opts.scheme,
      seed: opts.seed,
      variant: opts.variant,
      motion: opts.motion,
      variants: Object.fromEntries(
        CAPTURE_VARIANTS.map((v) => [
          v.id,
          {
            label: v.label,
            hint: v.hint,
            interactive: v.id === 'clean',
            framesPerClip: v.id === 'clean' ? opts.frames : LAYOUT_FRAMES_PER_CLIP,
            static: v.id !== 'clean',
          },
        ]),
      ),
      staticVideo: run.staticVideo,
      theme: { spec: '2025', seed: opts.seed, variant: opts.variant, scheme: opts.scheme, contrast: 'standard' },
      layoutTolerancePx: 0.5,
      tailHoldSec: TAIL_HOLD_SEC,
      note: 'Catálogo atómico: cada componente de `components` es UN solo elemento montado aislado. Cada elemento se captura en 3 variantes (`clean`, `xray`, `reglas`) × 3 zooms (`normal`, `cerca`, `muy-cerca`). `clean` = video de 3 s con interacciones reales + frames muestreados (pre-roll + toma + ~1 s de retención final de Playwright). `xray` y `reglas` = capturas estáticas de inspección de layout (1 PNG 1920×1080 + video estático opcional de 3 s) en estado de reposo. `components[].layout` contiene el modelo medido: cajas del elemento y sub-elementos en px CSS relativos a la esquina superior izquierda de la raíz, centros, `dx`/`dy` respecto al centro de la raíz, `centered` (tolerancia `layoutTolerancePx`), `insets` (distancias a los bordes de la raíz; negativas = sobresale), `flow` (en flujo; las cajas fuera de flujo no cuentan para `content`) y el bbox de `content` (unión de hojas en flujo, recortadas por `overflow`). `boxes[0]` es siempre la raíz (`number: 0`); las cajas con `annotated: true` llevan número `#n` en los overlays.',
    },
    zooms: Object.fromEntries(ZOOM_LEVELS.map((z) => [z.id, { label: z.label, factor: z.factor, hint: z.hint }])),
    variants: Object.fromEntries(CAPTURE_VARIANTS.map((v) => [v.id, { label: v.label, hint: v.hint }])),
    families,
    components,
    failures: run.failures,
    skipped: run.skipped,
  };
}

type CaptureManifest = ReturnType<typeof buildManifest>;

function isManifestCompatible(previous: CaptureManifest | null | undefined, opts: Options): boolean {
  if (!previous || previous.schemaVersion !== 2) return false;
  const pc = previous.config;
  return (
    Boolean(pc) &&
    pc.durationMs === opts.durationMs &&
    pc.framesPerClip === opts.frames &&
    pc.layoutFramesPerClip === LAYOUT_FRAMES_PER_CLIP &&
    pc.scheme === opts.scheme &&
    pc.seed === opts.seed &&
    pc.variant === opts.variant &&
    pc.motion === opts.motion &&
    pc.viewport?.width === VIEWPORT.width &&
    pc.viewport?.height === VIEWPORT.height &&
    pc.frameResolution?.width === FRAME_WIDTH &&
    pc.frameResolution?.height === FRAME_HEIGHT
  );
}

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

function fmtNum(value: unknown): string {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  const r = Math.round(n * 10) / 10;
  return Object.is(r, -0) || Math.abs(r) < 0.05 ? '0' : Number.isInteger(r) ? String(r) : r.toFixed(1);
}

function manifestCounts(manifest: CaptureManifest) {
  let cleanClips = 0;
  let layoutClips = 0;
  let cleanFrames = 0;
  let layoutFrames = 0;
  for (const c of manifest.components) {
    for (const v of CAPTURE_VARIANTS) {
      const map = (c.variants as Record<string, Record<string, ManifestClipEntry> | undefined>)[v.id];
      if (!map) continue;
      for (const z of ZOOM_LEVELS) {
        const clip = map[z.id];
        if (!clip) continue;
        if (v.id === 'clean') {
          cleanClips++;
          cleanFrames += clip.frames.length;
        } else {
          layoutClips++;
          layoutFrames += clip.frames.length;
        }
      }
    }
  }
  return { cleanClips, layoutClips, totalClips: cleanClips + layoutClips, cleanFrames, layoutFrames, totalFrames: cleanFrames + layoutFrames };
}

function buildGalleryHtml(manifest: CaptureManifest): string {
  const compsById = new Map(manifest.components.map((c) => [c.id, c]));
  const counts = manifestCounts(manifest);
  const nav = manifest.families
    .map((f) => `<a class="chip" href="#f-${esc(f.id)}">${esc(f.title)} <span class="n">${f.elements.length}</span></a>`)
    .join('');

  const layoutTableHtml = (layout: LayoutManifest | null): string => {
    if (!layout) return '<p class="edesc">Sin datos de layout.</p>';
    const c = layout.content;
    const annotatedCount = layout.boxes.filter((b) => b.annotated).length;
    const rows = layout.boxes
      .map(
        (b) => `<tr class="${b.annotated ? 'annot' : ''}">
          <td class="mono">${b.number !== null ? `#${b.number}` : '·'}</td>
          <td>${esc(b.name)}${b.text ? ` <span class="tx">“${esc(b.text)}”</span>` : ''}</td>
          <td class="mono">${esc(b.tag)}${b.cls ? `.${esc(b.cls.split(' ')[0] ?? '')}` : ''}</td>
          <td class="mono">${fmtNum(b.x)}, ${fmtNum(b.y)}</td>
          <td class="mono">${fmtNum(b.w)}×${fmtNum(b.h)}</td>
          <td class="mono">${fmtNum(b.dx)}, ${fmtNum(b.dy)}</td>
          <td>${b.index === 0 ? '—' : b.centered ? '<span class="ok">✓</span>' : '<span class="dimdot">·</span>'}</td>
          <td class="mono">${fmtNum(b.insets.l)} / ${fmtNum(b.insets.t)} / ${fmtNum(b.insets.r)} / ${fmtNum(b.insets.b)}</td>
          <td>${b.flow ? 'flujo' : 'fuera'}</td>
        </tr>`,
      )
      .join('');
    return `<details class="laydata"><summary><strong>Datos de layout</strong> · ${layout.boxes.length} cajas (${annotatedCount} anotadas) · contenido ${fmtNum(c.w)}×${fmtNum(c.h)} @ (${fmtNum(c.x)}, ${fmtNum(c.y)}) Δ (${fmtNum(c.dx)}, ${fmtNum(c.dy)}) ${c.centered ? '<span class="ok">✓ centrado</span>' : ''}</summary>
      <div class="laytable-wrap"><table class="layout-table">
        <thead><tr><th>#</th><th>caja</th><th>DOM</th><th>x, y</th><th>tamaño</th><th>Δ centro</th><th>centrado</th><th>insets L/T/R/B</th><th>flujo</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <p class="laynote">Cajas en px CSS relativas a la esquina superior izquierda del elemento raíz (#0). Δ = centro de la caja − centro de la raíz; tolerancia ±${fmtNum(layout.tolerancePx)} px. Contenido = unión de hojas en flujo (recortadas por <code>overflow</code>).</p>
    </details>`;
  };

  const sections = manifest.families
    .map((f) => {
      const elements = f.elements
        .map((eid) => {
          const c = compsById.get(eid);
          if (!c) return '';
          const variants = c.variants as Record<string, Record<string, ManifestClipEntry> | undefined>;
          const zoomsHtml = ZOOM_LEVELS.map((z) => {
            const present = CAPTURE_VARIANTS.map((v) => ({ def: v, clip: variants[v.id]?.[z.id] })).filter(
              (x): x is { def: VariantDef; clip: ManifestClipEntry } => Boolean(x.clip),
            );
            if (present.length === 0) return '';
            const scale = present[0]!.clip.scale;
            const cards = present
              .map(({ def, clip }) => {
                const frames = clip.frames;
                const variantClass = `vcard vcard-${def.id}`;
                if (def.id === 'clean') {
                  const frameFigs = frames
                    .map(
                      (src, i) =>
                        `<figure class="frame"><img loading="lazy" src="${esc(src)}" alt="${esc(c.title)} ${esc(clip.label)} frame ${i + 1}" /><figcaption>${Number(clip.frameOffsetsSec[i] ?? 0).toFixed(2)} s</figcaption></figure>`,
                    )
                    .join('');
                  const video = clip.video
                    ? `<video src="${esc(clip.video)}" poster="${esc(frames[0] ?? '')}" controls loop muted playsinline preload="metadata"></video>`
                    : '';
                  return `<article class="${variantClass}">
                    <header class="vhead"><div><strong>${esc(def.label)}</strong><span class="vmeta">${clip.video ? `video ${Number(clip.durationSec).toFixed(2)} s` : 'sin video'} · ${frames.length} frames</span></div><span class="vbadge">${esc(def.id)}</span></header>
                    ${video}
                    <div class="frames">${frameFigs}</div>
                  </article>`;
                }
                const still = frames[0] ?? '';
                return `<article class="${variantClass}">
                  <header class="vhead"><div><strong>${esc(def.label)}</strong><span class="vmeta">estático · PNG 1920×1080${clip.video ? ` · video ${Number(clip.durationSec).toFixed(2)} s` : ''}</span></div><span class="vbadge">${esc(def.id)}</span></header>
                  <a class="still-link" href="${esc(still)}" target="_blank" rel="noopener"><img loading="lazy" class="still" src="${esc(still)}" alt="${esc(c.title)} ${esc(def.label)} ${esc(z.label)}" /></a>
                  <div class="vfoot"><span class="mono">${esc(still)}</span>${clip.video ? ` · <a href="${esc(clip.video)}" target="_blank" rel="noopener">video estático</a>` : ''}</div>
                </article>`;
              })
              .join('');
            return `<div class="zoom-block">
              <header class="zoom-head"><h4>${esc(z.label)} <span class="zoom-id">${esc(z.id)}</span></h4><span class="meta">factor ${z.factor}× · escala ${Number(scale).toFixed(2)}×</span></header>
              <div class="variant-grid">${cards}</div>
            </div>`;
          }).join('');
          const layout = c.layout;
          const content = layout?.content;
          const layoutBadge = content
            ? content.count === 0
              ? 'sin sub-cajas en flujo'
              : content.centered
                ? `contenido centrado ✓ (${fmtNum(content.w)}×${fmtNum(content.h)})`
                : `contenido Δ (${fmtNum(content.dx)}, ${fmtNum(content.dy)})`
            : 'sin layout';
          const countVariant = (id: VariantId): number => Object.keys(variants[id] ?? {}).length;
          return `<article class="element" id="e-${esc(c.id)}">
            <div class="elem-head">
              <h3>${esc(c.title)} <code>${esc(c.id)}</code></h3>
              <span class="meta">${c.interactions.length ? `${c.interactions.length} interacciones · ` : ''}encaje ${Number(c.fitScale).toFixed(2)}× · ${c.specimenRect.width}×${c.specimenRect.height}px · clean ${countVariant('clean')} · xray ${countVariant('xray')} · reglas ${countVariant('reglas')}</span>
            </div>
            <p class="edesc">${esc(c.description)}</p>
            <div class="lay-summary"><span class="pill">layout</span> ${esc(layoutBadge)}${layout ? ` · ${layout.boxes.length} cajas` : ''}</div>
            ${layoutTableHtml(layout)}
            <div class="zooms">${zoomsHtml}</div>
          </article>`;
        })
        .join('');
      return `<section class="family" id="f-${esc(f.id)}">
        <div class="fam-head"><h2>${esc(f.title)} <span class="fam-count">${f.elements.length} ${f.elements.length === 1 ? 'elemento' : 'elementos'}</span></h2><span class="cat">${esc(f.category)}</span></div>
        <p class="fam-desc">${esc(f.description)}</p>
        <div class="elements">${elements}</div>
      </section>`;
    })
    .join('\n');

  const generated = new Date(manifest.generatedAt).toLocaleString('es-CL');
  const failures = manifest.failures.length
    ? `<div class="fail"><strong>Fallos:</strong> ${manifest.failures.map((f) => `${esc(f.component)}/${esc(f.variant)}/${esc(f.zoom)}: ${esc(f.error)}`).join(' · ')}</div>`
    : '';
  const legendSwatches = (['root', 'icon', 'control', 'text', 'box'] as const)
    .map(
      (kind) =>
        `<span class="lg"><i style="background:${({ root: '#FF3D9A', icon: '#FFB020', control: '#38BDF8', text: '#4ADE80', box: '#C084FC' } as const)[kind]}"></i>${esc(({ root: 'raíz', icon: 'icono', control: 'control', text: 'texto', box: 'caja' } as const)[kind])}</span>`,
    )
    .join('');

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Moni UI — Capturas aisladas por elemento (clean · xray · reglas)</title>
<style>
  :root { color-scheme: light; --bg:#f7f2fa; --surface:#fffbfe; --surface2:#f1ebf5; --text:#1d1b20; --muted:#625b71; --line:#d9d0e3; --accent:#6750a4; --accent-soft:#eaddff; --ok:#15803d; }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { margin:0; background:var(--bg); color:var(--text); font: 15px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  header.top { padding: 36px clamp(16px, 4vw, 56px) 22px; border-bottom: 1px solid var(--line); background: linear-gradient(180deg, #fff 0%, var(--bg) 100%); }
  header.top h1 { margin: 0 0 6px; font-size: clamp(1.5rem, 3vw, 2.2rem); letter-spacing: -0.02em; }
  header.top p { margin: 0 0 14px; color: var(--muted); max-inline-size: 100ch; }
  .stats { display:flex; flex-wrap:wrap; gap:8px; margin-block-end: 14px; }
  .stat { background: var(--accent-soft); color:#21005d; border-radius: 999px; padding: 4px 12px; font-size: .8rem; font-weight: 600; }
  .legend { display:flex; flex-wrap:wrap; gap: 8px 18px; margin-block-end: 14px; font-size: .8rem; color: var(--muted); }
  .legend .lg { display:inline-flex; align-items:center; gap:6px; font-weight:600; color: var(--text); }
  .legend .lg i { inline-size: 10px; block-size: 10px; border-radius: 3px; display:inline-block; }
  .legend code { background: var(--surface2); border-radius: 5px; padding: 1px 5px; }
  nav.chips { display:flex; flex-wrap:wrap; gap:6px; }
  nav.chips a.chip { text-decoration:none; color:var(--text); background:var(--surface); border:1px solid var(--line); border-radius:999px; padding:4px 9px 4px 11px; font-size:.78rem; display:inline-flex; align-items:center; gap:6px; }
  nav.chips a.chip .n { background:var(--surface2); color:var(--muted); border-radius:999px; padding:0 6px; font-size:.7rem; font-weight:700; }
  nav.chips a.chip:hover { border-color: var(--accent); color: var(--accent); }
  main { padding: 10px clamp(16px, 4vw, 56px) 80px; display:flex; flex-direction:column; gap: 30px; }
  .family { background: var(--surface); border: 1px solid var(--line); border-radius: 24px; padding: clamp(14px, 2.4vw, 26px); scroll-margin-top: 12px; }
  .fam-head { display:flex; flex-wrap:wrap; align-items:center; gap:10px; }
  .fam-head h2 { margin:0; font-size: 1.4rem; display:flex; flex-wrap:wrap; align-items:baseline; gap:8px; }
  .fam-count { font-size:.75rem; font-weight:700; color:var(--accent); background:var(--accent-soft); border-radius:999px; padding:2px 9px; }
  .elem-head code { font-size: .78rem; font-weight: 500; color: var(--muted); background: var(--surface2); border-radius: 6px; padding: 2px 6px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .cat { margin-inline-start:auto; font-size:.72rem; font-weight:700; text-transform:uppercase; letter-spacing:.06em; color: var(--accent); background: var(--accent-soft); border-radius: 999px; padding: 3px 10px; }
  .fam-desc { margin: 6px 0 16px; color: var(--muted); }
  .elements { display:flex; flex-direction:column; gap: 20px; }
  .element { border: 1px solid var(--line); border-radius: 18px; padding: 14px; background: var(--bg); scroll-margin-top: 12px; }
  .elem-head { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:8px; }
  .elem-head h3 { margin:0; font-size: 1.05rem; }
  .edesc { margin: 4px 0 10px; color: var(--muted); font-size: .86rem; }
  .lay-summary { display:inline-flex; align-items:center; gap:6px; margin-block-end: 8px; font-size: .8rem; font-weight: 600; background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 3px 10px 3px 5px; }
  .pill { background:#1d1b20; color:#fff; border-radius:999px; padding: 2px 8px; font-size: .68rem; text-transform: uppercase; letter-spacing: .06em; }
  .laydata { margin: 0 0 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); padding: 6px 10px; font-size: .8rem; }
  .laydata summary { cursor: pointer; color: var(--muted); }
  .laydata summary strong { color: var(--text); }
  .laytable-wrap { overflow-x: auto; margin-block-start: 8px; }
  .layout-table { inline-size: 100%; border-collapse: collapse; font-size: .74rem; }
  .layout-table th { text-align: left; color: var(--muted); font-weight: 600; border-bottom: 1px solid var(--line); padding: 4px 8px 4px 0; white-space: nowrap; }
  .layout-table td { border-bottom: 1px solid #ece5f2; padding: 3px 8px 3px 0; vertical-align: top; }
  .layout-table tr.annot td:first-child { color: var(--accent); font-weight: 700; }
  .layout-table .mono, .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .layout-table .tx { color: var(--muted); }
  .laynote { margin: 8px 0 2px; color: var(--muted); font-size: .74rem; }
  .ok { color: var(--ok); font-weight: 700; }
  .dimdot { color: #b7adc4; }
  .zooms { display:flex; flex-direction:column; gap: 14px; }
  .zoom-block { border: 1px solid var(--line); border-radius: 14px; padding: 10px; background: var(--surface); }
  .zoom-head { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap: 8px; margin-block-end: 8px; }
  .zoom-head h4 { margin: 0; font-size: .98rem; }
  .zoom-id { font-size:.7rem; color:var(--muted); margin-inline-start:6px; font-family: ui-monospace, monospace; }
  .meta { font-size:.72rem; color:var(--muted); }
  .variant-grid { display:grid; grid-template-columns: 1.15fr 1fr 1fr; gap: 10px; align-items: start; }
  @media (max-width: 1250px) { .variant-grid { grid-template-columns: 1fr; } }
  .vcard { border: 1px solid var(--line); border-radius: 12px; padding: 8px; background: var(--bg); display:flex; flex-direction:column; gap: 6px; min-inline-size: 0; }
  .vcard-xray { border-top: 3px solid #ff3d9a; }
  .vcard-reglas { border-top: 3px solid #38bdf8; }
  .vcard-clean { border-top: 3px solid #6750a4; }
  .vhead { display:flex; align-items:baseline; justify-content:space-between; gap: 6px; }
  .vhead strong { font-size: .9rem; }
  .vmeta { font-size:.68rem; color:var(--muted); margin-inline-start:6px; }
  .vbadge { font-size: .64rem; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 1px 7px; }
  video { inline-size:100%; aspect-ratio: 16/9; border-radius: 9px; background:#000; display:block; }
  .still-link { display:block; border-radius: 9px; overflow:hidden; border: 1px solid var(--line); background:#0b0d12; }
  .still { inline-size:100%; aspect-ratio: 16/9; object-fit: contain; display:block; }
  .vfoot { font-size: .68rem; color: var(--muted); overflow-wrap: anywhere; }
  .vfoot a { color: var(--accent); }
  .frames { display:grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 5px; }
  .frame { margin:0; border-radius:7px; overflow:hidden; background:var(--bg); border:1px solid var(--line); }
  .frame img { inline-size:100%; aspect-ratio: 16/9; object-fit: cover; display:block; }
  .frame figcaption { font-size:.62rem; color:var(--muted); text-align:center; padding: 1px 0 2px; font-family: ui-monospace, monospace; }
  .fail { margin: 14px clamp(16px, 4vw, 56px) 0; background:#ffdad6; color:#410002; border-radius:12px; padding:10px 14px; font-size:.85rem; }
  footer { color:var(--muted); font-size:.78rem; text-align:center; padding: 0 16px 36px; }
</style>
</head>
<body>
<header class="top">
  <h1>Moni UI — Capturas aisladas por elemento</h1>
  <p>Un espécimen por <strong>elemento suelto</strong> (sin chrome de docs ni workbench). Cada elemento tiene <strong>3 variantes × 3 zooms</strong> en 1920×1080: <strong>clean</strong> (video de 3 s con interacciones + frames HD), <strong>xray</strong> (cajas, ejes centrales y Δ de centrado) y <strong>reglas</strong> (reglas en px, guías, márgenes y huecos).</p>
  <div class="stats">
    <span class="stat">${manifest.families.length} familias</span>
    <span class="stat">${manifest.components.length} elementos</span>
    <span class="stat">${counts.cleanClips} clips clean</span>
    <span class="stat">${counts.layoutClips} capturas de layout (xray + reglas)</span>
    <span class="stat">${counts.totalClips} clips totales</span>
    <span class="stat">${counts.cleanFrames} frames clean + ${counts.layoutFrames} PNG de layout</span>
    <span class="stat">${manifest.config.durationMs / 1000} s por toma</span>
    <span class="stat">${esc(manifest.config.scheme)} · ${esc(manifest.config.variant)} · ${esc(manifest.config.seed)}</span>
    <span class="stat">${esc(generated)}</span>
  </div>
  <div class="legend">
    <span class="lg"><i style="background:#6750a4"></i>clean: interacciones reales</span>
    <span class="lg"><i style="background:#ff3d9a"></i>xray: cajas + ejes + Δ al centro</span>
    <span class="lg"><i style="background:#38bdf8"></i>reglas: px + guías + márgenes + huecos</span>
    <span class="lg">colores de caja: ${legendSwatches}</span>
    <span class="lg">medida <code>px CSS</code> desde la esquina sup. izq. del elemento · tolerancia ±0.5 px</span>
  </div>
  <nav class="chips">${nav}</nav>
</header>
${failures}
<main>${sections}</main>
<footer>Generado por <code>bun run capture</code> · manifiesto legible por máquina (layout + variantes + clips) en <code>manifest.json</code></footer>
</body>
</html>
`;
}

function buildReadme(manifest: CaptureManifest, opts: Options): string {
  const counts = manifestCounts(manifest);
  const familyLines = manifest.families
    .map((f) => {
      const elements = manifest.components
        .filter((c) => c.family === f.id)
        .map((c) => `\`${c.id}\` (${c.title})`)
        .join(', ');
      return `- **${f.title}** (\`${f.id}\`, ${f.elements.length} ${f.elements.length === 1 ? 'elemento' : 'elementos'}): ${elements}`;
    })
    .join('\n');
  const staticCodecLabel = (codec: string): string =>
    codec === 'h264_nvenc' ? 'H.264 GPU (NVIDIA NVENC)' : codec === 'libx264' ? 'H.264 (libx264)' : 'VP9 (libvpx-vp9)';
  const staticVideoLine = manifest.config.staticVideo
    ? `Video estático de las variantes de layout: \`${manifest.config.staticVideo.codec}\` — ${staticCodecLabel(manifest.config.staticVideo.codec)} (${manifest.config.staticVideo.fps} fps, ${manifest.config.staticVideo.durationSec} s) codificado desde el PNG.`
    : 'Sin ffmpeg completo con encoder (NVENC/libx264/VP9): las variantes de layout solo incluyen su PNG (sin video estático).';

  return `# Moni UI — Capturas aisladas por elemento (clean · xray · reglas)

Generado por \`bun run capture\` (${manifest.generatedAt}) con **Playwright headless**.

- **Catálogo atómico:** ${manifest.families.length} familias · ${manifest.components.length} elementos · **${counts.totalClips} clips** (${counts.cleanClips} clean + ${counts.layoutClips} de layout) · **${counts.totalFrames} frames PNG** (${counts.cleanFrames} clean + ${counts.layoutFrames} de layout).
  Cada elemento se monta **solo** en su propia página de captura y se genera en 3 variantes (\`clean\`, \`xray\`, \`reglas\`) × 3 zooms (\`normal\`, \`cerca\`, \`muy-cerca\`).
- **Resolución:** 1920×1080 (clean: video VP9 \`.webm\` + frames \`.png\`; layout: PNG + video estático \`.mp4\`/\`.webm\`).
- **Tema:** scheme \`${opts.scheme}\`, seed \`${opts.seed}\`, variant \`${opts.variant}\`, motion \`${opts.motion}\` (SPEC_2025).
- **Duración de cada toma clean:** ${opts.durationMs / 1000} s · **frames por clip clean:** ${opts.frames} · **frames por captura de layout:** 1 PNG estático.
- ${staticVideoLine}

## Estructura

\`\`\`
manifest.json                                   índice máquina-legible (familias, elementos, variantes, layout, escalas, tiempos)
index.html                                      galería visual agrupada por familia → elemento → zoom → variante
<elemento>/<variante>/<zoom>/video.webm         clean: grabación de ${opts.durationMs / 1000} s (+ pre-roll y ~1 s de retención)
<elemento>/<variante>/<zoom>/video.mp4|webm     xray/reglas: video estático opcional (H.264 NVENC/libx264 o VP9)
<elemento>/<variante>/<zoom>/frames/frame-01.png … frame-NN.png
\`\`\`

\`<elemento>\` es el \`id\` de cada componente en \`manifest.json\`: \`<familia>-<elemento>\` cuando la familia tiene varios
(p. ej. \`button-filled\`, \`switch-off\`, \`slider-range-range\`), o el id de la familia cuando tiene un solo elemento
(p. ej. \`dialog\`, \`sheet\`, \`carousel\`, \`tabs\`). Cada directorio contiene exactamente **un elemento**.

### Variantes (\`<variante>\`)

| id | etiqueta | qué muestra | frames | interacción |
| --- | --- | --- | --- | --- |
| \`clean\` | Clean | Elemento a secas sobre la superficie del tema | ${opts.frames} | Sí (hover, click, drag, typing, rueda) |
| \`xray\` | X-ray | X-ray minimalista **sin HUD ni texto**: contornos de la caja raíz y de cada sub-elemento, ejes centrales X/Y, puntos de centro, bbox de contenido | 1 PNG | No (estado de reposo) |
| \`reglas\` | Reglas | Reglas en px ancladas al origen del elemento, guías a las reglas, cajas con \`x, y\`, márgenes del contenido, huecos entre cajas, HUD con posiciones | 1 PNG | No (estado de reposo) |

Las variantes \`xray\` y \`reglas\` son capturas **estáticas deterministas** (screenshot PNG 1920×1080 con animaciones
desactivadas) para poder medir píxeles sin ruido de compresión; cuando hay ffmpeg completo se
genera además un video estático de ${opts.durationMs / 1000} s codificado desde ese mismo PNG (H.264 por GPU con NVENC
cuando está disponible; si no, libx264 o VP9). No ejecutan los pasos de
interacción: el overlay siempre corresponde al layout en reposo medido en \`components[].layout\`.

Colores de caja en los overlays: **raíz** rosa \`#FF3D9A\`, **icono** ámbar \`#FFB020\`, **control** azul \`#38BDF8\`,
**texto** verde \`#4ADE80\`, **caja** violeta \`#C084FC\`; **ejes** amarillo \`#FFE600\`; **medidas** blanco; **centrado ✓** verde.

### Zooms (\`<zoom>\`)

| id | etiqueta | factor | encuadre |
| --- | --- | --- | --- |
| \`normal\` | Normal | 1× | Elemento completo centrado (~80% del cuadro) |
| \`cerca\` | Cerca | 2× | 2× el encuadre normal sobre el punto focal |
| \`muy-cerca\` | Muy cerca | 4× | 4× el encuadre normal (detalle fino) |

En \`clean\` los frames se muestrean de forma uniforme dentro de la toma de ${opts.durationMs / 1000} s
(\`frameOffsetsSec\` relativo al inicio de la toma; \`frameTimesSec\` relativo al inicio del video).
\`takeOffsetSec\` indica el segundo (relativo al inicio del video) en que empieza la toma; si es negativo, el
grabador de Playwright arrancó unas centésimas después. Cada clip incluye un pre-roll corto de carga y ~1 s de
retención del último frame al final. En \`xray\`/\`reglas\` hay un único PNG (\`frames/frame-01.png\`).

## Modelo de layout en \`manifest.json\`

Cada componente incluye \`layout\` (medido con la cámara sin transformar, en px CSS):

\`\`\`jsonc
{
  "origin": { "x": 907.3, "y": 520 },        // esquina sup. izq. de la raíz en el mundo 1920×1080 (encuadre normal)
  "size": { "width": 105.4, "height": 40 },  // tamaño de la raíz
  "tolerancePx": 0.5,                         // tolerancia para considerar un centro alineado
  "content": { "x": 17, "y": 10, "w": 71.4, "h": 20, "cx": 52.7, "cy": 20, "dx": 0, "dy": 0, "centered": true, "count": 2 },
  "boxes": [
    {
      "index": 0, "number": 0, "depth": 0, "kind": "root", "name": "elemento", "tag": "button", "cls": "mn-button",
      "text": "", "x": 0, "y": 0, "w": 105.4, "h": 40, "cx": 52.7, "cy": 20, "dx": 0, "dy": 0, "centered": true,
      "insets": { "l": 0, "t": 0, "r": 0, "b": 0 }, "leaf": false, "icon": false, "flow": true, "virtual": false,
      "annotated": true
    }
    // … una caja por sub-elemento visible (iconos svg, textos, controles, pistas, badges, etc.)
  ]
}
\`\`\`

- \`boxes[0]\` es siempre la **raíz** (\`number: 0\`); el resto son sub-elementos en orden DOM.
- \`x, y, w, h\` son relativos a la esquina superior izquierda de la raíz. \`cx, cy\` = centro de la caja.
- \`dx = cx − anchoRaíz/2\` y \`dy = cy − altoRaíz/2\`: **desviación del centro de la caja respecto a los ejes centrales del elemento**.
  \`centered\` es \`true\` cuando \`|dx| ≤ tolerancePx\` y \`|dy| ≤ tolerancePx\` (p. ej. un icono mal centrado en X o Y aparece con \`dx\`/\`dy\` ≠ 0 y sin ✓).
- \`insets\` = distancias de cada borde de la caja a los bordes de la raíz (\`l\`, \`t\`, \`r\`, \`b\`); **valores negativos = la caja sobresale** de la raíz (badges anclados, handles, etc.).
- \`kind\`: \`root\` | \`icon\` (svg) | \`control\` (button/input/select/a/role interactivo) | \`text\` | \`box\`.
- \`flow\`: \`false\` para cajas \`position:absolute/fixed\` (p. ej. badges anclados, label flotante, handle); no cuentan para \`content\`.
- \`virtual\`: \`true\` para nodos de texto medidos con \`Range\` (bordes reales de la línea de texto); \`tag: "#text"\`.
- \`content\`: bbox de la unión de cajas hoja en flujo (recortadas por ancestros con \`overflow\`), con su centro y Δ respecto a la raíz. \`count: 0\` = sin sub-cajas en flujo.
- \`annotated\` / \`number\`: subconjunto curado (hasta 12 cajas + la raíz) que lleva chip y fila en el HUD; el resto de cajas se dibuja como contorno fino discontinuo.
- Las cajas corresponden a elementos DOM visibles (no a pseudo-elementos \`::before/::after\`, p. ej. el thumb de un switch se ve como la caja del \`input\`).

Cada componente tiene \`variants: { clean, xray, reglas }\` → \`{ normal, cerca, muy-cerca }\` con el clip correspondiente
(\`video\`, \`frames\`, \`scale\`, \`focus\`, \`durationSec\`, \`static\`, \`variant\`…). \`clips\` es un alias de \`variants.clean\`.

## Familias y elementos incluidos

${familyLines}

## Cómo leerlo

1. Abre \`index.html\` o \`manifest.json\` y elige una familia → un elemento (\`components[].id\`).
2. Revisa \`components[].layout\`: \`content.centered\`, \`boxes[].centered\`, \`dx\`/\`dy\` (centrado en ejes X/Y), \`insets\` (desbordes) y \`kind\`.
3. Mira \`xray\` en \`normal\` → \`cerca\` → \`muy-cerca\`: los ejes amarillos pasan por el centro del elemento; cada caja anotada lleva chip \`#n\`, marca de centro y anillo verde si está centrada; los iconos/controles con desviación muestran su línea \`Δx\`/\`Δy\`.
4. Mira \`reglas\` en \`normal\` → \`cerca\` → \`muy-cerca\`: las reglas superior e izquierda dan px relativos al origen del elemento (0 = borde sup. izq.), las guías conectan cada caja con las reglas, y las cotas muestran márgenes del contenido y huecos entre cajas.
5. Contrasta con \`clean\` (normal → cerca → muy-cerca y sus frames en distintos tiempos) para evaluar estados, transiciones, ripples, foco y morphs.

## Regenerar

\`\`\`bash
bun run build                 # asegura docs/assets/capture.js y docs/assets/moni-ui.min.css al día
bun run capture               # todos los elementos × 3 zooms × 3 variantes
bun run capture -- --comp=button,switch,dialog   # familias completas (todos sus elementos)
bun run capture -- --comp=button-filled,switch-off   # elementos puntuales
bun run capture -- --zooms=normal,cerca --variants=xray,reglas
bun run capture -- --zooms=normal,cerca --frames=8 --duration=3 --concurrency=4
bun run capture -- --skip-existing             # reanuda sin regrabar lo que ya existe
bun run capture -- --scheme=dark --seed=%23006874
bun run capture -- --list     # catálogo de familias y elementos
\`\`\`
`;
}

/* -------------------------------------------------------------------------- */
/* Main                                                                       */
/* -------------------------------------------------------------------------- */

async function main() {
  const opts = parseOptions();

  if (opts.listOnly) {
    console.log(
      `\n${FAMILIES.length} familias · ${SPECIMENS.length} elementos (un espécimen atómico por elemento)\nVariantes: ${CAPTURE_VARIANTS.map((v) => v.id).join(', ')} · zooms: ${ZOOM_LEVELS.map((z) => z.id).join(', ')}\n`,
    );
    for (const f of FAMILIES) {
      const elements = SPECIMENS.filter((s) => s.family === f.id);
      console.log(`${f.title}  [${f.id}]  ·  ${f.category}  ·  ${elements.length} ${elements.length === 1 ? 'elemento' : 'elementos'}`);
      for (const s of elements) {
        console.log(`    ${s.id.padEnd(32)} ${s.title.padEnd(28)} ${(s.steps ?? []).length} pasos`);
      }
    }
    return;
  }

  const specimens = selectSpecimens(opts.compIds);
  if (specimens.length === 0) {
    console.error('[capture] No hay componentes para capturar.');
    process.exit(1);
  }

  const started = Date.now();
  await mkdir(opts.outDir, { recursive: true });

  if (!(await exists(resolve(docsDir, 'capture.html'))) || !(await exists(resolve(docsDir, 'assets/capture.js')))) {
    console.warn('[capture] Falta docs/assets/capture.js — ejecuta `bun run build` si la página no carga.');
  }

  const ffmpeg = await findFfmpeg(opts.ffmpegExe);
  const fullFfmpeg = await findFullFfmpeg(opts.ffmpegExe, ffmpeg);
  const needsStatic = opts.variants.some((v) => v !== 'clean');
  const encoders = needsStatic ? staticEncodersFrom(fullFfmpeg) : [];
  const encoderState: EncoderState = { preferred: 0, used: new Set(), nvencActive: 0, nvencQueue: [], failStreak: 0 };
  let browserVersion = '';
  const versionSink = (v: string) => {
    if (!browserVersion) browserVersion = v;
  };
  await rm(resolve(opts.outDir, '.raw'), { recursive: true, force: true }).catch(() => undefined);
  const server = startServer();
  const baseUrl = `http://127.0.0.1:${server.port}`;

  const manifestPath = resolve(opts.outDir, 'manifest.json');
  let previousManifest: CaptureManifest | null = null;
  if (await exists(manifestPath)) {
    try {
      previousManifest = JSON.parse(await readFile(manifestPath, 'utf8')) as CaptureManifest;
    } catch {
      previousManifest = null;
    }
  }
  const canReusePrevious = isManifestCompatible(previousManifest, opts);

  const tasks: Task[] = [];
  for (const spec of specimens) {
    for (const variant of opts.variants) {
      for (const zoom of opts.zooms) tasks.push({ spec, variant, zoom });
    }
  }
  const total = tasks.length;
  const cleanTasks = tasks.filter((t) => t.variant === 'clean').length;
  const staticTasks = total - cleanTasks;

  const touchedFamilies = new Set(specimens.map((s) => s.family)).size;
  console.log(
    `\n[capture] ${specimens.length} elementos (${touchedFamilies} familias) × ${opts.variants.length} variantes [${opts.variants.join(', ')}] × ${opts.zooms.length} zooms = ${total} clips (${cleanTasks} clean de ${opts.durationMs / 1000}s + ${staticTasks} estáticos de layout)`,
  );
  console.log(`[capture] Salida: ${opts.outDir}`);
  console.log(`[capture] ffmpeg: ${ffmpeg}`);
  const staticLabel = encoders.length
    ? `${encoders.map((e) => e.codec).join(' → ')} (${encoders[0]!.exe})`
    : needsStatic
      ? 'sin encoder (NVENC/libx264/VP9) → solo PNG'
      : 'no aplica';
  console.log(`[capture] video estático de layout: ${staticLabel}`);
  console.log(
    `[capture] extracción de frames clean: ${fullFfmpeg ? `1 llamada por clip (select; ${fullFfmpeg.exe})` : `${opts.frames} llamadas por clip (${ffmpeg})`}`,
  );
  console.log(
    `[capture] concurrencia: ${opts.concurrency} (1 navegador por worker, reciclado cada ${opts.recycleEvery} clips) · reintentos/clip: ${opts.retries} · frames/clip clean: ${opts.frames} · tema: ${opts.scheme}/${opts.variant}/${opts.motion}/${opts.seed}\n`,
  );

  const clips: ClipResult[] = [];
  const layouts = new Map<string, LayoutManifest>();
  const failures: RunResult['failures'] = [];
  const skipped: string[] = [];
  let done = 0;

  const queue = [...tasks];
  const worker = async (workerId: number) => {
    const rawRoot = resolve(opts.outDir, '.raw', `w${workerId}`);
    await rm(rawRoot, { recursive: true, force: true }).catch(() => undefined);
    await mkdir(rawRoot, { recursive: true });
    let wb = await launchWorkerBrowser(opts, versionSink);
    let sinceRecycle = 0;
    const recycle = async (reason?: string) => {
      await wb.dispose();
      await rm(rawRoot, { recursive: true, force: true }).catch(() => undefined);
      await mkdir(rawRoot, { recursive: true });
      wb = await launchWorkerBrowser(opts, versionSink);
      sinceRecycle = 0;
      if (reason) console.warn(`[capture] worker ${workerId}: navegador reciclado (${reason})`);
    };
    try {
      while (queue.length > 0) {
        const task = queue.shift()!;
        const label = `${task.spec.id}/${task.variant}/${task.zoom}`;
        const t0 = Date.now();

        if (opts.skipExisting && canReusePrevious && previousManifest) {
          const prevComp = previousManifest.components.find((c) => c.id === task.spec.id);
          const prevClip = prevComp?.variants?.[task.variant]?.[task.zoom];
          const expectedFrames = task.variant === 'clean' ? opts.frames : LAYOUT_FRAMES_PER_CLIP;
          if (
            prevComp &&
            prevClip &&
            prevComp.layout &&
            prevComp.specimenRect &&
            prevComp.specimenRect.width > 0 &&
            prevComp.specimenRect.height > 0 &&
            Number(prevComp.fitScale) > 0
          ) {
            const frames = Array.isArray(prevClip.frames) ? prevClip.frames : [];
            const framesOk =
              frames.length === expectedFrames &&
              (await Promise.all(frames.map((f) => exists(resolve(opts.outDir, f))))).every(Boolean);
            const videoOk = prevClip.video ? await exists(resolve(opts.outDir, prevClip.video)) : task.variant !== 'clean';
            if (framesOk && videoOk) {
              clips.push({
                component: task.spec.id,
                variant: task.variant,
                zoom: task.zoom,
                video: prevClip.video ?? null,
                static: Boolean(prevClip.static ?? task.variant !== 'clean'),
                durationSec: prevClip.durationSec,
                takeOffsetSec: prevClip.takeOffsetSec,
                frames,
                frameTimesSec: prevClip.frameTimesSec,
                frameOffsetsSec: prevClip.frameOffsetsSec,
                geometry: {
                  rect: {
                    x: prevComp.specimenRect.x,
                    y: prevComp.specimenRect.y,
                    width: prevComp.specimenRect.width,
                    height: prevComp.specimenRect.height,
                  },
                  fitScale: prevComp.fitScale,
                  maxFit: 5,
                  focus: prevClip.focus ?? [0.5, 0.5],
                  zoom: task.zoom,
                  scale: prevClip.scale,
                  tx: 0,
                  ty: 0,
                },
                width: prevClip.resolution.width,
                height: prevClip.resolution.height,
                notes: ['skipped (existing)'],
              });
              if (!layouts.has(task.spec.id)) layouts.set(task.spec.id, prevComp.layout);
              skipped.push(label);
              done++;
              console.log(`[${String(done).padStart(String(total).length)}/${total}] ${label.padEnd(40)} omitido (ya existe)`);
              continue;
            }
          }
        }

        let clip: ClipResult | null = null;
        let layout: LayoutManifest | null = null;
        let lastError: unknown = null;
        for (let attempt = 1; attempt <= opts.retries && !clip; attempt++) {
          try {
            // Watchdog: a clean clip takes ~4–6 s and a static layout clip ~1–2 s; if Playwright hangs
            // (renderer crash, close lock) we abort and retry with a fresh browser.
            const outcome = await withTimeout(
              task.variant === 'clean'
                ? captureClip(wb.browser, baseUrl, task, opts, ffmpeg, fullFfmpeg, rawRoot)
                : captureStaticClip(wb.browser, baseUrl, task, opts, encoders, encoderState),
              task.variant === 'clean' ? 60_000 : 35_000,
              `clip ${label}`,
            );
            clip = outcome.clip;
            layout = outcome.layout;
          } catch (err) {
            lastError = err;
            const why = err instanceof Error ? err.message.split('\n')[0] : String(err);
            if (attempt < opts.retries) {
              console.warn(`[${label}] intento ${attempt}/${opts.retries} falló: ${why} — reciclando navegador y reintentando…`);
              await sleep(400);
              try {
                await recycle(`fallo en ${label}`);
              } catch (recycleErr) {
                console.warn(
                  `[capture] worker ${workerId}: no se pudo relanzar el navegador: ${recycleErr instanceof Error ? recycleErr.message.split('\n')[0] : recycleErr}`,
                );
              }
            }
          }
        }

        done++;
        if (clip) {
          clips.push(clip);
          if (layout) layouts.set(task.spec.id, layout);
          sinceRecycle++;
          const secs = ((Date.now() - t0) / 1000).toFixed(1);
          const warn = clip.notes.length ? `  ⚠ ${clip.notes.join(' · ')}` : '';
          const media = clip.static
            ? `PNG estático${clip.video ? ` + video ${clip.durationSec.toFixed(2)}s` : ''} · 1 frame`
            : `video ${clip.durationSec.toFixed(2)}s · ${clip.frames.length} frames`;
          console.log(
            `[${String(done).padStart(String(total).length)}/${total}] ${label.padEnd(40)} ${media} · escala ${clip.geometry.scale.toFixed(2)}× (${secs}s)${warn}`,
          );
          // Proactive recycle: a long-lived Chromium eventually crashes its GPU/screencast process under sustained 1080p recording.
          if (sinceRecycle >= opts.recycleEvery && queue.length > 0) {
            try {
              await recycle();
            } catch (recycleErr) {
              console.warn(
                `[capture] worker ${workerId}: no se pudo reciclar el navegador: ${recycleErr instanceof Error ? recycleErr.message.split('\n')[0] : recycleErr}`,
              );
            }
          }
        } else {
          const message = lastError instanceof Error ? lastError.message : String(lastError);
          failures.push({ component: task.spec.id, variant: task.variant, zoom: task.zoom, error: message });
          console.error(`[${String(done).padStart(String(total).length)}/${total}] ${label.padEnd(40)} ✗ ${message.split('\n')[0]}`);
          if (queue.length > 0) {
            try {
              await recycle(`fallo en ${label}`);
            } catch (recycleErr) {
              console.warn(
                `[capture] worker ${workerId}: no se pudo reciclar el navegador: ${recycleErr instanceof Error ? recycleErr.message.split('\n')[0] : recycleErr}`,
              );
            }
          }
        }
      }
    } finally {
      await wb.dispose();
      await rm(rawRoot, { recursive: true, force: true }).catch(() => undefined);
    }
  };

  try {
    await Promise.all(
      Array.from({ length: Math.min(opts.concurrency, Math.max(1, tasks.length)) }, (_, i) =>
        worker(i + 1).catch((err) => {
          console.error(`[capture] worker ${i + 1} abortado: ${err instanceof Error ? err.message.split('\n')[0] : err}`);
        }),
      ),
    );
    // Safety net: if a worker died before draining its share, never drop tasks silently.
    while (queue.length > 0) {
      const leftover = queue.shift()!;
      failures.push({
        component: leftover.spec.id,
        variant: leftover.variant,
        zoom: leftover.zoom,
        error: 'no procesado (worker abortado)',
      });
      console.error(`[capture] ${leftover.spec.id}/${leftover.variant}/${leftover.zoom} ✗ no procesado (worker abortado)`);
    }
  } finally {
    server.stop(true);
    if (!opts.keepRaw) await rm(resolve(opts.outDir, '.raw'), { recursive: true, force: true }).catch(() => undefined);
  }

  // Partial runs (`--comp=…` / `--zooms=…` / `--variants=…`) merge into an existing compatible
  // manifest so the gallery keeps the rest of the components/variants; a full run replaces all.
  let preservedCount = 0;
  if (previousManifest) {
    try {
      const previous = previousManifest;
      if (isManifestCompatible(previous, opts)) {
        const merged = new Map<string, ClipResult>();
        for (const comp of previous.components) {
          if (!comp.specimenRect || comp.specimenRect.width <= 0 || comp.specimenRect.height <= 0 || !(Number(comp.fitScale) > 0)) continue;
          const variants = comp.variants as Partial<Record<VariantId, ManifestVariantClips>> | undefined;
          if (!variants) continue;
          let preservedForComp = 0;
          for (const v of CAPTURE_VARIANTS) {
            const map = variants[v.id];
            if (!map) continue;
            for (const z of ZOOM_LEVELS) {
              const raw = map[z.id];
              if (!raw) continue;
              const frames: string[] = Array.isArray(raw.frames) ? raw.frames : [];
              const expectedFrames = v.id === 'clean' ? opts.frames : LAYOUT_FRAMES_PER_CLIP;
              if (frames.length !== expectedFrames) continue;
              const filesOk = (await Promise.all(frames.map((f) => exists(resolve(opts.outDir, f))))).every(Boolean);
              if (!filesOk) continue;
              if (raw.video) {
                if (!(await exists(resolve(opts.outDir, raw.video)))) continue;
              } else if (v.id === 'clean') {
                continue;
              }
              merged.set(`${comp.id}/${v.id}/${z.id}`, {
                component: comp.id,
                variant: v.id,
                zoom: z.id,
                video: raw.video ?? null,
                static: Boolean(raw.static ?? v.id !== 'clean'),
                durationSec: Number(raw.durationSec) || 0,
                takeOffsetSec: Number(raw.takeOffsetSec) || 0,
                frames,
                frameTimesSec: Array.isArray(raw.frameTimesSec) ? raw.frameTimesSec : [],
                frameOffsetsSec: Array.isArray(raw.frameOffsetsSec) ? raw.frameOffsetsSec : [],
                geometry: {
                  rect: {
                    x: comp.specimenRect.x,
                    y: comp.specimenRect.y,
                    width: comp.specimenRect.width,
                    height: comp.specimenRect.height,
                  },
                  fitScale: Number(comp.fitScale) || 1,
                  maxFit: 5,
                  focus: Array.isArray(raw.focus) ? [Number(raw.focus[0]), Number(raw.focus[1])] : [0.5, 0.5],
                  zoom: z.id,
                  scale: Number(raw.scale) || 1,
                  tx: 0,
                  ty: 0,
                },
                width: Number(raw.resolution?.width) || FRAME_WIDTH,
                height: Number(raw.resolution?.height) || FRAME_HEIGHT,
                notes: ['conservado de una ejecución anterior'],
              });
              preservedForComp++;
            }
          }
          if (preservedForComp > 0 && comp.layout && !layouts.has(comp.id)) layouts.set(comp.id, comp.layout);
        }
        const freshKeys = new Set(clips.map((c) => `${c.component}/${c.variant}/${c.zoom}`));
        preservedCount = [...merged.keys()].filter((k) => !freshKeys.has(k)).length;
        for (const clip of clips) merged.set(`${clip.component}/${clip.variant}/${clip.zoom}`, clip);
        clips.length = 0;
        clips.push(...merged.values());
      }
    } catch (err) {
      console.warn(`[capture] No se pudo fusionar el manifest previo: ${err instanceof Error ? err.message : err}`);
    }
  }

  // Write manifest + gallery + README with whatever succeeded
  const variantOrder = (v: VariantId): number => CAPTURE_VARIANTS.findIndex((x) => x.id === v);
  clips.sort((a, b) => {
    const ai = SPECIMENS.findIndex((s) => s.id === a.component);
    const bi = SPECIMENS.findIndex((s) => s.id === b.component);
    if (ai !== bi) return ai - bi;
    const av = variantOrder(a.variant);
    const bv = variantOrder(b.variant);
    if (av !== bv) return av - bv;
    return ZOOM_LEVELS.findIndex((z) => z.id === a.zoom) - ZOOM_LEVELS.findIndex((z) => z.id === b.zoom);
  });
  // Static-video metadata: this run's encoders, or carried over when a partial run (e.g. only
  // `--variants=clean`) merged with a manifest whose static clips already have videos.
  const encoderUsed = [...encoderState.used];
  let staticVideo: StaticVideoConfig | null =
    encoderUsed.length > 0
      ? {
          codec: encoderUsed[0]!,
          codecs: encoderUsed,
          fps: 25,
          durationSec: round(opts.durationMs / 1000, 2),
          source: 'png',
        }
      : null;
  if (!staticVideo) {
    const staticWithVideo = clips.filter((c) => c.static && c.video);
    if (staticWithVideo.length > 0) {
      const prev = previousManifest?.config?.staticVideo;
      if (prev) {
        staticVideo = prev;
      } else {
        const hasMp4 = staticWithVideo.some((c) => c.video!.toLowerCase().endsWith('.mp4'));
        const codec = hasMp4 ? 'libx264' : 'libvpx-vp9';
        staticVideo = { codec, codecs: [codec], fps: 25, durationSec: round(opts.durationMs / 1000, 2), source: 'png' };
      }
    }
  }
  const run: RunResult = {
    clips,
    layouts,
    failures,
    skipped,
    ffmpeg,
    staticVideo,
    chromium: browserVersion,
  };
  const manifest = buildManifest(opts, run, Date.now() - started);
  await writeFile(resolve(opts.outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  await writeFile(resolve(opts.outDir, 'index.html'), buildGalleryHtml(manifest), 'utf8');
  await writeFile(resolve(opts.outDir, 'README.md'), buildReadme(manifest, opts), 'utf8');

  const counts = manifestCounts(manifest);
  const recordedNow = total - skipped.length - failures.length;
  const detail = [
    `${recordedNow} grabados ahora`,
    ...(skipped.length ? [`${skipped.length} omitidos`] : []),
    ...(preservedCount ? [`${preservedCount} conservados`] : []),
  ].join(', ');
  console.log(
    `\n[capture] Listo: ${counts.totalClips} clips en el manifiesto (${counts.cleanClips} clean + ${counts.layoutClips} layout) · ${counts.totalFrames} frames PNG (${counts.cleanFrames} clean + ${counts.layoutFrames} layout) · ${((Date.now() - started) / 1000).toFixed(0)}s · ${detail}`,
  );
  console.log(`[capture] Galería: ${resolve(opts.outDir, 'index.html')}`);
  console.log(`[capture] Manifest: ${resolve(opts.outDir, 'manifest.json')}`);

  if (failures.length > 0) {
    console.error(`\n[capture] ${failures.length} clip(s) fallaron:`);
    for (const f of failures) console.error(`  - ${f.component}/${f.variant}/${f.zoom}: ${f.error}`);
    process.exit(1);
  }
  // Salida explícita: aunque quede algún contexto colgado de un clip abortado, el proceso termina limpio.
  process.exit(0);
}

main().catch((err) => {
  console.error('[capture] Error fatal:', err);
  process.exit(1);
});
