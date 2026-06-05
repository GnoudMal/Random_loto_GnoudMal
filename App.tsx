import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { SettingsPanel } from './components/SettingsPanel';
import { Ball } from './components/Ball';
import { useBallPhysics } from './hooks/useBallPhysics';
import { GameState, GameSettings } from './types';
import { getCryptoRandomInt } from './utils/rng';
import { RefreshCcw, Ticket, Undo2 } from 'lucide-react';

const App: React.FC = () => {
    // --- State ---
    const [gameState, setGameState] = useState<GameState>(GameState.IDLE);
    const [settings, setSettings] = useState<GameSettings>({
        rewardsText: "",
        rewards: [],
        ballCount: 15,
        singleColor: false,
        baseColor: '#eab308',
        noRepeat: true,
    });

    const [history, setHistory] = useState<string[]>([]);
    const [selectedBallId, setSelectedBallId] = useState<number | null>(null);
    const [finalResult, setFinalResult] = useState<string>("");

    // --- Physics Hook ---
    // If a ball is selected, we override physics positions visually in the Ball component
    const balls = useBallPhysics(gameState, settings.ballCount, settings.singleColor, settings.baseColor);

    // --- Handlers ---

    const startGame = () => {
        const rewards = settings.rewardsText
            .split('\n')
            .map(r => r.trim())
            .filter(Boolean);

        if (rewards.length === 0) return;

        if (settings.noRepeat && history.length >= rewards.length) {
            alert("Đã hết phần thưởng! Hãy reset hoặc thêm quà.");
            return;
        }

        setSettings(prev => ({
            ...prev,
            rewards
        }));

        setGameState(GameState.SPINNING);
        setSelectedBallId(null);
        setFinalResult("");

        setTimeout(() => {
            setGameState(GameState.CHOOSE);
        }, 3000);
    };

    const handleBallClick = (id: number) => {
        if (gameState === GameState.CHOOSE) {
            setSelectedBallId(id);
            setGameState(GameState.CONFIRM);
        }
    };

    const confirmSelection = () => {
        // Generate Result HERE
        const availableRewards = settings.noRepeat
            ? settings.rewards.filter(r => !history.includes(r))
            : settings.rewards;

        if (availableRewards.length === 0) {
            // Fallback (should be prevented by startGame check)
            setFinalResult("HẾT QUÀ");
        } else {
            const idx = getCryptoRandomInt(0, availableRewards.length - 1);
            const result = availableRewards[idx];
            setFinalResult(result);
            if (settings.noRepeat) {
                setHistory(prev => [...prev, result]);
            }
        }

        setGameState(GameState.REVEAL);
        triggerConfetti();
    };

    const cancelSelection = () => {
        setSelectedBallId(null);
        setGameState(GameState.CHOOSE);
    };

    const resetGame = () => {
        setGameState(GameState.IDLE);
        setHistory([]);
        setSelectedBallId(null);
        setFinalResult("");
    };

    const playAgain = () => {
        setGameState(GameState.SPINNING);
        setSelectedBallId(null);
        setFinalResult("");
        setTimeout(() => {
            setGameState(GameState.CHOOSE);
        }, 2500);
    };

    const triggerConfetti = () => {
        // Delay slightly to match the crack animation
        setTimeout(() => {
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#FFD700', '#FFA500', '#FF4500', '#ffffff']
            });
        }, 500);
    };

    // --- Animation Variants ---
    const containerVariants = {
        idle: { scale: 0.8, opacity: 0 },
        visible: { scale: 1, opacity: 1 },
        exit: { scale: 1.2, opacity: 0 }
    };

    // Determine Message based on State
    let mainMessage = "";
    let subMessage = "";

    switch (gameState) {
        case GameState.SPINNING:
            mainMessage = "ĐANG QUAY...";
            subMessage = "Chúc may mắn!";
            break;
        case GameState.CHOOSE:
            mainMessage = "HÃY CHỌN 1 CẦU";
            subMessage = "Chạm vào bóng để chọn";
            break;
        case GameState.CONFIRM:
            mainMessage = "BẠN CÓ CHẮC KHÔNG?";
            subMessage = "Quyết định nằm ở bạn";
            break;
        case GameState.REVEAL:
            mainMessage = "KẾT QUẢ";
            break;
    }

    // Calculate centered position for the selected ball
    // We force the selected ball to (0,0) relative to container center during CONFIRM/REVEAL
    const getBallData = (ball: any) => {
        if (selectedBallId !== null && ball.id === selectedBallId && (gameState === GameState.CONFIRM || gameState === GameState.REVEAL)) {
            return { ...ball, x: 0, y: 0, rotation: 0 };
        }
        return ball;
    };

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center relative p-4">
            {/* Background Ambience */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-yellow-500/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-[80px]" />
            </div>

            <AnimatePresence mode="wait">
                {gameState === GameState.IDLE ? (
                    <motion.div
                        key="setup"
                        variants={containerVariants}
                        initial="idle"
                        animate="visible"
                        exit="exit"
                        className="z-10 w-full flex justify-center"
                    >
                        <SettingsPanel settings={settings} setSettings={setSettings} onStart={startGame} />
                    </motion.div>
                ) : (
                    <motion.div
                        key="game"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="z-10 w-full flex flex-col items-center"
                    >
                        {/* Header / Text Status */}
                        <div className="text-center mb-8 h-24">
                            <motion.h1
                                key={mainMessage}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="font-display text-5xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 drop-shadow-lg tracking-wider"
                            >
                                {mainMessage}
                            </motion.h1>
                            <motion.p
                                key={subMessage}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-yellow-500/80 font-mono mt-2"
                            >
                                {subMessage}
                            </motion.p>
                        </div>

                        {/* The Cage Area */}
                        <div className="relative w-[340px] h-[340px] md:w-[400px] md:h-[400px] flex items-center justify-center">
                            {/* Cage Border / Glass Effect */}
                            <motion.div
                                animate={gameState === GameState.SPINNING ? {
                                    rotate: [0, 5, -5, 3, -3, 0],
                                    transition: { repeat: Infinity, duration: 0.2 }
                                } : {}}
                                className="absolute inset-0 rounded-full border-4 border-slate-600/50 bg-slate-800/30 backdrop-blur-sm cage-shadow"
                            />

                            {/* Balls */}
                            <div className="relative w-full h-full flex items-center justify-center">
                                {balls.map((ball) => (
                                    <Ball
                                        key={ball.id}
                                        data={getBallData(ball)}
                                        isSelected={selectedBallId === ball.id}
                                        // Blur others during confirm, blur all during spin
                                        isBlurred={gameState === GameState.SPINNING || (gameState === GameState.CONFIRM && selectedBallId !== ball.id)}
                                        onClick={() => handleBallClick(ball.id)}
                                        disabled={gameState !== GameState.CHOOSE}
                                        isRevealed={gameState === GameState.REVEAL && selectedBallId === ball.id}
                                        resultText={finalResult}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="mt-12 h-20 flex items-center gap-4">
                            {gameState === GameState.CONFIRM && (
                                <>
                                    <button
                                        onClick={cancelSelection}
                                        className="px-6 py-2 rounded-full border border-slate-500 text-slate-300 hover:bg-slate-800 transition-colors flex items-center gap-2"
                                    >
                                        <Undo2 className="w-4 h-4" />
                                        Chọn lại
                                    </button>
                                    <button
                                        onClick={confirmSelection}
                                        className="px-8 py-3 rounded-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xl shadow-[0_0_20px_rgba(234,179,8,0.5)] transform hover:scale-105 transition-all"
                                    >
                                        MỞ CẦU
                                    </button>
                                </>
                            )}

                            {gameState === GameState.REVEAL && (
                                <div className="flex gap-4">
                                    <button
                                        onClick={resetGame}
                                        className="px-6 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center gap-2"
                                    >
                                        <SettingsPanelIcon className="w-5 h-5" />
                                        Cấu hình
                                    </button>
                                    <button
                                        onClick={playAgain}
                                        className="px-8 py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white font-bold shadow-lg flex items-center gap-2"
                                    >
                                        <RefreshCcw className="w-5 h-5" />
                                        Quay tiếp
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* History Display (Optional) */}
                        {settings.noRepeat && history.length > 0 && gameState !== GameState.IDLE && (
                            <div className="absolute bottom-4 right-4 bg-black/50 p-4 rounded-lg backdrop-blur-md max-w-[200px]">
                                <h3 className="text-xs font-bold text-slate-400 mb-2 uppercase">Lịch sử ({history.length}/{settings.rewards.length})</h3>
                                <ul className="text-xs text-slate-300 max-h-32 overflow-y-auto space-y-1">
                                    {history.map((h, i) => (
                                        <li key={i} className="truncate">• {h}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// Icon helper
const SettingsPanelIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.39a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
);

export default App;
