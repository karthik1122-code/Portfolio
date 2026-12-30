import "./fonts.css";
import "./base.css";
import { early } from "./early";
import { GITHUB, HANDLE, LINKEDIN, X } from "./parts";
const title = "Karthik Uppari, AI and systems engineer", description = "I build AI products and test them until the numbers hold up. See how each one works, what I measured, and what broke.";
export const metadata = {
  metadataBase: new URL("https://karthikuppari.vercel.app"), title, description, icons: { icon: [{ url: "/k.svg?v=3", type: "image/svg+xml" }, { url: "/icon.png?v=3", sizes: "96x96", type: "image/png" }], apple: "/apple.png" },
  openGraph: { title, description, url: "/", images: ["/og.png"] }, twitter: { card: "summary_large_image", creator: "@" + HANDLE },
};
const me = { "@context": "https://schema.org", "@type": "Person", name: "Karthik Uppari", url: "https://karthikuppari.vercel.app/", image: "https://karthikuppari.vercel.app/avatar.png", jobTitle: "AI and systems engineer", affiliation: { "@type": "CollegeOrUniversity", name: "NIAT" }, address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" }, sameAs: [GITHUB, LINKEDIN, X] };
export const viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#fdfdfc" }, { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" }] };
export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: early }} />
      <link rel="preload" as="font" type="font/woff2" href="/fonts/geist-latin-wght-normal.woff2" crossOrigin="anonymous" />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(me) }} />
    </head><body>{children}</body></html>
  );
}
