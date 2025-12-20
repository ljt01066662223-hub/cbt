
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppMode, AppState, ExamSession, Question, Subject, Difficulty } from './types';
import { ALL_SESSIONS } from './constants';
import { getAIExplanation } from './services/geminiService';
import { IconHome, IconClock, IconCheck, IconX, IconSparkles } from './components/Icons';

const EXAM_TIME_LIMIT = 120 * 60; // 2시간

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    mode: 'HOME',
    currentSession: null,
    currentQIndex: 0,
    answers: {},
    timeLeft: EXAM_TIME_LIMIT,
    isTimerRunning: false,
  });

  const [aiExplanations, setAiExplanations] = useState<Record<number, string>>({});
  const [loadingAI, setLoadingAI] = useState<Record<number, boolean>>({});
  const [showMobileOmr, setShowMobileOmr] = useState(false);

  useEffect(() => {
    let interval: any;
    if (state.isTimerRunning && state.timeLeft > 0) {
      interval = setInterval(() => {
        setState(prev => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
      }, 1000);
    } else if (state.timeLeft === 0 && state.mode === 'TEST') {
      handleSubmit();
    }
    return () => clearInterval(interval);
  }, [state.isTimerRunning, state.timeLeft, state.mode]);

  const startExam = (session: ExamSession, mode: AppMode) => {
    setState({
      mode,
      currentSession: session,
      currentQIndex: 0,
      answers: {},
      timeLeft: EXAM_TIME_LIMIT,
      isTimerRunning: mode === 'TEST',
    });
    setAiExplanations({});
    setShowMobileOmr(false);
  };

  const handleAnswerSelect = (qId: number, optionIndex: number) => {
    if (state.mode === 'REVIEW') return;
    setState(prev => ({
      ...prev,
      answers: { ...prev.answers, [qId]: optionIndex }
    }));
  };

  const navigateQuestion = (delta: number) => {
    if (!state.currentSession) return;
    const newIndex = state.currentQIndex + delta;
    if (newIndex >= 0 && newIndex < state.currentSession.questions.length) {
      setState(prev => ({ ...prev, currentQIndex: newIndex }));
    }
  };

  const jumpToQuestion = (index: number) => {
    setState(prev => ({ ...prev, currentQIndex: index }));
    setShowMobileOmr(false);
  };

  const handleSubmit = () => {
    if (state.mode === 'TEST' && !confirm('시험을 종료하고 제출하시겠습니까?')) return;
    setState(prev => ({ ...prev, mode: 'RESULT', isTimerRunning: false }));
  };

  const requestAI = async (q: Question) => {
    if (loadingAI[q.id] || aiExplanations[q.id]) return;
    setLoadingAI(prev => ({ ...prev, [q.id]: true }));
    const explanation = await getAIExplanation(q);
    setAiExplanations(prev => ({ ...prev, [q.id]: explanation }));
    setLoadingAI(prev => ({ ...prev, [q.id]: false }));
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (state.mode === 'HOME') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl p-10 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-cyan-100 text-cyan-600 rounded-2xl mb-6">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">공조냉동기계산업기사 CBT</h1>
          <p className="text-slate-500 mb-10">10개년 기출 마스터 및 AI 기반 실시간 기술 튜터링</p>

          <div className="grid gap-4 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
            {ALL_SESSIONS.map(session => (
              <div key={session.id} className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 transition hover:border-cyan-300">
                <div className="text-left">
                  <h3 className="font-bold text-slate-800">{session.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">총 80문항 / 시험 시간 120분</p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <button 
                    onClick={() => startExam(session, 'PRACTICE')}
                    className="flex-1 md:flex-none px-4 py-2 bg-cyan-600 text-white text-sm font-semibold rounded-lg hover:bg-cyan-700 transition"
                  >
                    연습 모드
                  </button>
                  <button 
                    onClick={() => startExam(session, 'TEST')}
                    className="flex-1 md:flex-none px-4 py-2 border-2 border-cyan-600 text-cyan-600 text-sm font-semibold rounded-lg hover:bg-cyan-50 transition"
                  >
                    시험 모드
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (state.mode === 'RESULT') {
    const total = state.currentSession?.questions.length || 0;
    const correctCount = state.currentSession?.questions.filter(q => state.answers[q.id] === q.correctAnswer).length || 0;
    const score = Math.round((correctCount / total) * 100);
    const isPass = score >= 60;

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className={`p-10 text-center text-white ${isPass ? 'bg-emerald-500' : 'bg-rose-500'}`}>
            <h2 className="text-4xl font-black mb-2">{isPass ? '합격 예정!' : '불합격'}</h2>
            <p className="text-white/80">{isPass ? '냉동 공학의 달인이시군요! 축하드립니다.' : 'AI 튜터와 함께 보충 학습을 진행해보세요.'}</p>
          </div>
          <div className="p-10">
            <div className="flex justify-between items-center mb-8 pb-8 border-b border-slate-100">
              <div className="text-center">
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">내 점수</p>
                <p className="text-5xl font-black text-slate-800">{score}<span className="text-xl text-slate-300 ml-1">점</span></p>
              </div>
              <div className="text-right">
                <p className="text-slate-500 font-medium">{correctCount} / {total} 정답</p>
                <p className="text-slate-400 text-sm mt-1">평균 60점 이상 합격</p>
              </div>
            </div>
            <div className="space-y-4">
              <button 
                onClick={() => setState(prev => ({ ...prev, mode: 'REVIEW', currentQIndex: 0 }))}
                className="w-full py-4 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition flex items-center justify-center gap-2"
              >
                <IconCheck /> 오답 분석 & AI 튜터링
              </button>
              <button 
                onClick={() => setState(prev => ({ ...prev, mode: 'HOME' }))}
                className="w-full py-4 border-2 border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition"
              >
                메인 화면으로
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = state.currentSession?.questions[state.currentQIndex];
  if (!currentQ) return null;

  const isAnswered = state.answers[currentQ.id] !== undefined;
  const showExplanations = state.mode === 'REVIEW' || (state.mode === 'PRACTICE' && isAnswered);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button onClick={() => setState(prev => ({ ...prev, mode: 'HOME' }))} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
            <IconHome />
          </button>
          <h2 className="font-bold text-slate-800 hidden sm:block truncate max-w-xs">{state.currentSession?.title}</h2>
        </div>
        <div className="flex items-center gap-6">
          {state.mode === 'TEST' && (
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-mono font-bold ${state.timeLeft < 600 ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
              <IconClock className="w-5 h-5" />
              {formatTime(state.timeLeft)}
            </div>
          )}
          <button 
            onClick={handleSubmit}
            className="px-5 py-2 bg-cyan-600 text-white text-sm font-bold rounded-full hover:bg-cyan-700 transition"
          >
            제출 종료
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar">
          <div className="max-w-3xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
              <span className="px-3 py-1 bg-cyan-50 text-cyan-600 text-xs font-bold rounded-full">{currentQ.subject}</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-sm">문제 {state.currentQIndex + 1} / {state.currentSession?.questions.length}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${currentQ.difficulty === Difficulty.High ? 'bg-rose-100 text-rose-600' : currentQ.difficulty === Difficulty.Mid ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>{currentQ.difficulty}</span>
              </div>
            </div>

            <h1 className="text-xl md:text-2xl font-bold text-slate-800 mb-10 leading-relaxed">
              {currentQ.question}
            </h1>

            <div className="grid gap-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = state.answers[currentQ.id] === idx;
                const isCorrect = idx === currentQ.correctAnswer;
                
                let btnStyle = "border-slate-200 hover:bg-slate-50";
                let numStyle = "bg-slate-100 text-slate-500";

                if (showExplanations) {
                  if (isCorrect) {
                    btnStyle = "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500 text-emerald-700";
                    numStyle = "bg-emerald-500 text-white";
                  } else if (isSelected) {
                    btnStyle = "border-rose-500 bg-rose-50 ring-1 ring-rose-500 text-rose-700";
                    numStyle = "bg-rose-500 text-white";
                  } else {
                    btnStyle = "opacity-50 border-slate-200 grayscale";
                  }
                } else if (isSelected) {
                  btnStyle = "border-cyan-600 bg-cyan-50 ring-1 ring-cyan-600 text-cyan-700";
                  numStyle = "bg-cyan-600 text-white";
                }

                return (
                  <button 
                    key={idx}
                    disabled={showExplanations}
                    onClick={() => handleAnswerSelect(currentQ.id, idx)}
                    className={`w-full p-5 rounded-2xl border-2 text-left flex items-center transition-all duration-200 active:scale-[0.98] ${btnStyle}`}
                  >
                    <span className={`w-8 h-8 flex-none flex items-center justify-center rounded-full text-sm font-black mr-4 ${numStyle}`}>
                      {idx + 1}
                    </span>
                    <span className="font-medium text-slate-700">{opt}</span>
                    {showExplanations && isCorrect && <IconCheck className="ml-auto text-emerald-600" />}
                    {showExplanations && isSelected && !isCorrect && <IconX className="ml-auto text-rose-600" />}
                  </button>
                );
              })}
            </div>

            {showExplanations && (
              <div className="mt-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 bg-slate-100 rounded-3xl border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <IconCheck className="w-5 h-5 text-emerald-600" /> 기본 해설
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">{currentQ.explanation}</p>
                  
                  {aiExplanations[currentQ.id] ? (
                    <div className="bg-white p-6 rounded-2xl border border-cyan-100 shadow-sm">
                      <h4 className="font-bold text-cyan-600 mb-4 flex items-center gap-2">
                        <IconSparkles className="text-cyan-500" /> AI 공조냉동 튜터링
                      </h4>
                      <div className="prose prose-sm text-slate-700 whitespace-pre-wrap">
                        {aiExplanations[currentQ.id]}
                      </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => requestAI(currentQ)}
                      disabled={loadingAI[currentQ.id]}
                      className="w-full py-3 bg-white text-cyan-600 rounded-xl font-bold border border-cyan-200 hover:bg-cyan-50 transition flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loadingAI[currentQ.id] ? (
                        <>
                          <div className="w-4 h-4 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin"></div>
                          <span>AI 분석 중...</span>
                        </>
                      ) : (
                        <>
                          <IconSparkles />
                          <span>AI 전문 강사에게 심화 해설 요청</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="mt-12 flex items-center justify-between pb-20">
              <button 
                onClick={() => navigateQuestion(-1)}
                disabled={state.currentQIndex === 0}
                className="px-6 py-3 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold disabled:opacity-30 hover:bg-slate-50 transition"
              >
                이전
              </button>
              <button 
                onClick={() => navigateQuestion(1)}
                disabled={state.currentQIndex === (state.currentSession?.questions.length || 0) - 1}
                className="px-6 py-3 bg-cyan-600 text-white rounded-xl font-bold disabled:opacity-30 hover:bg-cyan-700 transition"
              >
                다음
              </button>
            </div>
          </div>
        </div>

        <aside className="hidden lg:block w-80 bg-white border-l border-slate-200 p-6 overflow-y-auto custom-scrollbar">
          <h3 className="font-bold text-slate-800 mb-4 pb-4 border-b border-slate-100">OMR 답안지</h3>
          <div className="grid grid-cols-5 gap-2">
            {state.currentSession?.questions.map((q, idx) => {
              const isAnswered = state.answers[q.id] !== undefined;
              const isCurrent = state.currentQIndex === idx;
              
              let style = "bg-slate-50 text-slate-400 border-slate-100";
              if (state.mode === 'REVIEW') {
                style = state.answers[q.id] === q.correctAnswer ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100";
              } else if (isCurrent) {
                style = "bg-cyan-600 text-white border-cyan-600 shadow-md scale-105 z-10 font-black";
              } else if (isAnswered) {
                style = "bg-cyan-50 text-cyan-600 border-cyan-100 font-bold";
              }

              return (
                <button 
                  key={idx}
                  onClick={() => jumpToQuestion(idx)}
                  className={`h-10 text-xs rounded-lg border transition-all duration-200 hover:scale-105 flex items-center justify-center ${style}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </aside>

        <div className="lg:hidden fixed bottom-6 right-6 z-40">
          <button 
            onClick={() => setShowMobileOmr(true)}
            className="w-14 h-14 bg-slate-800 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-transform"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" /></svg>
          </button>
        </div>

        {showMobileOmr && (
          <div className="lg:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex flex-col">
            <div className="mt-auto bg-white rounded-t-[3rem] p-8 max-h-[80vh] flex flex-col shadow-[0_-20px_50px_-12px_rgba(0,0,0,0.3)]">
              <div className="w-16 h-1.5 bg-slate-200 rounded-full mx-auto mb-8 cursor-pointer" onClick={() => setShowMobileOmr(false)}></div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-slate-800">문항 이동</h3>
                <button onClick={() => setShowMobileOmr(false)} className="p-2 text-slate-400">
                  <IconX />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-6 gap-2 pb-10">
                  {state.currentSession?.questions.map((q, idx) => {
                    const isAnswered = state.answers[q.id] !== undefined;
                    const isCurrent = state.currentQIndex === idx;
                    let style = "bg-slate-50 text-slate-400";
                    if (state.mode === 'REVIEW') {
                      style = state.answers[q.id] === q.correctAnswer ? "bg-emerald-500 text-white" : "bg-rose-500 text-white";
                    } else if (isCurrent) {
                      style = "bg-cyan-600 text-white";
                    } else if (isAnswered) {
                      style = "bg-cyan-100 text-cyan-600";
                    }
                    return (
                      <button 
                        key={idx}
                        onClick={() => jumpToQuestion(idx)}
                        className={`h-12 rounded-xl text-xs font-bold ${style}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
