"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function labelFor(segment: string) {
  const decoded = decodeURIComponent(segment);
  if (/^Year\d$/i.test(decoded)) return decoded.replace(/^Year/i, "Year ");
  return decoded;
}

export function ExplorerPath() {
  const pathname = usePathname() || "/";
  const parts = pathname.split("/").filter(Boolean);
  const crumbs = [{ href: "/", label: "CSNotes" }];
  let href = "";
  for (const part of parts) {
    href += `/${part}`;
    crumbs.push({ href, label: labelFor(part) });
  }

  return (
    <nav className="explorer-path" aria-label="Current folder">
      {crumbs.map((crumb, index) => (
        <span key={crumb.href} className="explorer-crumb">
          {index > 0 ? <span className="explorer-crumb-sep" aria-hidden="true" /> : null}
          {index === crumbs.length - 1 ? (
            <span className="explorer-crumb-current">{crumb.label}</span>
          ) : (
            <Link href={crumb.href}>{crumb.label}</Link>
          )}
        </span>
      ))}
    </nav>
  );
}
