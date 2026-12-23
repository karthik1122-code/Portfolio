import "./home.css";
export const metadata = { title: "Page not found | Karthik Uppari" };
export default function NotFound() { return <main className="home"><section className="hero" style={{ position: "relative" }}><img className="print" style={{ objectFit: "cover" }} src="/scenes/whole.webp" width="1600" height="1000" alt="" /><h1>There’s nothing at this address.</h1><p className="intro"><a href="/">Go to the home page</a></p></section></main>; }
