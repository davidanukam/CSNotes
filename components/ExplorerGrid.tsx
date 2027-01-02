"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExplorerFolderIcon, ExplorerNoteIcon } from "@/components/FileIcons";
import { NotePreview } from "@/components/NotePreview";

export type ExplorerItem = {
  id: string;
  href: string;
  kind: "folder" | "note";
  title: string;
  detail?: string;
  muted?: boolean;
  preview?: string;
};

const PREVIEW_W = 280;
const PREVIEW_H = 220;

function clampPreview(x: number, y: number) {
  const left = Math.min(x + 18, window.innerWidth - PREVIEW_W - 12);
  const top = Math.min(y + 18, window.innerHeight - PREVIEW_H - 12);
  return { left: Math.max(12, left), top: Math.max(12, top) };
}

export function ExplorerGrid({ items }: { items: ExplorerItem[] }) {
  const router = useRouter();
  const gridRef = useRef<HTMLUListElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ item: ExplorerItem; left: number; top: number } | null>(null);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (gridRef.current?.contains(target)) return;
      setSelected(null);
      setPreview(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function openItem(href: string) {
    setPreview(null);
    router.push(href);
  }

  function columnCount() {
    const grid = gridRef.current;
    if (!grid) return 1;
    return Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length);
  }

  function moveSelection(delta: number) {
    if (items.length === 0) return;
    const index = Math.max(0, items.findIndex((item) => item.id === selected));
    const next = Math.min(items.length - 1, Math.max(0, (selected ? index : 0) + delta));
    setSelected(items[next]?.id ?? null);
    gridRef.current?.querySelector<HTMLElement>(`[data-id="${items[next]?.id}"]`)?.focus();
  }

  return (
    <>
      <ul
        ref={gridRef}
        className="file-grid"
        role="listbox"
        aria-label="Folders and notes"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            moveSelection(1);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            moveSelection(-1);
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            moveSelection(columnCount());
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            moveSelection(-columnCount());
          } else if (event.key === "Enter" || event.key === " ") {
            const item = items.find((entry) => entry.id === selected);
            if (!item) return;
            event.preventDefault();
            openItem(item.href);
          } else if (event.key === "Escape") {
            setSelected(null);
            setPreview(null);
          }
        }}
      >
        {items.map((item) => (
          <li key={item.id} role="presentation">
            <a
              href={item.href}
              data-id={item.id}
              role="option"
              aria-selected={selected === item.id}
              className={`file-item${selected === item.id ? " is-selected" : ""}${item.muted ? " is-muted" : ""}`}
              draggable={false}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                if (window.matchMedia("(pointer: coarse)").matches && selected === item.id) {
                  openItem(item.href);
                  return;
                }
                setSelected(item.id);
              }}
              onDoubleClick={(event) => {
                event.preventDefault();
                openItem(item.href);
              }}
              onMouseEnter={(event) => {
                if (item.kind !== "note" || !item.preview) return;
                setPreview({ item, ...clampPreview(event.clientX, event.clientY) });
              }}
              onMouseMove={(event) => {
                if (item.kind !== "note" || !item.preview) return;
                setPreview({ item, ...clampPreview(event.clientX, event.clientY) });
              }}
              onMouseLeave={() => setPreview(null)}
            >
              {item.kind === "folder" ? <ExplorerFolderIcon /> : <ExplorerNoteIcon />}
              <span className="file-name">{item.title}</span>
              {item.detail ? <span className="file-detail">{item.detail}</span> : null}
            </a>
          </li>
        ))}
      </ul>
      {preview
        ? createPortal(
            <div
              className="note-hover-preview"
              style={{ left: preview.left, top: preview.top }}
              aria-hidden="true"
            >
              <div className="note-hover-preview-title">{preview.item.title}</div>
              <NotePreview markdown={preview.item.preview ?? ""} />
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
