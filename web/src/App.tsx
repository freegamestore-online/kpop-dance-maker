import {
  GameAuth,
  GameResultScreen,
  GameShell,
  GameTopbar,
  ScorePopup,
  StartScreen,
  useHaptics,
  useShake,
} from "@freegamestore/games";
import { useRef, useState } from "react";
import { Game } from "./components/Game";
import { useHighScore } from "./hooks/useHighScore";
import { ROUND_SECONDS } from "./lib/logic";
import { isNewBest } from "./lib/result";
import type { GamePhase } from "./types";

const HOW_TO_PLAY = [
  { heading: "Move", text: "Use WASD or the arrow keys, or the on-screen pad on mobile." },
  { heading: "Collect orbs", text: "Each orb you grab scores a point." },
  { heading: `${ROUND_SECONDS} seconds`, text: "Grab as many as you can before the clock runs out." },
] as const;

/**
 * Three.js (react-three-fiber) example. React owns the round (menu, play, over)
 * and <Game> owns the 3D scene and its frame loop. This file wires the SDK chrome
 * (start screen, result screen) and the feel kit (score pop-ups, shake, haptics).
 */
export default function App() {
  const [phase, setPhase] = useState<GamePhase>("menu");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  // Bumping `round` remounts <Game> so each play starts from a clean state.
  const [round, setRound] = useState(0);
  const [highScore, setHighScore] = useHighScore("K-pop Dance Maker-highscore");
  const [newBest, setNewBest] = useState(false);
  const [pops, setPops] = useState<{ id: number; points: number }[]>([]);
  const areaRef = useRef<HTMLDivElement>(null);
  const shake = useShake(areaRef);
  const haptics = useHaptics();

  // The final score is read from a ref at game-over so it isn't stale in the
  // callback closure (score state updates asynchronously during play).
  const scoreRef = useRef(0);
  const popId = useRef(0);
  const handleScore = (s: number) => {
    const gained = s - scoreRef.current;
    scoreRef.current = s;
    setScore(s);
    if (gained > 0) {
      haptics.pulse(15);
      popId.current += 1;
      setPops((p) => [...p, { id: popId.current, points: gained }]);
    }
  };

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setPops([]);
    setRound((r) => r + 1);
    setPhase("playing");
  };

  const end = () => {
    setNewBest(isNewBest(scoreRef.current, highScore));
    setHighScore(scoreRef.current);
    shake();
    haptics.pulse([30, 40, 30]);
    setPhase("over");
  };

  if (phase === "menu") {
    return (
      <GameShell topbar={<GameTopbar title="K-pop Dance Maker" score={0} />}>
        <GameAuth />
        <StartScreen
          title="K-pop Dance Maker"
          tagline="Grab the orbs before time runs out."
          howToPlay={HOW_TO_PLAY}
          onPlay={start}
        />
      </GameShell>
    );
  }

  return (
    <GameShell
      topbar={
        <GameTopbar
          title="K-pop Dance Maker"
          stats={[
            { label: "Score", value: score, accent: true },
            { label: "Time", value: `${timeLeft}s` },
            { label: "Best", value: highScore },
          ]}
        />
      }
    >
      <GameAuth />
      <div ref={areaRef} className="relative w-full h-full min-h-[400px]">
        <Game key={round} onScore={handleScore} onTime={setTimeLeft} onGameOver={end} />
        {pops.map((p) => (
          <ScorePopup
            key={p.id}
            points={p.points}
            x={80}
            y={80}
            onDone={() => setPops((all) => all.filter((q) => q.id !== p.id))}
          />
        ))}
      </div>
      {phase === "over" && (
        <GameResultScreen
          tone="win"
          title="Time's up"
          message="You collected orbs until the clock ran out."
          stats={[
            { label: "Score", value: String(score) },
            { label: "Best", value: String(highScore) },
          ]}
          badge={newBest ? "New best!" : undefined}
          action={{ label: "Play again", onClick: start }}
        />
      )}
    </GameShell>
  );
}
