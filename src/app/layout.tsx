import type { Metadata } from "next";
import { Geist_Mono, Instrument_Serif, Inter } from "next/font/google";
import { site } from "@/data/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
});
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// swap for the real domain once it's live
const url = "https://akbaralfatih.com";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  description: site.blurb,
  keywords: [
    "Akbar Maulana Alfatih",
    "Software Engineer",
    "Mobile Software Engineer",
    "Mobile Developer",
    "Flutter Developer",
    "React Native Developer",
    "Kotlin",
    "Swift",
    "Jakarta",
  ],
  authors: [{ name: site.name, url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url,
    siteName: site.name,
    title: `${site.name} — ${site.role}`,
    description: site.blurb,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description: site.blurb,
  },
  robots: { index: true, follow: true },
};

const themeScript = `(function(){try{var s=localStorage.getItem("theme");document.documentElement.classList.toggle("dark",s!=="light")}catch(e){document.documentElement.classList.add("dark")}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${instrument.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
