
import type { User as FirebaseUser } from 'firebase/auth';

export interface User extends FirebaseUser {
  // Add any custom user properties here if needed
}

export interface BusinessProfile {
  id?: string; // User UID
  name: string;
  niche: string;
  product: string;
  tone: string;
  targetAudience?: string;
  audiencePainPoints?: string; 
  marketingGoals?: string;
  competitors?: string; 
  uniqueSellingProposition?: string;
  brandVoice?: string; 
  brandPillars?: string; 
  visualIdentityNotes?: string;
  customPromptsOrNotes?: string; // New field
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
