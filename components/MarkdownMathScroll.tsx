"use client";

import { useEffect } from "react";

const SCROLL_CLASS = "md-math-scroll";

function blockOf(node: HTMLElement): HTMLElement | null {
  let parent = node.parentElement;
  while (parent && getComputedStyle(parent).display.startsWith("inline")) parent = parent.parentElement;
  return parent;
}

/** Gives inline formula segments that are wider than their line a scrollbar. */
export function MarkdownMathScroll({ content }: { content: string }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".note-layout .markdown");
    if (!root) return;

    const segments = [...root.querySelectorAll<HTMLElement>(".katex-html > .base")].filter(
      (segment) => !segment.closest(".katex-display, table"),
    );
    if (segments.length === 0) return;

    let lastWidth = -1;
    let active = true;

    function update() {
      if (!root || !active) return;
      lastWidth = root.clientWidth;
      for (const segment of segments) segment.classList.remove(SCROLL_CLASS);

      const available = new Map<HTMLElement, number>();
      const wide = segments.filter((segment) => {
        const block = blockOf(segment);
        if (!block) return false;
        let width = available.get(block);
        if (width === undefined) {
          const style = getComputedStyle(block);
          width = block.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          available.set(block, width);
        }
        return segment.getBoundingClientRect().width > width + 0.5;
      });
      for (const segment of wide) segment.classList.add(SCROLL_CLASS);
    }

    update();
    document.fonts?.ready.then(update);
    const observer = new ResizeObserver(() => {
      if (root.clientWidth !== lastWidth) update();
    });
    observer.observe(root);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [content]);

  return null;
}
