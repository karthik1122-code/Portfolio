import { Foot, Top } from "./parts";
import "./index.css";
import "./work/[slug]/study.css";
export const metadata = { title: "Page not found | Karthik Uppari" };
export default function NotFound() { return <div className="site study" id="top"><Top /><main><section className="lead"><h1>There’s nothing at this address.</h1><p className="go"><a className="b" href="/">Go to the home page</a></p></section></main><Foot /></div>; }
