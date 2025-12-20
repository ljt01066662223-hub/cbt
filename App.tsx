
import React, { useState, useEffect, useMemo } from 'react';
import { AppMode, AppState, ExamSession, Question, Difficulty, CertificationItem } from './types';
import { CERTIFICATIONS, generateSessionsForCert } from './constants';
import { getAIExplanation } from './services/geminiService';
import { IconHome, IconClock, IconCheck, IconX, IconSparkles } from './components/Icons';

const IconShare = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-2.684 3 3 0 000 2.684zm0 12.684a3 3 0 100-2.684 3 3 0 000 2.684z" />
  </svg>
);

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    mode: 'HOME',
    selectedCert: CERTIFICATIONS[0], // 첫 화면 전기기능장 고정
    currentSession: null,
    currentQIndex: 0,
    answers: {},
    timeLeft: CERTIFICATIONS[0].timeLimit,
    isTimerRunning: false,
  });

  const [aiExplanations, setAiExplanations] = useState<Record<number, string>>({});
  const [loadingAI, setLoadingAI] = useState<Record<number, boolean>>({});
  const [isCertSelectOpen, setIsCertSelectOpen] = useState(false);
  const [certSearch, setCertSearch] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const currentSessions = useMemo(() => {
    return generateSessionsForCert(state.selectedCert);
  }, [state.selectedCert]);

  const filteredCerts = useMemo(() => {
    return CERTIFICATIONS.filter(cert => 
      cert.name.toLowerCase().includes(certSearch.toLowerCase()) || 
      cert.category.toLowerCase().includes(certSearch.toLowerCase())
    );
  }, [certSearch]);

  const handleSyncQuestions = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      alert(`${state.selectedCert.name}의 실시간 학습 데이터셋이 로드되었습니다.`);
    }, 600);
  };

  const handleShare = async () => {
    const shareTitle = "CBT학습기교육용(베타버전_탄)";
    const shareText = `${shareTitle}\n[${state.selectedCert.name}] 학습을 시작해보세요! 1,000개 핵심 키워드 무한 반복 학습 가능.\n${window.location.href}`;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: `${state.selectedCert.name} 학습 공유`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        alert('앱 주소가 복사되었습니다! 카카오톡 대화창에 붙여넣어 공유해보세요.');
      }
    } catch (err) {
      console.error(err);
    }
  };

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
    setState(prev => ({
      ...prev,
      mode,
      currentSession: session,
      currentQIndex: 0,
      answers: {},
      timeLeft: state.selectedCert.timeLimit,
      isTimerRunning: mode === 'TEST',
    }));
    setAiExplanations({});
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

  const handleSubmit = () => {
    if (state.mode === 'TEST' && !confirm('시험을 종료하고 제출하시겠습니까?')) return;
    setState(prev => ({ ...prev, mode: 'RESULT', isTimerRunning: false }));
  };

  // 홈 버튼 강제 초기화 로직
  const forceGoHome = () => {
    setState(prev => ({
      mode: 'HOME',
      selectedCert: prev.selectedCert,
      currentSession: null,
      currentQIndex: 0,
      answers: {},
      timeLeft: prev.selectedCert.timeLimit,
      isTimerRunning: false,
    }));
    setAiExplanations({});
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

  const getCertIcon = (type: string, size: string = "w-10 h-10") => {
    switch (type) {
      case 'elec': return <svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
      case 'drive': return <svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17h5l1.5-1.5H13" /></svg>;
      case 'mech': return <svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
      case 'it': return <svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
      case 'safe': return <svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>;
      default: return <svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>;
    }
  };

  if (state.mode === 'HOME') {
    return (
      <div className="min-h-[100dvh] bg-slate-100 flex flex-col items-center overflow-y-auto custom-scrollbar">
        <div className="w-full max-w-4xl bg-white rounded-b-[3rem] sm:rounded-[3rem] shadow-2xl p-6 md:p-12 text-center relative mb-10 overflow-hidden flex flex-col flex-shrink-0">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
          
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xs font-black text-slate-400 tracking-[0.3em] uppercase">CBT학습기교육용(베타버전_탄)</h1>
            <button 
              onClick={handleShare}
              className="p-3 bg-slate-50 border border-slate-200 text-slate-500 rounded-2xl hover:bg-white hover:text-indigo-600 transition-all shadow-sm active:scale-90 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
              title="앱 공유"
            >
              <IconShare className="w-4 h-4" /> 공유하기
            </button>
          </div>

          <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-50 text-slate-700 rounded-3xl mb-8 shadow-inner border border-slate-100 flex-shrink-0 mx-auto">
            {getCertIcon(state.selectedCert.iconType, "w-10 h-10")}
          </div>
          
          <div className="flex flex-col items-center gap-6 mb-12">
            <div className="flex flex-col md:flex-row items-center gap-4 w-full justify-center">
              <button 
                onClick={() => setIsCertSelectOpen(true)}
                className="w-full md:w-auto flex items-center justify-between gap-6 px-6 py-5 bg-slate-50 border-2 border-slate-200 rounded-[2rem] hover:border-indigo-500 hover:bg-white transition-all shadow-sm active:scale-95"
              >
                <div className="text-left">
                  <span className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">{state.selectedCert.category}</span>
                  <span className="text-xl font-black text-slate-800 tracking-tight">{state.selectedCert.name}</span>
                </div>
                <div className="p-2 bg-slate-200 rounded-xl">
                  <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </button>
              
              <button 
                onClick={handleSyncQuestions}
                disabled={isSyncing}
                className={`w-full md:w-auto flex items-center justify-center gap-3 px-8 py-5 rounded-[2rem] font-black text-base shadow-lg shadow-indigo-600/10 transition-all active:scale-95 ${
                  isSyncing ? 'bg-slate-100 text-slate-400' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {isSyncing ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-slate-400"></div> : <IconSparkles />}
                문제불러오기
              </button>
            </div>
          </div>

          <div className="grid gap-3 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar text-left bg-slate-50/50 p-4 rounded-3xl border border-slate-100 shadow-inner flex-grow">
            {currentSessions.map(session => (
              <div key={session.id} className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 transition-all hover:border-indigo-400 group">
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 text-lg group-hover:text-indigo-600">{session.title}</h3>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase font-black tracking-widest">실시간 1,000개 키워드 자동 변환 알고리즘 적용</p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <button onClick={() => startExam(session, 'PRACTICE')} className="flex-1 md:flex-none px-6 py-3.5 bg-slate-800 text-white text-xs font-black rounded-xl hover:bg-black transition-all">연습</button>
                  <button onClick={() => startExam(session, 'TEST')} className="flex-1 md:flex-none px-6 py-3.5 border-2 border-slate-800 text-slate-800 text-xs font-black rounded-xl hover:bg-slate-100 transition-all">시험</button>
                </div>
              </div>
            ))}
          </div>
          <div className="h-10"></div>
        </div>

        {isCertSelectOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col h-[85dvh] border border-white/20 animate-in zoom-in-95">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-xl font-black text-slate-900 tracking-tight">응시 종목 선택</h2>
                <button onClick={() => setIsCertSelectOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors"><IconX className="w-6 h-6 text-slate-500" /></button>
              </div>
              <div className="px-8 py-4">
                <input 
                  type="text" 
                  placeholder="종목명 검색..." 
                  className="w-full px-6 py-4 bg-slate-100 border-2 border-transparent rounded-2xl focus:bg-white focus:border-indigo-500 outline-none transition-all font-bold"
                  value={certSearch}
                  onChange={(e) => setCertSearch(e.target.value)}
                />
              </div>
              <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 sm:grid-cols-2 gap-3 custom-scrollbar">
                {filteredCerts.map(cert => (
                  <button
                    key={cert.id}
                    onClick={() => { setState(prev => ({ ...prev, selectedCert: cert })); setIsCertSelectOpen(false); }}
                    className={`p-5 rounded-2xl border-2 text-left transition-all ${state.selectedCert.id === cert.id ? 'border-indigo-600 bg-indigo-50 shadow-md' : 'border-slate-100 hover:border-slate-300 bg-white'}`}
                  >
                    <span className="text-[9px] font-black text-slate-400 block mb-1 uppercase tracking-widest">{cert.category}</span>
                    <span className="font-bold text-slate-800">{cert.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const currentQ = state.currentSession?.questions[state.currentQIndex];

  return (
    <div className="h-[100dvh] bg-slate-100 flex flex-col items-center overflow-hidden">
       {state.mode === 'RESULT' && (
         <div className="flex-1 flex items-center justify-center p-4">
           <div className="w-full max-w-md bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 border border-slate-100">
             <div className={`p-12 text-center text-white ${Math.round((state.currentSession?.questions.filter(q => state.answers[q.id] === q.correctAnswer).length || 0) / (state.currentSession?.questions.length || 1) * 100) >= 60 ? 'bg-emerald-500' : 'bg-rose-500'}`}>
               <h2 className="text-5xl font-black mb-3 tracking-tighter uppercase">{Math.round((state.currentSession?.questions.filter(q => state.answers[q.id] === q.correctAnswer).length || 0) / (state.currentSession?.questions.length || 1) * 100) >= 60 ? '합격' : '불합격'}</h2>
               <p className="text-2xl font-black opacity-90">SCORE: {Math.round((state.currentSession?.questions.filter(q => state.answers[q.id] === q.correctAnswer).length || 0) / (state.currentSession?.questions.length || 1) * 100)} / 100</p>
             </div>
             <div className="p-10 space-y-4">
                <button onClick={() => setState(prev => ({ ...prev, mode: 'REVIEW' }))} className="w-full py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-xl active:scale-95 uppercase">리뷰 및 해설 보기</button>
                <button onClick={forceGoHome} className="w-full py-5 border-2 border-slate-200 text-slate-500 font-black rounded-2xl hover:bg-slate-50 transition-all uppercase">첫 화면으로 돌아가기</button>
             </div>
           </div>
         </div>
       )}

       {(state.mode === 'PRACTICE' || state.mode === 'TEST' || state.mode === 'REVIEW') && state.currentSession && currentQ && (
         <div className="w-full max-w-5xl bg-white sm:rounded-[2.5rem] shadow-2xl flex flex-col h-full sm:h-[94dvh] sm:my-4 overflow-hidden border border-slate-100">
            <header className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white z-10 shrink-0">
               <div className="flex items-center gap-3">
                  <button onClick={forceGoHome} className="p-3 hover:bg-slate-100 rounded-2xl transition-all border border-slate-100 shadow-sm active:scale-90"><IconHome className="w-5 h-5" /></button>
                  <div className="overflow-hidden">
                    <h2 className="font-black text-slate-800 text-xs sm:text-lg leading-tight truncate max-w-[150px] sm:max-w-none">{state.currentSession.title}</h2>
                    <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-md mt-1 inline-block">종목: {state.selectedCert.name}</span>
                  </div>
               </div>
               <div className="flex items-center gap-3">
                 {state.mode === 'TEST' && (
                   <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-black text-slate-600 shadow-inner text-[10px]">
                     <IconClock className="w-4 h-4" /> {formatTime(state.timeLeft)}
                   </div>
                 )}
                 <button onClick={handleSubmit} className="px-5 py-2.5 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-700 transition-all shadow-lg active:scale-95 text-xs">제출</button>
               </div>
            </header>
            
            <div className="flex-1 flex overflow-hidden relative">
               <div className="flex-1 overflow-y-auto p-6 sm:p-14 custom-scrollbar text-left bg-slate-50/20 pb-32">
                  <div className="flex items-center gap-2 mb-6">
                     <span className="bg-slate-900 text-white px-4 py-1.5 rounded-xl font-black text-[10px] shadow-lg uppercase">Q{state.currentQIndex + 1}</span>
                     <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-100 px-3 py-1.5 rounded-xl border border-indigo-200">
                        {currentQ.subject}
                     </span>
                  </div>
                  <h3 className="text-xl sm:text-3xl font-black text-slate-800 mb-8 sm:mb-12 leading-snug break-keep whitespace-pre-wrap">{currentQ.question}</h3>
                  
                  <div className="space-y-3">
                    {currentQ.options.map((opt, oIdx) => {
                      const isSelected = state.answers[currentQ.id] === oIdx;
                      const isCorrect = oIdx === currentQ.correctAnswer;
                      const showResult = state.mode === 'REVIEW' || (state.mode === 'PRACTICE' && state.answers[currentQ.id] !== undefined);
                      
                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleAnswerSelect(currentQ.id, oIdx)}
                          className={`w-full p-5 sm:p-8 text-left rounded-2xl sm:rounded-3xl border-2 transition-all flex items-center gap-4 sm:gap-6 group ${
                            showResult 
                              ? isCorrect ? 'border-emerald-500 bg-emerald-50' : isSelected ? 'border-rose-500 bg-rose-50' : 'border-slate-100 opacity-60'
                              : isSelected ? 'border-indigo-600 bg-indigo-50 ring-4 ring-indigo-500/10' : 'border-slate-100 bg-white hover:border-slate-300'
                          }`}
                        >
                          <span className={`w-8 h-8 sm:w-12 sm:h-12 flex-shrink-0 flex items-center justify-center rounded-xl font-black text-xs sm:text-lg transition-all border-2 ${
                            showResult 
                              ? isCorrect ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg' : isSelected ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-200 text-slate-400'
                              : isSelected ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'border-slate-200 text-slate-400'
                          }`}>{oIdx + 1}</span>
                          <span className="flex-1 font-bold text-base sm:text-xl text-slate-700 leading-normal">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {(state.mode === 'REVIEW' || (state.mode === 'PRACTICE' && state.answers[currentQ.id] !== undefined)) && (
                    <div className="mt-8 p-6 sm:p-12 bg-white border-2 border-slate-100 rounded-[2.5rem] shadow-xl animate-in slide-in-from-top-4 duration-500">
                       <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                          <h4 className="font-black text-slate-800 text-xl flex items-center gap-3 w-full">
                            <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                            전문 분석 해설
                          </h4>
                          <button onClick={() => requestAI(currentQ)} className="w-full sm:w-auto px-5 py-3 bg-slate-50 border border-slate-200 text-indigo-600 font-black text-[10px] rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-50 transition-all shadow-sm active:scale-95 uppercase tracking-widest">
                             <IconSparkles className="w-4 h-4" /> AI 원리 해설
                          </button>
                       </div>
                       <div className="text-slate-600 text-base sm:text-xl leading-relaxed mb-6 bg-slate-50 p-6 rounded-2xl border border-slate-100 font-medium">
                          {currentQ.explanation}
                       </div>
                       {aiExplanations[currentQ.id] && (
                         <div className="mt-8 pt-8 border-t-2 border-dashed border-slate-100 text-slate-800 text-base leading-relaxed whitespace-pre-wrap animate-in fade-in duration-700 font-medium">
                            {aiExplanations[currentQ.id]}
                         </div>
                       )}
                    </div>
                  )}
               </div>

               {/* 데스크탑 진행현황 바 */}
               <div className="w-80 border-l border-slate-100 bg-white p-8 flex flex-col hidden lg:flex overflow-y-auto custom-scrollbar">
                  <h4 className="font-black text-slate-400 mb-8 flex justify-between items-center text-[10px] uppercase tracking-[0.2em]">
                    <span>진행 현황</span>
                    <span className="text-indigo-600 font-black">{state.currentQIndex + 1} / {state.currentSession.questions.length}</span>
                  </h4>
                  <div className="grid grid-cols-5 gap-2 mb-10 overflow-y-auto custom-scrollbar p-1">
                     {state.currentSession.questions.map((q, idx) => (
                        <button
                          key={q.id}
                          onClick={() => setState(prev => ({ ...prev, currentQIndex: idx }))}
                          className={`h-10 rounded-lg text-[10px] font-black border-2 transition-all active:scale-90 ${
                            state.currentQIndex === idx ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-md' : 
                            state.answers[q.id] !== undefined ? 'border-slate-800 bg-slate-800 text-white shadow-sm' :
                            'border-slate-100 bg-white text-slate-400 hover:border-slate-200'
                          }`}
                        >
                          {idx + 1}
                        </button>
                     ))}
                  </div>
                  <div className="mt-auto space-y-2">
                     <button onClick={() => navigateQuestion(-1)} disabled={state.currentQIndex === 0} className="w-full py-4 bg-white border-2 border-slate-200 rounded-xl font-black text-slate-500 hover:bg-slate-50 disabled:opacity-30 transition-all uppercase text-[10px] tracking-widest">이전</button>
                     <button onClick={() => navigateQuestion(1)} disabled={state.currentQIndex === state.currentSession.questions.length - 1} className="w-full py-4 bg-slate-900 text-white rounded-xl font-black hover:bg-black disabled:opacity-30 transition-all uppercase text-[10px] tracking-widest">다음</button>
                  </div>
               </div>
            </div>

            {/* 모바일 하단 내비게이션 바 (짤림 방지) */}
            <div className="lg:hidden p-4 bg-white border-t border-slate-100 flex gap-3 sticky bottom-0 z-20 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] shrink-0">
               <button onClick={() => navigateQuestion(-1)} disabled={state.currentQIndex === 0} className="flex-1 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-500 disabled:opacity-30 text-xs shadow-sm uppercase tracking-widest">이전</button>
               <button onClick={() => navigateQuestion(1)} disabled={state.currentQIndex === state.currentSession.questions.length - 1} className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black disabled:opacity-30 text-xs shadow-xl uppercase tracking-widest">다음</button>
            </div>
         </div>
       )}
    </div>
  );
};

export default App;
