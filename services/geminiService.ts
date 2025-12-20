
import { GoogleGenAI } from "@google/genai";
import { Question } from "../types";

/**
 * Generates a detailed AI explanation for a certification exam question.
 * Uses gemini-3-pro-preview for high-quality technical reasoning.
 */
export const getAIExplanation = async (question: Question): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // 문제 텍스트에서 자격증 이름을 추출 ( [2024년 제1회 공조냉동기계산업기사] 형식에서 추출 )
    const certMatch = question.question.match(/\[.*? (.*?)\]/);
    const certName = certMatch ? certMatch[1] : "국가기술자격";

    const prompt = `
      당신은 '${certName}' 자격증 취득을 돕는 1타 강사입니다. 
      수험생이 다음 문제를 학습 중입니다. 전문가의 시선으로 명쾌하게 설명해주세요.

      [문제 정보]
      자격증: ${certName}
      과목: ${question.subject}
      문제: ${question.question}
      보기: ${question.options.map((opt, i) => `${i + 1}. ${opt}`).join(', ')}
      정답: ${question.options[question.correctAnswer]}
      기본 해설: ${question.explanation}

      [요청 사항]
      1. 해당 문제의 정답이 왜 '${question.options[question.correctAnswer]}'인지 학문적/기술적 근거를 들어 설명하세요.
      2. '${certName}' 시험에서 이 개념이 왜 중요한지, 어떤 빈도로 출제되는지 팁을 주세요.
      3. 오답들이 왜 정답이 될 수 없는지 명확한 차이점을 설명하세요.
      4. 암기하기 쉬운 암기법(두문자법 등)이 있다면 추천해주세요.
      
      가독성이 좋게 마크다운 형식을 사용하여 답변해주세요.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });

    return response.text || "해설을 생성할 수 없습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 해설을 불러오는 도중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  }
};

/**
 * Generates a response from the AI Study Coach for a conversational interface.
 */
export const getStudyCoachResponse = async (
  message: string, 
  certName: string, 
  history: { role: 'user' | 'model'; content: string }[]
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const contents = [
      ...history.map(h => ({
        role: h.role,
        parts: [{ text: h.content }]
      })),
      { role: 'user' as const, parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: contents,
      config: {
        systemInstruction: `당신은 'CertiMaster'의 AI 학습 코치입니다. 현재 사용자는 '${certName}' 자격증을 공부하고 있습니다. 학습 계획 수립, 어려운 개념 설명, 모의고사 문제 출제 등을 도와주세요. 답변은 항상 격려하는 태도로, 구조화된 한국어로 제공하세요.`,
      },
    });

    return response.text || "죄송합니다. 요청을 처리할 수 없습니다.";
  } catch (error) {
    console.error("Gemini Study Coach Error:", error);
    return "연결 오류가 발생했습니다. 다시 시도해주세요.";
  }
};
