"use client";
import { useEffect, useRef } from "react";

// The two seals are the first four characters of sha256 over {tool, amount} and {amount, tool}.
/** What you'd have seen on the day, set as large as the window allows. It plays once, when it's in front of you. */
const scenes = {
  refund: <><p>Insufficient <mark>fund</mark>s</p><p>Re<mark className="bad">fund</mark> processed</p></>,
  "back-from-the-dead": <><p><s>cat</s> <i>deleted</i></p><p className="late">cat <i>is back</i></p></>,
  saved: <><p className="tag">Network <i>failed</i></p><p><mark>Saved</mark></p></>,
  "same-call": <><p><code>refund, <mark>₹500</mark></code> <i>62f7</i></p><p className="late"><code><mark>₹500</mark>, refund</code> <i>8834</i></p></>,
  many: <><p>How <mark>many</mark> days</p><p>of leave do I get?</p></>,
  "100x": <><p>100<i>times the setting</i></p><p className="late">15%<i>change in the result</i></p></>,
  "one-writer": <><p className="run">{"read ".repeat(14).trim().split(" ").map((w, i) => <span key={i} style={/** @type {any} */ ({ "--i": i })}>{w} </span>)}</p><p className="wait">write</p></>,
};
export default function Shown({ id }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; el.classList.add("wait"); const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.replace("wait", "on"); eye.disconnect(); } }, { threshold: 0.45 }); eye.observe(el); return () => eye.disconnect(); }, []);
  return <div className={"shown " + id} ref={ref} aria-hidden="true">{scenes[id]}</div>;
}
