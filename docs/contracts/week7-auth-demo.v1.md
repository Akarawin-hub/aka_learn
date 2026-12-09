# Week 7 Authentication Demo Contract

Status: PROPOSED — local teaching fixture only

## Scope

This contract describes the Week 7 authentication and role authorization demo. It is a proposal for the class exercise and is not evidence that the routes have been implemented or tested.

The demo uses the `demo_session` cookie. The session IDs below are test fixtures only; they are not real credentials and must not be used for real users.

## GET /api/v1/week7/demo/resources

| Cookie / session | User / role | Expected status | Expected response body | Data not to return |
| --- | --- | ---: | --- | --- |
| No cookie | Unknown | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | Resource list |
| `unknown` | Unknown | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | Resource list |
| `week7-test-buyer` | buyer-01 / buyer | 200 | `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | Admin audit data |
| `week7-test-admin` | admin-01 / admin | 200 | `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | Other internal data |

## GET /api/v1/week7/demo/admin/audit

| Cookie / session | User / role | Expected status | Expected response body | Data not to return |
| --- | --- | ---: | --- | --- |
| No cookie | Unknown | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | Admin audit data |
| `unknown` | Unknown | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | Admin audit data |
| `week7-test-buyer` | buyer-01 / buyer | 403 | `{"error":{"code":"FORBIDDEN"}}` | `{"data":{"allowed":true}}` |
| `week7-test-admin` | admin-01 / admin | 200 | `{"data":{"allowed":true}}` | Other internal data |

## Individual explanation

Authentication identifies the user from a known session. If there is no known session, the request receives 401 `UNAUTHENTICATED`.

Authorization checks whether the identified user has permission for the requested route. A buyer with a valid session can view resources, but does not have the admin role needed to view admin audit, so that request receives 403 `FORBIDDEN`. An admin with a valid session may view the audit demo and receives 200 when the request succeeds.

This document is a proposal. The response examples must be checked against the implementation and recorded test results later.