import { GameShell, GameThemeToggle, GameTopbar } from "@freegamestore/games";
import { Game } from "./components/Game";

const RULES = (
  <div className="flex flex-col gap-3 text-ink">
    <p><strong>Make a dance, one move at a time.</strong></p>
    <ol className="flex list-decimal flex-col gap-2 pl-5">
      <li>Choose a dancer.</li>
      <li>Drag the dots to pose the hands, elbows, knees, hips and head. The sliders do the same with more care.</li>
      <li>Press <strong>Add</strong> for the next move, or pick a ready-made one from <strong>Moves</strong>.</li>
      <li>Hold and drag the little pictures to change the order. The <strong>Move</strong> tab sets how many beats each one lasts.</li>
      <li>Press <strong>Play</strong> to see the whole dance on the beat.</li>
    </ol>
    <p>Drag an empty part of the stage to look around, and pinch or scroll to zoom. Your dances are saved on this device.</p>
    <p className="text-sm text-muted">On a keyboard: Space plays, the arrow keys change move, Delete removes a move, and Ctrl+Z takes back the last change.</p>
  </div>
);

export default function App() {
  return (
    <GameShell
      topbar={<GameTopbar title="K-pop Dance Maker" rules={RULES} about={<p>Choreograph your own dance and watch it on stage. The dancers and the music are original, made for this game.</p>} actions={<GameThemeToggle />} />}
    >
      <Game />
    </GameShell>
  );
}
