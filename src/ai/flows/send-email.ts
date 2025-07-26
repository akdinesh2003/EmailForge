'use server';

/**
 * @fileOverview A Genkit flow for sending an email.
 * 
 * - sendEmail - A function that handles sending a single email.
 * - SendEmailInput - The input type for the sendEmail function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { SendEmailInputSchema, type SendEmailInput } from '@/ai/schemas/send-email-schema';

export type { SendEmailInput };

export async function sendEmail(input: SendEmailInput): Promise<void> {
  return sendEmailFlow(input);
}

const sendEmailFlow = ai.defineFlow(
  {
    name: 'sendEmailFlow',
    inputSchema: SendEmailInputSchema,
    outputSchema: z.void(),
  },
  async (input) => {
    // In a real application, you would integrate with an email sending service
    // like SendGrid, Mailgun, or AWS SES here.
    // For this example, we'll just log the email to the console.
    console.log('--- Sending Email ---');
    console.log(`To: ${input.recipient}`);
    console.log(`Subject: ${input.subject}`);
    console.log('---');
    console.log(input.content);
    console.log('---------------------');
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 50));
  }
);
