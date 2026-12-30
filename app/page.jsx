import { old, products, road, skills, systems } from "./products";
import { studies } from "./studies";
import { bugs } from "./broke/bugs";
import { proof, pulls } from "./proof";
import { CV, EMAIL, GITHUB, LINKEDIN, X } from "./parts";
import Theme from "./theme";
import "./index.css";

/* What made each project hard, and what came out when it was tested. The results are the ones in studies.js. */
const hard = {
  tinygpt: "Writing the model twice, in PyTorch and in plain JavaScript, until both gave the same numbers.",
  nanoscope: "Finding a setting strict enough to mean something, but not so strict that it did worse than guessing the average.",
  kvstore: "Cleaning up old files without bringing deleted data back if the process dies halfway.",
  evalkit: "Telling a real improvement from a lucky one with only 26 questions.",
};
const says = {
  signoff: ["44 of 44", "attacks stopped or held for a person"],
  dogear: ["64 of 64", "server and browser tests pass"],
  footnote: ["15 of 15", "questions the docs can’t answer were refused"],
  comeback: ["200 to 1", "copies of one payment event, one record kept"],
};
const of = (slug) => products.find((p) => p.slug === slug), out = { target: "_blank", rel: "noreferrer" };
const moved = `const o=${JSON.stringify(old)},h=location.hash.slice(1);if(o[h])location.replace("/work/"+o[h]+"/")`;

export default function Home() {
  return (
    <div className="site" id="top"><script dangerouslySetInnerHTML={{ __html: moved }} /><a className="skip" href="#work">Skip to the projects</a>
      <header className="top"><a className="me" href="#top"><img src="/avatar.webp" width="64" height="64" alt="" />Karthik Uppari</a><nav aria-label="Main"><a href="#work">Projects</a><a href="#open">Open source</a><a href="#experience">Experience</a><a href="#skills">Skills</a><a href="/broke/">What broke</a></nav><a className="cv" href={CV}>Résumé</a><Theme /></header>
      <main>
        <section className="hero"><h1>I build AI products <span>and test them until the numbers hold up.</span></h1>
          <p>I’m a second-year CS (AI/ML) student in Hyderabad, looking for an internship in AI engineering or backend. I write language models, a database and full products, then try to break them.</p>
          <p className="go"><a className="b" href={"mailto:" + EMAIL}>Email me</a><a href={GITHUB} {...out}>GitHub</a><a href={LINKEDIN} {...out}>LinkedIn</a><a href={X} {...out}>X</a></p></section>

        <section id="work" aria-labelledby="work-t"><h2 id="work-t">AI and systems</h2>
          {systems.map((slug) => { const p = of(slug), s = studies[slug]; return (
            <article className="sys" key={slug} id={slug}><div><a className="shot" href={`/work/${slug}/`} tabIndex={-1}><img src={`/thumbs/${slug}.webp`} width="1600" height="1000" alt={proof[slug].art} loading="lazy" /></a><p className="art">{proof[slug].art}</p><h3><a href={`/work/${slug}/`}>{p.name}</a><span>{p.kind}</span></h3><p>{p.say}</p><p className="hard"><b>The hard part</b>{hard[slug]}</p><p className="ln"><a href={`/work/${slug}/`}>How it works</a><a href={p.repo} {...out}>Code</a><a href={p.live}>See it run</a><span>{p.stack}</span></p></div>
              <figure className="spec"><ol aria-label={`How ${p.name} works inside`}>{proof[slug].flow.map((f) => <li key={f}>{f}</li>)}</ol>
                <table>{proof[slug].head && <thead><tr>{proof[slug].head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>}<tbody>{proof[slug].rows.map(([k, ...v]) => <tr key={k}><th scope="row">{k}</th>{v.map((x) => <td key={x} colSpan={proof[slug].head && v.length === 1 ? 2 : 1}>{x}</td>)}</tr>)}</tbody></table>
                <pre tabIndex={0} aria-label={`The command that tests ${p.name}`}><code>{s.run.split(" && ").map((c) => <span key={c}>{c}</span>)}</code></pre><figcaption>{s.see}</figcaption></figure></article>); })}</section>

        <section id="open" aria-labelledby="open-t"><h2 id="open-t">Open source</h2><ul className="rows pulls">{pulls.map(([who, what, state, url]) => <li key={url}><b>{who}</b><a href={url} {...out}>{what}</a><i className={state === "Merged" ? "yes" : ""}>{state}</i></li>)}</ul></section>

        <section id="products" aria-labelledby="prod-t"><h2 id="prod-t">Products</h2><div className="prods">
          {["signoff", "dogear", "footnote", "comeback"].map((slug) => { const p = of(slug), [n, t] = says[slug]; return (
            <article key={slug} id={slug}><a className="shot" href={`/work/${slug}/`} tabIndex={-1} aria-hidden="true"><img src={`/thumbs/${slug}.webp`} width="1280" height="800" alt="" loading="lazy" /></a><h3><a href={`/work/${slug}/`}>{p.name}</a><span>{p.kind}</span></h3><p>{p.say}</p><p className="res"><b>{n}</b> {t}</p><p className="ln"><a href={p.live}>Open the app</a><a href={`/work/${slug}/`}>How it works</a><a href={p.repo} {...out}>Code</a></p><p className="st">{p.stack}</p></article>); })}</div></section>

        <section id="broke" aria-labelledby="broke-t"><h2 id="broke-t">Bugs that taught me something</h2><ul className="rows">{bugs.slice(0, 4).map((b) => <li key={b.id}><a href={`/broke/#${b.id}`}><b>{b.line}</b></a><span>{b.fix}</span><i>{of(b.slug).name}</i></li>)}</ul><p className="ln"><a href="/broke/">All seven</a></p></section>

        <section id="experience" aria-labelledby="road-t"><h2 id="road-t">Experience</h2><ol className="rows jobs">{road.map(([when, where, as, what]) => <li key={where}><i>{when}</i><div><b>{where}</b><em>{as}</em></div><span>{what}</span></li>)}</ol></section>

        <section id="skills" aria-labelledby="skills-t"><h2 id="skills-t">Skills</h2><dl className="rows sk">{skills.map(([group, list]) => <div key={group}><dt>{group}</dt><dd>{list.map(([name, ...uses]) => uses.length ? <a key={name} href={`/work/${uses[0]}/`} title={"Used in " + uses.map((u) => of(u).name).join(", ")}>{name}</a> : <span key={name}>{name}</span>)}</dd></div>)}</dl><p className="tip">Each linked skill opens a project that uses it.</p></section>

        <section className="bye" id="contact" aria-labelledby="bye-t"><h2 id="bye-t">Building something that has to work? <span>I’d like to help.</span></h2><p className="go"><a className="b" href={"mailto:" + EMAIL}>{EMAIL}</a><a href={CV}>Résumé</a></p></section>
      </main>
      <footer className="foot"><span>Karthik Uppari, Hyderabad</span><nav aria-label="Links"><a href={GITHUB} {...out}>GitHub</a><a href={LINKEDIN} {...out}>LinkedIn</a><a href={X} {...out}>X</a><a href="#top">Back to the top</a></nav></footer>
    </div>
  );
}
