# Product Requirements Document (PRD)

## 1. Summary
Build an Android-first 3D open-world racing game with solo exploration and career progression, plus a controlled online multiplayer experience. The MVP prioritizes a polished driving loop over map size or feature count.

## 2. Goals
- Deliver responsive, accessible vehicle controls.
- Provide a compact world with repeatable circuit and sprint events.
- Create clear rewards, vehicle ownership and upgrades.
- Support offline solo play.
- Prove stable four-player online races before expanding multiplayer.
- Establish secure player identity and server-validated economy/results.

## 3. Non-goals for MVP
Licensed real cars, huge world streaming, voice chat, clans, user-generated content, advanced damage simulation, cross-platform play, competitive esports, complex weather and pay-to-win monetization.

## 4. Functional requirements

### FR-01 Onboarding
Players can start as a guest, choose a control method and complete a short tutorial. Acceptance: first-time player can reach a playable tutorial without creating an account.

### FR-02 Driving
Player can accelerate, brake/reverse, steer and use configured assists. Acceptance: input is responsive; control settings persist; all supported input modes pass device tests.

### FR-03 Camera
Player can switch between chase and cockpit views. Acceptance: camera toggle is available during free drive and supported events without breaking vehicle control.

### FR-04 Open world
Player can drive around one compact fictional region and discover event markers. Acceptance: map markers are readable and events can also be selected from a list.

### FR-05 Race formats
MVP supports circuit and sprint races. Acceptance: checkpoints, lap/finish conditions and results are deterministic and testable.

### FR-06 AI opponents
Solo races include adjustable AI opponents. Acceptance: AI follows route/checkpoint rules and does not block progression due to known pathing defects.

### FR-07 Progression
Players earn XP and credits for eligible events. Acceptance: reward rules are displayed and repeated submissions cannot grant duplicate rewards.

### FR-08 Garage and cars
MVP includes five original fictional vehicles. Acceptance: player can select owned vehicles and view their base stats.

### FR-09 Customization
Player can change paint and rims. Acceptance: selection persists and is visible in garage and gameplay.

### FR-10 Upgrades
Player can buy basic performance upgrade tiers using earned credits. Acceptance: cost and stat impact are shown before confirmation; server validates online economy changes.

### FR-11 Offline mode
Solo free drive and eligible career events work without a connection. Acceptance: offline status is clearly shown and online-only rewards are not falsely granted.

### FR-12 Accounts/cloud save
Guest progress can optionally be linked and backed up. Acceptance: recovery on a second device works in test; conflicts are handled with versioned policy.

### FR-13 Multiplayer
Eligible players can join four-player online races. Acceptance: session allocation, disconnect handling and authoritative result validation pass load and network tests.

### FR-14 Friends/private rooms
Players can invite friends to private sessions. Acceptance: invite expiry, decline, block and leave actions work.

### FR-15 Leaderboards
Time-trial boards support friends, regional and global scopes. Acceptance: only validated eligible results are ranked; pagination and anti-spam protections work.

### FR-16 Settings/accessibility
Player can configure graphics, audio, controls and HUD options. Acceptance: settings persist and remain usable across supported screen sizes.

### FR-17 Monetization
Optional cosmetic purchases and optional rewarded ads may be introduced after core gameplay is stable. Acceptance: no purchase is required to win; ads never interrupt active racing; purchases use platform billing and are verified.

### FR-18 Support and safety
Players can report a technical issue and access privacy/support information. Acceptance: support flow does not expose private player information to other players.

## 5. Non-functional requirements
- Stable frame rate on the declared minimum supported devices.
- Crash-free sessions target ≥99% after stabilization.
- Secure transport and protected secrets.
- Online race results and economy validated server-side.
- Graceful behavior during network loss.
- Accessibility settings and readable UI.
- Versioned APIs, save data and content.
- Observable client/server health without collecting unnecessary personal data.

## 6. User stories
- As a new player, I want to start as a guest so I can try the game quickly.
- As a casual player, I want short races so I can play in limited time.
- As a progression player, I want clear unlock goals so I know what to work toward.
- As a competitive player, I want validated race results so rankings feel fair.
- As a friend group, we want private rooms so we can race together.
- As an offline player, I want solo play to continue without internet.
- As a player with accessibility needs, I want alternative controls and readable text.

## 7. MVP release criteria
- Core driving loop playable from tutorial through results.
- One compact region, five cars, two race formats.
- Save/load and progression pass automated tests.
- No critical or high-severity security issues open.
- Multiplayer is released only if authoritative results, disconnect handling and load tests pass; otherwise ship the solo MVP first.
- Performance validated on a representative low-, mid- and high-tier Android device set.
- Privacy policy, store disclosures, age rating and billing compliance reviewed.

## 8. Open decisions
Exact art style references, map dimensions, vehicle physics model, supported device floor, backend vendor, multiplayer region coverage, monetization pricing, age-rating classification and release schedule require prototype data and owner approval.
