import Theme from "./theme";
export const EMAIL = "upparikarthik505@gmail.com", CV = "/assets/Karthik_Uppari_Resume.pdf", GITHUB = "https://github.com/karthik1122-code", LINKEDIN = "https://linkedin.com/in/karthik-uppari-4005a7373", HANDLE = "karthik_uppari", X = "https://x.com/" + HANDLE;
const out = { target: "_blank", rel: "noreferrer" };
/** The bar at the top of every page. */
export const Top = () => <header className="top"><a className="me" href="/"><img src="/avatar.webp" width="64" height="64" alt="" />Karthik Uppari</a><nav aria-label="Main"><a href="/#work">Projects</a><a href="/#open">Open source</a><a href="/#experience">Experience</a><a href="/#skills">Skills</a><a href="/broke/">What broke</a></nav><a className="cv" href={CV}>Résumé</a><Theme /></header>;
export const Foot = () => <footer className="foot"><span>Karthik Uppari, Hyderabad</span><nav aria-label="Links"><a href={GITHUB} {...out}>GitHub</a><a href={LINKEDIN} {...out}>LinkedIn</a><a href={X} {...out}>X</a><a href="#top">Back to the top</a></nav></footer>;
/** How a project works inside, what was measured, and the command that checks it. */
export const Spec = ({ name, of, run, see }) => <figure className="spec"><ol aria-label={`How ${name} works inside`}>{of.flow.map((f) => <li key={f}>{f}</li>)}</ol>
  <table>{of.head && <thead><tr>{of.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>}<tbody>{of.rows.map(([k, ...v]) => <tr key={k}><th scope="row">{k}</th>{v.map((x) => <td key={x} colSpan={of.head && v.length === 1 ? 2 : 1}>{x}</td>)}</tr>)}</tbody></table>
  <pre tabIndex={0} aria-label={`The command that tests ${name}`}><code>{run.map((c) => <span key={c}>{c}</span>)}</code></pre><figcaption>{see}</figcaption></figure>;
