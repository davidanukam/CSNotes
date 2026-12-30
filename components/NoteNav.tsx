import type { NoteLink, NoteNeighbors } from "@/lib/content";
import { FolderIcon } from "@/components/KindIcon";

type Direction = "previous" | "next";

function Arrow({ direction }: { direction: Direction }) {
  return (
    <svg
      className="note-nav-arrow"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === "previous" ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
    </svg>
  );
}

function NoteNavLink({
  direction,
  link,
  compact,
}: {
  direction: Direction;
  link?: NoteLink;
  compact: boolean;
}) {
  const label = direction === "previous" ? "Previous" : "Next";
  const className = `note-nav-link is-${direction}`;

  if (!link) {
    return (
      <span className={`${className} is-disabled`} aria-disabled="true">
        <Arrow direction={direction} />
        <span className="note-nav-text">
          <span className="note-nav-label">{label}</span>
          <span className="note-nav-title">
            {direction === "previous" ? "Start of course" : "End of course"}
          </span>
        </span>
      </span>
    );
  }

  return (
    <a
      className={className}
      href={link.href}
      rel={direction === "previous" ? "prev" : "next"}
      title={compact ? (link.folder ? `${link.title} (${link.folder})` : link.title) : undefined}
    >
      <Arrow direction={direction} />
      <span className="note-nav-text">
        <span className="note-nav-label">{label}</span>
        <span className="note-nav-title">{link.title}</span>
        {link.folder ? (
          <span className="note-nav-folder">
            <FolderIcon />
            <span className="sr-only">in </span>
            <span className="note-nav-folder-name">{link.folder}</span>
          </span>
        ) : null}
      </span>
    </a>
  );
}

export function NoteNav({
  neighbors,
  placement,
}: {
  neighbors: NoteNeighbors;
  placement: "top" | "bottom";
}) {
  const { previous, next, position, total } = neighbors;
  if (!previous && !next) return null;
  const compact = placement === "top";

  return (
    <nav
      className={`note-nav note-nav-${placement}`}
      aria-label={compact ? "Previous and next notes" : "Previous and next notes, end of page"}
    >
      <NoteNavLink direction="previous" link={previous} compact={compact} />
      <span className="note-nav-count">
        <span aria-hidden="true">
          {position} / {total}
        </span>
        <span className="sr-only">
          Note {position} of {total}
        </span>
      </span>
      <NoteNavLink direction="next" link={next} compact={compact} />
    </nav>
  );
}
