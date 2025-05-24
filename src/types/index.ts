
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
  audiencePainPoints?: string; // New field
  marketingGoals?: string;
  competitors?: string; // Comma-separated or just a text area for description
  uniqueSellingProposition?: string;
  brandVoice?: string; // New field
  brandPillars?: string; // New field for brand strategy elements/values
  visualIdentityNotes?: string; // New field for notes on logos, colors, imagery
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

