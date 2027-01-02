"use client";

import { FeedbackForm, useFeedbackClose } from "@/components/FeedbackButton";

export function FeedbackPane({ open }: { open: boolean }) {
  const close = useFeedbackClose();
  if (!open) return null;

  return (
    <aside className="feedback-pane" aria-label="Feedback">
      <div className="feedback-pane-head">
        <h2>Feedback</h2>
        <button className="feedback-pane-close" type="button" onClick={close}>
          Close
        </button>
      </div>
      <FeedbackForm />
    </aside>
  );
}
