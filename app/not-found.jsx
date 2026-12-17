import Link from "next/link";
import s from "./NotFound.module.css";

export const metadata = {
  title: "Not in this edition — Karthik Uppari",
  description: "That page does not exist on this site.",
};

export default function NotFound() {
  return (
    <main className={s.sheet}>
      <p className={s.ref}>
        <span>Error 404</span>
        <span>karthikuppari.vercel.app</span>
      </p>
      <div className={s.body}>
        <h1 className={s.line}>
          Not in <i>this</i> edition
        </h1>
        <p className={s.note}>
          The address you followed does not point at anything here. It may have
          been a typo, or a link to something that has since moved.
        </p>
        <ul className={s.ways}>
          <li>
            <Link href="/">The work</Link>
          </li>
          <li>
            <Link href="/labs/evalkit">evalkit</Link>
          </li>
          <li>
            <Link href="/labs/tinygpt">TinyGPT</Link>
          </li>
        </ul>
      </div>
      <p className={s.foot}>Karthik Uppari — AI &amp; systems engineering</p>
    </main>
  );
}
