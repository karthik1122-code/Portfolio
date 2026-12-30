import { bugs } from "./bugs";
import { products } from "../products";
import { EMAIL, Foot, HANDLE, Top } from "../parts";
import "../index.css";
import "../work/[slug]/study.css";

const title = "What broke, by Karthik Uppari", description = "Seven real bugs from my projects: what went wrong, why, and what fixed it.";
export const metadata = { title, description, alternates: { canonical: "/broke/" }, openGraph: { title, description, url: "/broke/", images: ["/share/broke.png"] }, twitter: { card: "summary_large_image", creator: "@" + HANDLE, title, description, images: ["/share/broke.png"] } };

export default function Broke() {
  return (
    <div className="site study" id="top"><a className="skip" href={"#" + bugs[0].id}>Skip to the first bug</a>
      <Top />
      <main>
        <section className="lead"><h1>What broke, and what fixed it.</h1><p>Seven real bugs from my projects. Each one is written up in its own repo.</p></section>
        <ul className="rows broke">{bugs.map((b) => { const p = products.find((x) => x.slug === b.slug); return (
          <li key={b.id} id={b.id}><div><h2 className="plain">{b.line}</h2><a className="from" href={`/work/${b.slug}/`}>{p.name}</a></div><span><em>Why</em>{b.why}</span><span><em>The fix</em>{b.fix} <a href={b.where}>Read it in the repo</a></span></li>); })}</ul>
        <section className="bye"><h2>Found another one? <span>Tell me and I’ll add it here.</span></h2><p className="go"><a className="b" href={`mailto:${EMAIL}?subject=I%20broke%20something`}>Email me a bug</a></p></section>
      </main>
      <Foot />
    </div>
  );
}
