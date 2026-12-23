"use client";
import { useEffect, useRef, useState } from "react";
import { products, pulls, road, skills, now } from "./products";
import { CV, EMAIL, Mark, Poster } from "./parts";
import { boot } from "./live/boot";
import "./home.css";

const Letters = ({ text }) => <>{text.split(" ").map((w, i) => <span className="nw" key={i}>{Array.from(w, (c, j) => <i key={j}>{c}</i>)}</span>)}</>;

const Roll = ({ children }) => <span className="roll" data-t={children}><span>{children}</span></span>;

export default function Home() {
  const root = useRef(null), dialog = useRef(null), [query, setQuery] = useState("");
  useEffect(() => boot(root.current), []);
  useEffect(() => {
    const keys = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); const d = dialog.current; if (d.open) d.close(); else { setQuery(""); d.showModal(); } } };
    addEventListener("keydown", keys); return () => removeEventListener("keydown", keys);
  }, []);
  const places = [...products.map((p) => [p.name, p.kind, "#" + p.slug]), ["Proof", "Every test as a dot", "#proof"], ["Experience", "From streetlights to AI", "#experience"], ["Skills", "What I can do", "#skills"], ["Contact", EMAIL, "#contact"], ["Résumé", "PDF", CV]];
  const found = places.filter((p) => (p[0] + p[1]).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div ref={root} className="home">
      <a className="skip" href="#work">Skip to the work</a>
      <header className="bar"><a className="me" href="#top"><img src="/avatar.webp" width="64" height="64" alt="" />Karthik Uppari</a><nav aria-label="Main"><a href="#work"><Roll>Projects</Roll></a><a href="#experience"><Roll>Experience</Roll></a><a href="#skills"><Roll>Skills</Roll></a><a href="#contact"><Roll>Contact</Roll></a><button type="button" onClick={() => { setQuery(""); dialog.current.showModal(); }}><Roll>Search</Roll></button></nav><a className="pill" href={CV}><Roll>Résumé</Roll></a></header>

      <main>
        <section className="hero" id="top" data-ink="light" aria-label="Introduction"><canvas className="print" aria-hidden="true" />
          <h1><span className="sr">Karthik Uppari. </span>I build AI products <span>and test them until the numbers hold up.</span></h1>
          <p className="intro">Second-year CS student in Hyderabad, looking for an internship.</p>
          <p className="go"><a className="btn light" href="#work"><Roll>See the work</Roll></a><a className="btn glass" href={"mailto:" + EMAIL}><Roll>Email me</Roll></a></p>
          <p className="now"><b>Right now</b> <span id="now">{now[0]}</span></p><p className="clock" /></section>

        <nav className="row" aria-label="Projects">{products.map((p) => <a key={p.slug} href={"#" + p.slug}><Mark slug={p.slug} />{p.name}</a>)}</nav>
        <section className="vow" data-ink="dark" aria-label="About the projects"><p>Seven of my projects run right here on this page. Go on, break one.</p></section>
        <section className="work" id="work" data-ink="dark" aria-label="Projects">{products.map((p) => <Poster p={p} key={p.slug} />)}</section>
        <nav className="index" aria-label="Jump to a project"><i aria-hidden="true" />{products.map((p) => <a key={p.slug} href={"#" + p.slug}>{p.name}</a>)}</nav>

        <section className="proof" id="proof" data-ink="light" aria-label="Proof"><div className="pin"><canvas id="dots" role="img" aria-label="3,809 dots, one for each test or write that was checked" /><div className="says">
          {[["3,809", "Every dot is something I tested. Keep scrolling and they’ll sort themselves out."], ["30 of 35", "questions where Footnote had the right passage in its top three. It missed the red ones."], ["0 of 44", "attacks got past Signoff. The seven hollow ones are waiting for a person."], ["200 to 1", "copies of one payment event, sent at the same moment. Comeback kept one."], ["3,530", "writes confirmed by kvstore before it was killed, over 20 rounds. All of them came back."]].map(([n, t]) => <p key={n}><b>{n}</b><span>{t}</span></p>)}</div></div></section>

        <section className="road" id="experience" data-ink="light" aria-labelledby="road-t"><div className="pin"><canvas id="night" aria-hidden="true" /><h2 id="road-t">From streetlights <span>to AI.</span></h2><ol className="lamps">{road.map(([y, n, r, t]) => <li key={n}><Lamp /><p className="yr">{y}</p><h3>{n}</h3><p className="role">{r}</p><p>{t}</p></li>)}
          <li className="next"><Lamp /><p className="yr">Next</p><h3>Your team?</h3><p>This one’s still off.</p><a href={"mailto:" + EMAIL}>Switch it on</a></li></ol></div></section>

        <section className="skills" id="skills" data-ink="light" aria-labelledby="skills-t"><h2 id="skills-t">What I can do, <span>and where to check.</span></h2><ul>{skills.map(([n, t, s]) => <li key={n}><a href={"#" + s}><b>{n}</b><span>{t}</span><em><Mark slug={s} />{products.find((p) => p.slug === s).name}</em></a></li>)}</ul>
          <h3>Open source, waiting for review</h3><ul className="pulls">{pulls.map(([o, t, u]) => <li key={u}><a href={u}><b>{o}</b><span>{t}</span></a></li>)}</ul></section>

        <section className="end" id="contact" data-ink="light" aria-label="Contact"><div className="last"><canvas className="print" data-night="1" aria-hidden="true" />
          <h2>If you’re building something that has to work, <span>I’d like to help build it and test it.</span></h2><p className="go"><a className="btn light" href={"mailto:" + EMAIL}>{EMAIL}</a><button id="copy" className="btn glass" type="button">Copy the address</button></p></div>
          <footer><a href="https://github.com/karthik1122-code">GitHub</a><a href="https://linkedin.com/in/karthik-uppari-4005a7373">LinkedIn</a><a href={CV}>Résumé</a><span className="clock" /><a href="#top">Back to the top</a></footer>
          <div className="big" aria-hidden="true"><Letters text="Karthik Uppari" /></div></section>
      </main>

      <div className="peek" aria-hidden="true">{products.map((p) => <img key={p.slug} data-peek={p.slug} src={`/scenes/sm/${p.scene}.webp`} width="512" height="320" alt="" loading="lazy" />)}</div>
      <dialog ref={dialog} className="jump" aria-label="Search" onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
        <form onSubmit={(e) => { e.preventDefault(); if (found[0]) { dialog.current.close(); const a = dialog.current.querySelector("li a"); a.click(); } }}><label className="sr" htmlFor="jump">Search this page</label><input id="jump" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Where to?" autoComplete="off" /></form>
        <ul>{found.map(([n, t, u]) => <li key={n}><a href={u} onClick={() => dialog.current.close()}><b>{n}</b><span>{t}</span></a></li>)}{!found.length && <li className="none">Nothing called that.</li>}</ul></dialog>
    </div>
  );
}

function Lamp() {
  return <svg className="lamp" viewBox="0 0 220 300" preserveAspectRatio="xMinYMax meet" aria-hidden="true"><defs><linearGradient id="lb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9cdff" stopOpacity=".85" /><stop offset=".45" stopColor="#5e6bff" stopOpacity=".5" /><stop offset="1" stopColor="#1e2bd6" stopOpacity="0" /></linearGradient></defs><path className="beam" fill="url(#lb)" d="M100 62 6 300h244L140 62z" /><path className="pole" d="M34 300V66c0-26 16-42 44-42h34" /><path className="head" d="M92 44h56c0 12-8 20-28 20s-28-8-28-20z" /><path className="bulb" d="M104 63c4 6 28 6 32 0" /></svg>;
}
