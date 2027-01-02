import type { CourseMeta, DirEntry, NoteMeta, YearMeta } from "@/lib/content";
import { countNotes, hrefFor, noteCountLabel } from "@/lib/content";
import { FolderIcon, PageIcon } from "@/components/KindIcon";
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

type FolderRow = {
  key: string;
  kind: "folder" | "note";
  title: string;
};

function courseCountLabel(count: number) {
  return `${count} ${count === 1 ? "course" : "courses"}`;
}

function entryRows(entries: DirEntry[]): FolderRow[] {
  return entries.map((entry) => ({
    key: `${entry.kind}:${entry.slug}`,
    kind: entry.kind,
    title: entry.title,
  }));
}

function FolderCard({
  href,
  title,
  tab,
  rows,
  code,
  muted,
}: {
  href: string;
  title: string;
  tab: string;
  rows: FolderRow[];
  code?: string;
  muted?: boolean;
}) {
  const overflow = rows.length > FOLDER_ROWS;
  const shown = overflow ? rows.slice(0, FOLDER_ROWS - 1) : rows;
  const hidden = rows.length - shown.length;

  return (
    <a href={href} className={`entry-card preview-card folder-card${muted ? " muted" : ""}`}>
      <span className="folder-card-tab">
        <FolderIcon />
        {tab}
      </span>
      <span className="folder-card-body">
        <span className="folder-card-list" aria-hidden="true">
          {shown.map((entry) => (
            <span key={entry.key} className="folder-card-row">
              {entry.kind === "folder" ? <FolderIcon /> : <PageIcon />}
              <span className="folder-card-row-title">{entry.title}</span>
            </span>
          ))}
          {hidden > 0 ? <span className="folder-card-more">+{hidden} more</span> : null}
        </span>
        <span className="preview-footer">
          <span className="folder-card-heading">
            {code ? <span className="entry-card-code">{code}</span> : null}
            <span className="entry-card-title">{title}</span>
          </span>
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
          <FolderCard
            href={hrefFor(year.slug)}
            title={year.label}
            tab={`Folder · ${courseCountLabel(year.courses.length)}`}
            rows={year.courses.map((course) => ({
              key: course.folder,
              kind: "folder",
              title: course.comingSoon ? `${course.code} · Coming Soon` : `${course.code} · ${course.title}`,
            }))}
            muted={year.comingSoon}
          />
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
          <FolderCard
            href={hrefFor(yearSlug, course.folder)}
            title={course.comingSoon ? "Coming Soon" : course.title}
            tab={course.comingSoon ? "Folder · Coming Soon" : `Folder · ${noteCountLabel(countNotes(course.entries))}`}
            rows={entryRows(course.entries)}
            code={course.code}
            muted={course.comingSoon}
          />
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
              <FolderCard
                href={href}
                title={entry.title}
                tab={`Folder · ${noteCountLabel(countNotes(entry.entries))}`}
                rows={entryRows(entry.entries)}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
