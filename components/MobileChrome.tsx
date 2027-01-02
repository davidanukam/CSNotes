"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ExplorerNav, type NavNode } from "@/components/ExplorerNav";
import { OnThisPage } from "@/components/OnThisPage";
import { FoldersIcon, TocIcon, ToTopIcon } from "@/components/ToolbarIcons";
import { Button } from "@/components/ui/button";
import type { Heading } from "@/lib/content";

type Sheet = "folders" | "toc" | null;

function pageScroller() {
  const note = document.querySelector(".note-scroll");
  if (note instanceof HTMLElement) return note;
  const content = document.querySelector(".os-content");
  return content instanceof HTMLElement ? content : null;
}

export function MobileChrome({ tree, headings }: { tree: NavNode[]; headings?: Heading[] }) {
  const pathname = usePathname() || "/";
  const [sheet, setSheet] = useState<Sheet>(null);
  const [showTop, setShowTop] = useState(false);
  const [fabsAway, setFabsAway] = useState(false);
  const [folderLabel, setFolderLabel] = useState("This PC");
  const hasToc = Boolean(headings && headings.length > 0);

  useEffect(() => {
    setSheet(null);
    setShowTop(false);
    setFabsAway(false);
  }, [pathname]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    function syncLabel() {
      setFolderLabel(root.dataset.os === "mac" ? "Favorites" : "This PC");
    }
    syncLabel();
    const observer = new MutationObserver(syncLabel);
    observer.observe(root, { attributes: true, attributeFilter: ["data-os"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const scroller = pageScroller();
    if (!scroller) return;
    const page = scroller;
    let idleTimer = 0;
    function armIdle() {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setFabsAway(true), 1400);
    }
    function onScroll() {
      setShowTop(page.scrollTop > 240);
      setFabsAway(false);
      armIdle();
    }
    setShowTop(page.scrollTop > 240);
    armIdle();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(idleTimer);
      scroller.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 861px)");
    function onChange() {
      if (media.matches) setSheet(null);
    }
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const body = document.querySelector(".os-body");
    body?.classList.toggle("has-mobile-sheet", sheet !== null);
    return () => body?.classList.remove("has-mobile-sheet");
  }, [sheet]);

  useEffect(() => {
    if (!sheet) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSheet(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  function scrollTop() {
    pageScroller()?.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mobile-chrome">
      <div className={`mobile-fabs${fabsAway ? " is-away" : ""}`} inert={fabsAway}>
        {hasToc ? (
          <Button
            className="icon-btn mobile-fab mobile-fab-panel"
            type="button"
            variant="outline"
            size="icon"
            aria-label="On this page"
            aria-expanded={sheet === "toc"}
            aria-controls="mobile-toc-sheet"
            onClick={() => setSheet((current) => (current === "toc" ? null : "toc"))}
          >
            <TocIcon />
          </Button>
        ) : null}
        <Button
          className="icon-btn mobile-fab mobile-fab-panel"
          type="button"
          variant="outline"
          size="icon"
          aria-label={folderLabel}
          aria-expanded={sheet === "folders"}
          aria-controls="mobile-folders-sheet"
          onClick={() => setSheet((current) => (current === "folders" ? null : "folders"))}
        >
          <FoldersIcon />
        </Button>
        {showTop ? (
          <Button
            className="icon-btn mobile-fab"
            type="button"
            variant="outline"
            size="icon"
            aria-label="Back to top"
            onClick={scrollTop}
          >
            <ToTopIcon />
          </Button>
        ) : null}
      </div>
      {sheet ? (
        <button className="mobile-sheet-backdrop" type="button" aria-label="Close panel" onClick={() => setSheet(null)} />
      ) : null}
      <section
        id="mobile-folders-sheet"
        className={`mobile-sheet${sheet === "folders" ? " is-open" : ""}`}
        aria-hidden={sheet !== "folders"}
        aria-label={folderLabel}
      >
        <div className="mobile-sheet-handle" aria-hidden="true" />
        <div className="mobile-sheet-head">
          <h2>
            <span className="nav-label-windows">This PC</span>
            <span className="nav-label-mac">Favorites</span>
          </h2>
          <Button
            className="icon-btn mobile-sheet-close"
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Close ${folderLabel}`}
            onClick={() => setSheet(null)}
          >
            ×
          </Button>
        </div>
        <ExplorerNav tree={tree} className="explorer-nav-sheet" onNavigate={() => setSheet(null)} />
      </section>
      {hasToc && headings ? (
        <section
          id="mobile-toc-sheet"
          className={`mobile-sheet${sheet === "toc" ? " is-open" : ""}`}
          aria-hidden={sheet !== "toc"}
          aria-label="On this page"
        >
          <div className="mobile-sheet-handle" aria-hidden="true" />
          <div className="mobile-sheet-head">
            <h2>On this page</h2>
            <Button
              className="icon-btn mobile-sheet-close"
              type="button"
              variant="outline"
              size="icon"
              aria-label="Close On this page"
              onClick={() => setSheet(null)}
            >
              ×
            </Button>
          </div>
          <div className="mobile-sheet-body">
            <OnThisPage headings={headings} onNavigate={() => setSheet(null)} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
