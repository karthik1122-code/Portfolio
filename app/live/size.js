/** The wall's size, or null when the window gets the column instead. It also runs inline, before the first paint, so it can only use what's inside it. */
export function size() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 1000 || innerHeight < 620) return null;
  const free = innerHeight - 280, pw = Math.min(innerWidth * 0.68, (free * 16) / 9);
  return { pw, ph: (pw * 9) / 16, mid: 72 + free / 2 };
}
/** Puts the wall in place while the page is still being read, so a laptop never sees the phone's column first. If the page's script never comes, the column returns. */
export const early = (long) => `(function(r,q){if(!q)return;var s=r.style;r.classList.add("fly");s.setProperty("--long","${long}");s.setProperty("--pw",q.pw+"px");s.setProperty("--ph",q.ph+"px");s.setProperty("--cy",q.mid+"px");addEventListener("load",function(){setTimeout(function(){if(!r.dataset.on)r.classList.remove("fly")},6000)})})(document.currentScript.parentNode,(${size})())`;
/** How far you scroll to go past n projects. */
export const long = (n) => (n + 1.35) * 100 + "svh";
