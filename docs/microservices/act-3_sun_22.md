# Act 3 — Week 7 Authentication test record

Student: Sun, 22
Branch: `week7-microservice`
Environment: Ubuntu 24.04 on WSL; Bun 1.4.2 (`744846f84`)
Date: 2026-12-09

## Installation

Command: `bun install --frozen-lockfile`

Actual result: completed successfully; Bun reported `3 packages installed [733.00ms]`.

## Automated tests

Command: `bun test test/auth.test.ts`

Actual result: 5 pass, 0 fail, 10 expect() calls. Passing cases: no cookie (401), unknown session (401), buyer resources (200), buyer admin audit (403), and admin admin audit (200).

Command: `bun run check`

Actual result: completed successfully. The script ran lint, typecheck, and the full Bun test suite. ESLint and `tsc --noEmit` completed; the suite reported 24 pass, 0 fail, 37 expect() calls across 5 files. The auth tests included the admin case and passed.

## HTTP smoke test

The development server reported: `Microservices starter listening at http://localhost:3000`.

| Request | Expected | Actual |
| --- | --- | --- |
| `GET /api/v1/week7/demo/resources`, no cookie | 401 `UNAUTHENTICATED` | PASS — HTTP 401; `{"error":{"code":"UNAUTHENTICATED"}}` |
| `GET /api/v1/week7/demo/resources`, buyer session | 200 resources | PASS — HTTP 200; `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` |
| `GET /api/v1/week7/demo/admin/audit`, buyer session | 403 `FORBIDDEN` | PASS — HTTP 403; `{"error":{"code":"FORBIDDEN"}}` |
| `GET /api/v1/week7/demo/admin/audit`, admin session | 200 | PASS — HTTP 200; `{"data":{"allowed":true}}` |

The buyer and admin response bodies for admin audit were also checked separately with `curl -sS`.

## Individual explanation

The session tells the system who sent the request. A known buyer session is authenticated, but the buyer role does not have permission to view admin audit, so the route returns 403 and does not send audit data. A known admin session has that permission and receives 200. With no session or an unknown session, the system cannot identify the caller and returns 401.

## Evidence status

- Automated tests and project check: PASS, based on the command output above.
- HTTP smoke cases: PASS, based on the observed status and response bodies above.
- Checklist image `act-3_sun_22.webp`: omitted by student choice.
- This record reports the observed demo only. The session IDs are training fixtures, not real credentials.
