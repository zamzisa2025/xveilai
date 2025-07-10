import { config } from 'dotenv';
config();

import '@/ai/flows/generate-marketing-prompts.ts';
import '@/ai/flows/generate-niche-insight.ts';
import '@/ai/flows/generate-audience-insights.ts';
import '@/ai/flows/generate-discovery-summary.ts';
import '@/ai/flows/generate-goal-suggestions.ts';
import '@/ai/flows/generate-marketing-roadmap.ts';
import '@/ai/flows/generate-caption-suggestions.ts';
import '@/ai/flows/generate-alerts.ts'; // Added new flow
    