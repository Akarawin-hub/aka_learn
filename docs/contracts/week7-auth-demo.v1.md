# Week 7 Authentication Demo Contract
Status: PROPOSED — local teaching fixture only

## Endpoint: GET /api/v1/week7/demo/resources

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ยังระบุไม่ได้ | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการ resources |
| demo_session=unknown | ยังระบุไม่ได้ | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการ resources |
| demo_session=week7-test-buyer | buyer-01 / buyer | 200 | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit |
| demo_session=week7-test-admin | admin-01 / admin | 200 | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูลลับภายในระบบ |

## Endpoint: GET /api/v1/week7/demo/admin/audit

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ยังระบุไม่ได้ | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| demo_session=unknown | ยังระบุไม่ได้ | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| demo_session=week7-test-buyer | buyer-01 / buyer | 403 | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit |
| demo_session=week7-test-admin | admin-01 / admin | 200 | `{"data":{"allowed":true}}` | ข้อมูลลับอื่นนอกขอบเขต |

ข้อจำกัด: เป็นข้อเสนอ demo เท่านั้น ยังไม่ได้รับรอง ไม่ใช่ระบบ login จริง และไม่มีการส่ง contract นี้ให้ Web ใช้
