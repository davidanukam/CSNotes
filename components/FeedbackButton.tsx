"use client";

import { createContext, FormEvent, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { HoverTip } from "@/components/HoverTip";
import { FeedbackIcon } from "@/components/ToolbarIcons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

const KINDS = [
  { id: "add", label: "Something to add" },
  { id: "change", label: "Something to change" },
  { id: "improve", label: "Something to improve" },
] as const;

type KindId = (typeof KINDS)[number]["id"];

const FeedbackContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ open, setOpen }), [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
}

function useFeedback() {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error("Feedback controls need FeedbackProvider.");
  return value;
}

export function useFeedbackOpen() {
  return useFeedback().open;
}

export function useFeedbackClose() {
  const { setOpen } = useFeedback();
  return () => setOpen(false);
}

export function FeedbackButton() {
  const { open, setOpen } = useFeedback();

  return (
    <HoverTip label="Feedback">
      <Button
        className="icon-btn copy-btn feedback-btn"
        type="button"
        variant="outline"
        size="icon"
        aria-label="Feedback"
        aria-expanded={open}
        aria-controls="feedback-pane"
        onClick={() => setOpen(!open)}
      >
        <FeedbackIcon />
      </Button>
    </HoverTip>
  );
}

export function FeedbackForm() {
  const formId = useId();
  const messageId = useId();
  const replyId = useId();
  const companyId = useId();
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [kind, setKind] = useState<KindId>("add");
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setError("Write a short note before sending.");
      messageRef.current?.focus();
      return;
    }

    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          message: trimmed,
          replyTo: replyTo.trim(),
          company,
          page: window.location.href,
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error || "The note could not be sent. Try again in a moment.");
        return;
      }
      setSent(true);
      setMessage("");
      setReplyTo("");
    } catch {
      setError("The note could not be sent. Try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="feedback-pane-body" id="feedback-pane">
      <p className="feedback-lead">Say what you would like added, changed, or improved. The note is sent from this page.</p>
      <form id={formId} className="feedback-form" onSubmit={onSubmit}>
        <div className="feedback-kinds">
          <Label>What is this about?</Label>
          <RadioGroup value={kind} onValueChange={(value) => setKind(value as KindId)} className="feedback-kind-list">
            {KINDS.map((item) => (
              <Label key={item.id} className="feedback-kind">
                <RadioGroupItem value={item.id} />
                {item.label}
              </Label>
            ))}
          </RadioGroup>
        </div>
        <div className="feedback-field">
          <Label htmlFor={messageId}>Your note</Label>
          <Textarea
            ref={messageRef}
            id={messageId}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={5}
            required
          />
        </div>
        <div className="feedback-field">
          <Label htmlFor={replyId}>Your email, if you want a reply</Label>
          <Input
            id={replyId}
            type="email"
            value={replyTo}
            onChange={(event) => setReplyTo(event.target.value)}
            autoComplete="email"
          />
        </div>
        <div className="feedback-trap" hidden aria-hidden="true">
          <Label htmlFor={companyId}>Company</Label>
          <Input
            id={companyId}
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </div>
        {error ? <p className="feedback-error">{error}</p> : null}
        {sent ? <p className="feedback-sent">Thanks. Your note was sent.</p> : null}
      </form>
      <div className="feedback-actions">
        <Button className="copy-btn" type="submit" form={formId} variant="outline" disabled={sending || sent}>
          {sending ? "Sending…" : sent ? "Sent" : "Send"}
        </Button>
      </div>
    </div>
  );
}
