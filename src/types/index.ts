
import type { User as FirebaseUser } from 'firebase/auth';
import { z } from 'zod';

export interface User extends FirebaseUser {
  // Add any custom user properties here if needed
}

export interface BusinessProfile {
  id?: string; // User UID
  name: string;
  niche: string;
  product: string;
  tone: string;
  targetAudience: string;
  audiencePainPoints: string; 
  marketingGoals: string;
  competitors: string; 
  uniqueSellingProposition: string;
  brandVoice: string; 
  brandPillars: string; 
  visualIdentityNotes: string;
  customPromptsOrNotes: string;
  isAdmin?: boolean; // Added to identify admin users
  isPaidMember?: boolean; // Added to identify paid members
}

export interface LinkItem {
  name: string;
  link: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface CourseItem {
  title: string;
  link: string;
  description?: string;
  icon?: React.ReactNode;
}

// Type for CRM Checklist item progress
export type CrmChecklistProgress = Record<string, boolean>;

// Type for User Notification Preferences
export interface NotificationPreferencesData {
  enableInAppNotifications: boolean;
  enableEmailSummaries: boolean;
  emailSummaryFrequency: 'daily' | 'weekly' | 'off';
  alertForPerformanceDips: boolean;
  alertForNewCompetitors: boolean;
  alertForOpportunities: boolean;
}

// Type for a created Post
export interface Post {
    id?: string;
    userId: string;
    imageUrl: string;
    caption: string;
    platforms: string[];
    status: 'draft' | 'published' | 'failed';
    createdAt: any; // Firestore timestamp
    publishedAt?: any;
}

// Schema and types for generateAlerts AI flow
export const GenerateAlertsInputSchema = z.object({
  businessNiche: z.string().describe('The niche of the business.'),
  marketingGoals: z.string().describe('The primary marketing goals of the business (e.g., brand awareness, lead generation).'),
  competitors: z.string().optional().describe('A description of the business\'s key competitors.'),
});
export type GenerateAlertsInput = z.infer<typeof GenerateAlertsInputSchema>;

export const GenerateAlertsOutputSchema = z.object({
  alerts: z.array(z.object({
      title: z.string().describe('A short, catchy title for the alert (e.g., "Trending Topic Opportunity", "Strategic Content Gap").'),
      description: z.string().describe('A 1-2 sentence description explaining the alert or opportunity.'),
      suggestedAction: z.object({
        text: z.string().describe('The text for the call-to-action link (e.g., "Get AI Prompts", "Explore Analytics").'),
        link: z.string().describe('The relevant in-app link for the action (e.g., "/ai-prompts", "/analytics-dashboard").'),
      }).optional().describe('An optional suggested next step for the user to take within the app.'),
    })
  ).describe('An array of 2-3 personalized alerts or opportunities.'),
});
export type GenerateAlertsOutput = z.infer<typeof GenerateAlertsOutputSchema>;
