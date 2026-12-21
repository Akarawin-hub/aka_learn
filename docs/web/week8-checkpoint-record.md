# Week 8 Checkpoint Record

- ชื่อผู้เรียน: นายอัครวินท์ โอกระโทก 68162110279-1
- Branch: MicroserviceDevelopment-WebDevelopment
- สภาพแวดล้อม: WSL Ubuntu-24.04; Bun 1.4.2; Playwright Chromium
- วันที่ตรวจ: 2026-12-21

## คำสั่งและผลที่รันจริง
- คำสั่ง:
  - `~/.bun/bin/bun run test:e2e -- e2e/week8-order-flow.spec.ts`
  - `~/.bun/bin/bun run check`
- Output จริง:
  - focused E2E output: `Running 7 tests using 2 workers`; `7 passed (2.1s)`; exit status 0
  - check output: `svelte-check found 0 errors and 0 warnings`; `Running 31 tests using 2 workers`; `31 passed (4.1s)`; exit status 0
  - ESLint and production build also completed successfully. adapter-auto reported it could not detect a supported production deployment environment.

## ผลการทดสอบ

| กรณี | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| จำนวนว่าง, 0, 100 และ 1.5 | Client แสดง validation และไม่ส่ง POST request | แสดง validation; ไม่พบ POST request ครบทั้ง 4 ค่า | ผ่าน |
| จำนวน 1 และ 99 | Mock ตอบ 201 และหน้าแสดงผลจาก response | ทั้งสองค่าสำเร็จ; แสดง orderId, placed และ unpaid | ผ่าน |
| สำเร็จ จำนวน 2 | ส่งเฉพาะ productId กับ quantity; แสดงยอดรวม 258 บาท | body มีเพียง productId และ quantity; ได้ 201 และหน้าแสดง 258 บาท, placed, unpaid | ผ่าน |
| Pending และกดซ้ำ | แสดง pending; ปิดปุ่ม; มี request เดียว | ลองกดสองครั้งระหว่าง pending; ปุ่มปิด; พบ request เดียว | ผ่าน |
| ไม่รู้จักสินค้า ส่งตรง | Server mock ตอบ 422 และ INVALID_ORDER | ได้ 422 พร้อม INVALID_ORDER และข้อความตามที่กำหนด | ผ่าน |
| HTTP 500 | แจ้ง HTTP error; คงค่าในฟอร์ม; เปิดปุ่มเมื่อจบ | แสดง HTTP 500 กับข้อความจาก server; จำนวนยังเป็น 2; ปุ่มเปิด | ผ่าน |
| Network abort | แจ้ง network error; คงค่าในฟอร์ม; เปิดปุ่มหลังล้มเหลว | แสดง network error; จำนวนยังเป็น 2; ปุ่มเปิด | ผ่าน |

## ตรวจความเข้าใจรายบุคคล
- กรณีสำเร็จ พร้อมชี้ code/test:
- กรณีผิดพลาด พร้อมชี้ code/test:
- Feedback และสิ่งที่ต้องตรวจซ้ำ:

## ข้อจำกัด
- แบบฝึกหัดนี้เป็น Web mock ไม่เรียก Microservice และไม่บันทึกคำสั่งซื้อถาวร
- Pending เป็นสถานะ UI; การปิดปุ่มลดการกดซ้ำในหน้าเว็บ แต่ไม่รับประกันการ deduplicate ฝั่ง service
