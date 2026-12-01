# AI Agent Handoff & Context Ledger

## STRICT INSTRUCTIONS FOR EVERY FUTURE AI CODING AGENT

**Before starting any work on this project, read this entire `memory.md` file and the relevant project documents.**

**After completing every task, update this file before handing work back.** Record:
1. Completed tasks and exact files changed.
2. Architectural, dependency, schema, API or design decisions made.
3. Tests/builds run and their outcomes.
4. Known bugs, risks and limitations.
5. Pending tasks and recommended next steps.
6. Current project state, including branch/commit or build identifier when available.

Do not silently overwrite earlier decisions. Add a dated entry to the log and mark superseded decisions clearly. If a task changes the architecture, update the relevant architecture/design/security document as well. Never claim a task is complete unless its implementation and verification are confirmed.

## Project identity
- Working title: Open Road Rivals (placeholder).
- Product: Android-first 3D open-world car racing game.
- Product documents: `product.md`, `product-design.md`, `architecture.md`, `database.md`, `PRD.md`, `non-functional-requirements.md`, `development.md`, `security.md`.
- Discovery baseline: `conversation.md`.

## Current product decisions (provisional)
- Open-world exploration with event markers.
- Fictional coastal region with city, highway and countryside.
- Realistic 3D visual direction.
- Accessible arcade handling with believable vehicle physics.
- Android first; iOS/PC are later possibilities.
- Solo career and free drive should work offline.
- MVP race formats: circuit and sprint.
- Five original fictional cars.
- Four-player online race target, only after networking validation.
- Visual customization: paint and rims.
- Basic transparent performance upgrade tiers.
- Free-to-play concept; optional cosmetic purchases and optional rewarded ads.
- English launch language; prepare localization architecture for Urdu later.
- Unity LTS is provisional; validate exact version and licensing.

## Technical decisions (provisional)
- Unity/C# client.
- Managed identity, cloud-save and economy backend.
- Dedicated authoritative race-session service for competitive multiplayer.
- Relational database for durable player/economy/progression records.
- Cache for ephemeral matchmaking/presence.
- Object storage/CDN for content and backups.
- Server validates race outcomes, currency changes and purchase grants.
- Local save plus authenticated cloud backup/sync.

## Non-negotiable engineering principles
- Do not trust client-reported race results, balances, inventory or purchases.
- Never put backend master secrets in the game client or source repository.
- Use idempotency for rewards and purchases.
- Preserve offline solo functionality where specified.
- Respect privacy and collect the minimum necessary data.
- Use original or properly licensed art, audio, vehicle designs and trademarks.
- Test on real target Android devices.
- Keep MVP scope controlled; do not add large features without approval.
- Update relevant documentation when decisions change.

## Current project state
- Status: Discovery and planning baseline only; no implementation is asserted by this handoff.
- Repository: Not yet specified.
- Active branch/commit: Not yet specified.
- Unity version: Not yet selected.
- Backend provider: Not yet selected.
- Supported Android device floor: Not yet defined.
- Build status: No build verified.
- Known implementation issues: Not yet assessed.

## Pending decisions and tasks
- [ ] Confirm the working title and perform trademark/store-name checks.
- [ ] Confirm target audience, age rating and launch regions.
- [ ] Choose Unity LTS version after compatibility review.
- [ ] Select backend and multiplayer hosting after cost/latency comparison.
- [ ] Define minimum Android hardware/OS support.
- [ ] Prototype vehicle handling and camera.
- [ ] Create a one-route driving vertical slice.
- [ ] Profile performance on low-, mid- and high-tier devices.
- [ ] Decide whether online multiplayer belongs in first public release.
- [ ] Define privacy policy, retention schedule and support process.
- [ ] Estimate budget, team capacity and milestone schedule.

## Task log — append one entry after every completed task

### Entry template
- Date/time:
- Agent/tool:
- Task requested:
- Completed work:
- Files created/modified:
- Architecture/schema/API/design changes:
- Tests/builds executed:
- Test/build results:
- Known issues/risks:
- Pending items:
- Current project state:
- Recommended next action:

### Entries
_No tasks have been implemented or verified yet. Add the first dated entry after the first development task._
