# K-pop Dance Maker

A free game on FreeGameStore.

- Subdomain: `kpop-dance-maker.freegamestore.online`
- Dev: `pnpm install && pnpm dev`
- Build: `pnpm build`
- Deploy: `git push origin main` (auto-deploys to R2 via GitHub Actions)

Free, MIT-licensed, no tracking. For platform conventions, read
https://freegamestore.online/skills.md
before writing or changing anything.

## Styling
- Tailwind 4 on tokens (ADR-001): `bg-panel`, `bg-paper`, `text-ink`, `text-muted`, `border-line`, `text-accent`, `text-danger`.
- `index.css` holds tokens, `@source`, `@theme inline` and base rules only. No feature classes.
- No inline `style={{}}` unless the value is computed at runtime; comment it `dynamic`.
- Floating UI (menus, dialogs, results) uses an opaque surface: `bg-panel`.
- Never inject CSS from JS. Canvas/WebGL drawing is exempt.
- `--bg` stays only for the brand-tokens check. Don't use `--surface`, `--border`, `--glass`, `--dock`, `--error`.
- `pnpm build` runs `scripts/check-styling.mjs` and fails on a regression.

## How it is put together
- `web/src/lib/pose.ts`: a pose is a flat set of whole numbers (degrees, centimetres). `REST` is standing.
- `web/src/lib/dance.ts`: a dance is a list of moves (pose, beats, style). Saving and share links live here. Share links store joints by their place in `POSE_KEYS`, so only ever add keys at the end.
- `web/src/engine/rig.ts`: skeleton and two-bone reach used while dragging.
- `web/src/engine/body.ts`, `face.ts`: the two dancers, built in code.
- `web/src/engine/presets.ts`: ready-made moves and the example dance.
- `web/src/engine/sampler.ts`: blends moves. Each move is reached exactly on its own beat.
- `web/src/engine/music.ts`: generated tracks. `beat()` is the clock that everything follows.
- `web/src/engine/studio.ts`, `stage.ts`: camera, input, crew, video, room and show stage.
- `web/src/components/Game.tsx`: all app state, undo, saving.
- `web/src/lib/logic.ts`, `lib/result.ts`, `hooks/useHighScore.ts`, `types.ts` are left over from the template and are not used.

Keep: no page scroll from 320 x 568 up, tap targets of 44 px, colours only from the theme tokens, original dancers and music.
