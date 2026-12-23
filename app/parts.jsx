import { PIECES } from "./live/pieces";
import { marks } from "./marks";
export const EMAIL = "upparikarthik505@gmail.com", CV = "/assets/Karthik_Uppari_Resume.pdf";
export const Mark = ({ slug }) => <svg className="mark" viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: marks[slug] }} />;
const Roll = ({ children }) => <span className="roll" data-t={children}><span>{children}</span></span>;
/** One project on the ring: a slab of its colour with a close-up of the product, which plays when it faces you. */
export const Slab = ({ p }) => (
  <article className="prod" id={p.slug} aria-label={p.name} data-p={p.slug}>
    <a className="slab" href={"/work/" + p.slug + "/"} aria-label={"Open " + p.name} draggable="false"><i className="bed" /><span className="tilt" aria-hidden="true"><span className="piece"><span className="pc" dangerouslySetInnerHTML={{ __html: PIECES[p.slug].html }} /></span></span></a>
    <header><h2><Mark slug={p.slug} />{p.name}</h2><p>{p.say}</p><nav aria-label={p.name + " links"}><a href={"/work/" + p.slug + "/"}><Roll>Watch and try</Roll></a>{p.live && <a href={p.live}><Roll>Visit site</Roll></a>}<a href={p.repo}><Roll>Code</Roll></a></nav></header></article>
);
/** The product itself, running. */
export const Product = ({ p }) => <div className={`stage ${p.tone} ${p.slug}`} id="try"><div className="demo" data-live={p.slug}><p className="load">Starting {p.name}</p></div></div>;
