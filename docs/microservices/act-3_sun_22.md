# Act 3 — บันทึกผลทดสอบ authentication และ authorization

ชื่อเล่น: Sun เลขที่: 22

## คาดการณ์ก่อนทดสอบ

| Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | เหตุผล |
| --- | --- | --- | --- | --- |
| GET /api/v1/week7/demo/resources | ไม่มี cookie | ไม่มี | 401 | ไม่มีข้อมูล session ให้ยืนยันตัวตน |
| GET /api/v1/week7/demo/resources | unknown | ไม่มี | 401 | ไม่พบ session ที่รู้จัก |
| GET /api/v1/week7/demo/resources | week7-test-buyer | buyer-01 / buyer | 200 | buyer ดูรายการสินค้าได้ |
| GET /api/v1/week7/demo/resources | week7-test-admin | admin-01 / admin | 200 | admin ดูรายการสินค้าได้ |
| GET /api/v1/week7/demo/admin/audit | ไม่มี cookie | ไม่มี | 401 | ไม่มีข้อมูล session ให้ยืนยันตัวตน |
| GET /api/v1/week7/demo/admin/audit | unknown | ไม่มี | 401 | ไม่พบ session ที่รู้จัก |
| GET /api/v1/week7/demo/admin/audit | week7-test-buyer | buyer-01 / buyer | 403 | buyer ไม่มีสิทธิ์ admin |
| GET /api/v1/week7/demo/admin/audit | week7-test-admin | admin-01 / admin | 200 | admin มี role ที่อนุญาต |

ผลข้างต้นเป็นการคาดการณ์ ไม่ใช่ผลรันจริง

## ผลทดสอบจริง

| กรณีตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| ไม่มี cookie: resources | 401 และ UNAUTHENTICATED | HTTP 401; body: {"error":{"code":"UNAUTHENTICATED"}} | ผ่าน |
| unknown session: resources | 401 และ UNAUTHENTICATED | automated test ผ่าน; body: {"error":{"code":"UNAUTHENTICATED"}} | ผ่าน |
| buyer: resources | 200 และรายการสินค้าตาม contract | HTTP 200; body: {"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]} | ผ่าน |
| buyer: admin audit | 403 และ FORBIDDEN; ไม่มีข้อมูล audit | HTTP 403; body: {"error":{"code":"FORBIDDEN"}}; ไม่มีข้อมูล audit | ผ่าน |
| admin: admin audit | 200 และ data.allowed เป็น true | HTTP 200; body: {"data":{"allowed":true}} | ผ่าน |
| bun test | auth tests ผ่าน | ชุดทดสอบทั้งหมด: 23 pass, 0 fail, 37 expect() calls; 23 tests across 5 files | ผ่าน |
| bun run check | คำสั่งสำเร็จ | ESLint ผ่าน, tsc --noEmit ผ่าน, bun test ผ่าน (23 pass, 0 fail) | ผ่าน |
| curl ไม่มี cookie: resources | 401 และ UNAUTHENTICATED | HTTP 401; body: {"error":{"code":"UNAUTHENTICATED"}} | ผ่าน |
| curl buyer: resources | 200 และรายการสินค้าตาม contract | HTTP 200; body: {"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]} | ผ่าน |
| curl buyer: admin audit | 403 และ FORBIDDEN; ไม่มีข้อมูล audit | HTTP 403; body: {"error":{"code":"FORBIDDEN"}}; ไม่มีข้อมูล audit | ผ่าน |
| curl admin: admin audit | 200 และ data.allowed เป็น true | HTTP 200; body: {"data":{"allowed":true}} | ผ่าน |

## บันทึกปัญหาและผลที่ตรวจ

ครั้งแรก bun run check พบ TS2322 ใน microservices/test/auth.test.ts บรรทัด 7 เพราะ TypeScript อนุมานชนิด headers เป็น union ที่อาจมี cookie: undefined ซึ่งใช้เป็น HeadersInit ไม่ได้ แก้โดยระบุชนิดตัวแปรเป็น HeadersInit แล้วรัน bun run check ซ้ำ ได้ผลสำเร็จ: ESLint, typecheck และ test ผ่าน

Curl ตรวจซ้ำหลัง fixture เปลี่ยนกลับเป็นสมุดบันทึกและปากกา โดยเรียก server ที่พอร์ต 3000 จาก VS Code WSL terminal ผล status และ response body แสดงในตารางข้างต้น

## คำอธิบายรายบุคคล

derive() อ่าน cookie demo_session ของ request แล้วใช้ session ที่รู้จักเพื่อกำหนด currentUser ให้ route ใช้ต่อ ถ้าไม่มี session หรือ session ไม่รู้จัก ระบบระบุตัวผู้ใช้ไม่ได้ จึงตอบ 401 UNAUTHENTICATED เมื่อเป็น buyer ระบบอนุญาตให้ดูรายการสมุดและปากกา แต่ไม่มี role admin จึงเข้า admin audit ไม่ได้และตอบ 403 FORBIDDEN โดยไม่ส่งข้อมูล audit ส่วน admin ที่มี session ถูกต้องเข้าถึง audit demo ได้และได้รับ 200 พร้อม data.allowed: true
