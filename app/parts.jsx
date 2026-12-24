import { marks } from "./marks";
export const EMAIL = "upparikarthik505@gmail.com", CV = "/assets/Karthik_Uppari_Resume.pdf", GITHUB = "https://github.com/karthik1122-code", LINKEDIN = "https://linkedin.com/in/karthik-uppari-4005a7373", HANDLE = "karthik_uppari", X = "https://x.com/" + HANDLE;
export const Mark = ({ slug }) => <svg className="mark" viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: marks[slug] }} />;
const Roll = ({ children }) => <span className="roll" data-t={children}><span>{children}</span></span>;
/** One project on the ring: a screen that plays its film when it faces you. */
export const Slab = ({ p }) => (
  <article className="prod" id={p.slug} aria-label={p.name} data-p={p.slug}>
    <a className="slab" href={"/work/" + p.slug + "/"} aria-label={"Open " + p.name} draggable="false"><video src={`/films/small/${p.slug}.mp4`} poster={`/films/small/${p.slug}.webp`} width="960" height="540" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} /></a>
    <header><h2><Mark slug={p.slug} />{p.name}</h2><p>{p.say}</p><nav aria-label={p.name + " links"}><a href={"/work/" + p.slug + "/"}><Roll>Watch and try</Roll></a>{p.live && <a href={p.live}><Roll>Visit site</Roll></a>}<a href={p.repo}><Roll>Code</Roll></a><span className="when">{p.when}</span></nav></header></article>
);
/** Where to find me. Stays on screen while you read. */
const FIND = [
  ["GitHub", GITHUB, <path key="g" transform="translate(2 2) scale(1.25)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />],
  ["LinkedIn", LINKEDIN, <path key="l" d="M5.3 3.2a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3.5 8.9h3.6v11.6H3.5V8.9Zm5.9 0h3.4v1.6h.1c.5-.9 1.7-1.9 3.4-1.9 3.7 0 4.3 2.4 4.3 5.5v6.4H17v-5.7c0-1.4 0-3.1-1.9-3.1s-2.2 1.5-2.2 3v5.8H9.4V8.9Z" />],
  ["X", X, <path key="x" d="M17.7 3.2h3.2l-7 8 8.2 9.6h-6.4l-5-6.1-5.7 6.1H1.7l7.5-8.5L1.3 3.2h6.6l4.5 5.6 5.3-5.6Zm-1.1 15.7h1.8L7 5H5.1l11.5 13.9Z" />],
  ["Email", "mailto:" + EMAIL, <path key="e" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" d="M3 5.5h18v13H3zM3.4 6l8.6 7 8.6-7" />],
];
export const Find = () => <nav className="find" aria-label="Find me">{FIND.map(([name, to, icon]) => <a key={/** @type {string} */ (name)} href={/** @type {string} */ (to)}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{icon}</svg><span>{name}</span></a>)}</nav>;
/** The product itself, running. */
export const Product = ({ p }) => <div className={`stage ${p.tone} ${p.slug}`} id="try"><div className="demo" data-live={p.slug}><p className="load">Starting {p.name}</p></div></div>;
