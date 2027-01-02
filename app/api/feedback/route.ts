import { NextResponse } from "next/server";
import { Resend } from "resend";

const FEEDBACK_TO = process.env.FEEDBACK_TO?.trim() || "davidanukam72@gmail.com";
const RESEND_FROM = process.env.RESEND_FROM?.trim() || "CSNotes <onboarding@resend.dev>";

const KINDS = {
  add: "Something to add",
  change: "Something to change",
  improve: "Something to improve",
} as const;

type KindId = keyof typeof KINDS;

const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "local";
}

function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "Feedback is not set up yet. Try again later." },
      { status: 503 },
    );
  }

  if (tooMany(clientIp(request))) {
    return NextResponse.json(
      { error: "Too many notes were sent from here. Try again in a few minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "That note could not be read." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "That note could not be read." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  if (asString(payload.company).trim()) {
    return NextResponse.json({ ok: true });
  }

  const kind = asString(payload.kind) as KindId;
  const message = asString(payload.message).trim();
  const replyTo = asString(payload.replyTo).trim();
  const page = asString(payload.page).trim().slice(0, 500);

  if (!(kind in KINDS)) {
    return NextResponse.json({ error: "Choose what the note is about." }, { status: 400 });
  }
  if (!message) {
    return NextResponse.json({ error: "Write a short note before sending." }, { status: 400 });
  }
  if (message.length > 4000) {
    return NextResponse.json({ error: "That note is too long to send." }, { status: 400 });
  }
  if (replyTo && !EMAIL_PATTERN.test(replyTo)) {
    return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: RESEND_FROM,
    to: [FEEDBACK_TO],
    replyTo: replyTo || undefined,
    subject: `CSNotes feedback: ${KINDS[kind]}`,
    text: [message, "", `Page: ${page || "not given"}`, replyTo ? `Reply to: ${replyTo}` : "Reply to: not given"].join(
      "\n",
    ),
  });

  if (error) {
    return NextResponse.json(
      { error: "The note could not be sent. Try again in a moment." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
