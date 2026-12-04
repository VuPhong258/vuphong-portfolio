import { z } from "zod";

/** Shared by the contact form (client) and /api/contact (server). */
export const contactSchema = z.object({
  // No line breaks or tabs: the name goes into the email subject.
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[^\r\n\t]*$/),
  email: z.string().trim().max(200).pipe(z.email()),
  message: z.string().trim().min(10).max(5000),
  /** Honeypot: hidden from people, filled in by naive bots. */
  website: z.string().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = "name" | "email" | "message";
