"use client";

import { useFeedbackOpen } from "@/components/FeedbackButton";
import { FeedbackPane } from "@/components/FeedbackPane";

export function FeedbackSlot() {
  const open = useFeedbackOpen();
  return <FeedbackPane open={open} />;
}
