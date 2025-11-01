
import { config } from 'dotenv';
config();

import '@/ai/flows/symptom-summary.ts';
import '@/ai/ai-symptom-analysis.ts';
import '@/ai/flows/skin-analysis-flow.ts';
import '@/ai/flows/report-analysis-flow.ts';
import '@/ai/flows/health-chat-flow.ts';
import '@/ai/flows/health-tip-flow.ts';
