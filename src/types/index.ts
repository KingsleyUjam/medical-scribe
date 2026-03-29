export interface User {
  id: string;
  email: string;
  name: string;
  tier: 'free' | 'trial' | 'basic' | 'pro';
  minutesUsed: number;
  minutesAllowed: number;
  trialEndsAt?: Date;
  subscriptionEndsAt?: Date;
  createdAt: Date;
}

export interface Transcript {
  id: string;
  userId: string;
  content: string;
  formattedNote: string;
  speakers: Speaker[];
  duration: number;
  createdAt: Date;
  autoDeleteAt?: Date;
}

export interface Speaker {
  id: string;
  label: string;
  color: string;
}

export interface TranscriptSegment {
  speaker: string;
  text: string;
  timestamp: string;
}

export interface DocumentGeneration {
  type: 'referral' | 'ag_letter' | 'discharge' | 'summary';
  content: string;
  generatedAt: Date;
}
