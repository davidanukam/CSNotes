import Link from "next/link";
import { ExplorerFrame } from "@/components/ExplorerFrame";

export default function NotFound() {
  return (
    <ExplorerFrame backHref="/" status="Page not found">
      <main className="shell">
        <h1 className="home-title">Page not found</h1>
        <p className="muted">
          That note does not exist yet. <Link href="/">Back to CSNotes</Link>
        </p>
      </main>
    </ExplorerFrame>
  );
}
