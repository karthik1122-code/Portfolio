// Turns the finished films into what the site serves: the film, its poster, and the few seconds the home page plays.
//   node video/pack.mjs <folder of finished films> [slug ...]
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import sharp from "sharp"; import { products } from "../app/products.js";
const [from, ...only] = process.argv.slice(2), to = new URL("../public/films/", import.meta.url).pathname, run = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a.map(String)]); fs.mkdirSync(to + "small", { recursive: true });
for (const { slug, cut: [a, b, cue] } of products) {
  const loud = `${from}/${slug} sound.mp4`, film = fs.existsSync(loud) ? loud : `${from}/${slug}.mp4`; if ((only.length && !only.includes(slug)) || !fs.existsSync(film)) continue;
  run("-i", film, "-c:v", "libx264", "-preset", "medium", "-crf", 24, "-maxrate", "4M", "-bufsize", "8M", "-pix_fmt", "yuv420p", "-g", 120, "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", `${to}${slug}.mp4`);
  // The loop starts on the frame its poster shows, so the page never has to jump to it.
  run("-ss", a, "-t", b - a, "-i", film, "-an", "-filter_complex", `[0:v]${slug === "kvstore" ? "null" : "scale=1600:900:flags=lanczos"},split[x][y];[x]trim=start=${cue - a},setpts=PTS-STARTPTS[p];[y]trim=end=${cue - a},setpts=PTS-STARTPTS[q];[p][q]concat=n=2:v=1[v]`, "-map", "[v]", "-c:v", "libx264", "-preset", "medium", "-crf", slug === "kvstore" ? 30 : 27, "-maxrate", "3M", "-bufsize", "6M", "-pix_fmt", "yuv420p", "-g", 30, "-movflags", "+faststart", `${to}small/${slug}.mp4`);
  run("-ss", cue, "-i", film, "-frames:v", 1, `/tmp/${slug}.png`); await sharp(`/tmp/${slug}.png`).resize(1600).webp({ quality: 82, effort: 6 }).toFile(`${to}${slug}.webp`); await sharp(`/tmp/${slug}.png`).resize(1600).webp({ quality: slug === "kvstore" ? 50 : 74, effort: 6 }).toFile(`${to}small/${slug}.webp`);
  console.log(slug, ...["", "small/"].flatMap((d) => [".mp4", ".webp"].map((x) => Math.round(fs.statSync(to + d + slug + x).size / 1024) + "k")));
}
