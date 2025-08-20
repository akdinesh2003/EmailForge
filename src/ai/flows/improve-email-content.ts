'use server';

/**
 * @fileOverview An AI assistant that suggests improvements to email content and subject lines.
 *
 * - improveEmailContent - A function that handles the email improvement process.
 * - ImproveEmailContentInput - The input type for the improveEmailContent function.
 * - ImproveEmailContentOutput - The return type for the improveEmailContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImproveEmailContentInputSchema = z.object({
  subject: z.string().describe('The subject line of the email.'),
  content: z.string().describe('The content of the email.'),
  goal: z
    .string()
    .describe(
      'The goal of the email (e.g., marketing, announcement, update, etc.).'
    ),
});
export type ImproveEmailContentInput = z.infer<
  typeof ImproveEmailContentInputSchema
>;

const ImproveEmailContentOutputSchema = z.object({
  improvedSubject: z
    .string()
    .describe('The improved subject line of the email.'),
  improvedContent: z
    .string()
    .describe('The improved content of the email.'),
  explanation: z
    .string()
    .describe('Explanation of the changes made to the email.'),
});

export type ImproveEmailContentOutput = z.infer<
  typeof ImproveEmailContentOutputSchema
>;

export async function improveEmailContent(
  input: ImproveEmailContentInput
): Promise<ImproveEmailContentOutput> {
  return improveEmailContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'improveEmailContentPrompt',
  input: {schema: ImproveEmailContentInputSchema},
  output: {schema: ImproveEmailContentOutputSchema},
  prompt: `You are an AI assistant that helps users improve their email content and subject lines.

  You will be given the subject line, content, and goal of the email.
  Your goal is to improve the clarity and engagement of the email.
  You should suggest improvements to both the subject line and the content.
  You should also explain the changes you made to the email.

  Subject Line: {{{subject}}}
  Content: {{{content}}}
  Goal: {{{goal}}}
  `,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const improveEmailContentFlow = ai.defineFlow(
  {
    name: 'improveEmailContentFlow',
    inputSchema: ImproveEmailContentInputSchema,
    outputSchema: ImproveEmailContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
