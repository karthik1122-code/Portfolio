import Script from "next/script";
import "@fontsource/anton/latin.css";
import "@fontsource-variable/archivo/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import "./edition.css";
export const metadata = {
  icons: { icon: "/ku.svg" },
  title: "Karthik Uppari — AI & systems engineering",
  description:
    "Retrieval, model evaluation and reliable agent tools. Interactive engineering studies by Karthik Uppari, Hyderabad.",
  openGraph: { images: ["https://karthikuppari.vercel.app/og.png"] },
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/cues.css" />
      </head>
      <body>
        {children}
        <Script src="/cues.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
