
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
  subject: string;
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

export interface CertificationItem {
  id: string;
  name: string;
  category: string;
  iconType: 'mech' | 'elec' | 'it' | 'const' | 'safe' | 'chem' | 'env' | 'cook' | 'biz' | 'design' | 'beauty' | 'drive' | 'agro' | 'med' | 'food' | 'art';
  provider?: string;
  description?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  questionCount: number;
  timeLimit: number;
  keywords: string[];
  officialSubjects: string[]; // 추가: 실제 출제 기준에 따른 공식 과목명 리스트
}

export type AppMode = 'HOME' | 'PRACTICE' | 'TEST' | 'RESULT' | 'REVIEW';

export interface AppState {
  mode: AppMode;
  selectedCert: CertificationItem;
  currentSession: ExamSession | null;
  currentQIndex: number;
  answers: Record<number, number>;
  timeLeft: number;
  isTimerRunning: boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}
