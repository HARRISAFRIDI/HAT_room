# HATroom QA and security test report

## 1. Executive summary

| Item | Value |
|---|---|
| Application | HATroom, HAT and USAT preparation platform |
| Testing date | 4 December 2026 |
| Code version | commit `3a1af2a` (main) |
| Environment | Local QA stack: Next.js 16.4.6 production build (`next start`) and FastAPI backend in development mode, on an isolated PostgreSQL 18.3 database (`hatroom_qa`). The database had the official HAT/USAT structure seeded, plus a known QA question bank. Production (hatroom.vercel.app) only received read-only header checks. |
| Browser | Google Chrome 158 via Playwright 1.65.2, Windows 10 Pro |
| Scope | Signup, login, logout, password, onboarding, dashboard, practice, timed tests and auto-submit, scoring, full mocks, past papers, quizzes, mistakes, results and history, lessons, flashcards, study plans, admin panel, SQL injection, XSS, access control and IDOR, session and cookie security, CSRF, CORS, headers, uploads, responsive UI (5 viewports), accessibility (axe-core) |
| Overall result | **PASS (after fixes).** The first run confirmed 8 bugs (3 Medium, 5 Low, none Critical or High). All 8 were fixed and retested: 119 of 119 executed tests now pass. |

Every result comes from a real execution, with all tests run in order by one worker. There were two full runs: the first audit run (4.4 minutes) and the retest after fixes (10.6 minutes). The tables below show both. Every failure was reproduced at least twice before it was recorded as a bug. Failures caused by mistakes in my own tests were fixed and re-run, and are not counted as bugs.

## 2. Test execution statistics

| Metric | First run | Retest after fixes |
|---|---|---|
| Total test cases | 127 | 127 |
| Passed | 110 | 119 |
| Failed | 9 | 0 |
| Blocked | 0 | 0 |
| Not applicable (feature not implemented) | 8 | 8 |
| Executed (passed + failed) | 119 | 119 |
| **Pass percentage** (passed / executed × 100) | **92.4%** | **100.0%** |

Not applicable: password reset (3 cases), email verification, remember-me, password visibility toggle, account activation states, and separate bookmarks. These features don't exist in the app, so they're recorded, not failed.

## 3. Bug statistics

| Metric | Count |
|---|---|
| Total confirmed bugs | 8 |
| Critical | 0 |
| High | 0 |
| Medium | 3 |
| Low | 5 |
| Open | 0 |
| Fixed (confirmed by retest) | 8 |
| Need retesting | 0 |

| Bug | Severity | Priority | Title | Status |
|---|---|---|---|---|
| BUG-001 | Medium | P1 | Open redirect after login through `?next=/\host` | Fixed |
| BUG-002 | Medium | P1 | Session token stays valid for 7 days after logout | Fixed |
| BUG-003 | Medium | P1 | Rate limits trust the client-supplied `X-Forwarded-For` header | Fixed |
| BUG-004 | Low | P2 | Very common passwords ("password", "12345678") are accepted | Fixed |
| BUG-005 | Low | P2 | No Content-Security-Policy header (locally and in production) | Fixed |
| BUG-006 | Low | P3 | Question `image_url` accepts `javascript:` and `data:` values | Fixed |
| BUG-007 | Low | P3 | Another student's result link shows "check your internet connection" instead of a 404 page | Fixed |
| BUG-008 | Low | P3 | Admin question bank page scrolls sideways on phones | Fixed |

Full details are in `bug-report.csv`, including reproduction steps, expected and actual results, the fix, and the retest evidence.

### How each bug was fixed

| Bug | Fix | Retest |
|---|---|---|
| BUG-001 | Shared `safeNext()` (`frontend/lib/safe-next.ts`) refuses backslashes and control characters, and only allows paths that resolve to the site's own origin. Used by the login form and `/logout`. | AUTH-030: `//`, `/\` and `https://` all land on `/dashboard` |
| BUG-002 | `POST /auth/logout` increments `token_version`, and the `/logout` page calls it before clearing the cookie. | AUTH-043: replayed token returns 401; backend `test_logout_revokes_token` |
| BUG-003 | `client_ip()` uses Vercel's `x-vercel-forwarded-for` on Vercel, otherwise the right-most `X-Forwarded-For` entry; client-sent entries are ignored. | SEC-046: 2 of 42 blocked with and without forged headers; backend unit test |
| BUG-004 | `core/passwords.py` refuses common passwords, sequences and repeats at signup and password change. | AUTH-007: both return 422; backend `test_common_passwords` |
| BUG-005 | Content-Security-Policy added in `next.config.ts`. | SEC-043: header present. All 29 pages load with no console errors under the policy (NAV-001, NAV-002). |
| BUG-006 | `image_url` must be an `https://` link. | SEC-016: both return 422; backend `test_question_image_url_must_be_https` |
| BUG-007 | Results page and `pageApi` map 404 and 422 to the not-found page. | SEC-026: student B sees "404 – This page does not exist" |
| BUG-008 | Table scroll containers are `position: relative`, so screen-reader-only labels are clipped. | UI-004 and UI-005: all 8 pages fit 390px and 360px |

Remaining notes:
- **Logout signs out every device.** Logging out now ends all of that student's sessions on every device, not just the current one.
- **One gap remains from BUG-002.** In-progress test calls (autosave, check, submit) use the fast token check that skips the database lookup. A copied token could keep saving answers to that student's own open attempt until it expires. It can't read profiles, results or admin data.
- **Production status codes.** The not-found page for another student's result is served with HTTP 200, because the student area streams a loading screen first. The page is `noindex`.

## 4. Security assessment

The full analysis is in `security-report.md`.

| Area | Result |
|---|---|
| SQL injection | **No vulnerability found** (7/7 tests). Payloads in login, signup, profile, admin search, numeric filters and path IDs were rejected or stored as literal text. No SQL errors were exposed, no login bypass worked, and `pg_sleep` never ran. |
| XSS | **No script executed** (6/7). Payloads in names, profile fields, question text, admin search, lessons and the login redirect all rendered as text. The one failure, BUG-006, is missing URL validation, not a working attack. |
| Authentication | Brute-force limit per email works. Password hashes are bcrypt. Error messages don't reveal which emails are registered. **BUG-001** (open redirect), **BUG-004** (weak passwords). |
| Authorization | **Held** (10/11). Students can't open admin pages or the admin API. They can't read, change or submit another student's attempt or results (IDOR). They can't make themselves admin through signup or profile updates. Tampered and `alg=none` tokens are rejected. BUG-007 is only a misleading error page; no data leaked. |
| Session | Cookie is HttpOnly, SameSite=Lax and Path=/, with a 7-day lifetime. Cross-site form posts can't use it (CSRF blocked). Changing the password signs out other devices. **BUG-002**: logout doesn't invalidate the token. |
| Platform | CORS doesn't allow other sites. Production redirects HTTP to HTTPS and sends HSTS with preload. Bad uploads (.exe, 5 MB) are refused. **BUG-003** (rate-limit header spoofing), **BUG-005** (no CSP). |

These results show no vulnerability within the tested scope. They are not proof that the application is secure.

## 5. Module results

| Module | Total | Pass | Fail | Blocked | N/A |
|---|---|---|---|---|---|
| Admin panel | 9 | 9 | 0 | 0 | 0 |
| Signup / Registration | 14 | 12 | 1 | 0 | 1 |
| Login / Authentication | 14 | 10 | 1 | 0 | 3 |
| Logout / Session | 5 | 4 | 1 | 0 | 0 |
| Password | 6 | 3 | 0 | 0 | 3 |
| Onboarding & dashboard | 5 | 5 | 0 | 0 | 0 |
| Practice & mock tests | 10 | 10 | 0 | 0 | 0 |
| Quizzes & mistakes | 4 | 4 | 0 | 0 | 0 |
| Results & history | 4 | 4 | 0 | 0 | 0 |
| Learn, memorize & plans | 5 | 4 | 0 | 0 | 1 |
| Navigation | 4 | 4 | 0 | 0 | 0 |
| Security: SQL injection | 7 | 7 | 0 | 0 | 0 |
| Security: XSS | 7 | 6 | 1 | 0 | 0 |
| Security: Authorization | 11 | 10 | 1 | 0 | 0 |
| Security: Session & platform | 11 | 9 | 2 | 0 | 0 |
| UI: Responsive layout | 5 | 3 | 2 | 0 | 0 |
| UI: Forms & accessibility | 6 | 6 | 0 | 0 | 0 |

Highlights from the feature tests:
- **Scoring:** correct, 4/10 for 4 right, 3 wrong and 3 skipped.
- **Timed tests:** expiry auto-submits; answers sent after the deadline are refused (409) and the result is available.
- **Answer key:** never sent to the browser before submission.
- **Autosave:** answers survive a reload.
- **Full mocks:** keep the official section order and the 120-minute timer.
- **Double submission:** produces exactly one result.
- **Page loads:** all 17 student pages and 12 admin pages loaded without console errors.
- **Accessibility:** axe-core found 0 WCAG 2.1 AA violations on the 5 key pages scanned.

## 6. Recommendations

All 8 bugs are fixed. Next steps:

1. **After Vercel deploys:**
   - Run SEC-043 and SEC-050 against production to confirm the CSP header is live.
   - Log in and out once on the live site.
2. **Add a "forgot password" flow.** This is a product gap rather than a bug: today a student who forgets their password can't recover the account.
3. **Optional hardening:**
   - Check `token_version` on the attempt endpoints too. That closes the remaining gap after logout, at the cost of one database lookup per autosave.
   - Move the CSP from `'unsafe-inline'` to nonces.

## 7. Final assessment

**PASS.** All 8 confirmed bugs were fixed and verified by a full retest: 119 of 119 executed tests passed. The platform's core functions work correctly in the tested scope: studying, exams, scoring, results and administration. Access control held under every test. This is not proof that the application is completely secure. See the limits below.

## Limits of this test

- **Local stack, not production.** Everything ran against an isolated database, so no production data was touched. Production only got read-only checks (HTTPS, HSTS, CSP).
- **Cookie `Secure` flag not observed.** The local backend runs in development mode, where the flag is off. It is set outside development, as confirmed from the configuration.
- **Rate-limit bypass depends on hosting.** BUG-003 was confirmed locally. Whether it applies on Vercel depends on how Vercel handles the header.
- **Not covered:**
  - **Uploads:** file upload to Supabase storage, which isn't configured locally.
  - **Essays:** admin essay grading.
  - **Performance:** load testing.
  - **Browsers:** only Chrome was tested, not Firefox or Safari.
- **Small question bank.** The seeded bank has 12 questions per subject, so full mocks had 36 questions instead of the official 100. That's expected from the test data, not a bug.

## Report files

| File | Contents |
|---|---|
| `test-report.html` | Opens the Playwright HTML report (every test, with steps, errors, screenshots and traces) |
| `test-cases-report.csv` / `.md` | All 127 test cases in the requested 13-column format |
| `bug-report.csv` | The 8 confirmed bugs in the requested 13-column format |
| `security-report.md` | Security findings and evidence |
| `screenshots/`, `traces/`, `logs/` | Failure screenshots, Playwright traces (`npx playwright show-trace <zip>`), run log and API server log |
