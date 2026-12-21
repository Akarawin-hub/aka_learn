# Ownership map

Page และ state: `web/src/routes/week8/+page.svelte` เป็นเจ้าของ form values (`productId`, `quantity`), validation message และ UI state (idle, submitting/pending, success, error); page เรียก API client และแสดง feedback

API client: สร้าง `web/src/lib/api/week9OrdersClient.ts`; รับ `productId` กับ `quantity`, ส่ง POST ไป Web mock และแปลงผลเป็น success, HTTP failure (เก็บ status/body) หรือ network failure; ไม่เก็บ form state และไม่เข้าถึง DOM

Web mock: ใช้ endpoint เดิม `POST /api/week8/orders` ใน `web/src/routes/api/week8/orders/+server.ts`; ตรวจ productId/quantity แล้วตอบ 201 หรือ 422; ไม่แก้ handler ใน Week 9

Component: ไม่แยก component เพิ่ม; form และ result UI ใช้อยู่ในหน้า /week8 หน้าเดียว และยังไม่มี UI ซ้ำที่ต้องแชร์

Request body: `productId` เป็น string และ `quantity` เป็น number เท่านั้น; ไม่ส่ง price, total, ownerId หรือ status

Response และข้อผิดพลาด: success เป็น HTTP 201 พร้อม orderId, orderStatus, paymentStatus, item และ totalSatang; HTTP 422/500 มี status และ response body; network failure ไม่มี HTTP response; page แสดงผลแต่ละชนิดแยกกัน

# Acceptance cases

| กรณี | ข้อมูลเข้า | ส่ง request หรือไม่ | ผลที่คาดบนหน้าจอ |
| --- | --- | --- | --- |
| สำเร็จ | productId=notebook, quantity=2 | ส่ง POST เฉพาะ productId และ quantity | client คืน success จาก 201; page แสดง orderId, placed, unpaid และ 258 บาทจาก response |
| ขอบเขตต่ำสุด | productId=notebook, quantity=1 | ส่ง | mock ตอบ 201; page แสดงผลสำเร็จจาก response |
| ขอบเขตสูงสุด | productId=notebook, quantity=99 | ส่ง | mock ตอบ 201; page แสดงผลสำเร็จจาก response |
| จำนวนว่าง | quantity ว่าง | ไม่ส่ง | page แสดงข้อความ validation |
| จำนวนศูนย์ | quantity=0 | ไม่ส่ง | page แสดง “กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99” |
| จำนวนเกินขอบเขต | quantity=100 | ไม่ส่ง | page แสดงข้อความ validation |
| จำนวนทศนิยม | quantity=1.5 | ไม่ส่ง | page แสดงข้อความ validation |
| HTTP 422 | request ถูกส่ง; mock/route ตอบ 422 พร้อม error body | ส่ง | client คืน HTTP failure พร้อม status/body; page แสดงข้อความผิดพลาด |
| HTTP 500 | request ถูกส่ง; mock/route ตอบ 500 พร้อม error body | ส่ง | client คืน HTTP failure พร้อม status/body; page แสดง HTTP error |
| Network failure | request ถูกส่งแล้วถูก abort; ไม่มี response | ส่ง | client คืน network failure; page แสดงข้อความเครือข่าย ไม่แสดงเป็น HTTP status |
| Pending และกดซ้ำ | ส่ง valid request แล้วควบคุมให้ response มาช้า | มี request เดียว | page แสดง pending และปิดปุ่ม; request body ยังมีเพียงสอง field |

# Contract และ changeover

ปลายทาง mock: `POST /api/week8/orders` ของ Web; ใช้ handler เดิม

contract จริง: ยังไม่มี product/authentication API contract ที่ accepted ตาม `docs/contracts/index.md`; real target และ owner ยังไม่ทราบ

หลักฐานที่ต้องมี: contract ที่ owner ยอมรับและระบุ method/path/schema/status/error/auth; readiness และเจ้าของ service ที่ยืนยัน; เมื่อเปลี่ยน target ต้องตรวจ request/response กับ Elysia จริงผ่าน Network หรือ integration evidence ไม่ใช้ผลจาก Web mock แทนหลักฐานการเชื่อมต่อจริง
