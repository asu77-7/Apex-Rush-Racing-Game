# Product Design Specification

## Experience goals
- Make the first playable race reachable quickly.
- Keep driving controls thumb-friendly and configurable.
- Make event discovery obvious in the world and on the map.
- Present upgrades and rewards transparently.
- Keep race HUD readable on small screens.

## Information architecture
1. Splash/loading
2. Guest/account entry
3. Tutorial and control calibration
4. Main garage/home
5. World map / free drive
6. Event briefing
7. Race HUD and pause
8. Results and rewards
9. Garage: cars, paint, rims, upgrades
10. Career: chapters, events and challenges
11. Social: friends, invites, private rooms
12. Settings, privacy and support

## Key user flows

### First-time player
Launch → privacy/age-appropriate notices → guest play or sign-in → graphics/control selection → short driving tutorial → first sprint event → results → garage reward → open world.

### Start a solo race
Garage → Career or map marker → event details → vehicle selection → loading → countdown → race → results → rewards and progression update.

### Join an online race
Sign in/link account → multiplayer lobby → choose public matchmaking or private invite → server allocates session → ready check → race → server validates results → results screen.

### Upgrade a car
Garage → select car → upgrade tab → view current/new stats and cost → confirm purchase with in-game credits → persist transaction → updated stats displayed.

### Recover progress
Install/reinstall → sign in → retrieve cloud snapshot → resolve version conflict using server version and timestamp policy → restore progress → show confirmation.

## Screen wireframe descriptions

### Garage/home
- Top: player level, credits and settings.
- Center: 3D vehicle preview with rotate controls.
- Bottom navigation: Drive, Career, Garage, Multiplayer.
- Primary CTA: “Drive”.
- Avoid placing purchase prompts over the primary action.

### World map
- Full-screen simplified map with event markers.
- Filter chips: Sprint, Circuit, Challenge.
- Selected event card: distance, format, recommended rating and reward.
- Provide list alternative for players who struggle with map navigation.

### Race HUD
- Top-left: position and lap/checkpoint.
- Top-center: countdown/race status.
- Top-right: pause.
- Bottom: steering zone, brake and accelerator.
- Optional mini-map, speed and assist indicators.
- HUD elements must not obscure track hazards or critical visual cues.

### Results
- Position, finish time, personal best, rewards and progression.
- Clear distinction between verified online result and local practice result.
- Actions: Continue, Retry, Garage.

### Garage customization
- Car preview, category tabs, before/after stat panel.
- Show exact cost and effect before confirmation.
- No deceptive scarcity or accidental purchase interaction.

## Visual design system
- Style: modern motorsport interface; restrained, high-contrast UI.
- Typography: legible sans-serif with tabular numerals for timers/speed.
- Color: define semantic tokens for primary action, warning, success and neutral surfaces. Never use color alone to communicate status.
- Components: buttons, tabs, cards, event markers, stat bars, modal confirmations, toasts and loading states.
- Motion: short purposeful transitions; respect reduced-motion setting.
- 3D art: coherent scale, readable road markings, controlled material complexity and LODs.

## Accessibility standards
- Support scalable UI text and adequate contrast.
- Provide touch controls with adjustable size/position where practical.
- Offer tilt, touch-steering and button controls.
- Avoid color-only team/route cues; use icons and labels.
- Include separate music, engine, effects and UI volume controls.
- Provide subtitles for spoken tutorial content.
- Avoid mandatory rapid repeated tapping where alternatives are feasible.
- Test with accessibility review and real players using varied devices.

## Responsive/device design
- Support common Android aspect ratios, notches and safe areas.
- Adapt HUD layout to phone and tablet.
- Define minimum device RAM/GPU/OS requirements after profiling.
- Provide low/medium/high graphics presets and resolution scaling.
- Test thermal throttling and sustained performance, not only short benchmark runs.

## UX writing
Use concise action labels: “Start Race”, “Upgrade”, “Invite Friend”, “Retry”. Explain currencies, stats and permissions in plain language. Ask for permissions only when a feature needs them.
