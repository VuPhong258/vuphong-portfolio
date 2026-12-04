import { Resend } from "resend";
import { contactSchema } from "@/lib/contactSchema";

const DEFAULT_FROM = "Portfolio Contact <onboarding@resend.dev>";

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status });
}

const MAX_BODY_BYTES = 16 * 1024;

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return json({ ok: false, error: "unsupported_media_type" }, 415);
  }

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) {
    return json({ ok: false, error: "payload_too_large" }, 413);
  }

  let payload: unknown;
  try {
    // Read as text so a missing/forged content-length still can't exceed the cap.
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json({ ok: false, error: "payload_too_large" }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))];
    return json({ ok: false, error: "validation", fields }, 400);
  }

  const { name, email, message, website } = parsed.data;

  // Honeypot filled: pretend success so bots don't retry, but send nothing.
  if (website) {
    console.info("[contact] honeypot triggered; message dropped");
    return json({ ok: true }, 200);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
    return json({ ok: false, error: "not_configured" }, 503);
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
    to,
    replyTo: email,
    subject: `Portfolio message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  });

  if (error) {
    console.error("[contact] Resend error:", error.name, error.message);
    return json({ ok: false, error: "send_failed" }, 502);
  }

  return json({ ok: true }, 200);
}
