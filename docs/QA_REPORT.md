# QA Report

Tester: Juliana Joseph
Date: 7 December 2026
Target: live API at https://libraryhub-api-d708.onrender.com and the client at https://libraryhub-capstone.vercel.app/

## Scope

I tested the new features (login rate limiting and the admin audit log) and the security of the deployed API: authentication, JWT handling, role-based access control, role injection and password exposure. I also ran the unit tests.

## Results

| # | Test | Expected | Actual | Result |
|---|------|----------|--------|--------|
| 1 | GET /health | 200 | 404 (see Bug 1) | Fail |
| 2 | GET /audit-logs without a token | 401 | 401 | Pass |
| 3 | GET /audit-logs with a tampered token | 401 | 401 | Pass |
| 4 | Patron calls GET /audit-logs | 403 | 403 | Pass |
| 5 | Librarian calls GET /audit-logs | 200 | 200 | Pass |
| 6 | Login response contains no password | No password field | No password field | Pass |
| 7 | Register with role LIBRARIAN injected in the body | Account is a patron (403 on /audit-logs) | 403 | Pass |
| 8 | Repeated wrong logins | 401, then 429 | 401, 401, 429 x5 | Pass |
| 9 | Approve and return a borrow request, then read the audit log | Two entries recorded for the librarian | APPROVED and RETURNED recorded | Pass |

Summary: 9 checks, 8 passed, 1 failed, 0 blocked.
Unit tests: 4 passed, 0 failed (`npm test` in the api folder).

Note on test 8: only two 401 responses appeared before the 429 because the three logins earlier in the same test run count towards the limit of 5 login attempts per minute. This is the correct behaviour.

## Bugs

### Bug 1: Deployed API had no /health route
- Found by: test 1. The Render root URL showed the default "Hello World" page and /health returned 404.
- Cause: the app only had the default NestJS home route.
- Fix: added a HealthController that returns `{ "status": "ok" }` at GET /health. Committed and pushed, and Render redeployed from the repository.
- Retest: open https://libraryhub-api-d708.onrender.com/health after the redeploy. It should return `{"status":"ok"}`.

## Security notes

- Rate limits: 5 login attempts and 10 registrations per minute per IP, and 100 requests per minute overall.
- A request with no token or a tampered token is rejected with 401, and a patron is rejected from librarian routes with 403.
- Role injection at registration is ignored because the request body is whitelisted by validation.
- CORS allows any origin. This is acceptable for a demo but should be restricted in production.
- The demo accounts are public, as documented in DEPLOYMENT.md.
