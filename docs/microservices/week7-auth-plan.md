# Week 7 Authentication Plan
สถานะ: PROPOSED — local teaching fixture only

| Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน | เหตุผล |
| --- | --- | --- | --- | --- | --- | --- |
| GET /api/v1/week7/demo/resources | ไม่มี cookie | ยังระบุไม่ได้ | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการ resources | ยังยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/resources | demo_session=unknown | ยังระบุไม่ได้ | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการ resources | ไม่พบ session |
| GET /api/v1/week7/demo/resources | demo_session=week7-test-buyer | buyer-01 / buyer | 200 | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit | buyer มีสิทธิ์ดูรายการ |
| GET /api/v1/week7/demo/resources | demo_session=week7-test-admin | admin-01 / admin | 200 | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit จาก endpoint นี้ | admin มีสิทธิ์ดูรายการ |
| GET /api/v1/week7/demo/admin/audit | ไม่มี cookie | ยังระบุไม่ได้ | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ยังยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/admin/audit | demo_session=unknown | ยังระบุไม่ได้ | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ไม่พบ session |
| GET /api/v1/week7/demo/admin/audit | demo_session=week7-test-buyer | buyer-01 / buyer | 403 | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit | รู้ตัวตนแล้วแต่ไม่มีสิทธิ์ |
| GET /api/v1/week7/demo/admin/audit | demo_session=week7-test-admin | admin-01 / admin | 200 | `{"data":{"allowed":true}}` | ข้อมูลลับอื่นนอกขอบเขต | มีสิทธิ์ admin |

ผลในตารางเป็นผลที่คาดจากตัวอย่างในบทเรียน ยังไม่ได้ยืนยันด้วยการรัน

คำอธิบายรายบุคคล: 
1. cookie โดน browser ส่งมาพร้อมคำขอ แล้ว derive จะรันต่อ request  ก่อนเข้า handler แล้ว current user เป็นค่าที่ได้จาก rerive แล้ว handler รับ currentuser มาใช้งานต่อ
2. 403 คือยืนยันตัวตนละ แต่ไม่มีสิทธิ์ ระบบมันถามว่า คุณทำได้ไหม คือมันมี session แหละ เเต่เป็น buyer ถ้าจะไป /admin/audit  ก็ต้องใช้ admin ไม่ใช่ buyer
