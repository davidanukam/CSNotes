"use client";

import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

const FEEDBACK_EMAIL = "davidanukam72@gmail.com";

const KINDS = [
  { id: "add", label: "Something to add" },
  { id: "change", label: "Something to change" },
  { id: "improve", label: "Something to improve" },
] as const;

type KindId = (typeof KINDS)[number]["id"];

export function FeedbackButton() {
  const titleId = useId();
  const formId = useId();
  const messageId = useId();
  const replyId = useId();
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<KindId>("add");
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;

    messageRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function close() {
    setOpen(false);
    setError("");
    setSent(false);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setError("Write a short note before sending.");
      messageRef.current?.focus();
      return;
    }

    const kindLabel = KINDS.find((item) => item.id === kind)?.label ?? "Feedback";
    const page = typeof window !== "undefined" ? window.location.href : "";
    const reply = replyTo.trim();
    const body = [
      trimmed,
      "",
      `Page: ${page}`,
      reply ? `Reply to: ${reply}` : "Reply to: not given",
    ].join("\n");

    const href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(`CSNotes feedback: ${kindLabel}`)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setError("");
    setSent(true);
  }

  return (
    <>
      <button
        className="copy-btn feedback-btn"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        Feedback
      </button>
      {open
        ? createPortal(
            <div className="feedback-backdrop" onClick={close}>
              <div
                className="feedback-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onClick={(event) => event.stopPropagation()}
              >
                <div className="feedback-head">
                  <h2 id={titleId}>Send feedback</h2>
                  <button className="icon-btn feedback-close" type="button" onClick={close} aria-label="Close feedback">
                    Close
                  </button>
                </div>
                <p className="feedback-lead">
                  Say what you would like added, changed, or improved. Sending opens your email app.
                </p>
                <form id={formId} className="feedback-form" onSubmit={onSubmit}>
                  <fieldset className="feedback-kinds">
                    <legend>What is this about?</legend>
                    {KINDS.map((item) => (
                      <label key={item.id}>
                        <input
                          type="radio"
                          name="feedback-kind"
                          value={item.id}
                          checked={kind === item.id}
                          onChange={() => setKind(item.id)}
                        />
                        {item.label}
                      </label>
                    ))}
                  </fieldset>
                  <label className="feedback-field" htmlFor={messageId}>
                    Your note
                    <textarea
                      ref={messageRef}
                      id={messageId}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      rows={4}
                      required
                    />
                  </label>
                  <label className="feedback-field" htmlFor={replyId}>
                    Your email, if you want a reply
                    <input
                      id={replyId}
                      type="email"
                      value={replyTo}
                      onChange={(event) => setReplyTo(event.target.value)}
                      autoComplete="email"
                    />
                  </label>
                  {error ? <p className="feedback-error">{error}</p> : null}
                  {sent ? (
                    <p className="feedback-sent">
                      If your email app did not open, write to {FEEDBACK_EMAIL}.
                    </p>
                  ) : null}
                </form>
                <div className="feedback-actions">
                  <button className="copy-btn" type="submit" form={formId}>
                    Send by email
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
