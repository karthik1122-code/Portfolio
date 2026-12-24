// Copies the one-page project sites from their own repos, unchanged. Clone them beside this one, then: node scripts/sites.mjs
import { cpSync, rmSync } from "node:fs";
const from = process.argv[2] ?? "..";
for (const [source, to] of [["kvstore/site", "labs/kvstore"], ["evalkit/docs", "labs/evalkit"], ["tinygpt/docs", "labs/tinygpt"], ["nanoscope/browser", "nanoscope"]]) {
  rmSync(`public/${to}`, { recursive: true, force: true });
  cpSync(`${from}/${source}`, `public/${to}`, { recursive: true, filter: (f) => !f.endsWith("vercel.json") });
}
