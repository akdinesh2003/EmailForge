import { config } from 'dotenv';
config({ path: '.env.local' });

import '@/ai/flows/improve-email-content.ts';
import '@/ai/flows/send-email.ts';
