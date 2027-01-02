"use client";

import { useEffect } from "react";

export function faviconHref(theme: string | null) {
  return theme === "light" ? "/CSNotesLogo.png" : "/favicon-dark.png";
}

export function syncFavicon() {
  const href = faviconHref(document.documentElement.getAttribute("data-theme"));
  const links = document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]');
  if (links.length === 0) {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    link.href = href;
    document.head.appendChild(link);
    return;
  }
  links.forEach((node) => {
    if (node instanceof HTMLLinkElement && node.getAttribute("href") !== href) node.href = href;
  });
}

export function FaviconSync() {
  useEffect(() => {
    syncFavicon();
    const observer = new MutationObserver(syncFavicon);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);
  return null;
}
