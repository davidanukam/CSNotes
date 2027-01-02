"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExplorerFolderIcon } from "@/components/FileIcons";

export function ExplorerNav({
  years,
}: {
  years: { slug: string; label: string }[];
}) {
  const pathname = usePathname() || "/";

  return (
    <nav className="explorer-nav" aria-label="Folders">
      <p className="explorer-nav-label">
        <span className="nav-label-windows">This PC</span>
        <span className="nav-label-mac">Favorites</span>
      </p>
      <Link className={`explorer-nav-item${pathname === "/" ? " is-current" : ""}`} href="/">
        <ExplorerFolderIcon />
        CSNotes
      </Link>
      {years.map((year) => {
        const href = `/${year.slug}`;
        const current = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link key={year.slug} className={`explorer-nav-item${current ? " is-current" : ""}`} href={href}>
            <ExplorerFolderIcon />
            {year.label}
          </Link>
        );
      })}
    </nav>
  );
}
