# Week 9 Checkpoint Record

ชื่อผู้เรียน / Week: นายอัครวินท์ โอกระโทก / Week 9

branch: `MicroserviceDevelopment-WebDevelopment` | browser / OS: Playwright Chromium (Desktop Chrome) / Ubuntu 24.04 บน WSL2

## คำสั่งและผลตรวจ

รันคำสั่งทดสอบจาก `web/` บน Ubuntu 24.04 และคำสั่ง Git / rg จาก repository root

### E2E Week 9

คำสั่งที่รัน: `bun run test:e2e -- e2e/week9-api-client.spec.ts`

output จริง: `4 passed (1.6s)`; build สำเร็จ มีข้อความจาก adapter-auto ว่าไม่พบ production environment ที่รองรับ

กรณีตรวจ: POST สำเร็จ, HTTP 422, HTTP 500 และ request ถูก abort

ผลที่คาด: ส่งเฉพาะ productId และ quantity พร้อมแสดงผลสำเร็จจาก 201, ข้อความ HTTP error สำหรับ 422/500 และข้อความเครือข่ายเมื่อไม่มี response

ผลจริง: assertions ทั้ง 4 กรณีผ่าน หน้าแสดงเลขคำสั่งซื้อ ยอดและสถานะจาก response จำลอง แสดง HTTP 422/500 พร้อมข้อความ และแสดง “เชื่อมต่อไม่ได้” เมื่อ abort

สถานะ: ผ่าน

หลักฐานหรือ trace path ถ้ามี: `web/e2e/week9-api-client.spec.ts` (ชุดทดสอบ); ไม่มี failure trace ในรอบที่ผ่าน

ข้อจำกัด: ใช้ Playwright route จำลอง response และ abort

### E2E Week 8

คำสั่งที่รัน: `bun run test:e2e -- e2e/week8-order-flow.spec.ts`

output จริง: `7 passed (2.0s)`

กรณีตรวจ: validation, ขอบเขตจำนวน, POST สำเร็จ, pending/กดซ้ำ, 422, 500 และ network failure

ผลที่คาด: จำนวนว่าง/0/100/1.5 ไม่ส่ง request และแสดง validation ส่วน 1/99 ผ่าน POST มีสอง field ระหว่าง pending ปิดปุ่มและส่งครั้งเดียว และ 422/500 กับ network failure แสดงข้อความตามชนิด

ผลจริง: assertions ผ่านทั้ง 7 tests รวมถึง POST ไป Web mock ได้ 201 และ API ปฏิเสธสินค้าที่ไม่รู้จักด้วย 422 กรณี 500 และ abort ใช้การจำลองและตรวจว่าค่าในฟอร์มยังอยู่

สถานะ: ผ่าน

หลักฐานหรือ trace path ถ้ามี: `web/e2e/week8-order-flow.spec.ts`

ข้อจำกัด: ตรวจ Web mock และการจำลองบางกรณี

### Check

คำสั่งที่รัน: `bun run check`

output จริง: ESLint ผ่าน, `svelte-check found 0 errors and 0 warnings`, `35 passed (5.0s)`

กรณีตรวจ: lint, typecheck และ E2E ทั้งชุด

ผลที่คาด: ทุกคำสั่งจบสำเร็จ

ผลจริง: exit code 0

สถานะ: ผ่าน

หลักฐานหรือ trace path ถ้ามี: output ของคำสั่งข้างต้น

ข้อจำกัด: ยังไม่ได้ตรวจ deployment หรือ service จริง

### ขอบเขตไฟล์และ dependency

คำสั่งที่รัน: `git status --short --branch`, `git diff --check`, `git show --stat --oneline HEAD`, `git diff f472c4e HEAD --check` และ `rg -n "bun:sqlite|drizzle-orm|microservices/" web/src/lib/api/week9OrdersClient.ts web/src/routes/week8/+page.svelte`

output จริง: ก่อนเพิ่ม record working tree สะอาด, diff check ไม่รายงานข้อผิดพลาด, HEAD `32cb960` เปลี่ยน ownership map, client, page และ E2E spec ส่วน rg ไม่มี output และ exit code 1

กรณีตรวจ: ตรวจรายการไฟล์ที่เปลี่ยนและค้น dependency ใน page/client

ผลที่คาด: ไม่มี diff error, mock handler และ package files ไม่เปลี่ยน, ไม่พบ pattern ที่ค้น

ผลจริง: ตรงตามที่คาดใน commit `32cb960` การค้นผ่าน shell มีปัญหา quoting จึงรัน rg ใหม่โดยส่ง arguments ตรง ได้ exit 1

สถานะ: ผ่าน

หลักฐานหรือ trace path ถ้ามี: commit `32cb960`

ข้อจำกัด: rg ตรวจเฉพาะ pattern และสองไฟล์ที่ระบุ โดย exit 1 หมายถึงไม่พบ ส่วน exit 2 หมายถึงคำสั่งผิดพลาด

## Mock และความพร้อมเปลี่ยน target

Mock target: `POST /api/week8/orders` ของ Web

real target และ owner/acceptance ที่ยังขาด: ยังไม่ทราบ real target และเจ้าของ service ต้องยืนยัน contract และ acceptance ของ product/authentication รวม method, path, schema, status, error และ auth

เหตุผลที่ยังไม่ switch: ยังไม่มี contract ที่ accepted ตาม ownership map และยังไม่ได้ตรวจ request/response กับ service จริง

## User flow โครงงาน

ผู้เรียนแจ้งว่ายังไม่มี user flow ของโครงงานกลุ่ม จึงยังระบุ page, component, state owner, client และความพร้อมของ mock/contract สำหรับโครงงานไม่ได้
