import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import type { SearchEntry } from "@/lib/search";

const SKIP = new Set(["assets"]);
const HIDDEN_MD = new Set(["readme.md", "order.md"]);
const YEAR_SLUGS = ["Year1", "Year2", "Year3", "Year4"] as const;
type YearSlug = (typeof YEAR_SLUGS)[number];

export type Heading = {
  depth: number;
  text: string;
  id: string;
};

export type NoteMeta = {
  kind: "note";
  title: string;
  slug: string;
  fileName: string;
  /** Directory URL used to resolve images in `preview`, such as `/Year3/3350`. */
  dir: string;
  /** Opening of the note, used as the card thumbnail. */
  preview: string;
};

export type FolderMeta = {
  kind: "folder";
  title: string;
  slug: string;
  entries: DirEntry[];
};

export type DirEntry = NoteMeta | FolderMeta;

export type CourseMeta = {
  year: string;
  folder: string;
  code: string;
  title: string;
  entries: DirEntry[];
  comingSoon: boolean;
};

export type YearMeta = {
  slug: string;
  label: string;
  comingSoon: boolean;
  courses: CourseMeta[];
};

function yearRoot(slug: YearSlug): string {
  switch (slug) {
    case "Year1":
      return join(process.cwd(), "Year1");
    case "Year2":
      return join(process.cwd(), "Year2");
    case "Year3":
      return join(process.cwd(), "Year3");
    case "Year4":
      return join(process.cwd(), "Year4");
  }
}

function matchYearSlug(value: string): YearSlug | undefined {
  const decoded = decodeParam(value);
  return YEAR_SLUGS.find((slug) => sameName(slug, decoded));
}

function yearFolders(): YearSlug[] {
  return YEAR_SLUGS.filter((slug) => {
    const dir = yearRoot(slug);
    return existsSync(dir) && statSync(dir).isDirectory();
  });
}

function parseCourseTitle(markdown: string, fallbackCode: string): { code: string; title: string } {
  const heading =
    markdown
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => /^#\s+/.test(line))
      ?.replace(/^#\s+/, "")
      .trim() ?? fallbackCode;
  const split = heading.match(/^(\d+)\s*[-–—]\s*(.+)$/);
  if (split) return { code: split[1], title: split[2].trim() };
  return { code: fallbackCode, title: heading };
}

function fileSlug(fileName: string): string {
  return fileName.replace(/\.md$/i, "");
}

function readOptionalFile(dir: string, fileName: string): string {
  const exact = join(dir, fileName);
  if (existsSync(exact)) return readFileSync(exact, "utf8");
  const match = readdirSync(dir).find((name) => name.toLowerCase() === fileName.toLowerCase());
  return match ? readFileSync(join(dir, match), "utf8") : "";
}

function parseOrderList(markdown: string): string[] {
  const names: string[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const match = line.match(/^\s*\d+[.)]\s+(.+?)\s*$/);
    if (!match) continue;
    let name = match[1].trim();
    const link = name.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const rawTarget = link[2].trim().split(/[?#]/)[0] ?? "";
      let target = rawTarget;
      try {
        target = decodeURIComponent(rawTarget);
      } catch {
        target = rawTarget;
      }
      const base = target.replace(/\\/g, "/").split("/").filter(Boolean).pop() ?? "";
      name = fileSlug(base) || link[1].trim();
    } else {
      name = name.replace(/^`+|`+$/g, "").trim();
      name = fileSlug(name);
    }
    if (name) names.push(name);
  }
  return names;
}

function readOrder(dir: string): string[] {
  return parseOrderList(readOptionalFile(dir, "ORDER.md"));
}

function orderNames(entry: DirEntry): string[] {
  if (entry.kind === "folder") return [entry.slug, entry.title];
  return [entry.slug, entry.fileName, fileSlug(entry.fileName), entry.title];
}

function applyOrder(entries: DirEntry[], order: string[]): DirEntry[] {
  if (order.length === 0) {
    return [...entries].sort((a, b) => a.slug.localeCompare(b.slug, undefined, { numeric: true }));
  }

  const remaining = [...entries];
  const ordered: DirEntry[] = [];
  for (const name of order) {
    const want = fileSlug(name).toLowerCase();
    const index = remaining.findIndex((entry) =>
      orderNames(entry).some((value) => value.toLowerCase() === want),
    );
    if (index < 0) continue;
    ordered.push(remaining.splice(index, 1)[0]);
  }

  remaining.sort((a, b) => a.slug.localeCompare(b.slug, undefined, { numeric: true }));
  return [...ordered, ...remaining];
}

function noteRelPath(raw: string): string | undefined {
  const trimmed = raw.trim().split(/[?#]/)[0]?.replace(/\\/g, "/") ?? "";
  if (!trimmed || /^(https?:|mailto:|data:)/i.test(trimmed) || trimmed.startsWith("/")) return undefined;
  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    decoded = trimmed;
  }
  decoded = decoded.replace(/^\.\//, "");
  if (!decoded || decoded.split("/").includes("..") || !decoded.toLowerCase().endsWith(".md")) return undefined;
  return decoded.replace(/\.md$/i, "");
}

function parseNoteLinks(markdown: string): Array<{ title: string; relPath: string }> {
  const notes: Array<{ title: string; relPath: string }> = [];
  const re = /\[([^\]]+)\]\(([^)]+\.md)\)/gi;
  for (const match of markdown.matchAll(re)) {
    const relPath = noteRelPath(match[2]);
    if (!relPath) continue;
    notes.push({ title: match[1].trim(), relPath });
  }
  return notes;
}

function childTitles(titles: Map<string, string>, folderName: string): Map<string, string> {
  const prefix = `${folderName.toLowerCase()}/`;
  const next = new Map<string, string>();
  for (const [key, title] of titles) {
    if (key.startsWith(prefix)) next.set(key.slice(prefix.length), title);
  }
  return next;
}

function containsNote(entries: DirEntry[]): boolean {
  return entries.some((entry) => entry.kind === "note" || containsNote(entry.entries));
}

/** Number of notes inside `entries`, including notes in nested folders. */
export function countNotes(entries: DirEntry[]): number {
  return entries.reduce((total, entry) => total + (entry.kind === "note" ? 1 : countNotes(entry.entries)), 0);
}

export function noteCountLabel(count: number): string {
  return `${count} ${count === 1 ? "note" : "notes"}`;
}

function noteSnippet(markdown: string): string {
  const lines = markdown.replace(/^\uFEFF/, "").split(/\r?\n/);
  const kept: string[] = [];
  let fence = false;
  let math = false;
  let chars = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) fence = !fence;
    else if (!fence && trimmed === "$$") math = !math;
    kept.push(line);
    chars += line.length + 1;
    if (!fence && !math && chars >= 720) break;
  }
  if (fence) kept.push("```");
  if (math) kept.push("$$");
  return kept.join("\n").trim();
}

function readEntries(dir: string, inherited: Map<string, string>, relDir: string): DirEntry[] {
  const readmePath = join(dir, "README.md");
  const readme = existsSync(readmePath) ? readFileSync(readmePath, "utf8") : "";
  const titles = new Map(inherited);
  const listed: string[] = [];
  for (const link of parseNoteLinks(readme)) {
    const key = link.relPath.toLowerCase();
    titles.set(key, link.title);
    if (!key.includes("/")) listed.push(key);
  }

  const fileBySlug = new Map<string, string>();
  const folderNames: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".")) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (SKIP.has(name)) continue;
      folderNames.push(name);
      continue;
    }
    if (name.toLowerCase().endsWith(".md") && !HIDDEN_MD.has(name.toLowerCase())) {
      fileBySlug.set(fileSlug(name).toLowerCase(), name);
    }
  }

  const notes: NoteMeta[] = [];
  const seen = new Set<string>();
  const take = (key: string) => {
    const fileName = fileBySlug.get(key);
    if (!fileName || seen.has(key)) return;
    seen.add(key);
    const slug = fileSlug(fileName);
    const raw = readFileSync(join(dir, fileName), "utf8");
    notes.push({
      kind: "note",
      title: titles.get(key) ?? slug,
      slug,
      fileName,
      dir: relDir,
      preview: noteSnippet(raw),
    });
  };

  for (const key of listed) take(key);
  for (const key of inherited.keys()) {
    if (!key.includes("/")) take(key);
  }
  for (const fileName of [...fileBySlug.values()].sort((a, b) => a.localeCompare(b))) {
    take(fileSlug(fileName).toLowerCase());
  }

  const folders: FolderMeta[] = [];
  for (const name of folderNames.sort((a, b) => a.localeCompare(b))) {
    const entries = readEntries(join(dir, name), childTitles(titles, name), `${relDir}/${name}`);
    if (!containsNote(entries)) continue;
    folders.push({ kind: "folder", title: name, slug: name, entries });
  }

  return applyOrder([...folders, ...notes], readOrder(dir));
}

export const getYears = cache(function getYears(): YearMeta[] {
  return yearFolders().map((slug) => {
    const yearDir = yearRoot(slug);
    const courses: CourseMeta[] = [];

    for (const entry of readdirSync(yearDir)) {
      if (SKIP.has(entry) || entry.startsWith(".")) continue;
      const courseDir = join(yearDir, entry);
      if (!statSync(courseDir).isDirectory()) continue;
      if (!/^\d+$/.test(entry)) continue;

      const readmePath = join(courseDir, "README.md");
      const readme = existsSync(readmePath) ? readFileSync(readmePath, "utf8") : "";
      const { code, title } = readme
        ? parseCourseTitle(readme, entry)
        : { code: entry, title: "Coming Soon" };
      const entries = readEntries(courseDir, new Map(), `/${slug}/${entry}`);
      const hasNotes = containsNote(entries);

      courses.push({
        year: slug,
        folder: entry,
        code,
        title: !hasNotes && !readme ? "Coming Soon" : title,
        entries,
        comingSoon: !hasNotes,
      });
    }

    const courseOrder = readOrder(yearDir);
    if (courseOrder.length > 0) {
      const remaining = [...courses];
      const ordered: CourseMeta[] = [];
      for (const name of courseOrder) {
        const want = fileSlug(name).toLowerCase();
        const index = remaining.findIndex(
          (course) =>
            course.folder.toLowerCase() === want ||
            course.code.toLowerCase() === want ||
            course.title.toLowerCase() === want,
        );
        if (index < 0) continue;
        ordered.push(remaining.splice(index, 1)[0]);
      }
      remaining.sort((a, b) => a.folder.localeCompare(b.folder, undefined, { numeric: true }));
      courses.splice(0, courses.length, ...ordered, ...remaining);
    } else {
      courses.sort((a, b) => a.folder.localeCompare(b.folder, undefined, { numeric: true }));
    }

    return {
      slug,
      label: slug.replace(/Year(\d+)/i, "Year $1"),
      comingSoon: courses.length === 0,
      courses,
    };
  });
});

export const getSearchIndex = cache(function getSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [
    {
      kind: "folder",
      href: "/",
      path: "/",
      label: "CSNotes",
      names: ["/", "CSNotes"],
      context: "",
    },
  ];

  for (const year of getYears()) {
    entries.push({
      kind: "folder",
      href: hrefFor(year.slug),
      path: `/${year.slug}`,
      label: year.label,
      names: [year.slug, year.label],
      context: "",
    });

    for (const course of year.courses) {
      const coursePath = `/${year.slug}/${course.folder}`;
      entries.push({
        kind: "folder",
        href: hrefFor(year.slug, course.folder),
        path: coursePath,
        label: course.title,
        names: [course.folder, course.code, course.title],
        context: `${year.slug} ${year.label}`,
      });

      addSearchTree(
        course.entries,
        [year.slug, course.folder],
        [year.slug, course.folder],
        `${year.slug} ${year.label} ${course.folder} ${course.code}`,
        entries,
      );
    }
  }

  return entries;
});

export function decodeParam(value: string): string {
  let current = value.replace(/\+/g, " ");
  for (let i = 0; i < 4; i++) {
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next;
    } catch {
      break;
    }
  }
  return current.trim();
}

function sameName(a: string, b: string): boolean {
  return decodeParam(a).toLowerCase() === decodeParam(b).toLowerCase();
}

export function getYear(slug: string): YearMeta | undefined {
  const decoded = decodeParam(slug);
  return getYears().find((year) => sameName(year.slug, decoded));
}

export function getCourse(yearSlug: string, courseCode: string): CourseMeta | undefined {
  const year = getYear(yearSlug);
  const decoded = decodeParam(courseCode);
  return year?.courses.find(
    (course) => sameName(course.code, decoded) || sameName(course.folder, decoded),
  );
}

export type CourseLocation =
  | {
      kind: "folder";
      course: CourseMeta;
      title: string;
      entries: DirEntry[];
      parentHref: string;
      segments: string[];
    }
  | {
      kind: "note";
      course: CourseMeta;
      meta: NoteMeta;
      markdown: string;
      relDir: string;
      parentHref: string;
    };

function addSearchTree(
  items: DirEntry[],
  hrefParts: string[],
  pathParts: string[],
  context: string,
  out: SearchEntry[],
) {
  for (const item of items) {
    const nextHref = [...hrefParts, item.slug];
    const nextPath = [...pathParts, item.title];
    const path = `/${nextPath.join("/")}`;
    if (item.kind === "folder") {
      out.push({
        kind: "folder",
        href: hrefFor(...nextHref),
        path,
        label: "",
        names: [item.title],
        context,
      });
      addSearchTree(item.entries, nextHref, nextPath, `${context} ${item.title}`, out);
      continue;
    }
    out.push({
      kind: "page",
      href: hrefFor(...nextHref),
      path,
      label: "",
      names: [item.title],
      context,
    });
  }
}

export function resolveCourseEntry(
  yearSlug: string,
  courseCode: string,
  segments: string[],
): CourseLocation | undefined {
  const course = getCourse(yearSlug, courseCode);
  const year = matchYearSlug(yearSlug);
  if (!course || !year || segments.length === 0) return undefined;

  let items = course.entries;
  const folderSlugs: string[] = [];

  for (let index = 0; index < segments.length; index++) {
    const want = segments[index];
    const entry = items.find(
      (item) => sameName(item.slug, want) || (item.kind === "note" && sameName(item.fileName, want)),
    );
    if (!entry) return undefined;

    const parentHref = hrefFor(year, course.folder, ...folderSlugs);
    if (entry.kind === "folder") {
      if (index === segments.length - 1) {
        return {
          kind: "folder",
          course,
          title: entry.title,
          entries: entry.entries,
          parentHref,
          segments: [...folderSlugs, entry.slug],
        };
      }
      folderSlugs.push(entry.slug);
      items = entry.entries;
      continue;
    }

    if (index !== segments.length - 1) return undefined;
    const filePath = join(yearRoot(year), course.folder, ...folderSlugs, entry.fileName);
    if (!existsSync(filePath)) return undefined;
    return {
      kind: "note",
      course,
      meta: entry,
      markdown: readFileSync(filePath, "utf8"),
      relDir: `/${[year, course.folder, ...folderSlugs].join("/")}`,
      parentHref,
    };
  }

  return undefined;
}

export type NoteLink = {
  title: string;
  href: string;
  /** Name of the folder (or course) holding the note, set only when it differs from the current one. */
  folder?: string;
};

export type NoteNeighbors = {
  previous?: NoteLink;
  next?: NoteLink;
  /** 1-based position of the current note in the course. */
  position: number;
  total: number;
};

type SequenceItem = { note: NoteMeta; folders: FolderMeta[] };

function flattenNotes(entries: DirEntry[], folders: FolderMeta[], out: SequenceItem[]) {
  for (const entry of entries) {
    if (entry.kind === "note") out.push({ note: entry, folders });
    else flattenNotes(entry.entries, [...folders, entry], out);
  }
}

/** Previous and next notes in course reading order, continuing through nested folders. */
export function getNoteNeighbors(course: CourseMeta, note: NoteMeta): NoteNeighbors {
  const sequence: SequenceItem[] = [];
  flattenNotes(course.entries, [], sequence);
  const index = sequence.findIndex((item) => item.note.dir === note.dir && item.note.slug === note.slug);
  if (index < 0) return { position: 0, total: sequence.length };

  const toLink = (item: SequenceItem | undefined): NoteLink | undefined => {
    if (!item) return undefined;
    const parent = item.folders[item.folders.length - 1];
    return {
      title: item.note.title,
      href: hrefFor(course.year, course.folder, ...item.folders.map((folder) => folder.slug), item.note.slug),
      folder:
        item.note.dir === note.dir ? undefined : (parent?.title ?? `${course.code} main notes`),
    };
  };

  return {
    previous: toLink(sequence[index - 1]),
    next: toLink(sequence[index + 1]),
    position: index + 1,
    total: sequence.length,
  };
}

export function hrefFor(...parts: string[]): string {
  return "/" + parts.map((part) => encodeURIComponent(decodeParam(part))).join("/");
}
