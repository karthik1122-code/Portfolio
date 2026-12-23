import { marks } from "./marks";
export const EMAIL = "upparikarthik505@gmail.com", CV = "/assets/Karthik_Uppari_Resume.pdf";
export const Mark = ({ slug }) => <svg className="mark" viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: marks[slug] }} />;
const Roll = ({ children }) => <span className="roll" data-t={children}><span>{children}</span></span>;
export const Poster = ({ p, study = false }) => (
  <article className="prod" id={p.slug} aria-label={p.name}><div className="in">
    <header><h2>{p.name}</h2><p>{p.say}</p><nav aria-label={p.name + " links"}>{!study && <a href={"/work/" + p.slug + "/"}><Roll>How it’s built</Roll></a>}{p.live && <a href={p.live}><Roll>Open it</Roll></a>}<a href={p.repo}><Roll>Code</Roll></a></nav></header>
    <div className={"stage " + (p.win.startsWith("open") ? p.win : "")}>{!p.win.startsWith("open") && <img src={`/scenes/${p.scene}.webp`} width="1600" height="1000" alt="" loading="lazy" />}<div className={"win " + p.win}><div className="demo" data-live={p.slug}><p className="load">Starting {p.name}</p></div></div></div></div></article>
);
