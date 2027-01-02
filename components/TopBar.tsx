import { getSearchIndex } from "@/lib/content";
import { BackButton } from "./BackButton";
import { CopyMarkdownButton } from "./CopyMarkdownButton";
import { ExplorerPath } from "./ExplorerPath";
import { FeedbackButton } from "./FeedbackButton";
import { OsToggle } from "./OsToggle";
import { SidebarToggle } from "./SidebarToggle";
import { SiteSearch } from "./SiteSearch";
import { ThemeToggle } from "./ThemeToggle";

export function TopBar({
  backHref,
  markdown,
}: {
  backHref?: string;
  markdown?: string;
}) {
  const entries = getSearchIndex();

  return (
    <header className="topbar">
      <div className="topbar-left">{backHref ? <BackButton href={backHref} /> : <span className="back-spacer" />}</div>
      <ExplorerPath />
      <div className="nav-pill">
        <SiteSearch entries={entries} />
      </div>
      <div className="topbar-right">
        <SidebarToggle />
        {markdown ? <CopyMarkdownButton markdown={markdown} /> : null}
        <FeedbackButton />
        <OsToggle />
        <ThemeToggle />
      </div>
    </header>
  );
}
