import { DailyMetrics, JournalEntry } from './types';

export const DEFAULT_METRICS: DailyMetrics = {
  energy: 3,
  mood: 3,
  focus: 3,
  anxiety: 1,
  sleep: 3,
};

export const DEFAULT_JOURNAL: JournalEntry = {
  mentalState: '',
  emotionalState: '',
  bodyEnergy: '',
  sleepQuality: '',
  focusLevel: '',
  anxietyNotes: '',
  insights: '',
  practices: [],
  freeNotes: '',
};

export const PRACTICES_LIST = [
  'Meditación',
  'Respiración (Breathwork)',
  'Journaling',
  'Caminata / Naturaleza',
  'Yoga / Estiramiento',
  'Ayuno',
  'Lectura',
  'Creatividad / Arte'
];

export const SAFETY_RULES = [
  { text: 'No combinar con alcohol', icon: '🍷' },
  { text: 'No tomar si hay ansiedad previa alta', icon: '⚠️' },
  { text: 'No aumentar dosis por impulso', icon: '⛔' },
  { text: 'Hidratación diaria constante', icon: '💧' },
  { text: 'Dormir mínimo 7 horas', icon: '💤' },
  { text: 'Registrar todos los días', icon: '📝' },
];
