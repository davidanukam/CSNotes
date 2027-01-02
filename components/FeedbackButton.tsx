"use client";

import { FormEvent, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

export function FeedbackButton() {
  const formId = useId();
  const messageId = useId();
  const replyId = useId();
  const companyId = useId();
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<KindId>("add");
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  function resetForm() {
    setKind("add");
    setMessage("");
    setReplyTo("");
    setCompany("");
    setError("");
    setSent(false);
    setSending(false);
  }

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
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) resetForm();
      }}
    >
      <Button
        className="copy-btn feedback-btn"
        type="button"
        variant="outline"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        Feedback
      </Button>
      <DialogContent
        className="feedback-dialog"
        showCloseButton={false}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          messageRef.current?.focus();
        }}
      >
        <DialogHeader className="feedback-head">
          <DialogTitle>Send feedback</DialogTitle>
          <Button
            className="icon-btn feedback-close"
            type="button"
            variant="outline"
            onClick={() => {
              setOpen(false);
              resetForm();
            }}
          >
            Close
          </Button>
        </DialogHeader>
        <DialogDescription className="feedback-lead">
          Say what you would like added, changed, or improved. The note is sent from this page.
        </DialogDescription>
        <form id={formId} className="feedback-form" onSubmit={onSubmit}>
          <div className="feedback-kinds">
            <Label>What is this about?</Label>
            <RadioGroup
              value={kind}
              onValueChange={(value) => setKind(value as KindId)}
              className="feedback-kind-list"
            >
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
              rows={4}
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
      </DialogContent>
    </Dialog>
  );
}
