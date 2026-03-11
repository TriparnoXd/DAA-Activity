import React, { useState, useEffect, useRef } from 'react';

// Custom styles including fonts and keyframes
const CustomStyles = () => (
    <style dangerouslySetInnerHTML={{
        __html: `
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=JetBrains+Mono:wght@400;700&family=Lato:wght@400;700&display=swap');

    :root {
      --bg-dark: #0A0A0F;
      --accent-gold: #F5C518;
      --neon-green: #00FF88;
      --panel-bg: #111827;
      --text-white: #F9F5E3;
    }

    body {
      background-color: var(--bg-dark);
      color: var(--text-white);
      font-family: 'Lato', sans-serif;
      overflow-x: hidden;
      margin: 0;
    }

    .font-cinzel { font-family: 'Cinzel', serif; }
    .font-mono-custom { font-family: 'JetBrains Mono', monospace; }

    /* Animated Grid Background */
    .grid-bg {
      position: fixed;
      top: 0; left: 0; width: 200vw; height: 200vh;
      background-image: 
        linear-gradient(to right, rgba(0, 255, 136, 0.05) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(0, 255, 136, 0.05) 1px, transparent 1px);
      background-size: 40px 40px;
      animation: gridMove 20s linear infinite;
      z-index: -1;
      transform: translate(-50vw, -50vh) rotate(15deg);
    }

    @keyframes gridMove {
      0% { transform: translate(-50vw, -50vh) rotate(15deg) translateY(0); }
      100% { transform: translate(-50vw, -50vh) rotate(15deg) translateY(40px); }
    }

    /* Glowing Borders */
    .glow-gold {
      box-shadow: 0 0 15px rgba(245, 197, 24, 0.2), inset 0 0 10px rgba(245, 197, 24, 0.1);
      border: 1px solid rgba(245, 197, 24, 0.4);
    }
    
    .glow-gold-hover:hover {
      box-shadow: 0 0 25px rgba(245, 197, 24, 0.5), inset 0 0 15px rgba(245, 197, 24, 0.2);
      border: 1px solid rgba(245, 197, 24, 0.7);
      transform: scale(1.02);
    }

    .glow-green {
      box-shadow: 0 0 20px rgba(0, 255, 136, 0.2), inset 0 0 10px rgba(0, 255, 136, 0.1);
      border: 1px solid rgba(0, 255, 136, 0.4);
    }

    /* Shimmer Sweep */
    .shimmer-card {
      position: relative;
      overflow: hidden;
      transition: all 0.3s ease;
    }
    .shimmer-card::before {
      content: '';
      position: absolute;
      top: -100%; left: -100%; width: 50%; height: 300%;
      background: linear-gradient(to right, transparent, rgba(255,255,255,0.05), transparent);
      transform: rotate(45deg);
      transition: all 0.5s ease;
    }
    .shimmer-card:hover::before {
      left: 200%;
    }

    /* Chest Pulse */
    @keyframes pulseGold {
      0% { filter: drop-shadow(0 0 10px rgba(245, 197, 24, 0.4)); transform: scale(1); }
      50% { filter: drop-shadow(0 0 30px rgba(245, 197, 24, 0.8)); transform: scale(1.05); }
      100% { filter: drop-shadow(0 0 10px rgba(245, 197, 24, 0.4)); transform: scale(1); }
    }
    .chest-pulse { animation: pulseGold 3s infinite ease-in-out; }

    /* History Line Slide In */
    @keyframes slideInLeft {
      from { opacity: 0; transform: translateX(-20px); }
      to { opacity: 1; transform: translateX(0); }
    }
    .history-line { 
      animation: slideInLeft 0.4s ease-out forwards; 
      white-space: pre;
    }

    /* Number Line Transitions */
    .range-bar { transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
    
    /* Active Dot Glow */
    @keyframes dotGlow {
      0% { box-shadow: 0 0 5px #F5C518; }
      50% { box-shadow: 0 0 15px #F5C518, 0 0 30px #F5C518; }
      100% { box-shadow: 0 0 5px #F5C518; }
    }
    .glowing-dot {
      animation: dotGlow 2s infinite;
    }

    /* Coin Burst */
    @keyframes coinBurst {
      0% { transform: scale(0.5) translateY(0); opacity: 0; }
      50% { transform: scale(1.5) translateY(-50px); opacity: 1; }
      100% { transform: scale(1) translateY(-20px); opacity: 0; }
    }
    .coin-burst {
      position: absolute;
      font-size: 3rem;
      animation: coinBurst 1s ease-out forwards;
    }
    
    /* Custom Scrollbar for Terminal */
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: rgba(0, 0, 0, 0.3);
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(0, 255, 136, 0.3);
      border-radius: 3px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background: rgba(0, 255, 136, 0.6);
    }
  `}} />
);

export default function TreasureHunt() {
    const [gamePhase, setGamePhase] = useState('start'); // 'start', 'modeSelect', 'friendInput', 'playing', 'won'
    const [rulesVisible, setRulesVisible] = useState(false);
    const [gameMode, setGameMode] = useState(null); // 'computer' | 'friend'
    const [hiddenNumber, setHiddenNumber] = useState(null);
    const [friendInputVal, setFriendInputVal] = useState('');

    // Game state
    const [low, setLow] = useState(1);
    const [high, setHigh] = useState(100);
    const [stepCount, setStepCount] = useState(0);
    const [history, setHistory] = useState([]);

    const mid = Math.floor((low + high) / 2);
    const optimalSteps = Math.ceil(Math.log2(100)); // 7

    const historyEndRef = useRef(null);

    // Auto-scroll terminal
    useEffect(() => {
        if (historyEndRef.current) {
            historyEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [history]);

    const selectMode = (mode) => {
        setGameMode(mode);
        if (mode === 'computer') {
            const randomTarget = Math.floor(Math.random() * 100) + 1;
            setHiddenNumber(randomTarget);
            setGamePhase('playing');
        } else {
            setGamePhase('friendInput');
        }
    };

    const submitFriendNumber = () => {
        const num = parseInt(friendInputVal, 10);
        if (isNaN(num) || num < 1 || num > 100) {
            alert("Please enter a valid number between 1 and 100.");
            return;
        }
        setHiddenNumber(num);
        setFriendInputVal('');
        setGamePhase('playing');
    };

    const handleGuess = (action) => {
        // If we've already found it or the range is invalid, do nothing.
        if (gamePhase === 'won' || low > high) return;

        // Safety checks against hiddenNumber to prevent user from giving wrong instructions
        if (action === 'smaller' && hiddenNumber >= mid) {
            // The button logic represents what happens to the SEARCH SPACE.
            // "Smaller" means looking in the smaller half (high = mid - 1).
            // If hiddenNumber is >= mid, then this is the wrong choice.
            return;
        }
        if (action === 'greater' && hiddenNumber <= mid) {
            // "Greater" means looking in the greater half (low = mid + 1).
            return;
        }

        const newStep = stepCount + 1;
        let feedback = '';

        if (action === 'smaller') {
            feedback = 'Too High';
            setHigh(mid - 1);
        } else if (action === 'greater') {
            feedback = 'Too Low';
            setLow(mid + 1);
        } else if (action === 'found') {
            feedback = 'Found it!';
            setGamePhase('won');
        }

        setStepCount(newStep);
        setHistory([...history, { step: newStep, guess: mid, feedback }]);
    };

    const resetGame = () => {
        setGamePhase('start');
        setGameMode(null);
        setHiddenNumber(null);
        setLow(1);
        setHigh(100);
        setStepCount(0);
        setHistory([]);
        setFriendInputVal('');
    };

    // Helper properties to dynamically determine the relation
    const isTargetSmaller = hiddenNumber !== null && hiddenNumber < mid;
    const isTargetGreater = hiddenNumber !== null && hiddenNumber > mid;
    const isTargetFound = hiddenNumber !== null && hiddenNumber === mid;

    // Render text padded for ASCII display
    const padStr = (str, len) => {
        const s = String(str);
        return s + ' '.repeat(Math.max(0, len - s.length));
    };

    return (
        <div className="min-h-screen relative font-['Lato',_sans-serif] bg-[#0A0A0F] text-[#F9F5E3] overflow-x-hidden selection:bg-[#00FF88] selection:text-black">
            <CustomStyles />
            <div className="grid-bg"></div>

            {rulesVisible && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#111827] glow-gold p-8 rounded-lg max-w-lg relative">
                        <button onClick={() => setRulesVisible(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl" aria-label="Close Rules">
                            &times;
                        </button>
                        <h3 className="text-3xl font-cinzel text-[#F5C518] mb-6">How to Hunt</h3>
                        <ul className="text-lg space-y-4 text-gray-300">
                            <li><span className="text-[#00FF88] font-bold">1.</span> You are searching for a hidden treasure between 1 and 100.</li>
                            <li><span className="text-[#00FF88] font-bold">2.</span> Using <span className="font-mono-custom text-[#00FF88]">Binary Search</span>, always test the exact middle of your range.</li>
                            <li><span className="text-[#00FF88] font-bold">3.</span> Based on whether the target is smaller or greater, eliminate half the remaining spots!</li>
                        </ul>
                        <p className="mt-6 text-sm text-gray-500 font-mono-custom opacity-80">Efficiency is everything.</p>
                    </div>
                </div>
            )}

            {gamePhase === 'start' && (
                <div className="flex flex-col items-center justify-center min-h-screen relative z-10 p-4">
                    <div className="text-9xl mb-6 chest-pulse cursor-pointer">🪙</div>
                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-cinzel font-bold text-[#F5C518] mb-4 text-center tracking-wider drop-shadow-lg scale-100 transition-transform">
                        TREASURE HUNT
                    </h1>
                    <h2 className="text-lg md:text-2xl text-[#00FF88] font-mono-custom mb-12 tracking-widest text-center shadow-[#00FF88]">
                        Master Binary Search · Divide &amp; Conquer
                    </h2>
                    <div className="flex flex-col md:flex-row gap-6">
                        <button
                            onClick={() => setGamePhase('modeSelect')}
                            className="px-8 py-4 bg-[#111827] text-[#F5C518] font-bold rounded glow-gold-hover text-lg md:text-xl uppercase tracking-widest"
                        >
                            ▶ Start Game
                        </button>
                        <button
                            onClick={() => setRulesVisible(true)}
                            className="px-8 py-4 bg-[#111827] text-[#00FF88] font-bold rounded glow-green text-lg md:text-xl uppercase tracking-widest hover:bg-[#00FF88]/10 transition-colors"
                        >
                            ? Rules
                        </button>
                    </div>
                </div>
            )}

            {gamePhase === 'modeSelect' && (
                <div className="flex flex-col items-center justify-center min-h-screen relative z-10 p-4">
                    <button onClick={() => setGamePhase('start')} className="absolute top-8 left-8 text-gray-400 hover:text-[#F5C518] font-mono-custom transition-colors">&lt; Back</button>

                    <h2 className="text-4xl md:text-5xl font-cinzel text-[#F5C518] mb-12 text-center drop-shadow-lg">
                        Choose Your Hunt
                    </h2>
                    <div className="flex flex-col md:flex-row gap-8 w-full max-w-4xl justify-center">
                        <div
                            className="bg-[#111827] p-8 md:p-12 rounded-xl w-full md:w-96 cursor-pointer shimmer-card glow-gold-hover flex flex-col items-center"
                            onClick={() => selectMode('computer')}
                        >
                            <div className="text-6xl mb-6 text-center shadow-lg">🤖</div>
                            <h3 className="text-2xl lg:text-3xl font-cinzel text-center text-[#F9F5E3] mb-4 font-bold tracking-wider">Computer Hides</h3>
                            <p className="text-gray-400 text-center leading-relaxed">
                                Computer picks a random number. You find it.
                            </p>
                        </div>
                        <div
                            className="bg-[#111827] p-8 md:p-12 rounded-xl w-full md:w-96 cursor-pointer shimmer-card glow-gold-hover flex flex-col items-center"
                            onClick={() => selectMode('friend')}
                        >
                            <div className="text-6xl mb-6 text-center drop-shadow-lg">👥</div>
                            <h3 className="text-2xl lg:text-3xl font-cinzel text-center text-[#F9F5E3] mb-4 font-bold tracking-wider">Friend Hides</h3>
                            <p className="text-gray-400 text-center leading-relaxed">
                                Player 1 secretly types a number. Player 2 searches.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {gamePhase === 'friendInput' && (
                <div className="flex flex-col items-center justify-center min-h-screen relative z-10 w-full px-4">
                    <button onClick={() => setGamePhase('modeSelect')} className="absolute top-8 left-8 text-gray-400 hover:text-[#F5C518] font-mono-custom transition-colors">&lt; Back</button>

                    <div className="bg-[#111827] glow-gold p-8 md:p-12 rounded-xl max-w-md w-full">
                        <h2 className="text-3xl lg:text-4xl font-cinzel text-[#F5C518] mb-4 text-center tracking-wider font-bold">Player 1 Vault</h2>
                        <p className="text-[#F9F5E3]/80 mb-8 text-center text-lg leading-relaxed">
                            Enter a number between 1 and 100 to hide the treasure. Player 2 will try to find it.
                        </p>
                        <input
                            type="password"
                            value={friendInputVal}
                            onChange={e => setFriendInputVal(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && submitFriendNumber()}
                            className="w-full bg-[#0A0A0F] text-[#00FF88] font-mono-custom text-center text-4xl py-6 rounded border border-[#00FF88]/50 focus:outline-none focus:border-[#00FF88] focus:shadow-[0_0_15px_rgba(0,255,136,0.3)] mb-8 transition-shadow"
                            placeholder="000"
                            autoFocus
                        />
                        <button
                            onClick={submitFriendNumber}
                            className="w-full py-4 bg-[#F5C518] text-black font-bold uppercase tracking-widest rounded hover:bg-yellow-400 transition-all hover:scale-[1.02] shadow-[0_0_15px_rgba(245,197,24,0.4)]"
                        >
                            Lock In Number
                        </button>
                    </div>
                </div>
            )}

            {(gamePhase === 'playing' || gamePhase === 'won') && (
                <div className="flex flex-col md:flex-row w-full min-h-screen p-4 md:p-8 gap-8 relative z-10">

                    {/* LEFT PANEL - THE HUNT */}
                    <div className="flex-1 bg-[#111827] rounded-xl p-8 flex flex-col items-center glow-gold border border-[rgba(245,197,24,0.4)]">
                        <div className="w-full relative flex-1 flex flex-col justify-center items-center h-full">
                            <button onClick={resetGame} className="absolute -top-2 left-0 text-gray-400 hover:text-[#F5C518] font-mono-custom transition-colors text-sm">⟲ Restart</button>

                            <h2 className="font-cinzel text-3xl md:text-4xl text-[#F5C518] font-bold mb-6 tracking-widest drop-shadow-md">THE HUNT</h2>

                            <div className="font-mono-custom text-4xl md:text-5xl text-[#F9F5E3] font-bold mb-12">
                                [ <span className="text-[#00FF88]">{low}</span> <span className="text-gray-600 text-3xl">—————</span> <span className="text-[#00FF88]">{high}</span> ]
                            </div>

                            <div className="text-gray-400 uppercase tracking-widest text-sm mb-4 font-bold">Suggested Middle</div>

                            <div className="text-8xl md:text-9xl font-bold text-[#F9F5E3] mb-12 drop-shadow-[0_0_30px_rgba(245,197,24,0.6)] font-mono-custom tracking-tighter">
                                <span className="text-6xl md:text-7xl mr-2">🪙</span>{mid}
                            </div>

                            {/* Game Master feedback text */}
                            <div className="h-10 mb-8 font-mono-custom text-[#00FF88] text-lg text-center font-bold tracking-wider">
                                {gamePhase === 'won' ? (
                                    <span className="text-[#F5C518]">Target Acquired!</span>
                                ) : (
                                    <span>
                                        {isTargetSmaller && "Target is SMALLER"}
                                        {isTargetGreater && "Target is GREATER"}
                                        {isTargetFound && "Target IS " + mid}
                                    </span>
                                )}
                            </div>

                            <div className="flex justify-center gap-4 w-full max-w-lg mx-auto">
                                <button
                                    onClick={() => handleGuess('smaller')}
                                    disabled={!isTargetSmaller || gamePhase === 'won'}
                                    className="flex-[1.2] py-4 bg-gray-800 text-gray-200 rounded font-bold uppercase tracking-wider hover:bg-gray-700 transition-all disabled:opacity-20 disabled:cursor-not-allowed hover:shadow-[0_0_15px_rgba(0,255,136,0.3)] border border-transparent disabled:hover:border-transparent hover:border-[#00FF88]"
                                >
                                    ← Smaller
                                </button>
                                <button
                                    onClick={() => handleGuess('found')}
                                    disabled={!isTargetFound || gamePhase === 'won'}
                                    className="flex-[0.8] py-4 bg-[#F5C518] text-black rounded font-bold uppercase tracking-wider hover:bg-yellow-400 transition-all glow-gold-hover disabled:opacity-20 disabled:cursor-not-allowed"
                                >
                                    🎯
                                </button>
                                <button
                                    onClick={() => handleGuess('greater')}
                                    disabled={!isTargetGreater || gamePhase === 'won'}
                                    className="flex-[1.2] py-4 bg-gray-800 text-gray-200 rounded font-bold uppercase tracking-wider hover:bg-gray-700 transition-all disabled:opacity-20 disabled:cursor-not-allowed hover:shadow-[0_0_15px_rgba(0,255,136,0.3)] border border-transparent disabled:hover:border-transparent hover:border-[#00FF88]"
                                >
                                    Greater →
                                </button>
                            </div>

                            <div className="mt-12 text-gray-400 font-mono-custom text-lg tracking-widest">
                                STEPS TAKEN: <span className="text-[#F5C518] font-bold">{stepCount}</span>
                            </div>
                        </div>

                        {/* NUMBER LINE */}
                        <div className="w-full h-16 relative mt-auto pt-8">
                            <div className="absolute top-1/2 left-0 w-full h-[2px] bg-gray-800 -translate-y-1/2"></div>
                            {low <= high && (
                                <div
                                    className="absolute top-1/2 h-1 bg-[#F5C518] -translate-y-1/2 range-bar rounded-full"
                                    style={{ left: `${((low - 1) / 99) * 100}%`, width: `${((high - low) / 99) * 100}%` }}
                                ></div>
                            )}
                            <div
                                className="absolute top-1/2 w-5 h-5 bg-[#F5C518] rounded-full -translate-y-1/2 -translate-x-1/2 glowing-dot range-bar"
                                style={{ left: `${((mid - 1) / 99) * 100}%` }}
                            ></div>
                            <span className="absolute left-0 top-full mt-2 text-sm text-gray-500 font-mono-custom transform -translate-x-1/2">1</span>
                            <span className="absolute right-0 top-full mt-2 text-sm text-gray-500 font-mono-custom transform translate-x-1/2">100</span>
                        </div>
                    </div>

                    {/* RIGHT PANEL - TERMINAL */}
                    <div className="hidden md:flex flex-1 bg-[#0A0A0F] rounded-xl p-8 font-mono-custom text-[#00FF88] text-base overflow-hidden flex-col glow-green border border-[rgba(0,255,136,0.4)] relative">
                        <div className="whitespace-pre flex-shrink-0 text-[0.95rem] lg:text-base leading-tight">
                            {`┌─────────────────────────────────┐
│  DIVIDE & CONQUER IN ACTION     │
│─────────────────────────────────│
│  Search Space: 100              │
│  Current Range Size: \${padStr(Math.max(0, high - low + 1), 11)}│
│                                 │
│  Recurrence Relation:           │
│  T(n) = T(n/2) + O(1)           │
│                                 │
│  Time Complexity: O(log₂ n)     │
│                                 │
│  Steps Taken:    \${padStr(stepCount, 15)}│
│  Optimal Steps:  7 (log₂100)    │
│                                 │
│  Search History:                │`}
                        </div>

                        <div className="flex-1 overflow-y-auto mt-2 mb-2 custom-scrollbar bg-[#0A0A0F]/50 pl-1 mr-1 text-[0.95rem] lg:text-base pr-8 relative z-10">
                            {history.map((h, i) => (
                                <div key={i} className="history-line text-green-400 flex">
                                    <span className="opacity-70 mr-3">│</span>
                                    <span className="opacity-90 pl-1 text-[0.85rem] lg:text-sm pt-[2px]">Step {h.step}: Guess {padStr(h.guess, 3)} → {h.feedback}</span>
                                </div>
                            ))}
                            {gamePhase === 'playing' && (
                                <div className="text-green-200 animate-pulse mt-1 flex">
                                    <span className="opacity-70 mr-3">│</span>
                                    <span className="opacity-80 pl-1 text-[0.85rem] lg:text-sm pt-[2px]">&gt; Analyzing {padStr(mid, 3)}...</span>
                                </div>
                            )}
                            <div ref={historyEndRef}></div>
                        </div>

                        <div className="whitespace-pre flex-shrink-0 text-[0.95rem] lg:text-base leading-tight mt-auto">
                            {`└─────────────────────────────────┘`}
                        </div>

                        {/* Scanline effect over terminal */}
                        <div className="absolute inset-0 pointer-events-none border border-transparent background-[linear-gradient(to_bottom,transparent_50%,rgba(0,255,136,0.05)_51%)] bg-[length:100%_4px] opacity-20"></div>
                    </div>
                </div>
            )}

            {/* VICTORY OVERLAY */}
            {gamePhase === 'won' && (
                <div className="fixed inset-0 bg-black/90 flex flex-col items-center justify-center z-50 p-4">
                    <div className="text-8xl md:text-9xl mb-8 coin-burst drop-shadow-[0_0_50px_rgba(245,197,24,1)]">🪙</div>
                    <h1 className="text-5xl md:text-7xl font-cinzel text-[#F5C518] mb-4 text-center font-bold tracking-widest drop-shadow-[0_0_15px_rgba(245,197,24,0.5)]">
                        ⚡ TREASURE FOUND! ⚡
                    </h1>

                    <div className="bg-[#111827] glow-green p-8 rounded-xl max-w-lg w-full mt-6 mb-8 border border-[rgba(0,255,136,0.4)]">
                        <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-4">
                            <span className="font-mono-custom text-gray-400 uppercase tracking-widest">Steps Taken</span>
                            <span className="font-mono-custom text-3xl text-[#00FF88] font-bold">{stepCount}</span>
                        </div>
                        <div className="flex justify-between items-center mb-6">
                            <span className="font-mono-custom text-gray-400 uppercase tracking-widest">Optimal Steps</span>
                            <span className="font-mono-custom text-xl text-gray-300">7 (log₂100 ≈ 6.64)</span>
                        </div>
                        <div className="flex justify-between items-center mb-6">
                            <span className="font-mono-custom text-gray-400 uppercase tracking-widest">Efficiency</span>
                            <span className="text-[#F5C518] text-2xl tracking-[0.2em] drop-shadow-[0_0_5px_rgba(245,197,24,0.8)]">
                                {stepCount <= optimalSteps ? '★★★★★' : stepCount <= optimalSteps + 2 ? '★★★★☆' : '★★★☆☆'}
                            </span>
                        </div>
                        <p className="text-center font-mono-custom text-gray-300 text-sm italic leading-relaxed pt-4 border-t border-gray-700">
                            "Each step cut the search space in HALF.<br />That's the power of Divide &amp; Conquer."
                        </p>
                    </div>

                    <div className="flex gap-6">
                        <button
                            onClick={resetGame}
                            className="px-8 py-4 bg-[#F5C518] text-black font-bold rounded hover:bg-yellow-400 transition-all uppercase tracking-widest hover:scale-105 shadow-[0_0_20px_rgba(245,197,24,0.4)]"
                        >
                            🔄 Play Again
                        </button>
                        <button
                            onClick={() => { /* dismiss victory to see history */ setGamePhase('playing'); }}
                            className="px-8 py-4 bg-transparent border-2 border-[#00FF88] text-[#00FF88] font-bold rounded hover:bg-[#00FF88]/10 transition-colors uppercase tracking-widest"
                        >
                            📊 See Full History
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
