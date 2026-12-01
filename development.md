# Development Roadmap

## Delivery approach
Use short iterations and build a playable vertical slice before producing large amounts of content. A realistic schedule depends on team size, experience, asset quality and multiplayer scope; estimate after a prototype rather than promising a fixed launch date.

## Phase 0 — Product and technical validation
- Confirm game vision, target devices and MVP boundaries.
- Review Unity licensing, backend options and platform requirements.
- Create a risk register for physics, performance, networking, art pipeline and budget.
- Define asset ownership and licensing records.
**Exit:** approved scope and prototype plan.

## Phase 1 — Core driving prototype
- Create Unity project using an approved LTS version.
- Set up version control and folder conventions.
- Implement one test vehicle, steering, acceleration, braking and camera.
- Prototype touch, tilt and button controls.
- Add a simple test track and checkpoint system.
- Profile on real Android devices.
**Exit:** driving feels acceptable and meets minimum performance on target devices.

## Phase 2 — Vertical slice
- Build one polished environment route.
- Add one circuit and one sprint event.
- Add AI opponent, race HUD, countdown and results.
- Add one garage screen and basic vehicle selection.
- Add original sound and initial visual effects.
**Exit:** complete playable loop from launch to race results.

## Phase 3 — Progression and content
- Add remaining MVP vehicles and compact world region.
- Implement credits, XP, chapters, unlocks and upgrade tiers.
- Implement local persistence and offline behavior.
- Add paint/rim customization and settings.
**Exit:** solo MVP is complete and regression-tested.

## Phase 4 — Backend and online proof
- Integrate guest identity and optional account linking.
- Implement cloud save and conflict handling.
- Build matchmaking/lobby and authoritative race-session prototype.
- Validate server-side rewards and results.
- Test latency, packet loss, disconnects and abuse cases.
**Exit:** online races pass agreed reliability and fairness gates. If not, defer multiplayer from initial launch.

## Phase 5 — QA and closed testing
- Functional, integration, device compatibility and performance testing.
- Security review and privacy/data-flow review.
- Playtests across skill levels and device tiers.
- Fix critical/high issues; tune difficulty and controls.
- Verify store assets, disclosures, age rating and support channels.
**Exit:** release candidate meets acceptance criteria.

## Phase 6 — Launch and live operations
- Staged rollout with crash/performance monitoring.
- Monitor server capacity, costs, retention and player feedback.
- Maintain rollback and hotfix procedures.
- Plan content updates based on validated demand.

## Environment setup
- Unity LTS and required Android build modules.
- C# IDE and formatting/analyzer configuration.
- Git repository with protected main branch.
- Separate development, staging and production backend environments.
- Secrets stored in a secure secret manager/CI variables, never committed.
- Asset source files and license records maintained in version control or managed storage.

## Suggested repository structure
```text
/Assets
  /Art
  /Audio
  /Prefabs
  /Scenes
  /Scripts
    /Core
    /Vehicles
    /Racing
    /AI
    /UI
    /Networking
    /Persistence
  /Settings
/Packages
/ProjectSettings
/Tests
/Documentation
```

## CI/CD pipeline
1. Pull request triggers formatting, static analysis and unit tests.
2. Build a development Android artifact.
3. Run automated smoke tests where supported.
4. Publish artifacts to restricted test distribution.
5. Require human approval for staging/production.
6. Sign production builds using protected credentials.
7. Tag releases and retain build metadata for rollback.

## Testing strategy
- Unit tests: vehicle math, checkpoint logic, reward calculation, save versioning.
- Integration tests: identity, cloud save, purchases/receipt verification and leaderboards.
- Play-mode tests: full event flow and UI navigation.
- Network tests: latency, jitter, packet loss, disconnect and server restart.
- Performance tests: frame time, memory, thermal behavior and loading.
- Security tests: authorization, replay, tampering, rate limits and secret scanning.
- Manual playtests: control feel, readability, difficulty and fun.

## Coding standards
- Use clear C# naming and small focused classes.
- Separate presentation, gameplay rules and persistence.
- Avoid hard-coded economy values; use versioned configuration.
- Validate all client input on trusted services.
- Use deterministic/idempotent operations for rewards.
- Add tests for bug fixes.
- Document non-obvious physics/networking decisions.
- Review third-party dependencies and licenses before adoption.
