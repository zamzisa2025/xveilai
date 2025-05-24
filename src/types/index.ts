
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
  marketingGoals?: string;
  competitors?: string; // Comma-separated or just a text area for description
  uniqueSellingProposition?: string;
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
