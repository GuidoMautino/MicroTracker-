export interface UserProfile {
  startDate: string;
  defaultDose: number;
  substance: string;
  experience: boolean;
  breakTimeMonths: number;
  goal: string;
  protocol: 'soft-start' | 'custom';
}

export interface DailyMetrics {
  energy: number;
  mood: number;
  focus: number;
  anxiety: number;
  sleep: number;
}

export interface JournalEntry {
  mentalState: string;
  emotionalState: string;
  bodyEnergy: string;
  sleepQuality: string;
  focusLevel: string;
  anxietyNotes: string;
  insights: string;
  practices: string[];
  freeNotes: string;
}

export interface DailyLog {
  id: string;
  date: string;
  status: 'ON' | 'OFF';
  dose: number;
  time: string;
  metrics: DailyMetrics;
  journal: JournalEntry;
}

export interface WeeklyReview {
  id: string;
  weekStartDate: string;
  weekEndDate: string;
  stable: boolean;
  focusChange: 'improved' | 'worsened' | 'same';
  overstimulation: boolean;
  sleepChange: 'better' | 'worse' | 'same';
  moodPredictable: boolean;
  decision: 'maintain' | 'lower' | 'pause' | 'evaluate_stack';
  notes: string;
}

export type ViewState = 'onboarding' | 'dashboard' | 'log' | 'review' | 'history' | 'settings' | 'calendar';