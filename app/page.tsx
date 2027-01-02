import { ExplorerFrame } from "@/components/ExplorerFrame";
import { YearCardGrid } from "@/components/LinkCards";
import { getYears } from "@/lib/content";

export default function HomePage() {
  const years = getYears().filter((year) => !year.comingSoon);

  return (
    <ExplorerFrame status={`${years.length} ${years.length === 1 ? "item" : "items"}`}>
      <main className="shell">
        <YearCardGrid years={years} />
      </main>
    </ExplorerFrame>
  );
}
