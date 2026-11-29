import { z } from 'zod';
export const guestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
});
export const messageSchema = z.object({
  content: z.string().trim().min(1, 'Write a message first.').max(5000),
  submissionId: z.uuid(),
});
export const threadStates = ['inbox', 'queued', 'active', 'completed', 'archived'] as const;
export const threadUpdateSchema = z.object({
  state: z.enum(threadStates),
  note: z.string().trim().max(4000),
  revision: z
    .string()
    .min(1)
    .max(100)
    .refine(
      (value) => Number.isFinite(Date.parse(value)),
      'Use the current conversation revision.',
    ),
});
export const threadDeleteSchema = threadUpdateSchema.pick({ revision: true });
export const cursorSchema = z
  .string()
  .regex(/^\d{1,19}$/)
  .refine((value) => /^\d{1,19}$/.test(value) && BigInt(value) <= 9223372036854775807n)
  .default('0');
export const readSchema = z.object({
  throughAlertId: cursorSchema,
  throughMessageId: cursorSchema,
});
