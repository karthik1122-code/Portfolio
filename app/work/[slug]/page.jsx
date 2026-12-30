import { notFound } from "next/navigation";
import { products, systems } from "../../products";
import { EMAIL, Foot, HANDLE, Spec, Top } from "../../parts";
import { bugs } from "../../broke/bugs";
import { proof } from "../../proof";
import { studies } from "../../studies";
import "../../index.css";
import "./study.css";

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }) {
  const { slug } = await params, p = products.find((x) => x.slug === slug), title = `${p.name} by Karthik Uppari`, images = [{ url: `/share/${slug}.png`, width: 1200, height: 630, alt: p.say }];
  return { title, description: p.say, alternates: { canonical: `/work/${slug}/` }, openGraph: { title, description: p.say, url: `/work/${slug}/`, images }, twitter: { card: "summary_large_image", creator: "@" + HANDLE, title, description: p.say, images } };
}

export default async function Study({ params }) {
  const { slug } = await params, i = products.findIndex((p) => p.slug === slug), p = products[i], s = studies[slug]; if (!p) notFound();
  const next = products[(i + 1) % products.length], mine = bugs.filter((b) => b.slug === slug), repo = p.repo.split("/").pop();
  return (
    <div className="site study" id="top"><a className="skip" href="#how">Skip to how it’s built</a>
      <Top />
      <main>
        <section className="lead"><p className="kind">{p.name}<span>{p.kind}</span></p><h1>{s.line}</h1><p>{s.why}</p>
          <p className="go"><a className="b" href={p.live}>{systems.includes(slug) ? "See it run" : "Open the app"}</a><a href={p.repo}>Code</a></p></section>
        <figure className="cover"><img src={`/thumbs/${slug}.webp`} width="1280" height="800" alt={proof[slug].art} /><figcaption>{proof[slug].art}</figcaption></figure>
        <section id="how"><h2>How it’s built</h2><ol className="steps">{s.steps.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></section>
        <section className="two"><div><h2>What it showed</h2><p className="big">{s.big}</p><p>{s.found}</p><h3>What it can’t do</h3><p>{s.limit}</p></div>
          <Spec name={p.name} of={proof[slug]} run={[`git clone ${p.repo}`, `cd ${repo}`, ...s.run.split(" && ")]} see={<>{s.see} If yours is different, <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(p.name + " gave me a different result")}`}>tell me</a>.</>} /></section>
        {mine.length > 0 && <section><h2>What broke</h2><ul className="rows broke">{mine.map((b) => <li key={b.id}><b>{b.line}</b><span>{b.why}</span><span><em>The fix</em>{b.fix}</span></li>)}</ul></section>}
        <p className="made">Built with {p.stack}, {p.when.includes(" to ") ? "from " + p.when : "in " + p.when}.{p.was && ` It used to be called ${p.was}.`}</p>
        <a className="next" href={`/work/${next.slug}/`}><div><span>Next project</span><b>{next.name}</b><p>{next.say}</p></div><img src={`/thumbs/${next.slug}.webp`} width="1280" height="800" alt="" loading="lazy" /></a>
      </main>
      <Foot />
    </div>
  );
}
