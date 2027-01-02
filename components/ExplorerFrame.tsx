import Link from "next/link";
import { getYears, hrefFor, type DirEntry, type Heading } from "@/lib/content";
import { ExplorerNav, type NavNode } from "@/components/ExplorerNav";
import { FeedbackProvider } from "@/components/FeedbackButton";
import { FeedbackSlot } from "@/components/FeedbackSlot";
import { MobileChrome } from "@/components/MobileChrome";
import { TopBar } from "@/components/TopBar";

function folderNodes(yearSlug: string, courseFolder: string, segments: string[], entries: DirEntry[]): NavNode[] {
  return entries.flatMap((entry) => {
    if (entry.kind !== "folder") return [];
    const next = [...segments, entry.slug];
    return [
      {
        href: hrefFor(yearSlug, courseFolder, ...next),
        label: entry.title,
        children: folderNodes(yearSlug, courseFolder, next, entry.entries),
      },
    ];
  });
}

function navTree(): NavNode[] {
  return getYears()
    .filter((year) => !year.comingSoon)
    .map((year) => ({
      href: `/${year.slug}`,
      label: year.label,
      children: year.courses
        .filter((course) => !course.comingSoon)
        .map((course) => ({
          href: hrefFor(year.slug, course.folder),
          label: course.code,
          title: `${course.code} ${course.title}`,
          children: folderNodes(year.slug, course.folder, [], course.entries),
        })),
    }));
}

export function ExplorerFrame({
  backHref,
  markdown,
  headings,
  status,
  children,
}: {
  backHref?: string;
  markdown?: string;
  headings?: Heading[];
  status?: string;
  children: React.ReactNode;
}) {
  return (
    <FeedbackProvider>
      <div className="os-desktop">
        <div className="os-window">
          <div className="os-titlebar">
            <div className="os-traffic" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <Link className="os-title-link" href="/" aria-label="CSNotes home">
              <img className="os-title-icon" src="/CSNotesLogo.png" alt="" width={16} height={16} />
              <span className="os-title">CSNotes</span>
            </Link>
            <div className="os-caption" aria-hidden="true">
              <span className="os-caption-min">
                <svg viewBox="0 0 12 12">
                  <path d="M2 6h8" />
                </svg>
              </span>
              <span className="os-caption-max">
                <svg viewBox="0 0 12 12">
                  <rect x="2.5" y="2.5" width="7" height="7" />
                </svg>
              </span>
              <span className="os-caption-close">
                <svg viewBox="0 0 12 12">
                  <path d="M3 3l6 6M9 3L3 9" />
                </svg>
              </span>
            </div>
          </div>
          <TopBar backHref={backHref} markdown={markdown} />
          <div className="os-body">
            <ExplorerNav tree={navTree()} />
            <div className="os-content">{children}</div>
            <FeedbackSlot />
            <MobileChrome tree={navTree()} headings={headings} />
          </div>
          <div className="os-status">{status ?? "CSNotes"}</div>
        </div>
      </div>
    </FeedbackProvider>
  );
}
