import { notFound } from "next/navigation";
import { products } from "../../products";
import { Poster } from "../../parts";
import { studies } from "../../studies";
import Live from "./live";
import "../../home.css";
import "./study.css";

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }) { const { slug } = await params, p = products.find((x) => x.slug === slug); return { title: `${p.name} by Karthik Uppari`, description: p.say, alternates: { canonical: `/work/${slug}/` } }; }

export default async function Study({ params }) {
  const { slug } = await params, i = products.findIndex((p) => p.slug === slug), p = products[i], s = studies[slug]; if (!p) notFound(); const next = products[(i + 1) % products.length];
  return (
    <div className="home study"><a className="skip" href="#how">Skip to how it’s built</a>
      <header className="bar dark"><a className="me" href="/"><img src="/avatar.webp" width="64" height="64" alt="" />Karthik Uppari</a><nav aria-label="Main"><a href="/#work">Projects</a><a href="/#experience">Experience</a><a href="/#skills">Skills</a><a href="/#contact">Contact</a></nav><a className="pill" href="/assets/Karthik_Uppari_Resume.pdf">Résumé</a></header>
      <main>
        <section className="st-top"><h1>{s.line}</h1><p>{s.why}</p></section>
        <Poster p={p} study /><Live slug={slug} />
        <section className="st-how" id="how"><h2>How it’s built</h2><ol>{s.steps.map(([h, t]) => <li key={h}><h3>{h}</h3><p>{t}</p></li>)}</ol></section>
        <section className="st-ends"><div><h2>What it showed</h2><p>{s.found}</p></div><div><h2>What it can’t do</h2><p>{s.limit}</p></div></section>
        <p className="made">Built with {p.stack}. {p.was && `It used to be called ${p.was}, and the repo still is.`} {p.live && <a href={p.live}>Open it</a>} <a href={p.repo}>Read the code</a></p>
        <a className="st-next" href={`/work/${next.slug}/`}><img src={`/scenes/${next.scene}.webp`} width="1600" height="1000" alt="" loading="lazy" /><span>Next</span><b>{next.name}</b></a>
      </main></div>
  );
}
