import { marks } from "./marks";
export const EMAIL = "upparikarthik505@gmail.com", CV = "/assets/Karthik_Uppari_Resume.pdf", GITHUB = "https://github.com/karthik1122-code", LINKEDIN = "https://linkedin.com/in/karthik-uppari-4005a7373", HANDLE = "karthik_uppari", X = "https://x.com/" + HANDLE;
export const Mark = ({ slug }) => <svg className="mark" viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: marks[slug] }} />;
const Roll = ({ children }) => <span className="roll" data-t={children}><span>{children}</span></span>;
/** One project on the ring: a screen that plays its film when it faces you. */
export const Slab = ({ p }) => (
  <article className="prod" id={p.slug} aria-label={p.name} data-p={p.slug}>
    <a className="slab" href={"/work/" + p.slug + "/"} aria-label={"Open " + p.name} draggable="false"><video src={`/films/small/${p.slug}.mp4`} poster={`/films/small/${p.slug}.webp`} width="960" height="540" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} /></a>
    <header><h2><Mark slug={p.slug} />{p.name}</h2><p>{p.say}</p><nav aria-label={p.name + " links"}><a href={"/work/" + p.slug + "/"}><Roll>Watch and try</Roll></a>{p.live && <a href={p.live}><Roll>Visit site</Roll></a>}<a href={p.repo}><Roll>Code</Roll></a></nav></header></article>
);
/** The product itself, running. */
export const Product = ({ p }) => <div className={`stage ${p.tone} ${p.slug}`} id="try"><div className="demo" data-live={p.slug}><p className="load">Starting {p.name}</p></div></div>;
