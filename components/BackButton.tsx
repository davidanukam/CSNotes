"use client";

import Link from "next/link";
import { HoverTip } from "@/components/HoverTip";
import { BackIcon } from "@/components/ToolbarIcons";
import { Button } from "@/components/ui/button";

export function BackButton({ href }: { href: string }) {
  return (
    <HoverTip label="Back">
      <Button className="icon-btn back-btn" variant="outline" size="icon" asChild>
        <Link href={href} aria-label="Back">
          <BackIcon />
        </Link>
      </Button>
    </HoverTip>
  );
}
