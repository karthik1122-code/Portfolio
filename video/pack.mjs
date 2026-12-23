// Turns the finished films into what the site serves: the film, its poster, and the few seconds the home page plays.
//   node video/pack.mjs <folder of finished films> [slug ...]
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import sharp from "sharp"; import { products } from "../app/products.js";
const [from, ...only] = process.argv.slice(2), to = new URL("../public/films/", import.meta.url).pathname, run = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a.map(String)]); fs.mkdirSync(to + "small", { recursive: true });
for (const { slug, cut: [a, b, cue] } of products) {
  const loud = `${from}/${slug} sound.mp4`, film = fs.existsSync(loud) ? loud : `${from}/${slug}.mp4`; if ((only.length && !only.includes(slug)) || !fs.existsSync(film)) continue;
  run("-i", film, "-c:v", "libx264", "-preset", "medium", "-crf", 24, "-maxrate", "3500k", "-bufsize", "7M", "-pix_fmt", "yuv420p", "-g", 60, "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", `${to}${slug}.mp4`);
  run("-ss", a, "-t", b - a, "-i", film, "-an", "-vf", "scale=1120:630:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-crf", 26, "-maxrate", "2.2M", "-bufsize", "4.4M", "-pix_fmt", "yuv420p", "-g", 15, "-movflags", "+faststart", `${to}small/${slug}.mp4`);
  run("-ss", cue, "-i", film, "-frames:v", 1, `/tmp/${slug}.png`); await sharp(`/tmp/${slug}.png`).resize(1600).webp({ quality: 82, effort: 6 }).toFile(`${to}${slug}.webp`); await sharp(`/tmp/${slug}.png`).resize(1120).webp({ quality: 76, effort: 6 }).toFile(`${to}small/${slug}.webp`);
  console.log(slug, ...["", "small/"].flatMap((d) => [".mp4", ".webp"].map((x) => Math.round(fs.statSync(to + d + slug + x).size / 1024) + "k")));
}
