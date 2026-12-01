# Product Discovery Interview — Car Racing Game

> **Mode:** Completed using recommended default answers. These are proposed product decisions, not answers personally confirmed by the founder. Revise them before production if the intended game differs.

## Product direction
A mobile-first, 3D open-world car racing game with structured races, vehicle collection and upgrades, optional online multiplayer, and a polished arcade-simulation driving feel. Initial release targets Android; iOS and PC are later expansion targets.

## 50-question transcript and selected answers

### 1. What type of car racing game should we build?
- A. Street racing — city roads, traffic and shortcuts
- B. Professional racing — licensed-style circuits and strict rules
- C. Open-world racing — explore a large map and join events
- D. Multiplayer-only racing — compete online in short sessions
- **Selected: C — Open-world racing.** It creates freedom to explore between competitive events.

### 2. Which platform should launch first?
- A. Android
- B. iOS
- C. PC
- D. Console
- **Selected: A — Android.** It offers a practical first audience and accessible testing in the initial target market.

### 3. Who is the primary audience?
- A. Casual players aged 13+
- B. Competitive racing fans aged 16+
- C. Simulation enthusiasts aged 18+
- D. All ages, including young children
- **Selected: B — Competitive racing fans aged 16+.** This supports progression and multiplayer without designing the game for very young children.

### 4. What visual direction should the game use?
- A. Stylized low-poly
- B. Realistic 3D
- C. 2D top-down
- D. Pixel art
- **Selected: B — Realistic 3D.** It best supports the aspirational car-collection and driving experience.

### 5. What should the core gameplay loop be?
- A. Explore, enter events, earn rewards, upgrade, repeat
- B. Only quick races
- C. Only free driving
- D. Build and manage a racing team
- **Selected: A.** It connects exploration, competition and long-term progression.

### 6. What driving feel should be targeted?
- A. Full simulation
- B. Accessible arcade with believable vehicle handling
- C. Kart-style physics
- D. Automatic lane-racing
- **Selected: B.** It is approachable on touchscreens while still rewarding driving skill.

### 7. What world setting should launch with?
- A. One dense modern city
- B. A fictional coastal region with city, highway and countryside
- C. Desert only
- D. Professional circuits only
- **Selected: B.** A compact varied region gives several race environments without an unmanageable first map.

### 8. How should players navigate?
- A. Free-roam driving with map markers
- B. Menu-only event selection
- C. Linear campaign
- D. Random endless roads
- **Selected: A.** It makes the open-world promise tangible and keeps event discovery intuitive.

### 9. Which race formats should MVP include?
- A. Circuit and sprint
- B. Drag racing only
- C. Drift challenges only
- D. Every race type at launch
- **Selected: A.** Circuit and point-to-point sprint races provide variety with manageable implementation scope.

### 10. How many players should a race support initially?
- A. 2
- B. 4
- C. 8
- D. 32
- **Selected: B — 4 players.** Small lobbies are easier to synchronize and test while still feeling competitive.

### 11. What should the initial game mode mix be?
- A. Career plus optional online events
- B. Online-only
- C. Offline-only
- D. Time trial only
- **Selected: A.** Career progression works even when a player is offline, with online play adding replay value.

### 12. Should the game support offline play?
- A. Yes, core solo career and free drive
- B. No, always-online
- C. Only tutorial
- D. Only time trial
- **Selected: A.** Offline access improves reliability and accessibility; online features naturally require connectivity.

### 13. How should players unlock cars?
- A. Earn in-game credits and complete progression goals
- B. Real-money purchase only
- C. Random loot boxes only
- D. All cars free immediately
- **Selected: A.** Skill and progression remain central, with transparent unlock requirements.

### 14. What should vehicle customization include at launch?
- A. Paint, rims and basic visual parts
- B. Engine, tires, suspension and gearing only
- C. Deep visual and performance customization
- D. No customization
- **Selected: A.** A focused visual system adds ownership without making the first release too large.

### 15. How should upgrades work?
- A. Clear upgrade tiers with visible stat changes
- B. Hidden random upgrades
- C. Cosmetic-only upgrades
- D. No upgrades
- **Selected: A.** Transparent progression helps players understand how credits improve performance.

### 16. How many cars should be available in the MVP?
- A. 5 carefully differentiated fictional cars
- B. 10
- C. 30
- D. 100+
- **Selected: A.** Five distinct vehicles are achievable for a small first release and allow handling balance.

### 17. Should cars be real licensed models?
- A. Use original fictional designs for MVP
- B. License real manufacturers immediately
- C. Use copied real-world designs and badges
- D. Use generic boxes as permanent vehicles
- **Selected: A.** Original designs avoid early licensing costs and intellectual-property risk.

### 18. What camera views should be available?
- A. Third-person chase and cockpit
- B. First-person only
- C. Top-down only
- D. Fixed cinematic camera
- **Selected: A.** Two useful views serve both accessibility and immersion.

### 19. What control options should launch with?
- A. Touch steering, tilt steering and on-screen buttons
- B. Keyboard only
- C. Controller only
- D. Automatic steering only
- **Selected: A.** Multiple touch options accommodate different player preferences on mobile.

### 20. Which assistance settings should be offered?
- A. Adjustable steering, braking and traction assists
- B. No assists
- C. Full driving automation
- D. One fixed setting
- **Selected: A.** Adjustable assists let beginners learn while preserving a skill ceiling.

### 21. What should the race HUD show?
- A. Position, speed, lap/checkpoint, mini-map and timer
- B. Speed only
- C. Full telemetry dashboard
- D. No HUD
- **Selected: A.** It surfaces the information most players need without clutter.

### 22. What progression structure should be used?
- A. Chapters and event tiers
- B. Endless random races
- C. One final race
- D. Daily tasks only
- **Selected: A.** Chapters provide clear goals and a manageable content roadmap.

### 23. What rewards should players earn?
- A. Credits, experience and cosmetic unlocks
- B. Only leaderboard points
- C. Random paid items
- D. No rewards
- **Selected: A.** Several reward types support both vehicle progression and personalization.

### 24. Should the game include daily/weekly challenges?
- A. Yes, optional rotating challenges
- B. Daily mandatory login
- C. No challenges
- D. Paid challenges only
- **Selected: A.** Optional challenges encourage return visits without punishing missed days.

### 25. What social features belong in the first online release?
- A. Friends, invites and private rooms
- B. Voice chat and public clubs immediately
- C. No social features
- D. Public text chat only
- **Selected: A.** Invites and private rooms offer useful social play with a smaller moderation burden.

### 26. How should matchmaking work?
- A. Match by skill band and connection quality
- B. Random global matching
- C. Friends only
- D. No matchmaking
- **Selected: A.** Fairer races and stable connections improve competitive quality.

### 27. What leaderboard scope should be included?
- A. Friends, regional and global time-trial boards
- B. Global only
- C. Friends only
- D. No leaderboards
- **Selected: A.** Multiple scopes give players attainable competitive goals.

### 28. Should the game include bots?
- A. Yes, adjustable AI opponents for solo events and filling tests
- B. No opponents except humans
- C. Bots in every online race disguised as players
- D. One difficulty only
- **Selected: A.** Bots make solo content viable; online players must never be misled about bot participation.

### 29. What audio approach should be used?
- A. Original engine, tire, collision, UI and environment sounds
- B. Music only
- C. Silent gameplay
- D. Unlicensed popular songs
- **Selected: A.** Purpose-made audio strengthens feedback and avoids unlicensed music use.

### 30. What environment/time effects should launch with?
- A. Day/night and clear/rain presets
- B. Fully dynamic seasons and weather simulation
- C. One static sunny scene
- D. Random visual filters only
- **Selected: A.** Presets add atmosphere while keeping rendering and physics predictable.

### 31. How should the game handle performance?
- A. Quality presets and scalable graphics targeting stable 30 FPS on supported devices
- B. Maximum graphics regardless of device
- C. 10 FPS acceptable
- D. 120 FPS required on every phone
- **Selected: A.** Scalable settings make the game usable across a wider range of Android hardware.

### 32. What should the MVP map size be?
- A. One compact, dense region with varied routes
- B. A whole country
- C. A full continent
- D. Multiple giant cities
- **Selected: A.** A focused map allows polish, optimization and meaningful route variety.

### 33. How should monetization begin?
- A. Free-to-play with optional cosmetic purchases
- B. Paid premium game
- C. Pay-to-win upgrades
- D. Gambling-style loot boxes
- **Selected: A.** Optional cosmetics support revenue without selling competitive advantage.

### 34. Should ads be used?
- A. Optional rewarded ads only, with frequency limits
- B. Forced ads after every race
- C. No ads ever
- D. Ads during active racing
- **Selected: A.** Voluntary rewards respect gameplay flow; never interrupt an active race with an ad.

### 35. What payment model should be supported?
- A. Platform-native in-app purchases
- B. Direct card collection inside the game
- C. Cryptocurrency only
- D. No purchases
- **Selected: A.** Platform billing reduces handling of sensitive payment data.

### 36. What account options should be offered?
- A. Guest start plus optional account linking
- B. Mandatory account before tutorial
- C. Anonymous online accounts only
- D. Email/password only with no recovery
- **Selected: A.** Players can try the game quickly and link progress when ready.

### 37. What player data should be collected?
- A. Minimum account, progression, settings and diagnostic/analytics data
- B. Contacts, precise location and microphone by default
- C. All device data
- D. No operational data, including crash reports
- **Selected: A.** Data minimization protects privacy while supporting game operations.

### 38. How should player progress be saved?
- A. Local save plus authenticated cloud backup/sync
- B. Device-only save
- C. Cloud-only with no offline cache
- D. Manual screenshots
- **Selected: A.** Hybrid saves support offline play and recovery across devices.

### 39. How should cheating be reduced?
- A. Server-authoritative validation for online results, sanity checks and anti-tamper measures
- B. Trust every client-reported result
- C. Ban players based only on reports
- D. No anti-cheat
- **Selected: A.** The server must validate competitive outcomes and avoid unfair automated bans.

### 40. What privacy/security baseline should apply?
- A. Encryption in transit/at rest, least privilege, secure sessions and privacy controls
- B. Plain-text passwords
- C. Public player data by default
- D. Shared admin accounts
- **Selected: A.** It establishes a responsible baseline for accounts and player data.

### 41. What backend approach suits the first release?
- A. Managed backend services plus a small authoritative game service
- B. Build every infrastructure component from scratch
- C. Peer-to-peer only for all competitive results
- D. No backend, including online features
- **Selected: A.** Managed services reduce operational overhead while a game service protects competitive state.

### 42. What networking model should online races use?
- A. Server-authoritative race sessions with client prediction/interpolation
- B. Client-authoritative outcomes
- C. Turn-based messaging
- D. Local split-screen only
- **Selected: A.** It balances responsive controls with authoritative competitive results.

### 43. Which analytics should be tracked?
- A. Consent-aware events for onboarding, crashes, performance, race completion and retention
- B. Keystrokes and unrelated personal activity
- C. No metrics
- D. Sell identifiable player data
- **Selected: A.** Product analytics should answer game questions while respecting privacy.

### 44. What localization should MVP support?
- A. English first, with architecture ready for Urdu later
- B. English and Urdu at launch
- C. Ten languages at launch
- D. No readable text
- **Selected: A.** One polished launch language controls scope while enabling later localization.

### 45. What accessibility features should be prioritized?
- A. Remappable controls, scalable text, color-safe indicators and audio controls
- B. Color-only information and tiny text
- C. No settings
- D. Mandatory motion controls
- **Selected: A.** These options remove common barriers without changing the core game.

### 46. What is the preferred development approach?
- A. Build a playable vertical slice, then expand iteratively
- B. Build the entire game before testing
- C. Launch unfinished features together
- D. Outsource without technical review
- **Selected: A.** A vertical slice tests driving, camera, controls and performance early.

### 47. What is the initial team assumption?
- A. Small team: gameplay developer, 3D artist, UI/UX, backend/network support and QA (roles may overlap)
- B. One person creates all content in one month
- C. Large AAA studio
- D. No testing or art support
- **Selected: A.** A small multidisciplinary team is a realistic planning baseline.

### 48. What should define MVP success?
- A. Stable playable races, good controls, retention signals and low crash rate
- B. Number of cars advertised
- C. Revenue on day one
- D. Map size alone
- **Selected: A.** Quality and repeat play validate the core experience before expansion.

### 49. How should the game scale after launch?
- A. Add regions, cars, events and capacity based on measured demand
- B. Release all planned content at once
- C. Never update
- D. Add features without testing
- **Selected: A.** Evidence-led expansion limits cost and technical risk.

### 50. What is the long-term business goal?
- A. Build a sustainable racing-game franchise with fair monetization and regular content
- B. Maximize purchases at any cost
- C. Make a one-week prototype and abandon it
- D. Depend entirely on ads
- **Selected: A.** A trusted game with ongoing content has a stronger long-term foundation.

## Final decision summary
- Product: 3D open-world car racing game.
- Launch platform: Android.
- MVP: compact fictional region, five fictional cars, circuit and sprint events, career progression, free drive, offline solo play, optional online four-player races, visual customization and basic upgrades.
- Business: free-to-play, cosmetic-first purchases, optional rewarded ads.
- Technical direction: Unity, managed cloud backend, authoritative multiplayer services, hybrid local/cloud saves.
- Important caveat: licensing, platform policies, performance targets, hosting costs and age/privacy obligations must be validated before public release.
