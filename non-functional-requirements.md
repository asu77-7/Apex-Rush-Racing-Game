# Non-Functional Requirements (NFRs)

> These are proposed engineering targets. Confirm realistic values through profiling, load testing, provider SLAs and budget approval.

## Availability and uptime
- Meta services target 99.5% monthly availability for initial production, excluding documented maintenance and third-party outages.
- Solo offline gameplay remains usable when backend services are unavailable.
- Multiplayer availability is measured separately from solo gameplay.
- Health checks cover API, matchmaking, session allocation, database and result processing.

## Performance
- Target stable 30 FPS on the declared minimum supported device; higher presets may target 60 FPS on capable devices.
- Profile sustained sessions for thermal throttling, memory pressure and battery use.
- Define loading-time budgets after the first vertical slice; measure p50/p95 on real devices.
- Online race networking target: regional p95 round-trip latency below 150 ms where feasible; disclose unsupported regions and tune after measurement.
- API p95 latency target below 500 ms for routine metadata calls, excluding cold starts and external dependencies.

## Load handling
- Load-test expected launch concurrency plus a safety margin (initial planning: 2× forecast peak).
- Scale stateless APIs horizontally.
- Matchmaking queues and session allocation must apply backpressure and clear queue timeouts.
- Protect databases with connection pooling, bounded retries and query limits.
- Use CDN delivery for large static assets.

## Scalability
- Separate account, economy, matchmaking and race-session responsibilities.
- Scale race servers by active sessions, not only API request volume.
- Use regional placement based on player latency and data-residency needs.
- Introduce partitioning/caching only when metrics justify it.
- Set budgets and alerts for cloud spend, egress, storage and analytics volume.

## Fault tolerance and error recovery
- Clients must tolerate temporary network loss in solo mode.
- Online disconnects should trigger a defined reconnect/grace-period policy.
- Race server failure must mark the session invalid or apply a transparent recovery rule; never invent a finish result.
- Reward processing must be idempotent.
- Retries use exponential backoff with jitter and bounded attempts.
- Circuit breakers protect dependent services.
- Use graceful degradation: disable online features while preserving offline content.

## Disaster resilience
- Encrypted automated backups.
- Point-in-time recovery where supported.
- Documented restoration runbook and periodic restore drills.
- Initial proposed objectives: RPO ≤24 hours and RTO ≤8 hours for non-race durable account data; refine based on provider capabilities and business impact.
- Race sessions are ephemeral; interrupted sessions may be cancelled rather than reconstructed.
- Store infrastructure configuration as code and maintain a secure recovery path for signing/release credentials.

## Observability
- Centralized structured logs with correlation IDs.
- Metrics: crash rate, frame time, memory, API latency, matchmaking wait, disconnect rate, session failures, reward errors and cloud spend.
- Alerts should be actionable, routed to an owner and tested.
- Avoid logging passwords, tokens, payment details or unnecessary personal data.

## Compatibility and maintainability
- Maintain a declared Android OS/device support matrix.
- Version APIs, save data and content manifests.
- Automated regression tests for core flows.
- Document service ownership, dependencies and runbooks.
- Review NFR targets each release using actual telemetry.
