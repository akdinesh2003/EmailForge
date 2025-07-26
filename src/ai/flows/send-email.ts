'use server';

/**
 * @fileOverview A Genkit flow for sending an email.
 * 
 * - sendEmail - A function that handles sending a single email.
 */
import { config } from 'dotenv';
config();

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

    // IMPORTANT: You must create a .env.local file and add your email provider's
    // credentials there. See the .env.local.example file for the required variables.
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_PORT || !process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
        const errorMsg = "Email credentials are not configured. Please create a .env.local file with your email provider's details.";
        console.error(errorMsg);
        return { success: false, error: errorMsg };
    }
    
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    try {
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
      // We can choose to throw the error to stop the entire batch,
      // or just log it and continue. For this app, we'll just log it.
      return { success: false, error: error.message };
    }
  }
);