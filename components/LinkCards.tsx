import type { CourseMeta, DirEntry, NoteMeta, YearMeta } from "@/lib/content";
import { countNotes, hrefFor, noteCountLabel } from "@/lib/content";
import { ExplorerGrid, type ExplorerItem } from "@/components/ExplorerGrid";
import { rewriteMarkdown } from "@/lib/markdown";

function noteItem(href: string, note: NoteMeta): ExplorerItem {
  return {
    id: href,
    href,
    kind: "note",
    title: note.title,
    preview: note.preview ? rewriteMarkdown(note.preview, note.dir) : "",
  };
}

function courseCountLabel(count: number) {
  return `${count} ${count === 1 ? "course" : "courses"}`;
}

export function YearCardGrid({ years }: { years: YearMeta[] }) {
  const items: ExplorerItem[] = years.map((year) => ({
    id: hrefFor(year.slug),
    href: hrefFor(year.slug),
    kind: "folder",
    title: year.label,
    detail: courseCountLabel(year.courses.length),
    muted: year.comingSoon,
  }));
  return <ExplorerGrid items={items} />;
}

export function CourseCardGrid({
  yearSlug,
  courses,
}: {
  yearSlug: string;
  courses: CourseMeta[];
}) {
  const items: ExplorerItem[] = courses.map((course) => {
    const href = hrefFor(yearSlug, course.folder);
    return {
      id: href,
      href,
      kind: "folder",
      title: course.comingSoon ? `${course.code} Coming Soon` : `${course.code} ${course.title}`,
      detail: course.comingSoon ? "Coming Soon" : noteCountLabel(countNotes(course.entries)),
      muted: course.comingSoon,
    };
  });
  return <ExplorerGrid items={items} />;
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
  const items: ExplorerItem[] = entries.map((entry) => {
    const href = hrefFor(yearSlug, courseFolder, ...segments, entry.slug);
    if (entry.kind === "note") return noteItem(href, entry);
    return {
      id: href,
      href,
      kind: "folder",
      title: entry.title,
      detail: noteCountLabel(countNotes(entry.entries)),
    };
  });
  return <ExplorerGrid items={items} />;
}
