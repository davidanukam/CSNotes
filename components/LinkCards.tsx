import type { CourseMeta, DirEntry, FolderMeta, NoteMeta, YearMeta } from "@/lib/content";
import { countNotes, hrefFor, noteCountLabel } from "@/lib/content";
import { EntryKindIcon, FolderIcon, PageIcon } from "@/components/KindIcon";
import { NotePreview } from "@/components/NotePreview";
import { rewriteMarkdown } from "@/lib/markdown";

const FOLDER_ROWS = 5;

function NoteCard({ href, note }: { href: string; note: NoteMeta }) {
  const preview = note.preview ? rewriteMarkdown(note.preview, note.dir) : "";
  return (
    <a href={href} className="entry-card preview-card">
      <span className="preview-body">
        <span className="preview-front">
          <NotePreview markdown={preview} />
        </span>
      </span>
      <span className="preview-footer">
        <span className="preview-kind">
          <PageIcon />
          Note
        </span>
        <span className="entry-card-title">{note.title}</span>
      </span>
    </a>
  );
}

function FolderCard({ href, folder }: { href: string; folder: FolderMeta }) {
  const overflow = folder.entries.length > FOLDER_ROWS;
  const shown = overflow ? folder.entries.slice(0, FOLDER_ROWS - 1) : folder.entries;
  const hidden = folder.entries.length - shown.length;

  return (
    <a href={href} className="entry-card preview-card folder-card">
      <span className="folder-card-tab">
        <FolderIcon />
        Folder · {noteCountLabel(countNotes(folder.entries))}
      </span>
      <span className="folder-card-body">
        <span className="folder-card-list" aria-hidden="true">
          {shown.map((entry) => (
            <span key={`${entry.kind}:${entry.slug}`} className="folder-card-row">
              {entry.kind === "folder" ? <FolderIcon /> : <PageIcon />}
              <span className="folder-card-row-title">{entry.title}</span>
            </span>
          ))}
          {hidden > 0 ? <span className="folder-card-more">+{hidden} more</span> : null}
        </span>
        <span className="preview-footer">
          <span className="entry-card-title">{folder.title}</span>
          <span className="folder-card-open" aria-hidden="true">
            →
          </span>
        </span>
      </span>
    </a>
  );
}

export function YearCardGrid({ years }: { years: YearMeta[] }) {
  return (
    <ul className="card-grid">
      {years.map((year) => (
        <li key={year.slug}>
          <a
            href={hrefFor(year.slug)}
            className={`entry-card year-card${year.comingSoon ? " muted" : ""}`}
          >
            <EntryKindIcon kind="folder" />
            <span className="entry-card-title">{year.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function CourseCardGrid({
  yearSlug,
  courses,
}: {
  yearSlug: string;
  courses: CourseMeta[];
}) {
  return (
    <ul className="card-grid">
      {courses.map((course) => (
        <li key={course.folder}>
          <a
            href={hrefFor(yearSlug, course.folder)}
            className={`entry-card${course.comingSoon ? " muted" : ""}`}
          >
            <EntryKindIcon kind="folder" />
            <span className="entry-card-code">{course.code}</span>
            <span className="entry-card-title">
              {course.comingSoon ? "Coming Soon" : course.title}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function EntryCardGrid({
  yearSlug,
  courseFolder,
  segments,
  entries,
}: {
  yearSlug: string;
  courseFolder: string;
  segments: string[];
  entries: DirEntry[];
}) {
  return (
    <ul className="card-grid">
      {entries.map((entry) => {
        const href = hrefFor(yearSlug, courseFolder, ...segments, entry.slug);
        return (
          <li key={`${entry.kind}:${entry.slug}`}>
            {entry.kind === "note" ? (
              <NoteCard href={href} note={entry} />
            ) : (
              <FolderCard href={href} folder={entry} />
            )}
          </li>
        );
      })}
    </ul>
  );
}
