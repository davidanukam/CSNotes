import { getYears } from "@/lib/content";
import { ExplorerNav } from "@/components/ExplorerNav";
import { TopBar } from "@/components/TopBar";

export function ExplorerFrame({
  backHref,
  markdown,
  status,
  children,
}: {
  backHref?: string;
  markdown?: string;
  status?: string;
  children: React.ReactNode;
}) {
  const years = getYears()
    .filter((year) => !year.comingSoon)
    .map((year) => ({ slug: year.slug, label: year.label }));

  return (
    <div className="os-desktop">
      <div className="os-window">
        <div className="os-titlebar">
          <div className="os-traffic" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <img className="os-title-icon" src="/CSNotesLogo.png" alt="" width={16} height={16} />
          <span className="os-title">CSNotes</span>
          <div className="os-caption" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
        <TopBar backHref={backHref} markdown={markdown} />
        <div className="os-body">
          <ExplorerNav years={years} />
          <div className="os-content">{children}</div>
        </div>
        <div className="os-status">{status ?? "CSNotes"}</div>
      </div>
    </div>
  );
}
