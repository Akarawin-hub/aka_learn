# Week 7 Authentication Plan

Status: Planned — expected behavior only; implementation and test results are not recorded here.

## Scope and session fixtures

This plan covers these demo endpoints:

- `GET /api/v1/week7/demo/resources`
- `GET /api/v1/week7/demo/admin/audit`

The demo reads the `demo_session` cookie. The following session IDs are training fixtures only, not real credentials:

| Cookie value | User | Role |
| --- | --- | --- |
| No cookie | Unknown | Unknown |
| `unknown` | Unknown | Unknown |
| `week7-test-buyer` | `buyer-01` | `buyer` |
| `week7-test-admin` | `admin-01` | `admin` |

The server must resolve the session and role. Do not trust a role supplied by the client.

## GET /api/v1/week7/demo/resources

| Session case | Expected status | Expected response body | Data not to return |
| --- | ---: | --- | --- |
| No cookie | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | Resource list |
| Unknown session | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | Resource list |
| Known buyer session | 200 | `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | Admin audit data |
| Known admin session | 200 | `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | Other internal data |

## GET /api/v1/week7/demo/admin/audit

| Session case | Expected status | Expected response body | Data not to return |
| --- | ---: | --- | --- |
| No cookie | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | Admin audit data |
| Unknown session | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | Admin audit data |
| Known buyer session | 403 | `{"error":{"code":"FORBIDDEN"}}` | `{"data":{"allowed":true}}` |
| Known admin session | 200 | `{"data":{"allowed":true}}` | Other internal data |

## Individual explanation

A missing or unknown session means the system cannot identify the caller, so it returns 401 `UNAUTHENTICATED`. A buyer with a known session is authenticated, but does not have the admin role required for the audit route, so the route returns 403 `FORBIDDEN`. An admin with a known session is allowed, so the demo returns 200 when the request succeeds.

## Verification status

These are expected results for Act 1. They have not been verified against the implementation or HTTP responses yet. Record actual results during Act 3.
