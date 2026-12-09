# Week 7 Authentication Demo Contract

Status: PROPOSED — local teaching fixture only

| Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- | --- |
| GET /api/v1/week7/demo/resources | ไม่มี cookie | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | รายการสินค้า |
| GET /api/v1/week7/demo/resources | unknown | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | รายการสินค้า |
| GET /api/v1/week7/demo/resources | week7-test-buyer | buyer-01 / buyer | 200 | {"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]} | ข้อมูล admin audit |
| GET /api/v1/week7/demo/resources | week7-test-admin | admin-01 / admin | 200 | {"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]} | ข้อมูล admin audit จาก endpoint นี้ |
| GET /api/v1/week7/demo/admin/audit | ไม่มี cookie | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | ข้อมูล admin audit |
| GET /api/v1/week7/demo/admin/audit | unknown | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | ข้อมูล admin audit |
| GET /api/v1/week7/demo/admin/audit | week7-test-buyer | buyer-01 / buyer | 403 | {"error":{"code":"FORBIDDEN"}} | ข้อมูล admin audit |
| GET /api/v1/week7/demo/admin/audit | week7-test-admin | admin-01 / admin | 200 | {"data":{"allowed":true}} | ข้อมูลอื่นนอกขอบเขต demo |

เงื่อนไข: ระบบอ่าน cookie ชื่อ `demo_session` แล้วหา session ที่รู้จักเพื่อกำหนดผู้ใช้และ role; buyer และ admin ดู resources ได้ แต่ admin audit อนุญาตเฉพาะ admin

ข้อจำกัด: เป็นข้อเสนอ local demo เท่านั้น ยังไม่ได้รับรอง ไม่ใช่ระบบ login จริง และไม่มีการส่ง contract นี้ให้ Web ใช้

ตัวอย่าง response และ session ข้างต้นเป็นข้อเสนอ/fixture สมมติ ไม่ใช่ผลรันจริงหรือ credential จริง
