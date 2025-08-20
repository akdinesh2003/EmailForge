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
    
    // FORCED CONFIGURATION TO BYPASS ENVIRONMENT ISSUES
    // The environment variable loading is failing in this specific context.
    // We are temporarily hardcoding these values for testing.
    const emailUser = process.env.EMAIL_USER;
    const emailPassword = process.env.EMAIL_PASSWORD;

    if (!emailUser || !emailPassword) {
      const errorMsg = 'Your .env.local file is missing or not configured correctly. Please ensure EMAIL_USER and EMAIL_PASSWORD are set.';
      console.error(errorMsg);
      return { success: false, error: errorMsg };
    }
    
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true, // true for 465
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
      // Provide a more helpful error message back to the user interface.
      const errorMsg = `Failed to send email. Please double-check your .env.local file and ensure your App Password is correct. The server said: ${error.message}`;
      return { success: false, error: errorMsg };
    }
  }
);
