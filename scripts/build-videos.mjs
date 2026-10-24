// Compresses the client's product videos for the website, with no visible
// loss, and makes a poster picture for each.
//
//   node scripts/build-videos.mjs "<client folder>" [mapping.json] [--force]
//
// The mapping (default assets-src/videos-2026-10.json) names each file's slug
// and poster frame. This script writes, per video:
//   public/videos/<slug>.mp4    H.264 (plays everywhere), full 1080x1920
//   public/videos/<slug>.webp   the poster, 540x960
//
// Quality: H.264 at CRF 20 (preset slow) keeps the full resolution and frame
// rate; the audio is copied untouched. Every encode is scored with VMAF
// against the original (95 and above is indistinguishable by eye) and the
// script fails below MIN_VMAF. Measured in October 2026: CRF 20 scored about
// 96.8 at a fifth of the original size; CRF 18 scored 97.5 at 30% more.
//
// The client's folder itself is not committed (997 MB as received); the
// mapping is, so a new video is an edit to the JSON and a re-run. Existing
// outputs are kept unless --force.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const force = args.includes("--force");
const [folder, mappingPath = "assets-src/videos-2026-10.json"] = args.filter((a) => a !== "--force");
if (!folder) {
  console.error('Usage: node scripts/build-videos.mjs "<client folder>" [mapping.json] [--force]');
  process.exit(1);
}

const OUT_DIR = "public/videos";
const CRF = 20;
const MIN_VMAF = 95;

const run = (cmd, cmdArgs) => execFileSync(cmd, cmdArgs, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const duration = (file) =>
  Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).trim());

/** ffmpeg's log, which carries the VMAF score (it is written to stderr). */
function vmaf(encoded, original) {
  const result = spawnSync(
    "ffmpeg",
    [
      "-hide_banner", "-i", encoded, "-i", original,
      "-lavfi", "[0:v]setpts=PTS-STARTPTS[d];[1:v]setpts=PTS-STARTPTS[r];[d][r]libvmaf=n_threads=8",
      "-f", "null", "-",
    ],
    { encoding: "utf8" },
  );
  if (result.status !== 0) throw new Error(`VMAF failed: ${result.stderr.slice(-400)}`);
  return result.stderr;
}

const mapping = JSON.parse(await readFile(mappingPath, "utf8"));
await mkdir(OUT_DIR, { recursive: true });

let totalIn = 0;
let totalOut = 0;
for (const v of mapping.videos) {
  const source = path.join(folder, v.file);
  const mp4 = path.join(OUT_DIR, `${v.slug}.mp4`);
  const poster = path.join(OUT_DIR, `${v.slug}.webp`);
  if (!existsSync(source)) throw new Error(`Missing ${source}`);

  let score = "kept";
  if (force || !existsSync(mp4)) {
    run("ffmpeg", [
      "-v", "error", "-y", "-i", source,
      "-map", "0:v:0", "-map", "0:a:0?",
      "-c:v", "libx264", "-preset", "slow", "-crf", String(CRF),
      "-pix_fmt", "yuv420p", "-profile:v", "high",
      "-c:a", "copy",
      // Moves the index to the front so playback starts before the download ends.
      "-movflags", "+faststart",
      mp4,
    ]);
    const match = /VMAF score: ([\d.]+)/.exec(vmaf(mp4, source));
    if (!match) throw new Error(`No VMAF score for ${v.slug}`);
    score = Number(match[1]);
    if (score < MIN_VMAF) throw new Error(`${v.slug} scored ${score.toFixed(1)}, below ${MIN_VMAF}`);
    score = score.toFixed(1);
  }

  if (force || !existsSync(poster)) {
    const at = (duration(source) * v.posterAt).toFixed(2);
    // ffmpeg grabs the frame as PNG; sharp makes the WebP (this ffmpeg has no WebP encoder).
    const frame = execFileSync(
      "ffmpeg",
      ["-v", "error", "-ss", at, "-i", source, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"],
      { maxBuffer: 64 * 1024 * 1024 },
    );
    await sharp(frame).resize(540, 960).webp({ quality: 82 }).toFile(poster);
  }

  const inSize = statSync(source).size;
  const outSize = statSync(mp4).size;
  totalIn += inSize;
  totalOut += outSize;
  console.log(
    `${v.slug.padEnd(24)} ${(inSize / 1e6).toFixed(1).padStart(6)} MB -> ${(outSize / 1e6).toFixed(1).padStart(5)} MB` +
      `  (${Math.round((outSize / inSize) * 100)}%)  VMAF ${score}  poster ${(statSync(poster).size / 1e3).toFixed(0)} kB`,
  );
}
console.log(`\n${mapping.videos.length} videos: ${(totalIn / 1e6).toFixed(0)} MB -> ${(totalOut / 1e6).toFixed(0)} MB`);
