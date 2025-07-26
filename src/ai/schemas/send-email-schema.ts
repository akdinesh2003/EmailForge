/**
 * @fileOverview Zod schemas for the send-email flow.
 */
import { z } from 'zod';

export const SendEmailInputSchema = z.object({
  subject: z.string().describe('The subject line of the email.'),
  content: z.string().describe('The content of the email.'),
  recipient: z.string().email().describe('The email address of the recipient.'),
});
export type SendEmailInput = z.infer<typeof SendEmailInputSchema>;
