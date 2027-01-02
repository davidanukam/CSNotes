import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Script from "next/script";
import { FaviconSync } from "@/components/FaviconSync";
import "katex/dist/katex.min.css";
import "./globals.css";

const description = "All Notes to help you ACE Computer Science at Western University";

const appearanceBoot = `(function(){try{var root=document.documentElement;function cookie(name){var match=document.cookie.match(new RegExp("(?:^|; )"+name+"=([^;]*)"));return match?decodeURIComponent(match[1]):"";}function save(key,value){localStorage.setItem(key,value);document.cookie=key+"="+value+"; path=/; max-age=31536000; SameSite=Lax";}var os=localStorage.getItem("os");if(os!=="windows"&&os!=="mac")os=cookie("os");if(os!=="windows"&&os!=="mac")os=/Mac|iPhone|iPad|iPod/.test(navigator.userAgent)?"mac":"windows";var theme=localStorage.getItem("theme");if(theme!=="light"&&theme!=="dark")theme=cookie("theme");if(theme!=="light"&&theme!=="dark")theme=root.getAttribute("data-theme")==="light"?"light":"dark";save("os",os);save("theme",theme);root.setAttribute("data-os",os);root.setAttribute("data-theme",theme);var icon=theme==="light"?"/CSNotesLogo.png":"/favicon-dark.png";document.querySelectorAll('link[rel="icon"]').forEach(function(link){link.href=icon;});if(localStorage.getItem("sidebar")==="collapsed")root.setAttribute("data-sidebar","collapsed");}catch(e){}})();`;

function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

function osFromUserAgent(userAgent: string) {
  return /Mac|iPhone|iPad|iPod/.test(userAgent) ? "mac" : "windows";
}

export async function generateMetadata(): Promise<Metadata> {
  const theme = (await cookies()).get("theme")?.value;
  const icon = theme === "light" ? "/CSNotesLogo.png" : "/favicon-dark.png";
  return {
    metadataBase: new URL(siteUrl()),
    applicationName: "CSNotes",
    title: {
      default: `CSNotes - ${description}`,
      template: "%s · CSNotes",
    },
    description,
    icons: {
      icon: [{ url: icon, type: "image/png" }],
      apple: "/CSNotesLogo.png",
    },
    openGraph: {
      type: "website",
      siteName: "CSNotes",
      title: "CSNotes",
      description,
      images: [{ url: "/CSNotesLogo.png", alt: "CSNotes" }],
    },
    twitter: {
      card: "summary",
      title: "CSNotes",
      description,
      images: ["/CSNotesLogo.png"],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const theme = cookieStore.get("theme")?.value;
  const os = cookieStore.get("os")?.value;
  const dataTheme = theme === "light" ? "light" : "dark";
  const dataOs = os === "mac" || os === "windows" ? os : osFromUserAgent(headerStore.get("user-agent") ?? "");

  return (
    <html lang="en" data-theme={dataTheme} data-os={dataOs} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Script id="appearance-boot" strategy="beforeInteractive">
          {appearanceBoot}
        </Script>
        <FaviconSync />
        {children}
      </body>
    </html>
  );
}
