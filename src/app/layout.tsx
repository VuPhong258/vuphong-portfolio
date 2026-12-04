import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Inter, Outfit } from "next/font/google";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { LOCALE_STORAGE_KEY, dictionaries } from "@/i18n/dictionaries";
import { getSiteUrl } from "@/data/site";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

// Only needed when the visitor switches to Vietnamese, so it is not preloaded.
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
  display: "swap",
  preload: false,
});

const { meta } = dictionaries.en;

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: meta.title,
  description: meta.description,
  authors: [{ name: "Tran Nguyen Vu Phong" }],
  keywords: [
    "Tran Nguyen Vu Phong",
    "Software Developer",
    "Frontend Developer",
    "Full-Stack Developer",
    "React",
    "Next.js",
    "TypeScript",
    "Ho Chi Minh City",
    "portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: meta.title,
    description: meta.description,
    siteName: "Tran Nguyen Vu Phong",
    locale: "en_US",
    alternateLocale: ["vi_VN"],
  },
  twitter: {
    card: "summary_large_image",
    title: meta.title,
    description: meta.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#030305",
  colorScheme: "dark",
};

// Runs before first paint: marks JS as available (for scroll reveals) and
// applies the stored language to <html lang> so the right font is used at once.
const bootScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var l=localStorage.getItem('${LOCALE_STORAGE_KEY}');if(l==='vi'||l==='en'){d.lang=l;}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} ${beVietnam.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
