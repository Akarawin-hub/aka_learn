# Week 8 Order Rules

## Goal
สร้างคำสั่งซื้อสินค้า 1 ชนิดและยกเลิกคำสั่งซื้อของตนเอง โดยเก็บชื่อและราคา ณ เวลาสั่ง

## Trusted inputs
- productId และ quantity มาจากคำขอ
- ชื่อสินค้าและราคาอ่านจาก products ในฐานข้อมูล
- actorId มาจากบริบทการยืนยันตัวตนที่เชื่อถือได้

## Rules
- quantity เป็นจำนวนเต็มตั้งแต่ 1 ถึง 5
- สินค้าต้องมีอยู่ในฐานข้อมูล
- คำสั่งซื้อและรายการสินค้าบันทึกสำเร็จหรือย้อนกลับพร้อมกัน
- คำสั่งซื้อเริ่มที่ pending

## Transaction boundary
สร้าง order แล้วอ่านสินค้าและบันทึก item ใน transaction เดียว หากไม่พบสินค้าหรือบันทึก item ไม่สำเร็จต้อง rollback ทั้งหมด

## Price snapshot
เก็บ productNameSnapshot และ unitPriceCents จากฐานข้อมูล ณ เวลาสั่ง เมื่อสินค้าเปลี่ยนชื่อหรือราคา คำสั่งซื้อเดิมยังใช้ snapshot เดิม

## Ownership and allowed state transitions
เจ้าของเท่านั้นที่อ่านหรือยกเลิกได้ เจ้าของเปลี่ยน pending เป็น cancelled ได้ สถานะ confirmed และ cancelled ยกเลิกไม่ได้ ผู้ใช้อื่นเข้าถึงคำสั่งซื้อไม่ได้และสถานะต้องไม่เปลี่ยน

## Acceptance cases
| Case | Input | Expected result | Must not happen |
| --- | --- | --- | --- |
| ขอบเขตต่ำสุด | สินค้าที่มีอยู่ quantity=1 | created, pending | ไม่มีราคาจาก client ใน snapshot |
| ขอบเขตสูงสุด | สินค้าที่มีอยู่ quantity=5 | created, pending | ไม่เพิ่มรายการเกิน 5 |
| จำนวนศูนย์ | quantity=0 | invalid_input | ไม่มี order หรือ item ใหม่ |
| จำนวนเกิน | quantity=6 | invalid_input | ไม่มี order หรือ item ใหม่ |
| จำนวนติดลบ | quantity=-1 | invalid_input | ไม่มี order หรือ item ใหม่ |
| จำนวนทศนิยม | quantity=1.5 | invalid_input | ไม่มี order หรือ item ใหม่ |
| ไม่พบสินค้า | productId ไม่อยู่ใน products | product_not_found | ไม่มี order หรือ item ค้าง |
| ราคาจาก client | client ส่งราคา 1 | ใช้ราคาใน products | ไม่บันทึกราคา 1 จาก client |
| เปลี่ยนราคาภายหลัง | สั่งแล้วแก้ชื่อและราคาใน products | snapshot เดิมคงอยู่ | ไม่เปลี่ยนชื่อหรือราคาของ order เดิม |
| เจ้าของอ่าน | actorId ตรงกับ ownerId | อ่าน order ได้ | ไม่เปลี่ยนเจ้าของ |
| ผู้อื่นอ่านหรือยกเลิก | B ขอ order ของ A ที่ pending | ไม่พบคำสั่งซื้อที่เข้าถึงได้ | สถานะและเจ้าของไม่เปลี่ยน |
| เจ้าของยกเลิก | A ยกเลิก order ของ A ที่ pending | cancelled | ไม่เปลี่ยน item หรือ snapshot |
| confirmed | เจ้าของยกเลิก order ที่ confirmed | invalid_transition | สถานะยังเป็น confirmed |
| cancelled | เจ้าของยกเลิก order ที่ cancelled | invalid_transition | สถานะยังเป็น cancelled |
| บันทึก item ล้มเหลว | ให้การ insert item ล้มเหลว | rollback transaction | ไม่มี order หรือ item ใหม่ค้าง
