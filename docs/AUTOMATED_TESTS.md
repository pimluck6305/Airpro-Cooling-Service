# Automated Test Documentation — Airpro E-commerce Platform

## ภาพรวมระบบทดสอบ (Testing Overview)

| รายการ | รายละเอียด |
|--------|-----------|
| Framework | Jest 30.x |
| Runtime | Node.js |
| Test Runner | `npm test` |
| Config | `jest.config.js` |
| Test Directory | `__tests__/` |
| Approach | Unit Test + API Mock Testing |

---

## โครงสร้างไฟล์ทดสอบ

```
__tests__/
├── invoice.test.js          # ทดสอบระบบใบกำกับภาษี/ใบเสร็จ (มีอยู่แล้ว)
├── auth.test.js             # ทดสอบระบบ Authentication
├── cart.test.js             # ทดสอบระบบตะกร้าสินค้า
├── checkout.test.js         # ทดสอบระบบ Checkout
├── orders.test.js           # ทดสอบระบบคำสั่งซื้อ
├── products.test.js         # ทดสอบระบบสินค้า
├── returns.test.js          # ทดสอบระบบคืนสินค้า
├── payment.test.js          # ทดสอบระบบชำระเงิน/ตรวจสลิป
└── promotions.test.js       # ทดสอบระบบโปรโมชั่น/คูปอง
```

---

## 1. Authentication Tests (`auth.test.js`)

### 1.1 Register — สมัครสมาชิก

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-AUTH-01 | สมัครสมาชิกด้วยข้อมูลครบถ้วน | status 201, message "สมัครสมาชิกสำเร็จ!" |
| TC-AUTH-02 | สมัครด้วยอีเมลซ้ำ | status 400, error "อีเมลนี้ถูกใช้งานไปแล้ว" |
| TC-AUTH-03 | สมัครโดยไม่กรอก email | status 400, validation error |
| TC-AUTH-04 | สมัครโดยไม่กรอก password | status 400, validation error |

### 1.2 Login — เข้าสู่ระบบ

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-AUTH-05 | เข้าสู่ระบบด้วยข้อมูลถูกต้อง | status 200, return user object + cookie |
| TC-AUTH-06 | เข้าสู่ระบบด้วยรหัสผ่านผิด | status 401, error "อีเมลหรือรหัสผ่านไม่ถูกต้อง" |
| TC-AUTH-07 | เข้าสู่ระบบด้วยอีเมลที่ไม่มีในระบบ | status 401, error |
| TC-AUTH-08 | Login แล้ว redirect ตาม role (admin → /admin) | redirect path ถูกต้อง |


---

## 2. Products Tests (`products.test.js`)

### 2.1 GET — ดึงข้อมูลสินค้า

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-PROD-01 | ดึงสินค้าทั้งหมด (user) | return เฉพาะ isActive=true, ไม่รวม Service |
| TC-PROD-02 | ดึงสินค้าทั้งหมด (admin) | return ทุกสินค้ารวม inactive |
| TC-PROD-03 | ดึงสินค้าตาม category | return เฉพาะ category ที่ระบุ |

### 2.2 POST — สร้างสินค้า

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-PROD-04 | สร้างสินค้าใหม่ด้วยข้อมูลครบ | status 201, return product object |
| TC-PROD-05 | สร้างสินค้าโดยไม่มี name | status 400, validation error |
| TC-PROD-06 | สร้างสินค้าโดยไม่มี price | status 400, validation error |

### 2.3 PUT — แก้ไขสินค้า

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-PROD-07 | แก้ไขราคาสินค้า | status 200, price อัปเดต |
| TC-PROD-08 | แก้ไข stock สินค้า | status 200, stock อัปเดต |
| TC-PROD-09 | แก้ไขสินค้าที่ไม่มีอยู่ | status 404 |

### 2.4 DELETE — ลบสินค้า

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-PROD-10 | ลบสินค้าสำเร็จ | status 200 |
| TC-PROD-11 | ลบสินค้าที่ไม่มีอยู่ | status 404 |

---

## 3. Cart Tests (`cart.test.js`)

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-CART-01 | ดึงตะกร้าของ user | return items array |
| TC-CART-02 | ดึงตะกร้าโดยไม่มี userId | return empty array |
| TC-CART-03 | เพิ่มสินค้าลงตะกร้า | success: true |
| TC-CART-04 | เพิ่มสินค้าเกิน stock | status 400, error "Stock available: X" |
| TC-CART-05 | เพิ่มสินค้าที่ไม่มีอยู่ | status 404, "Product not found" |
| TC-CART-06 | เพิ่มสินค้าซ้ำ (เพิ่ม quantity) | quantity รวมกัน |
| TC-CART-07 | อัปเดต quantity ในตะกร้า | success: true, quantity อัปเดต |
| TC-CART-08 | อัปเดต quantity เป็น 0 (ลบ) | item ถูกลบออก |
| TC-CART-09 | ลบสินค้าออกจากตะกร้า | success: true |
| TC-CART-10 | เพิ่มสินค้าโดยไม่มี userId | status 400, "Missing data" |

---

## 4. Checkout Tests (`checkout.test.js`)

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-CHK-01 | Checkout สำเร็จ | success: true, return orderId |
| TC-CHK-02 | Checkout โดยไม่มี items | status 400, "ข้อมูลไม่ครบถ้วน" |
| TC-CHK-03 | Checkout สินค้าที่ stock ไม่พอ | status 400, error แจ้ง stock |
| TC-CHK-04 | Checkout สินค้าที่ถูกลบไปแล้ว | status 400, ลบออกจากตะกร้าอัตโนมัติ |
| TC-CHK-05 | Checkout พร้อมคูปอง | success, บันทึก CouponUsage |
| TC-CHK-06 | Checkout แล้วตะกร้าถูกล้าง | Cart items = [] |
| TC-CHK-07 | Checkout แล้ว stock ลดลงถูกต้อง | stock -= quantity |
| TC-CHK-08 | Checkout ด้วย sale_price | ใช้ sale_price แทน price |

---

## 5. Orders Tests (`orders.test.js`)

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-ORD-01 | ดึง orders ทั้งหมด (admin) | return all orders sorted by date |
| TC-ORD-02 | ดึง orders ตาม userId | return เฉพาะ orders ของ user |
| TC-ORD-03 | ดึง order ตาม orderId | return order เดียว |
| TC-ORD-04 | ดึง order ที่ไม่มีอยู่ | status 404 |
| TC-ORD-05 | อัปเดตสถานะ order เป็น confirmed | status อัปเดต |
| TC-ORD-06 | อัปเดตสถานะ order เป็น cancelled + reason | status + cancelReason อัปเดต |
| TC-ORD-07 | ยกเลิก order โดยไม่มี reason | status 400 |

---

## 6. Payment & Slip Verification Tests (`payment.test.js`)

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-PAY-01 | อัปโหลดสลิปสำเร็จ + สลิปถูกต้อง | status confirmed, paymentStatus completed |
| TC-PAY-02 | อัปโหลดสลิปโดยไม่แนบไฟล์ | status 400, "กรุณาแนบสลิป" |
| TC-PAY-03 | อัปโหลดสลิปโดยไม่มี orderId | status 400 |
| TC-PAY-04 | สลิปไม่ผ่านการตรวจสอบ | status 400, order ยังเป็น pending |
| TC-PAY-05 | Slip2Go API ล้มเหลว | error "ไม่สามารถตรวจสอบสลิปได้" |
| TC-PAY-06 | Admin ตรวจสอบสลิปอัตโนมัติ (verify-slip) | return verified + slipData |
| TC-PAY-07 | สลิปผ่าน → สร้าง Invoice อัตโนมัติ | Invoice ถูกสร้าง |
| TC-PAY-08 | ตรวจสอบยอดเงินในสลิปตรงกับ order | verified: true |
| TC-PAY-09 | ยอดเงินในสลิปไม่ตรง | verified: false |

---

## 7. Invoice & Receipt Tests (`invoice.test.js`) — มีอยู่แล้ว

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-INV-01 | ดึงใบกำกับภาษีทั้งหมด | success, return array |
| TC-INV-02 | ดึงเอกสารตาม orderId (all=true) | return ทั้ง invoice + receipt |
| TC-INV-03 | สร้างใบกำกับภาษี | documentType = "invoice", มี taxId |
| TC-INV-04 | สร้างใบเสร็จรับเงิน | documentType = "receipt" |
| TC-INV-05 | ใบกำกับภาษีมีข้อมูลภาษี | taxRate > 0, totalAmount = subtotal + tax |
| TC-INV-06 | ใบเสร็จไม่มีข้อมูลภาษี | taxRate undefined |
| TC-INV-07 | เลือกประเภทเอกสารได้เพียง 1 (radio) | ไม่สามารถเลือกทั้ง 2 พร้อมกัน |

---

## 8. Returns Tests (`returns.test.js`)

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-RET-01 | สร้างคำขอคืนสินค้าภายใน 7 วัน | status 201, return returnRequest |
| TC-RET-02 | สร้างคำขอคืนสินค้าเกิน 7 วัน | status 400, "เกินกำหนด 7 วัน" |
| TC-RET-03 | สร้างคำขอซ้ำสำหรับ order เดียวกัน | status 400, "มีคำขอคืนสินค้าอยู่แล้ว" |
| TC-RET-04 | สร้างคำขอโดยไม่เลือกสินค้า | status 400 |
| TC-RET-05 | ดึงคำขอคืนตาม orderId | return returnRequest |
| TC-RET-06 | Admin อนุมัติคำขอ | status = "approved", approvedDate set |
| TC-RET-07 | Admin ปฏิเสธคำขอ + เหตุผล | status = "rejected", rejectionReason set |
| TC-RET-08 | อัปเดตสถานะเป็น received | receivedDate set |
| TC-RET-09 | อัปเดตสถานะเป็น refunded | refundedDate set |
| TC-RET-10 | คำนวณ refundAmount ถูกต้อง | refundAmount = sum(price × quantity) |

---

## 9. Promotions & Coupons Tests (`promotions.test.js`)

| Test Case | คำอธิบาย | Expected Result |
|-----------|---------|-----------------|
| TC-PROMO-01 | ดึงโปรโมชั่นที่ active | return เฉพาะ isActive=true, endDate >= now |
| TC-PROMO-02 | ใช้คูปองส่วนลดแบบ percentage | ส่วนลด = subtotal × (value/100) |
| TC-PROMO-03 | ใช้คูปองส่วนลดแบบ fixed | ส่วนลด = value |
| TC-PROMO-04 | ใช้คูปองที่หมดอายุ | error, ไม่สามารถใช้ได้ |
| TC-PROMO-05 | ใช้คูปองซ้ำ (เคยใช้แล้ว) | error |
| TC-PROMO-06 | ยอดสั่งซื้อไม่ถึง minSpend | error |

---

## วิธีรันทดสอบ

```bash
# รันทดสอบทั้งหมด
npm test

# รันเฉพาะไฟล์
npx jest __tests__/invoice.test.js

# รันพร้อม coverage report
npx jest --coverage

# รันแบบ verbose
npx jest --verbose
```

---

## Test Coverage Goals

| Module | Target Coverage |
|--------|----------------|
| Authentication | ≥ 80% |
| Products CRUD | ≥ 85% |
| Cart | ≥ 80% |
| Checkout | ≥ 90% |
| Orders | ≥ 85% |
| Payment/Slip | ≥ 75% |
| Invoice/Receipt | ≥ 85% |
| Returns | ≥ 80% |
| Promotions | ≥ 75% |

---

## หมายเหตุ

- ทดสอบแบบ Mock API (ไม่เชื่อมต่อ Database จริง) เพื่อความเร็วและความเสถียร
- ใช้ `global.fetch = jest.fn()` สำหรับ mock HTTP requests
- ทุก test case ควร reset mock ก่อนรัน (`beforeEach`)
- สำหรับ integration test ที่ต้องเชื่อมต่อ DB จริง ให้ใช้ MongoDB Memory Server
