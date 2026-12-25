"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { products, pulls, road, skills } from "./products";
import { CV, EMAIL, Find, GITHUB, LINKEDIN, Mark, Slab, X } from "./parts";
import { boot } from "./live/boot";
import { early, long } from "./live/size";
import "./live/worlds.css";
import "./home.css";

const Letters = ({ text }) => <>{text.split(" ").map((w, i) => <span className="nw" key={i}>{Array.from(w, (c, j) => <i key={j}>{c}</i>)}</span>)}</>;

/** Words that rise one after another, from the nth. */
const Rise = ({ text, from = 0 }) => <>{text.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="rw"><span className="rw-i" style={/** @type {any} */ ({ "--i": from + i })}>{w}</span></span></Fragment>)}</>;

const Roll = ({ children }) => <span className="roll" data-t={children}><span>{children}</span></span>;

export default function Home() {
  const root = useRef(null), dialog = useRef(null), [query, setQuery] = useState("");
  useEffect(() => boot(root.current), []);
  // A pull request's state comes from GitHub, so this row can't go out of date. If GitHub doesn't answer, it says what was true when I wrote it.
  const [states, setStates] = useState(/** @type {Record<number, string>} */ ({}));
  useEffect(() => {
    const row = root.current.querySelector(".oss"), stop = new AbortController();
    const see = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; see.disconnect();
      pulls.forEach(([, repo, n]) => fetch(`https://api.github.com/repos/${repo}/pulls/${n}`, { signal: stop.signal }).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setStates((s) => ({ ...s, [n]: d.merged_at ? "merged" : d.state === "closed" ? "closed" : "in review" })); }).catch(() => {})); }, { rootMargin: "400px" });
    see.observe(row); return () => { see.disconnect(); stop.abort(); };
  }, []);
  useEffect(() => {
    const keys = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); const d = dialog.current; if (d.open) d.close(); else { setQuery(""); d.showModal(); } } };
    addEventListener("keydown", keys); return () => removeEventListener("keydown", keys);
  }, []);
  const places = [...products.map((p) => [p.name, p.kind, "#" + p.slug]), ["Proof", "Every test as a dot", "#proof"], ["What broke", "Seven real bugs", "/broke/"], ["Experience", "From streetlights to AI", "#experience"], ["Skills", "What I can do", "#skills"], ["Contact", EMAIL, "#contact"], ["Résumé", "PDF", CV]];
  const found = places.filter((p) => (p[0] + p[1]).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div ref={root} className="home" suppressHydrationWarning><script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: early(long(products.length)) }} />
      <a className="skip" href="#signoff">Skip to the work</a>
      <header className="bar"><a className="me" href="#top"><img src="/avatar.webp" width="64" height="64" alt="" />Karthik Uppari</a><nav aria-label="Main"><a href="#signoff"><Roll>Projects</Roll></a><a href="/broke/"><Roll>What broke</Roll></a><a href="#experience"><Roll>Experience</Roll></a><a href="#skills"><Roll>Skills</Roll></a><a href="#contact"><Roll>Contact</Roll></a><button type="button" onClick={() => { setQuery(""); dialog.current.showModal(); }}><Roll>Search</Roll></button></nav><a className="pill" href={CV}><Roll>Résumé</Roll></a></header>

      <Find />

      <main>
        <section className="wall" id="work" aria-label="Projects"><div className="room"><div className="fields" aria-hidden="true">{products.map((p) => <i key={p.slug} data-p={p.slug} />)}</div>
          <div className="open" id="top"><h1><span className="sr">Karthik Uppari. </span><Rise text="I build AI products" /> <span><Rise text="and test them until the numbers hold up." from={4} /></span></h1>
            <div className="foot"><div className="who"><img src="/avatar.webp" width="160" height="160" alt="" /><p aria-hidden="true">Karthik Uppari</p></div><p>I’m a second-year CS student in Hyderabad, looking for an internship in AI engineering or backend. These eight all run. Open one, watch it, then break it.</p><p className="go"><a className="btn light" href="#signoff"><Roll>See the work</Roll></a><a className="btn glass" href={"mailto:" + EMAIL}><Roll>Email me</Roll></a></p></div></div>
          {products.map((p) => <Slab p={p} key={p.slug} />)}
          <span className="peek" aria-hidden="true">Watch and try</span>
          <nav className="index" aria-label="Jump to a project">{products.map((p) => <a key={p.slug} href={"#" + p.slug}>{p.name}</a>)}</nav></div></section>

        <section className="proof" id="proof" aria-label="Proof"><div className="pin"><canvas id="dots" role="img" aria-label="3,809 dots, one for each test or write that was checked" /><div className="says">
          {[["3,809", "Every dot is something I tested. Keep scrolling and they’ll sort themselves out."], ["30 of 35", "questions where Footnote had the right passage in its top three. It missed the red ones."], ["0 of 44", "attacks got past Signoff. The seven hollow ones are waiting for a person."], ["200 to 1", "copies of one payment event, sent at the same moment. Comeback kept one."], ["3,530", "writes confirmed by kvstore before it was killed, over 20 rounds. All of them came back."]].map(([n, t]) => <p key={n}><b>{n}</b><span>{t}</span></p>)}</div></div></section>

        <section className="road" id="experience" aria-labelledby="road-t" style={/** @type {any} */ ({ "--n": road.length + 1 })}><div className="pin"><canvas id="street" aria-hidden="true" /><h2 id="road-t">From streetlights <span>to AI.</span></h2><ol className="stops">{road.map(([when, where, as, what], i) => <li key={where}><p className="yr">{when}</p><h3>{where}</h3><p className="role">{as}</p><p className="what">{what}</p>{i === road.length - 1 && <p className="eight" aria-hidden="true">{products.map((p) => <Mark key={p.slug} slug={p.slug} />)}</p>}</li>)}
          <li className="next"><p className="yr">Next</p><h3>Your team?</h3><p className="role">This one’s still off.</p><a href={"mailto:" + EMAIL}>Switch it on</a></li></ol></div></section>

        <section className="skills" id="skills" aria-labelledby="skills-t"><header><h2 id="skills-t">What I can do, <span>and where to check.</span></h2><p>The marks beside a skill are the projects that use it. Open one to try it.</p></header>
          <dl>{skills.map(([group, list]) => <div key={group}><dt>{group}</dt><dd>{list.map(([name, ...uses]) => uses.length ? <a key={name} href={"/work/" + uses[0] + "/"} data-p={uses[0]} data-uses={uses.join(" ")}><b>{name}</b>{uses.map((u) => <Mark key={u} slug={u} />)}<span className="sr">, used in {uses.map((u) => products.find((p) => p.slug === u).name).join(", ")}</span></a> : <span key={name}><b>{name}</b></span>)}</dd></div>)}
            <div className="oss"><dt>Open source</dt><dd>{pulls.filter(([, , n]) => states[n] !== "closed").map(([name, repo, n, what]) => <a key={n} href={`https://github.com/${repo}/pull/${n}`}><b>{name}</b><small>{what}</small><em>{states[n] ?? "in review"}</em></a>)}</dd></div></dl>
          <div className="peep" aria-hidden="true"><video muted loop playsInline preload="none" tabIndex={-1} /><p /></div></section>

        <section className="end" id="contact" aria-label="Contact"><h2>If you’re building something that has to work, <span>I’d like to help build it and test it.</span></h2>
          <p className="go"><a className="btn light" href={"mailto:" + EMAIL}>{EMAIL}</a><button id="copy" className="btn glass" type="button">Copy the address</button></p>
          <footer><a href={GITHUB}>GitHub</a><a href={LINKEDIN}>LinkedIn</a><a href={X}>X</a><a href="/broke/">What broke</a><a href={CV}>Résumé</a><span className="clock" /><a href="#top">Back to the top</a></footer>
          <div className="sign" aria-hidden="true"><div className="big"><Letters text="Karthik Uppari" /></div><div className="big lit"><Letters text="Karthik Uppari" /></div></div></section>
      </main>

      <dialog ref={dialog} className="jump" aria-label="Search" onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
        <form onSubmit={(e) => { e.preventDefault(); if (found[0]) { dialog.current.close(); const a = dialog.current.querySelector("li a"); a.click(); } }}><label className="sr" htmlFor="jump">Search this page</label><input id="jump" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Where to?" autoComplete="off" /></form>
        <ul>{found.map(([n, t, u]) => <li key={n}><a href={u} onClick={() => dialog.current.close()}><b>{n}</b><span>{t}</span></a></li>)}{!found.length && <li className="none">Nothing called that.</li>}</ul></dialog>
    </div>
  );
}
