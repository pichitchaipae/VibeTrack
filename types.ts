export interface HackathonIdea {
  title: string;
  description: string;
  technicalAngle: string; // How it uses Gemini 3 Pro
  category: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  category: 'required' | 'recommended';
}

export enum Tab {
  DASHBOARD = 'DASHBOARD',
  IDEATION = 'IDEATION',
  CHECKLIST = 'CHECKLIST',
  WRITEUP = 'WRITEUP'
}

export interface JudgingCriteria {
  name: string;
  value: number;
  description: string;
  color: string;
}

export interface WriteupDraft {
  title: string;
  content: string;
}