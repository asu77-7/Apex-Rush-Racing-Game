# Security Blueprint

## Security objectives
Protect player accounts, progression, purchases, personal data, competitive integrity and service availability. Security must be designed into the client, backend, build pipeline and operations process.

## Authentication
- Allow guest play with a secure device-scoped identifier; clearly explain that guest progress may be lost if the device is lost.
- Offer account linking through supported platform identity providers.
- Use short-lived access tokens and secure refresh-token rotation.
- Store tokens using platform-provided secure storage.
- Provide account recovery and unlinking rules.
- Never store plaintext passwords or third-party credentials.

## Authorization and RBAC
- Player: access own profile, inventory, progression and settings.
- Moderator/support: limited access to reports and support metadata.
- Game operator: manage approved live configuration.
- Administrator: privileged infrastructure and account actions with MFA.
- Service account: narrowly scoped service-to-service permissions.
- Enforce authorization server-side on every sensitive operation; never rely on hidden client UI.

## Encryption and secrets
- TLS for all network traffic.
- Encrypt sensitive durable data at rest using provider-managed or customer-managed keys as appropriate.
- Rotate keys and credentials.
- Store secrets in a managed secret store; never embed backend master keys in the Unity client.
- Minimize sensitive data collection and retention.

## API security
- Validate schema, type, range and ownership for all requests.
- Apply rate limits, quotas and abuse detection.
- Use idempotency keys for purchases and rewards.
- Prevent replay of receipts, invites and reward claims.
- Use pagination limits and request size limits.
- Return generic authentication errors that do not leak account existence.
- Maintain API versioning and deprecate old versions safely.

## OWASP-aligned protections
- Broken access control: server-side ownership checks and authorization tests.
- Cryptographic failures: modern TLS, managed encryption and key rotation.
- Injection: parameterized queries and strict input validation.
- Insecure design: threat modeling for economy, multiplayer and account recovery.
- Security misconfiguration: hardened environments, least privilege and infrastructure reviews.
- Vulnerable components: dependency inventory, patching and software composition analysis.
- Authentication failures: secure sessions, token rotation and abuse throttling.
- Integrity failures: signed builds/configuration where appropriate; validate rewards and race results.
- Logging/monitoring failures: centralized audit logs and alerting without secrets.
- SSRF and related server-side risks: strict outbound allowlists and metadata-service protections where relevant.

## Game integrity and anti-cheat
- Treat client-reported currency, finish time, position and unlocks as untrusted.
- Validate checkpoints, speed/acceleration bounds, race state and session timing on the authoritative server.
- Use server-generated session credentials and build/version checks.
- Detect suspicious patterns with explainable review signals.
- Avoid permanent automatic bans from one weak signal; provide appeal and review.
- Do not falsely represent bots as human competitors.

## Payments and economy
- Use platform-native billing.
- Verify purchase receipts with trusted backend/platform services.
- Enforce unique transaction IDs and idempotent grants.
- Keep an append-only wallet ledger.
- Never collect raw card data in the game.
- Clearly disclose prices, virtual currency terms and refund/support routes.

## Privacy and compliance
- Publish a clear privacy policy and data-retention schedule.
- Collect only data necessary for game operation, safety and consented analytics.
- Provide account/data access and deletion processes as required by applicable law and platform rules.
- Review applicable Pakistan requirements and the laws of countries where the game is distributed.
- Obtain appropriate parental/guardian consent where required by age and jurisdiction.
- Do not collect precise location, contacts or microphone data unless a specific feature genuinely requires it and the user consents.
- Complete store privacy labels/data-safety declarations accurately.

## Vulnerability management
- Maintain dependency and asset inventories.
- Scan source, dependencies and build artifacts.
- Patch critical vulnerabilities promptly under a documented SLA.
- Conduct periodic penetration tests before major public releases.
- Provide a security contact and responsible disclosure process.
- Maintain incident response, containment, notification and recovery procedures.

## Operational controls
- MFA for privileged accounts.
- Separate production from development.
- Log administrative actions.
- Review access periodically.
- Back up and test restores.
- Restrict CI/CD signing keys and release permissions.
