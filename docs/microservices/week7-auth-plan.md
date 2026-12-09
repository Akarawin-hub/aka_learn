# Week 7 Authentication Plan

สถานะ: PROPOSED — local teaching fixture only

| Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน | เหตุผล |
| --- | --- | --- | --- | --- | --- | --- |
| GET /api/v1/week7/demo/resources | ไม่มี cookie | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | รายการสินค้า | ยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/resources | unknown | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | รายการสินค้า | ไม่พบ session ที่รู้จัก |
| GET /api/v1/week7/demo/resources | week7-test-buyer | buyer-01 / buyer | 200 | {"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]} | ข้อมูล admin audit | buyer ที่ยืนยันตัวตนแล้วดูรายการสินค้าได้ |
| GET /api/v1/week7/demo/resources | week7-test-admin | admin-01 / admin | 200 | {"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]} | ข้อมูล admin audit จาก endpoint นี้ | admin ที่ยืนยันตัวตนแล้วดูรายการสินค้าได้ |
| GET /api/v1/week7/demo/admin/audit | ไม่มี cookie | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | ข้อมูล admin audit | ยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/admin/audit | unknown | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | ข้อมูล admin audit | ไม่พบ session ที่รู้จัก |
| GET /api/v1/week7/demo/admin/audit | week7-test-buyer | buyer-01 / buyer | 403 | {"error":{"code":"FORBIDDEN"}} | ข้อมูล admin audit | ระบุตัวตนได้แล้ว แต่ role buyer ไม่มีสิทธิ์ |
| GET /api/v1/week7/demo/admin/audit | week7-test-admin | admin-01 / admin | 200 | {"data":{"allowed":true}} | ข้อมูลอื่นนอกขอบเขต demo | admin มีสิทธิ์ดู audit demo |

ตัวอย่างข้างต้นเป็นผลที่คาดจากข้อเสนอเท่านั้น ไม่ใช่ผลรันจริง session ID เป็น fixture สำหรับสอนเท่านั้น ไม่ใช่ credential จริง
