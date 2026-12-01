# Data Model and Database Strategy

## Storage selection
Use a managed relational database (for example PostgreSQL) for durable authoritative records because player accounts, purchases, inventory and progression require transactions and consistency. Use a managed cache (for example Redis) for matchmaking queues, presence and short-lived session state. Use object storage for backups, logs and large content. The final provider depends on the selected backend platform.

## Core entities

### Player
- `player_id` UUID primary key
- `created_at`, `updated_at`
- `display_name` (unique under normalized comparison rules)
- `region_code`
- `account_status`
- `privacy_preferences`
- `last_seen_at`

### Identity
- `identity_id` UUID
- `player_id` foreign key
- `provider`
- `provider_subject`
- `linked_at`
- Unique constraint on `(provider, provider_subject)`
- Never store third-party provider passwords.

### PlayerProgress
- `player_id` primary/foreign key
- `level`, `experience`
- `chapter_id`
- `progress_version`
- `updated_at`

### VehicleCatalog
- `vehicle_id` primary key
- `name`, `class`, `base_stats`
- `asset_version`
- `unlock_rule`
- `is_available`

### PlayerVehicle
- `player_vehicle_id` UUID
- `player_id`, `vehicle_id`
- `owned_at`
- `paint_id`, `rim_id`
- `upgrade_config`
- Unique constraint for ownership rules as designed.

### WalletLedger
- `ledger_id` UUID
- `player_id`
- `currency_type`
- `amount_delta`
- `reason_code`
- `reference_id`
- `created_at`
- Append-only ledger; derive balance or maintain a transactionally updated balance with reconciliation.

### RaceEvent
- `event_id`, `name`, `event_type`
- `track_id`, `rules_version`
- `reward_config`
- `season_id`, `availability`

### RaceResult
- `result_id`
- `player_id`, `session_id`, `event_id`
- `finish_position`, `finish_time_ms`
- `validation_status`
- `server_region`
- `created_at`

### MatchSession
- `session_id`
- `region`, `status`, `max_players`
- `started_at`, `ended_at`
- `server_build`, `rules_version`

### Friendship / Invite
- `requester_id`, `recipient_id`
- `status`, `created_at`, `updated_at`
- Enforce one relationship record per normalized player pair.

### PurchaseReceipt
- `receipt_id`
- `player_id`
- `platform`, `store_transaction_id`
- `product_id`, `status`, `verified_at`
- Unique store transaction ID to prevent replay/double grant.
- Store only receipt verification metadata required by platform policy.

### TelemetryEvent
- `event_id`, pseudonymous `player_id` where permitted
- `event_name`, `event_version`
- `event_time`, `app_version`, `device_tier`
- allowlisted event properties; no unnecessary personal data.

## Relationships
- Player 1—many Identity, PlayerVehicle, WalletLedger, RaceResult, PurchaseReceipt.
- VehicleCatalog 1—many PlayerVehicle.
- MatchSession 1—many RaceResult.
- RaceEvent 1—many RaceResult.
- Player-to-player friendship is a self-referential relationship.

## Indexing
- Unique index on normalized display name.
- Index identities by provider and provider subject.
- Index progression by player ID.
- Index wallet ledger by `(player_id, created_at)`.
- Index race results by `(event_id, validation_status, finish_time_ms)`.
- Index player history by `(player_id, created_at DESC)`.
- Partition high-volume telemetry/results by time or season when justified by measured volume.
- Use TTL for ephemeral presence and matchmaking keys.

## Consistency and transactions
- Use database transactions for purchases, rewards and inventory grants.
- Use idempotency keys and unique references to prevent duplicate reward processing.
- Treat client wallet and inventory as display caches only.
- Maintain auditable ledger entries for all currency changes.
- Resolve cloud-save conflicts using version numbers and server-side validation; do not blindly accept the newest client timestamp.

## Backups and recovery
- Automated encrypted backups and point-in-time recovery where supported.
- Define retention according to legal and operational requirements.
- Test restoration regularly in an isolated environment.
- Separate production and test projects/accounts.
- Restrict backup access and log restoration actions.
- Define RPO/RTO with the hosting provider and business owner before launch.
