import Script from "next/script";
import "./fonts.css";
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
        {/* Only the two faces that render above the fold, latin subset.
            Preloading more would compete with them for the first connections. */}
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/fonts/instrument-serif-latin-400-normal.woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/fonts/archivo-latin-wght-normal.woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/cues.css" />
      </head>
      <body>
        {children}
        <Script src="/cues.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
