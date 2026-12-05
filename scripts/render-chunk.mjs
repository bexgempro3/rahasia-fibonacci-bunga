#!/usr/bin/env node
/**
 * Chunked Playwright -> FFmpeg renderer for GitHub Actions matrix.
 * Renders frames [startFrame, endFrame) using --workers and --angle swiftshader.
 */
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { loadPlaywright, openFilmPage, parseSize, startServer } from "./cinecode/_page.mjs";

function parseArgs(argv) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      const isBool = !next || next.startsWith("--");
      flags[k] = isBool ? true : next;
      if (!isBool) i++;
    } else {
      pos.push(a);
    }
  }
  return { flags, pos };
}

async function main() {
  const { flags, pos } = parseArgs(process.argv.slice(2));
  const filmDir = path.resolve(pos[0] || ".");
  const outPath = path.resolve(flags.out || "chunk.mp4");
  const fps = Number(flags.fps || 24);
  const reqWorkers = Number(flags.workers || 2);
  const crf = String(flags.crf ?? 22);
  const preset = String(flags.preset || "fast");
  const { width, height } = parseSize(flags.size || "1280x720");
  const chunkIdx = Number(flags.chunk ?? 0);
  const totalChunks = Number(flags.chunks ?? 12);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const playwright = loadPlaywright(filmDir);
  const srv = await startServer(filmDir);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cinechunk-"));

  try {
    const probe = await openFilmPage(playwright, srv.url, { width, height, angle: flags.angle });
    const dur = await probe.page.evaluate(() => Number(window.DUR));
    await probe.close();

    const totalFrames = Math.max(1, Math.ceil(dur * fps));
    const perChunk = Math.ceil(totalFrames / totalChunks);
    const chunkStart = chunkIdx * perChunk;
    const chunkEnd = Math.min(totalFrames, chunkStart + perChunk);
    const chunkFrames = Math.max(0, chunkEnd - chunkStart);

    if (chunkFrames === 0) {
      throw new Error(`Empty chunk ${chunkIdx}/${totalChunks}`);
    }

    const workers = Math.min(reqWorkers, chunkFrames);
    const perWorker = Math.ceil(chunkFrames / workers);
    const segFiles = [];

    console.log(`Chunk ${chunkIdx}/${totalChunks}: frames [${chunkStart}..${chunkEnd}) (${workers} workers)`);

    await Promise.all(
      Array.from({ length: workers }, async (_, w) => {
        const start = chunkStart + w * perWorker;
        const end = Math.min(chunkEnd, start + perWorker);
        if (start >= end) return;

        const segName = `seg_${w}.mp4`;
        segFiles[w] = segName;

        const ctx = await openFilmPage(playwright, srv.url, {
          width,
          height,
          angle: flags.angle,
          quiet: w > 0,
        });

        const ff = spawn(
          "ffmpeg",
          [
            "-y",
            "-loglevel",
            "error",
            "-f",
            "image2pipe",
            "-framerate",
            String(fps),
            "-c:v",
            "mjpeg",
            "-i",
            "-",
            "-c:v",
            "libx264",
            "-preset",
            preset,
            "-crf",
            crf,
            "-pix_fmt",
            "yuv420p",
            segName,
          ],
          { cwd: tmpDir, stdio: ["pipe", "inherit", "inherit"] }
        );

        const closed = new Promise((resolve) => ff.on("close", resolve));
        try {
          for (let f = start; f < end; f++) {
            await ctx.page.evaluate(async (sec) => {
              await window.render(sec);
            }, f / fps);
            const buf = await ctx.page.screenshot({ type: "jpeg", quality: 95 });
            if (!ff.stdin.write(buf)) {
              await new Promise((r) => ff.stdin.once("drain", r));
            }
          }
        } finally {
          ff.stdin.end();
          const code = await closed;
          await ctx.close();
          if (code !== 0) throw new Error(`ffmpeg exited ${code}`);
        }
      })
    );

    const validSegs = segFiles.filter(Boolean);
    if (validSegs.length === 1) {
      fs.renameSync(path.join(tmpDir, validSegs[0]), outPath);
    } else {
      fs.writeFileSync(
        path.join(tmpDir, "segs.txt"),
        validSegs.map((s) => `file '${s}'`).join("\n") + "\n"
      );
      execFileSync(
        "ffmpeg",
        ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "segs.txt", "-c", "copy", outPath],
        { cwd: tmpDir, stdio: "inherit" }
      );
    }
    console.log(`Chunk ${chunkIdx} done -> ${outPath}`);
  } finally {
    await srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
