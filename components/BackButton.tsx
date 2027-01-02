"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function BackButton({ href }: { href: string }) {
  return (
    <Button className="back-btn" variant="outline" asChild>
      <Link href={href} aria-label="Back">
        <span aria-hidden="true">←</span>
        <span className="back-label">Back</span>
      </Link>
    </Button>
  );
}
