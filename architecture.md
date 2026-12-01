# High-Level Architecture

## Architecture overview
Use a hybrid architecture:
- Unity client for rendering, physics, input, UI and local solo gameplay.
- Managed identity/data services for accounts, cloud saves, configuration and analytics.
- Dedicated authoritative race-session service for online competitive state.
- Content delivery network/object storage for downloadable assets and patches.
- Admin/operations dashboard with role-restricted access.

## Recommended provisional stack

| Layer | Recommendation | Notes |
|---|---|---|
| Game client | Unity LTS + C# | Confirm current LTS, licensing and platform support before production |
| 3D assets | Blender + approved asset pipeline | Maintain original/licensed asset provenance |
| Backend | Managed service such as PlayFab or equivalent | Evaluate identity, economy, cloud save, leaderboards and regional availability |
| Multiplayer | Dedicated authoritative server/session service; evaluate Unity-compatible networking solution | Benchmark latency, hosting and operational complexity |
| API | HTTPS REST for account/meta operations; realtime transport for race state | Version all public APIs |
| Database | Managed relational DB for durable account/economy data; cache for ephemeral sessions | Avoid trusting client-side currency balances |
| Hosting | Cloud provider with regional deployment and autoscaling | Choose after cost and latency tests |
| CI/CD | Git + automated Unity build pipeline | Protect signing keys and release credentials |
| Monitoring | Crash reporting, performance telemetry, server logs and alerting | Collect minimal data |

Vendor selection is a decision gate, not a locked commitment. Compare pricing, data residency, SDK maturity, exportability and lock-in.

## Logical components
1. Client presentation: menus, garage, map and HUD.
2. Gameplay simulation: vehicle controller, camera, race rules and AI.
3. Local persistence: settings and offline progression cache.
4. Identity/profile service: guest linking, authentication and player profile.
5. Progression/economy service: validated rewards, unlocks and purchases.
6. Matchmaking/lobby service: queue, invites and session allocation.
7. Authoritative race server: checkpoints, race state, finish order and anti-cheat validation.
8. Analytics/observability: events, crash reports and operational metrics.
9. Content pipeline: versioned asset bundles and remote configuration.

## API design examples
All endpoints use HTTPS, authenticated requests where required, JSON schemas, request IDs, rate limits and explicit versioning.

- `POST /v1/session/guest` — create guest session.
- `POST /v1/account/link` — link a guest profile to an approved identity provider.
- `GET /v1/player/profile` — retrieve profile.
- `GET /v1/player/progression` — retrieve progression snapshot.
- `POST /v1/economy/purchase` — request an in-game-credit purchase; server validates price and balance.
- `POST /v1/matchmaking/queue` — request a race.
- `POST /v1/lobbies/{id}/invite` — invite a friend.
- `GET /v1/leaderboards/{scope}` — retrieve a leaderboard page.
- `POST /v1/telemetry/batch` — submit allowlisted telemetry events.

Use idempotency keys for purchase/reward operations. Do not expose admin endpoints to game clients.

## Online race flow
Client authenticates → matchmaking validates eligibility → session service allocates region/server → clients receive short-lived session credentials → authoritative server simulates/validates race rules → server records result → progression service grants rewards once → clients receive signed/validated result summary.

## Integrations
- Platform-native billing for in-app purchases.
- Crash reporting and performance monitoring.
- Push notifications only with consent and clear settings.
- Analytics with privacy controls.
- Optional identity providers supported by the chosen backend.
- CDN for large assets.

## Architecture quality attributes
- Offline solo mode must not depend on live backend availability.
- Competitive results and currency changes must be server-authoritative.
- APIs and save formats must be versioned.
- Services should be replaceable where practical; avoid tightly coupling game logic to one vendor SDK.
- Use feature flags and remote configuration for staged releases.
