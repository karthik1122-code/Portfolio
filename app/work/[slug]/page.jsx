import { notFound } from "next/navigation";
import { products, systems } from "../../products";
import { HANDLE, Mark, Product } from "../../parts";
import Film from "./film";
import { studies } from "../../studies";
import Build from "./build";
import Live from "./live";
import { Say, Big, Copy } from "./words";
import "../../live/worlds.css";
import "../../home.css";
import "./study.css";
import "./build.css";
import "./try.css";

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }) { const { slug } = await params, p = products.find((x) => x.slug === slug); const title = `${p.name} by Karthik Uppari`, images = [{ url: `/share/${slug}.png`, width: 1200, height: 630, alt: p.say }]; return { title, description: p.say, alternates: { canonical: `/work/${slug}/` }, openGraph: { title, description: p.say, url: `/work/${slug}/`, images }, twitter: { card: "summary_large_image", creator: "@" + HANDLE, title, description: p.say, images } }; }

export default async function Study({ params }) {
  const { slug } = await params, i = products.findIndex((p) => p.slug === slug), p = products[i], s = studies[slug]; if (!p) notFound(); const next = products[(i + 1) % products.length];
  return (
    <div className="home study" data-p={slug}><a className="skip" href="#how">Skip to how it’s built</a>
      <header className="bar"><a className="me" href="/"><img src="/avatar.webp" width="64" height="64" alt="" />Karthik Uppari</a><nav aria-label="Main"><a href="/#work">Projects</a><a href="/broke/">What broke</a><a href="/#experience">Experience</a><a href="/#skills">Skills</a><a href="/#contact">Contact</a></nav><a className="pill" href="/assets/Karthik_Uppari_Resume.pdf">Résumé</a></header>
      <main>
        <section className="st-top"><h1><span className="st-name"><Mark slug={slug} />{p.name}</span><Say slug={slug}>{s.line}</Say></h1><div><p>{s.why}</p><nav aria-label={p.name + " links"}>{p.live && <a href={p.live}>{systems.includes(slug) ? "See it run" : "Visit site"}</a>}<a href={p.repo}>Code</a></nav></div></section>
        <Build slug={slug} steps={s.steps} />
        <section className="st-ends"><h2>What it showed</h2><Big slug={slug}>{s.big}</Big><p>{s.found}</p><div><h2>What it can’t do</h2><p>{s.limit}</p></div>
          <div className="st-run"><h2>Check it yourself</h2><pre tabIndex={0} aria-label="Commands to run"><code>{`git clone ${p.repo}\ncd ${p.repo.split("/").pop()}\n${s.run}`}</code></pre><p>{s.see} If yours is different, <a href={`mailto:upparikarthik505@gmail.com?subject=${encodeURIComponent(p.name + " gave me a different result")}`}>tell me</a>.</p><Copy text={`git clone ${p.repo} && cd ${p.repo.split("/").pop()} && ${s.run}`} /></div>
          <p className="made">Built with {p.stack}, {p.when.includes(" to ") ? "from " + p.when : "in " + p.when}. {p.was && `It used to be called ${p.was}.`} <span>{p.live && <a href={p.live}>Open it</a>}<a href={p.repo}>Read the code</a></span></p></section>
        <section className="st-try" aria-label={"Try " + p.name}><h2>Now you try it</h2><Product p={p} /><Live slug={slug} /></section>
        <Film slug={slug} name={p.name} />
        <a className="st-next" data-p={next.slug} href={`/work/${next.slug}/`}><span>Next</span><b><Say slug={next.slug}>{next.name}</Say></b><img src={`/films/${next.slug}.webp`} width="1920" height="1080" alt="" loading="lazy" /></a>
      </main></div>
  );
}
