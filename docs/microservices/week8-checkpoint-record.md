# Week 8 — Checkpoint record

- ผู้เรียน: นายอัครวินท์ โอกระโทก (ซัน เลขที่ 22)
- Branch: week7-microservice
- สภาพแวดล้อม: Bun 1.4.2, Ubuntu 24.04 บน WSL2, SQLite in-memory สำหรับ tests
- คำสั่ง: `bun run db:generate`, `bun run db:migrate` กับฐานข้อมูลใหม่, `bun test test/orders.test.ts`, `bun run check` จาก microservices/
- ผลจริง: สร้าง drizzle/0001_lazy_epoch.sql สำเร็จ, Database migrations applied., lint และ typecheck ผ่าน
- จำนวน tests: orders 14 | ผ่าน: 14 | ไม่ผ่าน: 0

## กรณีที่ตรวจ

| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
| --- | --- | --- | --- | --- |
| ขอบเขตจำนวน | 1 และ 5 | created, pending | ผ่านทั้งสองค่า มี 1 order และ 1 item ต่อกรณี | ผ่าน |
| จำนวนไม่ถูกต้อง | 0, 6, -1, 1.5, NaN | invalid_input ไม่มีแถวใหม่ | ผ่านทุกค่า ไม่มี order/item ใหม่ | ผ่าน |
| ไม่พบสินค้า | productId=missing | product_not_found และ rollback | ไม่เหลือ order/item | ผ่าน |
| ราคาและเจ้าของจาก client | ส่งราคา 1 ชื่อและ ownerId ปลอม | ใช้ราคา ชื่อจาก DB และ actorId | snapshot เป็น Pen ราคา 12900 เจ้าของ actor-a | ผ่าน |
| เปลี่ยนข้อมูลสินค้า | เปลี่ยนชื่อและราคาเป็น 14900 หลังสั่ง | snapshot เดิมคงอยู่ | ชื่อ Pen และราคา 12900 | ผ่าน |
| ownership | B อ่านหรือยกเลิก order ของ A | ไม่พบคำสั่งซื้อที่เข้าถึงได้ สถานะไม่เปลี่ยน | อ่านไม่ได้ ยกเลิกได้ผล order_not_found และยัง pending | ผ่าน |
| ยกเลิกโดยเจ้าของ | A ยกเลิก pending | cancelled | cancelled และ item เดิม | ผ่าน |
| สถานะไม่อนุญาต | confirmed และ cancelled | invalid_transition | สถานะทั้งสองคงเดิม | ผ่าน |
| insert item ล้มเหลว | SQLite trigger ปฏิเสธ insert | rollback ทั้ง order และ item | เกิด error และทั้งสองตารางไม่มีแถวใหม่ | ผ่าน |

## ผลรันจริง

```text
$ bun test test/orders.test.ts
14 pass
0 fail
42 expect() calls
Ran 14 tests across 1 file. [63.00ms]

$ bun run check
$ bun run lint && bun run typecheck && bun run test
$ eslint .
$ tsc --noEmit
$ bun test
37 pass
0 fail
79 expect() calls
Ran 37 tests across 6 files. [117.00ms]
```

Migration ใช้กับ `DATABASE_PATH=./data/week8-orders-fresh.sqlite` หลังตรวจว่าไฟล์ยังไม่มี ผลคือ `Database migrations applied.`

## ข้อจำกัด

ทดสอบ service และ SQLite ด้วยข้อมูลจำลอง ยังไม่ได้ยืนยัน API, Web หรือการเข้าสู่ระบบจริง

## ผลตรวจรายบุคคล

- ผู้เรียน / วันที่: ซัน เลขที่ 22 / 2026-12-24 (เวลาเครื่อง WSL)
- Branch และกรณีที่อธิบาย: week7-microservice, snapshot, ownership, transition และ rollback
- ผลจริงและ code/test ที่อ้างถึง: `src/orders.ts` ใช้ transaction ใน createOrder และตรวจ owner/status ใน cancelOrder; `test/orders.test.ts` ตรวจ snapshot, ผู้ใช้อื่น และ trigger ที่ทำให้ insert ล้มเหลว
- Feedback และสิ่งที่ต้องตรวจซ้ำ: ยังไม่ได้รับ feedback จากผู้สอน
- วันที่ตรวจซ้ำและผล: ยังไม่ได้ตรวจซ้ำหลัง feedback

แนวอธิบายประกอบการตรวจ ผู้ใช้ส่ง productId กับ quantity ส่วนชื่อและราคามาจาก products ใน DB เพื่อให้ประวัติคงเดิม เมื่อเพิ่ม item ล้มเหลว transaction ย้อนทั้ง order และ item เจ้าของยกเลิกได้เฉพาะ pending ผู้ใช้อื่นเข้าถึงไม่ได้