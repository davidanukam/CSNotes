"use client";

import { useState } from "react";
import { HoverTip } from "@/components/HoverTip";
import { CopiedIcon, CopyIcon } from "@/components/ToolbarIcons";
import { Button } from "@/components/ui/button";

export function CopyMarkdownButton({ markdown }: { markdown: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <HoverTip label={copied ? "Copied" : "Copy markdown"}>
      <Button
        className="icon-btn copy-btn"
        type="button"
        variant="outline"
        size="icon"
        aria-label={copied ? "Copied" : "Copy markdown"}
        onClick={copy}
      >
        {copied ? <CopiedIcon /> : <CopyIcon />}
      </Button>
    </HoverTip>
  );
}
