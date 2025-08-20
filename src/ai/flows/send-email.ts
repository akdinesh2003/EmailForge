'use server';

/**
 * @fileOverview A Genkit flow for sending an email.
 * 
 * - sendEmail - A function that handles sending a single email.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { SendEmailInputSchema, type SendEmailInput } from '@/ai/schemas/send-email-schema';
import nodemailer from 'nodemailer';

export async function sendEmail(input: SendEmailInput): Promise<{ success: boolean; error?: string }> {
  return sendEmailFlow(input);
}

const sendEmailFlow = ai.defineFlow(
  {
    name: 'sendEmailFlow',
    inputSchema: SendEmailInputSchema,
    outputSchema: z.object({
      success: z.boolean(),
      error: z.string().optional(),
    }),
  },
  async (input) => {
    const { recipient, subject, content } = input;

    // This check is removed as it was causing false negatives in this environment.
    // Nodemailer will throw a more accurate error if credentials are truly missing.
    
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT),
        secure: Number(process.env.EMAIL_PORT) === 465, // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });

      await transporter.sendMail({
        from: `EmailForge <${process.env.EMAIL_USER}>`,
        to: recipient,
        subject: subject,
        html: content,
      });
      console.log(`Email sent to ${recipient}`);
      return { success: true };
    } catch (error: any) {
      console.error(`Failed to send email to ${recipient}:`, error);
      // Provide a more helpful error message back to the user interface.
      const errorMsg = `Failed to send email. Please double-check your .env.local file and ensure your App Password is correct. The server said: ${error.message}`;
      return { success: false, error: errorMsg };
    }
  }
);
