"use client";

import { useEffect, useState, type MouseEvent } from "react";
import type { Heading } from "@/lib/content";

function noteScroller() {
  const scroller = document.querySelector(".note-scroll");
  return scroller instanceof HTMLElement ? scroller : null;
}

function scrollToHeading(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const scroller = noteScroller();
  if (!scroller) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 12;
  scroller.scrollTo({ top, behavior: "smooth" });
}

export function OnThisPage({
  headings,
  onNavigate,
}: {
  headings: Heading[];
  onNavigate?: () => void;
}) {
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    if (headings.length === 0) return;
    const scroller = noteScroller();

    function headingNodes() {
      return headings.flatMap((heading) => {
        const el = document.getElementById(heading.id);
        return el ? [{ id: heading.id, el }] : [];
      });
    }

    function computeActive() {
      const items = headingNodes();
      if (items.length === 0) return;
      const root = noteScroller();
      const rootTop = root ? root.getBoundingClientRect().top : 0;
      const rootBottom = root ? root.getBoundingClientRect().bottom : window.innerHeight;
      const last = items[items.length - 1];
      const scrolledToEnd = root
        ? root.scrollTop + root.clientHeight >= root.scrollHeight - 24
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
      const lastBox = last.el.getBoundingClientRect();
      const lastVisible = lastBox.top < rootBottom && lastBox.bottom > rootTop;

      if (scrolledToEnd && lastVisible) {
        setActiveId(last.id);
        return;
      }

      let current = items[0].id;
      for (const item of items) {
        if (item.el.getBoundingClientRect().top <= rootTop + 28) current = item.id;
      }
      setActiveId(current);
    }

    computeActive();
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener("scroll", computeActive, { passive: true });
    window.addEventListener("hashchange", computeActive);
    window.addEventListener("resize", computeActive);
    if (window.location.hash) scrollToHeading(decodeURIComponent(window.location.hash.slice(1)));
    return () => {
      target.removeEventListener("scroll", computeActive);
      window.removeEventListener("hashchange", computeActive);
      window.removeEventListener("resize", computeActive);
    };
  }, [headings]);

  if (headings.length === 0) return null;

  function onHeadingClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const hash = `#${id}`;
    if (window.location.hash !== hash) history.pushState(null, "", hash);
    scrollToHeading(id);
    onNavigate?.();
  }

  return (
    <nav className="toc" aria-label="On this page">
      <h2>On this page</h2>
      <ol>
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              className={`depth-${heading.depth}${activeId === heading.id ? " active" : ""}`}
              href={`#${heading.id}`}
              onClick={(event) => onHeadingClick(event, heading.id)}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
