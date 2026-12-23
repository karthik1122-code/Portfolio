import "./fonts.css";
import "./base.css";
const title = "Karthik Uppari, AI and systems engineer", description = "I build AI products and test them until the numbers hold up. Watch each one work, then try it yourself.";
export const metadata = {
  metadataBase: new URL("https://karthikuppari.vercel.app"), title, description, icons: { icon: "/ku.svg" },
  openGraph: { title, description, url: "/", images: ["/og.png"] }, twitter: { card: "summary_large_image" },
};
export const viewport = { themeColor: "#f1f1ee" };
export default function Layout({ children }) {
  return (
    <html lang="en"><head>
      <link rel="preload" as="font" type="font/woff2" href="/fonts/mona-sans-latin-standard-normal.woff2" crossOrigin="anonymous" />
    </head><body>{children}</body></html>
  );
}
