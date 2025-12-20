
export enum Subject {
  AirConditioning = "1과목: 공기조화",
  Refrigeration = "2과목: 냉동공학",
  PipingGeneral = "3과목: 배관일반",
  ElectricalControl = "4과목: 전기제어공학"
}

export enum Difficulty {
  High = "상",
  Mid = "중",
  Low = "하"
}

export interface Question {
  id: number;
  subject: Subject;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: Difficulty;
}

export interface ExamSession {
  id: number;
  title: string;
  questions: Question[];
}

export type AppMode = 'HOME' | 'PRACTICE' | 'TEST' | 'RESULT' | 'REVIEW';

export interface AppState {
  mode: AppMode;
  currentSession: ExamSession | null;
  currentQIndex: number;
  answers: Record<number, number>;
  timeLeft: number;
  isTimerRunning: boolean;
}
