// Static lab documents run outside the Next.js bundle. Use the locked GSAP version.
import { copyFile } from "node:fs/promises";
await copyFile("node_modules/gsap/dist/gsap.min.js", "public/labs/gsap.min.js");
