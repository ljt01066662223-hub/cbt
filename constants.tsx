
import { Subject, Difficulty, Question, ExamSession } from './types';

const baseQuestions: Omit<Question, 'id'>[] = [
  // Subject 1: 공기조화
  {
    subject: Subject.AirConditioning,
    question: "다음 중 습공기의 상태 변화에서 노점온도(Dew Point Temperature)가 일정하게 유지되는 과정은?",
    options: ["가열 과정", "냉각 과정", "가습 과정", "냉각 감습 과정"],
    correctAnswer: 0,
    explanation: "단순 가열 또는 단순 냉각 과정에서는 절대습도가 변하지 않으므로 노점온도가 일정하게 유지됩니다.",
    difficulty: Difficulty.Mid
  },
  {
    subject: Subject.AirConditioning,
    question: "공조 방식 중 전수 방식(All-Water System)에 해당하는 것은?",
    options: ["팬 코일 유닛(FCU) 방식", "단일 덕트 방식", "이중 덕트 방식", "패키지 유닛 방식"],
    correctAnswer: 0,
    explanation: "팬 코일 유닛 방식은 실내에 배관만 들어가는 전수 방식의 대표적인 예입니다.",
    difficulty: Difficulty.Low
  },
  // Subject 2: 냉동공학
  {
    subject: Subject.Refrigeration,
    question: "증기 압축식 냉동 사이클에서 압축기 출구와 응축기 입구 사이의 상태는?",
    options: ["과열 증기", "포화액", "습포화 증기", "건포화 증기"],
    correctAnswer: 0,
    explanation: "압축기에서 단열 압축된 냉매는 고온·고압의 과열 증기 상태로 응축기에 유입됩니다.",
    difficulty: Difficulty.Mid
  },
  {
    subject: Subject.Refrigeration,
    question: "냉동 장치에서 플래시 가스(Flash Gas)가 발생하는 원인으로 가장 적절한 것은?",
    options: ["냉매액의 과냉각 과다", "액관의 관경 과다", "액관의 입상 높이가 높음", "응축 압력의 저하"],
    correctAnswer: 2,
    explanation: "액관이 높게 설치되면 정압 손실로 인해 냉매액이 증발하여 플래시 가스가 발생하기 쉽습니다.",
    difficulty: Difficulty.High
  },
  // Subject 3: 배관일반
  {
    subject: Subject.PipingGeneral,
    question: "관의 신축을 흡수하기 위해 설치하는 신축 이음쇠 중 고압 고온의 대형 배관에 적합한 것은?",
    options: ["슬리브형", "벨로즈형", "스위블형", "루프형"],
    correctAnswer: 3,
    explanation: "루프형(U자형) 신축 이음은 고압·고온 배관의 신축 흡수에 가장 신뢰성이 높습니다.",
    difficulty: Difficulty.Mid
  },
  // Subject 4: 전기제어공학
  {
    subject: Subject.ElectricalControl,
    question: "피드백 제어 시스템에서 반드시 필요한 구성 요소는?",
    options: ["비교부", "증폭부", "지연부", "적분부"],
    correctAnswer: 0,
    explanation: "피드백 제어는 목표값과 현재값을 비교하는 '비교부'가 필수적입니다.",
    difficulty: Difficulty.Low
  },
  {
    subject: Subject.ElectricalControl,
    question: "시퀀스 제어에서 'A접점'의 다른 명칭은?",
    options: ["정상 폐로 접점", "메이크 접점", "브레이크 접점", "중간 접점"],
    correctAnswer: 1,
    explanation: "A접점은 평상시 열려 있다가 동작 시 닫히는 접점으로 'Make Contact'라고 합니다.",
    difficulty: Difficulty.Low
  }
];

export const generateSessions = (years: number): ExamSession[] => {
  const sessions: ExamSession[] = [];
  const startYear = 2024 - years + 1;
  
  for (let year = startYear; year <= 2024; year++) {
    for (let round = 1; round <= 3; round++) {
      const sessionQuestions: Question[] = [];
      // 산업기사는 과목당 20문항, 총 80문항
      for (let j = 0; j < 80; j++) {
        const template = baseQuestions[j % baseQuestions.length];
        sessionQuestions.push({
          ...template,
          id: (year * 1000) + (round * 100) + j,
          question: `[${year}년 제${round}회] ${template.question}`
        });
      }
      sessions.push({
        id: (year * 10) + round,
        title: `${year}년 제${round}회 공조냉동기계산업기사 기출`,
        questions: sessionQuestions
      });
    }
  }
  return sessions.reverse(); // 최신순
};

export const ALL_SESSIONS = generateSessions(10);
