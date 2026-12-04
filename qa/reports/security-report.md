# HATroom security test report

> **Update after fixes:** all 7 security findings below (BUG-001 to 007) were fixed and confirmed by a full retest (119 of 119 executed tests pass). See "How each bug was fixed" in `summary-report.md`. The CSP will show in production after the next deployment.

Testing took place on 4 December 2026 against the local QA stack (commit `3a1af2a`), using test accounts only. Production (hatroom.vercel.app) only received read-only requests. All payloads were non-destructive, and no real credentials or tokens appear in this report.

## Summary

| Category | Tests | Result | Confirmed vulnerabilities |
|---|---|---|---|
| SQL injection | SEC-001 to 007 | All passed | None |
| Cross-site scripting | SEC-010 to 016 | 6 passed, 1 failed | None that runs code; 1 input-validation gap (BUG-006) |
| Authentication | AUTH-020 to 033, 053 to 055 | 1 failed | BUG-001 open redirect, BUG-004 weak passwords |
| Authorization and IDOR | SEC-020 to 030 | 10 passed, 1 failed | None that leaks data; BUG-007 misleading error page |
| Session management | AUTH-040 to 044, SEC-040 to 045, 049 | 1 failed | BUG-002 token valid after logout |
| Platform | SEC-042 to 050 | 2 failed | BUG-003 rate-limit spoofing, BUG-005 no CSP |

## Confirmed vulnerabilities

### BUG-001: Open redirect after login (Medium, P1)

`/login?next=/\evil.example/x` sends the user to `http://evil.example/x` after they sign in. The check in `safeNext()` (`frontend/features/auth/auth-forms.tsx`) blocks `//` but not `/\`, which browsers normalise to `//`.

- **Correctly blocked:** `//evil.example` and `https://evil.example` both landed on `/dashboard`.
- **Not exploitable:** `javascript:alert()` in `next` caused no script (SEC-014).
- **Reproduced:** in 2 runs.
- **Fix:** allow only same-origin paths with no backslash, for example by resolving `new URL(next, location.origin)` and comparing origins. Apply the same fix to `app/logout/route.ts`.

### BUG-002: Session token stays valid after logout (Medium, P1)

Logout deletes the cookie in the browser, but the 7-day JWT stays valid. A token copied before logout still returned 200 from `GET /api/v1/me` afterwards.

- **Mechanism already exists:** changing the password does invalidate other devices (AUTH-055), because it increments `token_version`.
- **Fix:** do the same on `POST /auth/logout`, and have the `/logout` page call that endpoint.

### BUG-003: Rate limits trust the client's X-Forwarded-For (Medium, P1)

`core/rate_limit.py:client_ip()` takes the first `X-Forwarded-For` value. With the same value on every request, 2 of 42 failed logins were blocked once the 40-per-15-minute limit was reached. With a different value per request, 0 of 42 were blocked. The same weakness applies to the signup limit (10 per hour per IP).

- **Still working:** the per-email limit, which blocks the 11th attempt (AUTH-028).
- **Scope:** confirmed on the local stack. Whether it can be exploited on Vercel depends on how the platform passes the header, so re-run SEC-046 against production after the fix.
- **Fix:** use the IP the platform sets (`x-vercel-forwarded-for`) or the last entry a trusted proxy appended.

### BUG-004: Common passwords accepted (Low, P2)

"password" and "12345678" are accepted; the only rule is 8 to 72 characters. Fix: refuse passwords from a common-password list on the server.

### BUG-005: No Content-Security-Policy (Low, P2)

CSP is missing both locally and in production. These headers are correctly present: X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, and in production HSTS with `max-age=63072000; includeSubDomains; preload`. Fix: add a CSP in `next.config.ts`, in report-only mode first.

### BUG-006: `image_url` accepts any scheme (Low, P3)

Admin-created questions accept `javascript:` and `data:` image URLs. Nothing ran in testing, because browsers don't run `javascript:` inside `<img src>`. Fix: allow https only.

### BUG-007: Misleading page for another student's result (Low, P3)

Student B opening student A's `/results/<id>` saw none of A's data; the API returns 404, as SEC-025 confirms. The page, however, shows a generic "check your internet connection" error with HTTP 200 instead of a not-found page. Fix: map the 404 to `notFound()`.

## Tested and held

- **SQL injection** (SEC-001 to 007):
  - Payloads tested: `'`, `"`, `' OR '1'='1' --`, `" OR "1"="1`, `admin'--`, `' AND '1'='2` and `1; SELECT pg_sleep(3)--`.
  - Where: login email and password, signup and profile fields, admin search, numeric filters, path IDs and category codes.
  - Results:
    - Login: 401/422 only, never 200.
    - Search: never returned the whole table; every response under 2.5 s.
    - Stored values came back as literal text.
    - No SQL errors, stack traces or Postgres messages in any response.
  - The ORM parameterises every query.
- **XSS** (SEC-010 to 015):
  - Payloads tested: `<script>`, `<img onerror>` and `"><svg onload>`.
  - Where: names, city and phone, question stems, options and explanations (seen by the admin and a student), the admin search box, lesson content, and `javascript:` in `?next`.
  - Result: no JavaScript dialog fired on any page, and no injected element appeared. The frontend never uses `dangerouslySetInnerHTML`.
- **Access control:**
  - All 12 student pages redirect anonymous visitors to `/login`.
  - A student gets 403 from every admin endpoint tried (9 endpoints, read and write) and no admin content in the UI.
  - Student B gets 404 when reading, answering, checking or submitting student A's attempt, or reading A's results and review. A's attempt was unchanged.
  - `role` and `email` in `PATCH /me` and signup are ignored.
  - Tampered-signature and `alg=none` tokens are rejected (401).
- **Sessions and CSRF:**
  - The cookie is HttpOnly (`document.cookie` can't read it), SameSite=Lax and Path=/.
  - A hostile cross-site multipart form posting to the admin import got 401 and created nothing.
  - Loading `/logout` from another site did not sign the user out (SEC-049).
  - The JWT has an `exp` claim, giving a 7-day lifetime.
- **Other:**
  - **CORS:** no `Access-Control-Allow-Origin` header for other origins.
  - **Uploads:** .exe and HTML files and 5 MB files were refused with 400, and the signed-upload URL is refused for .exe files.
  - **Passwords:** stored as bcrypt (`$2b$`).
  - **Production:** HTTP redirects to HTTPS (308).

## Not tested

- File upload to Supabase storage, which isn't configured on the local stack.
- The live behaviour of BUG-003 behind Vercel.
- Denial of service or load.
- Admin-to-admin privilege rules beyond confirming the QA admin is the super admin (SEC-030).
- Dependency and CVE scanning.
