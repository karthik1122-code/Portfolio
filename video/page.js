import { gsap } from "./kit.js";
import signoff from "./films/signoff.js"; import kvstore from "./films/kvstore.js"; import tinygpt from "./films/tinygpt.js"; import nanoscope from "./films/nanoscope.js";
import footnote from "./films/footnote.js"; import comeback from "./films/comeback.js"; import evalkit from "./films/evalkit.js"; import dogear from "./films/dogear.js";
const films = { signoff, kvstore, tinygpt, nanoscope, footnote, comeback, evalkit, dogear }, film = films[new URLSearchParams(location.search).get("p")], root = document.getElementById("film");
document.head.append(Object.assign(document.createElement("style"), { textContent: film.css }));
const data = await (await fetch("/data.json")).json(); await Promise.all([...document.fonts].map((f) => f.load().catch(() => 0)));
const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } }), draw = film.build(root, tl, data);
globalThis.seek = (t) => { tl.time(t, true); draw?.(t); };
globalThis.dur = film.dur; globalThis.quality = film.quality; globalThis.poster = film.poster; seek(0); globalThis.set = true;
