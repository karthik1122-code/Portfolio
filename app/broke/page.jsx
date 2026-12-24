import { bugs } from "./bugs";
import { products } from "../products";
import { CV, HANDLE, Mark } from "../parts";
import Shown from "./shown";
import "../live/worlds.css";
import "../home.css";
import "./broke.css";

const title = "What broke, by Karthik Uppari", description = "Seven real bugs from my projects: what went wrong, why, and what fixed it.";
export const metadata = { title, description, alternates: { canonical: "/broke/" }, openGraph: { title, description, url: "/broke/", images: ["/share/broke.png"] }, twitter: { card: "summary_large_image", creator: "@" + HANDLE, title, description, images: ["/share/broke.png"] } };

export default function Broke() {
  return (
    <div className="home broke"><a className="skip" href={"#" + bugs[0].id}>Skip to the first bug</a>
      <header className="bar"><a className="me" href="/"><img src="/avatar.webp" width="64" height="64" alt="" />Karthik Uppari</a><nav aria-label="Main"><a href="/#work">Projects</a><a href="/broke/" aria-current="page">What broke</a><a href="/#experience">Experience</a><a href="/#skills">Skills</a><a href="/#contact">Contact</a></nav><a className="pill" href={CV}>Résumé</a></header>
      <main>
        <section className="br-top"><h1>What broke, <span>and what fixed it.</span></h1><div><p>Seven real bugs from my projects. Each one is written up in its own repo.</p>
          <ol>{bugs.map((b) => <li key={b.id} data-p={b.slug}><a href={"#" + b.id}><Mark slug={b.slug} />{b.line}</a></li>)}</ol></div></section>
        {bugs.map((b) => { const p = products.find((x) => x.slug === b.slug); return (
          <article className="bug" id={b.id} key={b.id} data-p={b.slug} aria-labelledby={b.id + "-t"}>
            <header><p><Mark slug={b.slug} />{p.name}</p><a href={"/work/" + b.slug + "/#try"}>Try it now</a></header>
            <Shown id={b.id} />
            <div className="told"><h2 id={b.id + "-t"}>{b.line}</h2><p><b>Why</b>{b.why}</p><p><b>The fix</b>{b.fix} <a href={b.where}>Read it in the repo</a></p></div>
          </article>); })}
        <section className="br-end"><h2>Found another one? <span>Tell me and I’ll add it here.</span></h2><p><a className="btn" href="mailto:upparikarthik505@gmail.com?subject=I%20broke%20something">Email me a bug</a><a href="/#work">Pick one to break</a></p></section>
      </main></div>
  );
}
