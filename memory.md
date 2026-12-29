# Memory — Phase 3 Feature 11: Uploads and Proof Codes

Last updated: 2026-12-28

## What was built

- Added protected upload-auth and proof-code API routes, ImageKit upload verification/signed URL services, cryptographic proof-code generation with per-user active-code reuse, and per-slot direct-upload hooks for `/log`.
- Connected private photo upload preview/progress/error/retry states and server-issued expiring codes. Feature 13 has since wired `/log` to the real submission workflow.
- Updated `context/build-plan.md`, `context/library-docs.md`, `context/ui-registry.md`, and `context/progress-tracker.md`. Feature 11 remains unchecked pending its real USER upload verification.

## Decisions made

- Use `/proofs/{userId}/`, computed in server config and returned by the protected auth route; the client uses that returned folder rather than constructing it.
- Arcjet limits are 10 upload-auth and 3 proof-code requests per minute, keyed to the authenticated Clerk user. Proof codes are reused until used or expired, with configured TTL.
- Category IDs and submission behavior were replaced by Feature 13's active categories and real submission workflow.

## Problems solved

- ImageKit file verification checks user folder, privacy, MIME, and size; invalid files are cleaned up and rejected.
- Proof-code issuance locks the user row to prevent concurrent active codes and retries unique-code collisions.

## Current state

- 14 focused ImageKit-mock, proof-code-generator, photo-slot, and Arcjet tests pass. The proof-code active/reuse/expiry persistence test now passes on `DATABASE_URL_TEST`.
- Feature 12's eight Neon ledger invariant tests and Lagos-day boundary test pass with a 30-second per-test timeout; Feature 12 is complete.
- Live two-photo upload verification remains pending: provider keys are configured, but no signed-in USER browser session is available. Feature 11 remains incomplete; no schema changes were made.

## Next session starts with

- With a signed-in USER browser session, upload two phone photos through `/log`, verify both remain private under `/proofs/{userId}/`, and mark Feature 11 complete only after this live check passes.

## Open questions

- Confirm the production deployment has valid ImageKit public/private keys, URL endpoint, and `ARCJET_KEY` configured before production use.

## Project guidance reviewed

- Read the project context files in the exact order required by `AGENTS.md`, through the build plan and progress tracker.
- Before future Next.js changes, consult the installed Next.js documentation; before adding a third-party library, load its skill and review `context/library-docs.md`.
- Use design-system tokens rather than raw color values, and update `context/ui-registry.md` and `context/progress-tracker.md` after feature work.

# Memory — Phase 03 Session Update

Last updated: 2026-12-28 21:51

## What was built

- Phase 03 Features 12, 13, and 14 are complete: wallet/ledger, atomic submission creation and participant-safe `/log` results, and owner-scoped cursor-paged My Submissions.
- Improved `/log` proof-code caching so an active code is restored from user-scoped `sessionStorage` on refresh/navigation without another API request; its original expiry/countdown continues and successful submission clears the cached code.
- Seeded the confirmed development database; active categories now include Glass, Metal, Paper & Cardboard, and Plastic.

## Decisions made

- Feature 13 uses the consumed proof code as the natural retry key without schema changes or `Idempotency-Key`; an identical category/photo retry returns the original submission, while a mismatched payload conflicts.
- Feature 14 remains list-only and scopes results to the authenticated user; Arms A/B get participant-safe status projection, while per-status counts/review filters are Arm C only.

## Problems solved

- `/log` no longer repeatedly requests a still-valid proof code after navigation or refresh; cache entries are user-isolated and expire at the server-provided expiry.
- The development category list was empty because it had not been seeded; seeding restored the four active category choices.

## Current state

- Feature 11 remains incomplete pending a live two-photo upload through `/log` with a signed-in USER session. Features 12–14 are complete; the Feature 11 and 12 verification history is recorded in `context/progress-tracker.md`.
- Verification passed: 22 focused proof-code/cache/Log tests, TypeScript, ESLint, production build, and `git diff --check`. Development `listCategories` returned all four seeded categories.
- Production was not seeded or queried; seed it separately only if its active-category table is empty.

## Next session starts with

- With a signed-in USER browser session, upload WIDE and CLOSE_UP phone photos through `/log` and confirm both private files verify under the user's proof folder; only then mark Feature 11 complete.

## Open questions

- Confirm the production database has active categories and the deployment has the required ImageKit and Arcjet configuration before production use.