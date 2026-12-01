# APEX RUSH

A dependency-free, offline-first arcade circuit racer for the browser. It is a playable
vertical slice of the racing game architecture: a rendering/gameplay client, a garage and
progression loop, three circuits, AI opponents, local saves and a full race HUD.

No build step. No accounts. No network calls for gameplay.

## Run it

Open `index.html` directly in a modern browser (Chrome, Edge, Firefox, Safari).

The game uses classic `<script>` files rather than ES modules specifically so it works from
`file://`. If you prefer a local server:

```powershell
# any static server works
npx serve game
```

Progress is stored in `localStorage` under `apex-rush-save` (schema version 1).

## Controls

| Action | Keys |
| --- | --- |
| Accelerate | `W` / `↑` |
| Brake / reverse | `S` / `↓` |
| Steer | `A` `D` / `←` `→` |
| Handbrake (drift) | `Space` |
| Put the car back on the line | `R` |
| Pause | `Esc` |

Touch controls appear automatically on coarse-pointer devices.

## What is in the slice

- **Three circuits** with distinct geometry, width, palettes, curbs, scenery and difficulty:
  Sunset Loop, Harbor Sprint, Alpine Ridge.
- **Three cars** with different speed, acceleration and grip profiles, bought with race credits.
- **Five-car races** over three laps against AI with per-difficulty skill and light rubber-banding.
- **Arcade physics** with speed-sensitive steering, lateral grip, handbrake drift, grass
  slowdown, wall impacts, tyre smoke, skid marks and dust.
- **Race rules**: grid start, countdown, automatic checkpoints/progress, lap timing, live
  positions, best-lap tracking, wrong-way warning, finish and results.
- **Progression**: credits by finishing position, difficulty multiplier, lap bonus, new-best
  bonus; persistent unlocks, best laps, best races and statistics.
- **Garage, track select, settings, help, pause, results and reset-progress flows.**
- **Procedural audio** (engine, tyres, impacts, countdown, UI) with a sound toggle.
- **Versioned local save** with migration-tolerant loading and a reset path.
- **Quality option** (texture resolution, particles, skid marks, camera shake).

## Layout

```
game/
  index.html          screens and HUD markup
  css/game.css        interface and responsive layout
  js/util.js          math, formatting, deterministic RNG
  js/save.js          versioned localStorage save + progression rules
  js/audio.js         WebAudio engine/tyre/UI synthesis
  js/cars.js          car roster, specs, garage artwork
  js/tracks.js        spline tracks, geometry queries, themes
  js/race.js          authoritative-for-solo race simulation, physics, AI, rules
  js/render.js        track texture, camera, cars, effects, minimap, gauge
  js/ui.js            menus, garage, settings, HUD, modals, toasts, results
  js/main.js          boot, fixed-step loop, input, audio mix, lifecycle
```

## Architecture mapping

The original brief describes a hybrid Unity client + managed services. This build is the
**offline client slice**, with the same boundaries kept explicit:

| Brief component | Here |
| --- | --- |
| Client presentation | `ui.js`, `render.js`, `index.html`, `game.css` |
| Gameplay simulation | `race.js` (fixed 120 Hz step), `tracks.js` geometry |
| Local persistence | `save.js` (versioned schema, migration-tolerant merge) |
| Progression/economy | Credits awarded only by the race result path; prices and ownership in `save.js` |
| Garage / configuration | Garage UI, car specs, settings |
| Content pipeline | Tracks and cars are versioned data modules; no remote config yet |
| Analytics/observability | Not included (offline slice) |
| Identity / matchmaking / authoritative race server / billing | Not included (offline slice) |

The single-player result path is treated as the source of truth for rewards, mirroring the
server-authoritative rule in the brief. When an online service is added, `Race` results should
be submitted to a dedicated authority that re-validates them; the client should never grant
currency directly.

## Deliberate simplifications

- No backend, identity, cloud saves, matchmaking, leaderboards or IAP. Progression is local to
  the device and can be reset from Settings.
- AI opponents are simulated on the client.
- Assets are procedural (canvas, SVG, WebAudio); only the optional UI fonts come from Google
  Fonts and fall back cleanly offline.
- Races are three laps against four AI cars rather than player-vs-player sessions.

## Next steps toward the full architecture

1. Add an authoritative race-session service (headless physics or deterministic replay
   validation) and submit signed results from `Race`.
2. Extract player profile/progression behind HTTPS endpoints with idempotent reward grants.
3. Add guest accounts and save export/import before adding cloud sync.
4. Move car/track tuning into versioned remote configuration and bundle assets via CDN.
5. Add crash/performance telemetry with consent and allowlisted event schemas.
6. Add automated build packaging and signing once the client moves to a native wrapper.
