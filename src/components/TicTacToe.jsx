import { useState, useRef } from "react";
import { Zap, RefreshCcw, Volume2, VolumeX, Users, Bot } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import NeonChaosBackground from "./NeonBackground";

// --- Sound Imports ---
import clickFile from "../assets/click.mp3";
import winFile from "../assets/win.mp3";
import loseFile from "../assets/lose.mp3";

const HUMAN = "X";
const AI = "O";

const wins = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export default function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState(HUMAN);
  const [status, setStatus] = useState("Your Turn");
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [multiplayer, setMultiplayer] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [active, setActive] = useState(true);
  const [winningCombo, setWinningCombo] = useState(null);

  const clickSound = useRef(new Audio(clickFile));
  const winSound = useRef(new Audio(winFile));
  const loseSound = useRef(new Audio(loseFile));

  const play = (sound) => {
    if (!soundOn) return;
    sound.current.currentTime = 0;
    sound.current.play().catch(() => {});
  };

  const handleMove = (i) => {
    if (!active || board[i] || winningCombo) return;

    const newBoard = [...board];
    newBoard[i] = turn;
    play(clickSound);
    setBoard(newBoard);

    if (checkEnd(newBoard, turn)) return;

    if (multiplayer) {
      const next = turn === HUMAN ? AI : HUMAN;
      setTurn(next);
      setStatus(`Player ${next}'s Turn`);
    } else {
      setTurn(AI);
      setStatus("AI Thinking...");
      setActive(false);
      setTimeout(() => aiMove(newBoard), 500);
    }
  };

  const aiMove = (currentBoard) => {
    const emptyIndices = currentBoard
      .map((v, i) => (v === null ? i : null))
      .filter((v) => v !== null);
    if (emptyIndices.length === 0) return;

    const randomIndex =
      emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const newBoard = [...currentBoard];
    newBoard[randomIndex] = AI;

    play(clickSound);
    setBoard(newBoard);

    if (!checkEnd(newBoard, AI)) {
      setTurn(HUMAN);
      setStatus("Your Turn");
      setActive(true);
    }
  };

  const checkEnd = (b, currentTurn) => {
    for (let combo of wins) {
      if (combo.every((i) => b[i] === currentTurn)) {
        setWinningCombo(combo);
        setActive(false);
        setStatus(
          `${currentTurn === HUMAN ? (multiplayer ? "Player X" : "You") : multiplayer ? "Player O" : "AI"} Won!`,
        );

        if (currentTurn === HUMAN) {
          setPlayerScore((s) => s + 1);
          play(winSound);
        } else {
          setAiScore((s) => s + 1);
          play(multiplayer ? winSound : loseSound);
        }
        return true;
      }
    }

    if (!b.includes(null)) {
      setStatus("Draw Game!");
      setActive(false);
      return true;
    }

    return false;
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setTurn(HUMAN);
    setStatus("Your Turn");
    setActive(true);
    setWinningCombo(null);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden font-sans text-white select-none touch-manipulation">
      <NeonChaosBackground />

      {/* Main Container - Controls max width for all devices */}
      <div className="z-10 flex flex-col items-center w-full max-w-[90%] md:max-w-md gap-4 md:gap-6 py-4">
        {/* HEADER */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex items-center gap-2 md:gap-3"
        >
          <Zap className="w-6 h-6 md:w-8 md:h-8 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)] fill-yellow-400" />
          <h1
            className="
  text-2xl 
  sm:text-3xl 
  md:text-3xl 
  lg:text-3xl 
  font-black 
  uppercase 
  tracking-tighter 
  text-center
  bg-clip-text 
  text-transparent 
  bg-gradient-to-r 
  from-cyan-400 
  to-fuchsia-500 
  drop-shadow-[0_0_15px_rgba(0,0,0,1)]
"
          >
            NEON TIC TAC TOE
          </h1>
        </motion.div>

        {/* CONTROLS BAR */}
        <div className="flex w-full justify-between items-center p-2 md:p-3 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 shadow-lg text-sm md:text-base">
          <div className="flex gap-2">
            <ControlButton
              isActive={soundOn}
              onClick={() => setSoundOn(!soundOn)}
              icon={soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            />
            <ControlButton
              isActive={multiplayer}
              onClick={() => {
                setMultiplayer(!multiplayer);
                resetGame();
              }}
              icon={multiplayer ? <Users size={18} /> : <Bot size={18} />}
              label={multiplayer ? "PVP" : "PVE"}
            />
          </div>
          <div className="flex gap-3 px-2 font-bold font-mono">
            <div className="text-cyan-400 drop-shadow-glow">
              X: {playerScore}
            </div>
            <div className="text-fuchsia-400 drop-shadow-glow">
              O: {aiScore}
            </div>
          </div>
        </div>

        {/* STATUS TEXT */}
        <motion.div
          key={status}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-lg md:text-xl font-bold tracking-widest uppercase drop-shadow-md text-center h-6 md:h-8 text-cyan-50"
        >
          {status}
        </motion.div>

        {/* FLUID BOARD CONTAINER 
            1. 'aspect-square' ensures it is always a perfect square
            2. 'w-full' takes up available width of the parent (max-w-[90%])
        */}
        <motion.div
          className="w-full aspect-square grid grid-cols-3 gap-2 md:gap-3 p-3 md:p-4 bg-black/60 backdrop-blur-xl rounded-2xl border border-white/10 shadow-[0_0_40px_-10px_rgba(6,182,212,0.3)]"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          {board.map((cell, i) => {
            const isWinningCell = winningCombo?.includes(i);
            const canClick = active && !cell;

            return (
              <motion.button
                key={i}
                onClick={() => handleMove(i)}
                whileHover={
                  canClick
                    ? { scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" }
                    : {}
                }
                whileTap={canClick ? { scale: 0.95 } : {}}
                // NO FIXED WIDTH/HEIGHT HERE. 'w-full h-full' fills the grid cell.
                className={`
                  relative w-full h-full rounded-xl flex items-center justify-center
                  transition-all duration-300 border border-white/5
                  ${!cell ? "cursor-pointer hover:shadow-[inset_0_0_20px_rgba(255,255,255,0.05)]" : "cursor-default"}
                  ${isWinningCell ? "bg-white/20 shadow-[0_0_30px_rgba(255,255,255,0.3)] border-white/50" : "bg-white/5"}
                `}
              >
                <AnimatePresence>
                  {cell && (
                    <motion.span
                      initial={{ scale: 0, rotate: -45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      // Font size scales with viewport width (vw) for perfect fit
                      className={`
                        text-[12vw] md:text-[5rem] leading-none font-black filter drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]
                        ${cell === "X" ? "text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]" : "text-fuchsia-500 drop-shadow-[0_0_15px_rgba(232,121,249,0.8)]"}
                      `}
                    >
                      {cell}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </motion.div>

        {/* RESTART BUTTON */}
        <motion.button
          onClick={resetGame}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="group relative px-6 py-3 md:px-8 md:py-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full font-bold uppercase tracking-wider overflow-hidden shadow-[0_0_20px_rgba(8,145,178,0.5)] text-sm md:text-base"
        >
          <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 ease-in-out -skew-x-12 transform origin-left" />
          <div className="flex items-center gap-2 relative z-10">
            <RefreshCcw
              className={`w-4 h-4 md:w-5 md:h-5 ${!active ? "animate-spin" : ""}`}
            />
            Restart System
          </div>
        </motion.button>
      </div>
    </div>
  );
}

const ControlButton = ({ onClick, icon, isActive, label }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-3 py-2 rounded-lg transition-all
      ${isActive ? "bg-white/20 text-white shadow-[0_0_10px_rgba(255,255,255,0.2)]" : "bg-transparent text-white/50 hover:bg-white/10 hover:text-white"}
    `}
  >
    {icon}
    {label && <span className="text-xs font-bold">{label}</span>}
  </button>
);
