"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ExplorerFolderIcon } from "@/components/FileIcons";

export type NavNode = {
  href: string;
  label: string;
  title?: string;
  children?: NavNode[];
};

function pathActive(pathname: string, href: string) {
  if (href === "/") return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavBranch({
  node,
  depth,
  pathname,
  onNavigate,
}: {
  node: NavNode;
  depth: number;
  pathname: string;
  onNavigate?: () => void;
}) {
  const children = node.children ?? [];
  const current = pathname === node.href;
  const inPath = pathActive(pathname, node.href);
  const [open, setOpen] = useState(inPath);

  useEffect(() => {
    if (inPath) setOpen(true);
  }, [inPath]);

  return (
    <div className="explorer-nav-branch">
      <div className={`explorer-nav-row${current ? " is-current" : ""}`} style={{ paddingLeft: `${0.2 + depth * 0.85}rem` }}>
        {children.length > 0 ? (
          <button
            className="explorer-nav-twist"
            type="button"
            aria-expanded={open}
            aria-label={open ? `Collapse ${node.label}` : `Expand ${node.label}`}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "▾" : "▸"}
          </button>
        ) : (
          <span className="explorer-nav-twist-spacer" />
        )}
        <Link
          className="explorer-nav-item"
          href={node.href}
          title={node.title ?? node.label}
          onClick={() => {
            if (children.length > 0) setOpen(true);
            onNavigate?.();
          }}
        >
          <ExplorerFolderIcon />
          <span>{node.label}</span>
        </Link>
      </div>
      {open
        ? children.map((child) => (
            <NavBranch key={child.href} node={child} depth={depth + 1} pathname={pathname} onNavigate={onNavigate} />
          ))
        : null}
    </div>
  );
}

export function ExplorerNav({
  tree,
  className,
  onNavigate,
}: {
  tree: NavNode[];
  className?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname() || "/";

  return (
    <nav
      id={className ? undefined : "explorer-sidebar"}
      className={className ? `explorer-nav ${className}` : "explorer-nav"}
      aria-label="Folders"
    >
      <p className="explorer-nav-label">
        <span className="nav-label-windows">This PC</span>
        <span className="nav-label-mac">Favorites</span>
      </p>
      <NavBranch
        node={{ href: "/", label: "CSNotes", children: tree }}
        depth={0}
        pathname={pathname}
        onNavigate={onNavigate}
      />
    </nav>
  );
}
