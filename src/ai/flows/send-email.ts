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
import { config } from 'dotenv';

config({ path: '.env.local' });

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

    const emailHost = process.env.EMAIL_HOST;
    const emailPort = process.env.EMAIL_PORT;
    const emailUser = process.env.EMAIL_USER;
    const emailPassword = process.env.EMAIL_PASSWORD;

    if (!emailHost || !emailPort || !emailUser || !emailPassword) {
        const errorMsg = "Email credentials are not configured. Please create a .env.local file with your email provider's details and restart the server.";
        console.error(errorMsg);
        return { success: false, error: errorMsg };
    }
    
    const transporter = nodemailer.createTransport({
      host: emailHost,
      port: Number(emailPort),
      secure: Number(emailPort) === 465, // true for 465, false for other ports
      auth: {
        user: emailUser,
        pass: emailPassword,
      },
    });

    try {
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
      return { success: false, error: error.message };
    }
  }
);
