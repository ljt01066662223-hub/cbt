
import { GoogleGenAI } from "@google/genai";
import { Question } from "../types";

export const getAIExplanation = async (question: Question): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    return "API 키가 구성되지 않았습니다. 환경 변수를 확인해주세요.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
      당신은 '공조냉동기계산업기사' 자격증 전문 강사입니다. 
      수험생이 다음 문제를 틀렸거나 이해하지 못하고 있습니다. 
      친절하고 전문적인 말투로 상세히 설명해주세요.

      [문제 정보]
      과목: ${question.subject}
      문제: ${question.question}
      보기: ${question.options.map((opt, i) => `${i + 1}. ${opt}`).join(', ')}
      정답: ${question.options[question.correctAnswer]}
      기존 해설: ${question.explanation}

      [요청 사항]
      1. 정답인 ${question.options[question.correctAnswer]}가 왜 맞는지 물리적 원리(열역학, 유체역학 등)를 바탕으로 설명해주세요.
      2. 냉동 사이클(p-h 선도), 습공기 선도 등 관련 이론적 배경을 보충해주세요.
      3. 오답 보기들이 틀린 이유를 개념적으로 명확히 짚어주세요.
      4. 실무에서의 활용 예시나 시험에 자주 나오는 핵심 키워드를 강조해주세요.
      
      가독성 좋게 마크다운 형식을 사용하여 답변해주세요.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "해설을 생성할 수 없습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 해설을 불러오는 도중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  }
};
