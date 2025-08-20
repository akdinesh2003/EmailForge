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
    
    // TODO: Replace with your actual credentials for testing.
    // For a production app, use a secret management service.
    const emailUser = "YOUR_GMAIL_ADDRESS_HERE";
    const emailPassword = "YOUR_APP_PASSWORD_HERE";

    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: emailUser,
          pass: emailPassword,
        },
      });

      await transporter.sendMail({
        from: `EmailForge <${emailUser}>`,
        to: recipient,
        subject: subject,
        html: content,
      });
      console.log(`Email sent to ${recipient}`);
      return { success: true };
    } catch (error: any) {
      console.error(`Failed to send email to ${recipient}:`, error);
      // Create a more informative error message
      let errorMessage = `Failed to send email. The mail server said: ${error.message}.`;
      if (error.code === 'EAUTH') {
        errorMessage += ' Please double-check your email address and App Password.';
      }
      return { success: false, error: errorMessage };
    }
  }
);
