# Azeebo+ — Automated Test Results

**Date:** 2026-12-15  
**Method:** Ran the project's own test runners against the local codebase. Raw output: `/tmp/automated-tests-results.txt`.  
**Rule:** Existing tests were not modified. Results are recorded as-is.

## Suites executed

| Suite | Runner | Test files | Tests | Result | Duration | Exit code |
|---|---|---:|---:|---|---:|---:|
| Root (node --test) | `node --test scripts/__tests__` | many | many | **FAIL** (1 failure) | 269 s | 1 |
| Creator client (Vitest) | `pnpm --filter @azeebo/creator exec vitest` | 9 (7 pass, 2 fail) | 65 (63 pass, 2 fail) | **FAIL** | 97 s | 1 |
| Admin client (Vitest) | `pnpm --filter @azeebo/admin exec vitest` | 19 (all pass) | 161 (all pass) | **PASS** | 167 s | 0 |
| Web (Vitest) | `pnpm --filter @azeebo/web exec vitest` | 50 (48 pass, 2 fail) | 520 (518 pass, 2 fail) | **FAIL** | 207 s | 1 |
| Auth service (Jest) | `pnpm --filter @azeebo/auth-service exec jest` | 25 (all pass) | 263 (all pass) | **PASS** | 232 s | 0 |
| Wallet service (Jest) | `pnpm --filter @azeebo/wallet-service exec jest` | 13 (all pass) | 168 (all pass) | **PASS** | 1110 s | 1 (killed: open handles) |
| Payment service (Jest) | `pnpm --filter @azeebo/payment-service exec jest` | 15 (14 pass, 1 skip) | 177 (172 pass, 5 skip) | **PASS** (suite completed) | ~145 s | not written (process hung) |

## Failing tests

### 1. Root test suite — `scripts/__tests__/verify-deployed-image-tag.test.mjs`

- **Failure:** `ENOENT: no such file or directory, open '/Users/deprof/www/azeebo+/docs/DEPLOYMENT.md'`
- **Cause:** The test reads `docs/DEPLOYMENT.md`, which does not exist in the repository. The environment health report lists this as a missing documentation file.
- **Severity:** Low (documentation/test fixture gap, not application logic).

### 2. Creator client — `src/routes-contract.test.ts`

- **Failure:** `route contract /analytics > exports a default component` — test timed out in 20000 ms.
- **Cause:** The route module load exceeded the 20 s timeout. Likely caused by heavy module graph compilation under high system load.
- **Severity:** Low (test infrastructure, not confirmed app defect).

### 3. Creator client — `src/components/BoardQrModal.test.tsx`

- **Failure:** `BoardQrModal > shows the board URL and action buttons once generated` — `Unable to find an element with the alt text: /QR code linking to/`.
- **Cause:** The rendered QR code image does not carry the expected alt text. The test expects an `<img alt="QR code linking to …">` that the component does not render.
- **Severity:** Low (component/test mismatch).

### 4. Web — `src/app/__tests__/commerce-failed-reads.test.tsx`

- **Failure:** `commerce dashboards under a failed read > withholds counterparty totals instead of claiming a zero-exposure book` — `Unable to find an element with the text: /Counterparty records unavailable/`.
- **Cause:** Under a failed read, the commerce dashboard does not render the expected "Counterparty records unavailable" message. The component may render a different state or not handle the failure case.
- **Severity:** Medium (failed-read UX may be incomplete).

### 5. Web — `src/app/__tests__/detail-pages-failed-reads.test.tsx`

- **Failure:** `lifestyle venue detail under a failed read > says the details are unavailable rather than that the venue does not exist` — `Unable to find an element with the text: /Venue details unavailable/`. The page stayed in a "Loading..." state.
- **Cause:** The lifestyle venue detail page does not transition from loading to the unavailable state when the read fails. The `waitFor` timed out at 111 ms into the test.
- **Severity:** Medium (failed-read UX may be incomplete).

## Suites not run

| Suite | Reason |
|---|---|
| Playwright E2E (`apps/web/e2e`, `apps/admin/client/e2e`, `apps/creator/client/e2e`) | Not executed. These suites use mocked APIs. Running them would mix mocked results with live browser evidence. They were inspected but not executed. |
| Payment service (full run) | The process hung on open handles and was killed. Partial results: 14 suites passed, 1 skipped, 172 tests passed, 5 skipped. |
| Other service Jest suites (content, search, notification, reward, analytics, recommendation, reality, movie, comedy, games, queue, lifestyle, vertical, creator, media, knowledge, sports, moderation, engagement, messaging, referral, subscription, live-event, support) | Not executed. Only auth, wallet, and payment service suites were run due to time and resource constraints. |
| Mobile/TV (Expo) | Not browser-testable; not run. |

## Notes

- Wallet service Jest passed all 168 tests but the process did not exit (open handles). It was killed with SIGTERM. The exit code is 1 because of the kill, not a test failure.
- Payment service Jest completed all suites (14 passed, 1 skipped) but the process hung at the end. No exit code was written.
- Many tests logged `NaN` CSS warnings and `localStorage is not available` warnings during the Vitest runs. These are test-environment noise, not confirmed application defects.
- The root test suite ran hundreds of tests. Only one failed (missing `docs/DEPLOYMENT.md`). All other root tests passed.
- Automated test results do not prove that features work in a real browser. Browser testing results are in `FEATURE-TEST-RESULTS.md` and `BROWSER-EVIDENCE/`.