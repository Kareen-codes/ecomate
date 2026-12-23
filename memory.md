# Memory — Phase 3 Feature 11: Uploads and Proof Codes

Last updated: 2026-12-23

## What was built

- Added protected upload-auth and proof-code API routes, ImageKit upload verification/signed URL services, cryptographic proof-code generation with per-user active-code reuse, and per-slot direct-upload hooks for `/log`.
- Connected private photo upload preview/progress/error/retry states and server-issued expiring codes. Kept Submit disabled until Feature 13; the existing result component remains unused.
- Updated `context/build-plan.md`, `context/library-docs.md`, `context/ui-registry.md`, and `context/progress-tracker.md`. Feature 11 remains unchecked pending environment-backed verification.

## Decisions made

- Use `/proofs/{userId}/`, computed in server config and returned by the protected auth route; the client uses that returned folder rather than constructing it.
- Arcjet limits are 10 upload-auth and 3 proof-code requests per minute, keyed to the authenticated Clerk user. Proof codes are reused until used or expired, with configured TTL.
- Category IDs remain local mocks; actual submission creation and result transitions belong to Feature 13.

## Problems solved

- ImageKit file verification checks user folder, privacy, MIME, and size; invalid files are cleaned up and rejected.
- Proof-code issuance locks the user row to prevent concurrent active codes and retries unique-code collisions.

## Current state

- 27 focused UI, ImageKit-mock, proof-code-generator, and Arcjet tests pass; typecheck, lint, production build, and `git diff --check` pass.
- The proof-code DB test could not reach assertions because configured test-database authentication was rejected. Live two-photo upload verification was not run without ImageKit credentials and a signed-in USER session.
- No schema changes were made. Full Feature 11 completion remains pending; submission is intentionally disabled.

## Next session starts with

- Correct the dedicated `DATABASE_URL_TEST` credentials and rerun the proof-code persistence test; then verify both private phone-photo uploads with a signed-in USER account and mark Feature 11 complete only after both checks pass.

## Open questions

- Confirm the deployment has valid ImageKit public/private keys, URL endpoint, and `ARCJET_KEY` configured before production use.

## Project guidance reviewed

- Read the project context files in the exact order required by `AGENTS.md`, through the build plan and progress tracker.
- Before future Next.js changes, consult the installed Next.js documentation; before adding a third-party library, load its skill and review `context/library-docs.md`.
- Use design-system tokens rather than raw color values, and update `context/ui-registry.md` and `context/progress-tracker.md` after feature work.