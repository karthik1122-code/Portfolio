import "./fonts.css";
import "./base.css";
const title = "Karthik Uppari, AI and systems engineer", description = "I build AI products and test them until the numbers hold up. Seven of them run live on this page.";
export const metadata = {
  metadataBase: new URL("https://karthikuppari.vercel.app"), title, description, icons: { icon: "/ku.svg" },
  openGraph: { title, description, url: "/", images: ["/og.png"] }, twitter: { card: "summary_large_image" },
};
export const viewport = { themeColor: "#07080c" };
export default function Layout({ children }) {
  return (
    <html lang="en"><head>
      <link rel="preload" as="font" type="font/woff2" href="/fonts/mona-sans-latin-standard-normal.woff2" crossOrigin="anonymous" />
    </head><body>{children}</body></html>
  );
}
