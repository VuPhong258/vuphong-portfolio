import { Resend } from "resend";
import { contactSchema } from "@/lib/contactSchema";
import { allowRequest, clientKey } from "@/lib/rateLimit";

const DEFAULT_FROM = "Portfolio Contact <onboarding@resend.dev>";
const MAX_BODY_BYTES = 16 * 1024;

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status });
}

/**
 * Reads the body as UTF-8 text, stopping as soon as it passes `limit` bytes so
 * an oversized (or chunked, length-less) upload is never fully buffered.
 * Returns null when the limit is exceeded.
 */
async function readLimitedText(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

function honeypotFilled(payload: unknown): boolean {
  if (!payload || typeof payload !== "object") return false;
  const value = (payload as { website?: unknown }).website;
  return value !== undefined && value !== null && value !== "";
}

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
    const raw = await readLimitedText(request, MAX_BODY_BYTES);
    if (raw === null) return json({ ok: false, error: "payload_too_large" }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  // Honeypot filled: pretend success so bots don't retry, but send nothing.
  // Checked before validation so no answer reveals that the field is a trap.
  if (honeypotFilled(payload)) {
    console.info("[contact] honeypot triggered; message dropped");
    return json({ ok: true }, 200);
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    const fields = [
      ...new Set(
        parsed.error.issues.map((issue) => (issue.path.length ? String(issue.path[0]) : "body"))
      ),
    ];
    return json({ ok: false, error: "validation", fields }, 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
    return json({ ok: false, error: "not_configured" }, 503);
  }

  if (!allowRequest(clientKey(request))) {
    return json({ ok: false, error: "rate_limited" }, 429);
  }

  const { name, email, message } = parsed.data;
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
