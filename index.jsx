import React, { useState, useEffect } from 'react';
import { 
  Crown, Shield, User, Ghost, CheckCircle2, XCircle, 
  Trophy, Play, Star, Clock, Cpu, Sparkles
} from 'lucide-react';

const ROLES = ['king', 'minister', 'police', 'thief'];
const PLAYERS = [
  { id: 0, name: "You", avatar: "😎" },
  { id: 1, name: "Beta", avatar: "🤖" },
  { id: 2, name: "Gamma", avatar: "🐱" },
  { id: 3, name: "Delta", avatar: "🦊" }
];

const App = () => {
  const [gameState, setGameState] = useState('start'); 
  const [currentRound, setCurrentRound] = useState(1);
  const [totalScores, setTotalScores] = useState([0, 0, 0, 0]);
  const [roundRoles, setRoundRoles] = useState([]);
  const [userRole, setUserRole] = useState(null);
  const [selectedCardIdx, setSelectedCardIdx] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [timeoutOccurred, setTimeoutOccurred] = useState(false);
  const [aiMinisterChoice, setAiMinisterChoice] = useState(null);

  // --- CPU Game Logic ---
  const startCpuRound = () => {
    const shuffled = [...ROLES].sort(() => Math.random() - 0.5);
    setRoundRoles(shuffled);
    setUserRole(shuffled[0]);
    setSelectedCardIdx(null);
    setIsCorrect(null);
    setAiMinisterChoice(null);
    setTimeLeft(15);
    setTimeoutOccurred(false);
    setGameState('assigning');
  };

  // Minister AI behavior: Decide automatically if user isn't the Minister
  useEffect(() => {
    if (gameState === 'playing' && userRole !== 'minister') {
      const aiThinkTimer = setTimeout(() => handleConfirm(), 3000);
      return () => clearTimeout(aiThinkTimer);
    }
  }, [gameState, userRole]);

  // Timer logic
  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      handleTimeout();
    }
    return () => clearInterval(timer);
  }, [timeLeft, gameState]);

  const handleTimeout = () => {
    setTimeoutOccurred(true);
    handleConfirm(true); 
  };

  const handleConfirm = async (forcedFail = false) => {
    if (gameState === 'result') return;
    
    const policeIdx = roundRoles.indexOf('police');
    const thiefIdx = roundRoles.indexOf('thief');
    let correct = false;
    let choice = null;

    if (userRole === 'minister' && !forcedFail) {
      choice = selectedCardIdx;
      correct = selectedCardIdx === policeIdx;
    } else if (forcedFail) {
      correct = false;
    } else {
      // AI Logic: Mistake probability (around 50/50 between two hidden)
      const hiddenIndices = [policeIdx, thiefIdx];
      choice = hiddenIndices[Math.floor(Math.random() * 2)];
      correct = choice === policeIdx;
    }

    const k = roundRoles.indexOf('king'), m = roundRoles.indexOf('minister'), p = roundRoles.indexOf('police'), t = roundRoles.indexOf('thief');
    const newScores = [...totalScores];
    newScores[k] += 100; 
    newScores[m] += correct ? 50 : 0; 
    newScores[p] += 25; 
    newScores[t] += correct ? 0 : 50;

    setAiMinisterChoice(choice); 
    setIsCorrect(correct); 
    setTotalScores(newScores); 
    setGameState('result');
  };

  const nextAction = () => {
    if (currentRound < 3) { 
      setCurrentRound(p => p + 1); 
      startCpuRound(); 
    } else { 
      setGameState('game_over'); 
    }
  };

  const resetGame = () => {
    setGameState('start'); 
    setCurrentRound(1); 
    setTotalScores([0, 0, 0, 0]); 
  };

  // --- Playful Theme System ---
  const themes = {
    king: { 
      bg: "bg-[#FFD700]", 
      border: "border-[#CCAC00]", 
      shadow: "shadow-[#B29600]", 
      text: "text-[#5C4D00]", 
      icon: <Crown fill="currentColor" />, 
      label: "KING" 
    },
    minister: { 
      bg: "bg-[#40E0D0]", 
      border: "border-[#20B2AA]", 
      shadow: "shadow-[#1A8E88]", 
      text: "text-[#004D47]", 
      icon: <User fill="currentColor" />, 
      label: "MINISTER" 
    },
    police: { 
      bg: "bg-[#7B68EE]", 
      border: "border-[#5A4FCF]", 
      shadow: "shadow-[#483D8B]", 
      text: "text-[#241F4D]", 
      icon: <Shield fill="currentColor" />, 
      label: "POLICE" 
    },
    thief: { 
      bg: "bg-[#FF6B6B]", 
      border: "border-[#E05A5A]", 
      shadow: "shadow-[#C04D4D]", 
      text: "text-[#5C1A1A]", 
      icon: <Ghost fill="currentColor" />, 
      label: "THIEF" 
    },
    hidden: { 
      bg: "bg-[#3D405B]", 
      border: "border-[#2D2F44]", 
      shadow: "shadow-[#1E202E]", 
      text: "text-white/40", 
      icon: <span className="text-2xl font-black italic">?</span>, 
      label: "HIDDEN" 
    }
  };

  const Card = ({ role, index }) => {
    const isRevealed = gameState === 'result' || gameState === 'game_over' || role === 'king' || role === 'minister';
    const theme = isRevealed ? themes[role] : themes.hidden;
    const isSelected = selectedCardIdx === index || aiMinisterChoice === index;

    const positions = [
      "bottom-10 left-1/2 -translate-x-1/2",
      "left-6 top-1/2 -translate-y-1/2 rotate-[-5deg]",
      "top-10 left-1/2 -translate-x-1/2",
      "right-6 top-1/2 -translate-y-1/2 rotate-[5deg]",
    ];

    const pName = PLAYERS[index].name;
    const avatar = PLAYERS[index].avatar;

    return (
      <div 
        onClick={() => userRole === 'minister' && !isRevealed && gameState === 'playing' && setSelectedCardIdx(index)}
        className={`absolute ${positions[index]} flex flex-col items-center transition-all duration-300 z-10`}
      >
        <div className="mb-2 bg-white rounded-full px-3 py-1 border-2 border-slate-900 flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
           <span className="text-xs">{avatar}</span>
           <span className="text-[10px] font-black text-slate-800 uppercase tracking-tighter truncate w-14">{pName}</span>
        </div>
        <div className={`
          relative w-24 h-32 rounded-2xl cursor-pointer border-4 transition-all
          ${theme.bg} ${theme.border} ${theme.shadow}
          ${isSelected ? 'scale-110 -translate-y-2' : 'hover:scale-105'}
          shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center
        `}>
          <div className={`${theme.text} mb-2`}>{theme.icon}</div>
          <div className={`text-[10px] font-black ${theme.text}`}>{isRevealed ? theme.label : "???"}</div>
          {isSelected && (
            <div className="absolute -top-3 bg-white border-2 border-black rounded-full px-2 py-0.5 text-[8px] font-black text-black">
              TARGET
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-screen max-w-[430px] mx-auto overflow-hidden bg-[#F4F1DE] font-sans select-none border-x-4 border-slate-900 shadow-2xl">
      {/* Decorative Indie Grid Background */}
      <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(#3D405B 1.5px, transparent 0)', backgroundSize: '24px 24px'}}></div>
      
      {/* HUD */}
      {gameState !== 'start' && (
        <nav className="relative z-30 pt-10 px-6 flex justify-between items-center">
          <div className="bg-[#E07A5F] border-2 border-black rounded-xl px-3 py-1 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
            <Trophy size={14} className="text-white" />
            <span className="text-xs font-black text-white">RD {currentRound}/3</span>
          </div>
          
          {(gameState === 'playing') && (
            <div className={`flex items-center gap-2 px-3 py-1 rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-colors ${timeLeft <= 5 ? 'bg-red-500 animate-pulse text-white' : 'bg-white text-slate-800'}`}>
              <Clock size={14} />
              <span className="text-xs font-mono font-black">{timeLeft}s</span>
            </div>
          )}

          <div className="bg-[#81B29A] border-2 border-black rounded-xl px-3 py-1 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
            <Star size={14} className="text-white" />
            <span className="text-xs font-black text-white">{totalScores[0]}</span>
          </div>
        </nav>
      )}

      {/* Start Screen */}
      {gameState === 'start' && (
        <div className="relative z-40 inset-0 h-full flex flex-col items-center justify-center px-8 text-center animate-in fade-in">
          <div className="relative mb-12">
            <div className="absolute -inset-4 bg-[#FFD700] rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] -rotate-6"></div>
            <div className="relative bg-white border-4 border-black rounded-3xl px-8 py-4 rotate-3 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h1 className="text-5xl font-black text-slate-900 tracking-tighter italic">CHOR<br/><span className="text-[#E07A5F]">POLICE</span></h1>
            </div>
          </div>
          
          <div className="w-full space-y-6">
            <button 
              onClick={() => startCpuRound()}
              className="w-full group relative bg-[#40E0D0] border-4 border-black rounded-3xl p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
            >
              <div className="flex items-center justify-center">
                <span className="text-4xl font-black text-slate-900 italic">START GAME</span>
              </div>
            </button>
          </div>
          
          <p className="mt-12 text-slate-500 font-bold text-xs">A SOCIAL DEDUCTION ADVENTURE</p>
        </div>
      )}

      {/* Identity Reveal */}
      {gameState === 'assigning' && (
        <div className={`relative z-40 inset-0 h-full flex flex-col items-center justify-center ${userRole ? themes[userRole].bg : 'bg-white'} transition-colors`}>
          <div className="bg-white border-4 border-black rounded-full px-6 py-2 mb-8 rotate-[-2deg] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-sm font-black tracking-widest text-slate-800 uppercase">You Are The</span>
          </div>
          
          <div className={`w-56 h-72 rounded-[40px] bg-white border-8 border-black flex flex-col items-center justify-center gap-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] rotate-2 animate-in zoom-in duration-500`}>
             <div className={`scale-[2] p-4 rounded-full ${userRole ? themes[userRole].text : ''}`}>{userRole ? themes[userRole].icon : ''}</div>
             <div className={`text-4xl font-black italic tracking-tighter ${userRole ? themes[userRole].text : ''}`}>{userRole ? themes[userRole].label : "???"}</div>
          </div>
          
          <button 
            onClick={() => setGameState('playing')} 
            className="mt-16 bg-slate-900 text-white px-12 py-5 rounded-[24px] font-black text-xl shadow-[6px_6px_0px_0px_#444] active:translate-y-1 active:shadow-none transition-all"
          >
            LET'S PLAY!
          </button>
        </div>
      )}

      {/* Main Table View */}
      {(gameState === 'playing' || gameState === 'result') && (
        <div className="relative h-full flex flex-col">
          <header className="pt-10 px-8 text-center z-10">
            <div className="inline-block bg-white border-4 border-black px-4 py-1 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rotate-[-1deg]">
              <h2 className="text-lg font-black text-slate-800 uppercase italic">
                {userRole === 'minister' ? "Make Your Move!" : "Minister Thinking..."}
              </h2>
            </div>
          </header>

          <div className="flex-1 relative">
             <div className="absolute inset-0 m-auto w-64 h-64 border-8 border-slate-900/5 rounded-full flex items-center justify-center">
                <div className="w-48 h-48 border-4 border-slate-900/5 rounded-full animate-ping"></div>
             </div>
             {roundRoles.map((role, i) => (
                <Card key={i} role={role} index={i} />
             ))}
          </div>

          <footer className="pb-12 px-10 z-10">
            {userRole === 'minister' ? (
              <button 
                onClick={() => handleConfirm()}
                disabled={selectedCardIdx === null || gameState === 'result'}
                className="w-full h-20 bg-[#40E0D0] border-4 border-black rounded-[32px] font-black text-2xl text-[#004D47] shadow-[6px_6px_0px_0px_#1A8E88] active:translate-y-1 active:shadow-none transition-all disabled:opacity-30"
              >
                ACCUSE!
              </button>
            ) : (
              <div className="w-full h-20 bg-white border-4 border-black rounded-[32px] flex items-center justify-center gap-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
                 <div className="w-4 h-4 bg-[#FFD700] rounded-full animate-bounce"></div>
                 <span className="font-black text-slate-500 uppercase text-xs tracking-widest">Waiting for Minister...</span>
              </div>
            )}
          </footer>
        </div>
      )}

      {/* Result Modal */}
      {gameState === 'result' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center px-6 animate-in fade-in">
          <div className="absolute inset-0 bg-[#3D405B]/80 backdrop-blur-sm"></div>
          <div className="relative w-full max-w-[340px] bg-white border-8 border-black rounded-[48px] p-8 text-center shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
            <div className={`w-24 h-24 mx-auto rounded-full border-4 border-black flex items-center justify-center mb-6 ${isCorrect ? 'bg-[#81B29A]' : 'bg-[#E07A5F]'} shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -rotate-6`}>
              {isCorrect ? <Sparkles size={48} className="text-white" /> : <XCircle size={48} className="text-white" />}
            </div>
            <h3 className="text-5xl font-black italic mb-2 tracking-tighter uppercase">{isCorrect ? 'YAY!' : 'OOF!'}</h3>
            <p className="text-xs font-black text-slate-400 mb-8 uppercase tracking-widest">
              {timeoutOccurred ? 'TOO SLOW!' : (isCorrect ? 'CASE CLOSED' : 'THEY GOT AWAY')}
            </p>
            
            <div className="space-y-3 mb-8">
               {roundRoles.map((r, i) => {
                 const pName = PLAYERS[i].name;
                 const roleTheme = themes[r];
                 return (
                   <div key={i} className={`flex justify-between items-center px-4 py-3 rounded-2xl border-2 border-black ${roleTheme.bg} shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`}>
                     <span className={`text-[10px] font-black ${roleTheme.text} uppercase`}>{pName}</span>
                     <span className={`font-black text-sm ${roleTheme.text}`}>+{
                       r === 'king' ? 100 : r === 'minister' ? (isCorrect ? 50 : 0) : r === 'police' ? 25 : (isCorrect ? 0 : 50)
                     }</span>
                   </div>
                 );
               })}
            </div>

            <button 
              onClick={nextAction} 
              className="w-full py-5 bg-[#3D405B] text-white rounded-3xl font-black text-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none transition-all"
            >
              {currentRound < 3 ? 'NEXT ROUND' : 'SEE RESULTS'}
            </button>
          </div>
        </div>
      )}

      {/* Game Over Leaderboard */}
      {gameState === 'game_over' && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-[#F4F1DE] p-8 animate-in zoom-in">
          <div className="bg-[#FFD700] border-8 border-black rounded-[40px] p-8 w-full shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] rotate-[-2deg] mb-12">
            <div className="flex flex-col items-center mb-6">
              <Trophy size={64} className="text-slate-900 mb-2" />
              <h2 className="text-4xl font-black text-slate-900 italic tracking-tighter">FINAL SCORE</h2>
            </div>
            
            <div className="space-y-4">
              {PLAYERS.map((p, i) => ({ ...p, score: totalScores[i] }))
                .sort((a, b) => b.score - a.score)
                .map((p, i) => (
                  <div key={i} className={`flex items-center justify-between p-4 rounded-2xl border-4 border-black ${i === 0 ? 'bg-white' : 'bg-white/40'}`}>
                     <div className="flex items-center gap-4">
                       <span className="text-xl font-black italic opacity-30">#{i+1}</span>
                       <span className="font-black text-lg text-slate-800">{p.name}</span>
                     </div>
                     <span className="text-2xl font-black text-[#E07A5F]">{p.score}</span>
                  </div>
                ))}
            </div>
          </div>

          <button onClick={resetGame} className="w-full py-6 bg-slate-900 text-white font-black rounded-3xl shadow-[6px_6px_0px_0px_#444] active:translate-y-1 active:shadow-none transition-all text-2xl italic">
            BACK TO MENU
          </button>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        .animate-in { animation: fadeIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
      `}} />
    </div>
  );
};

export default App;
