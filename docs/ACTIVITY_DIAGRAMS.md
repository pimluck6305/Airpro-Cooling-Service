# Activity Diagrams — Airpro E-commerce Platform

เอกสาร Activity Diagram แสดง flow การทำงานของแต่ละ use case หลักในระบบ

---

## 1. User Registration (สมัครสมาชิก)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[เปิดหน้า /auth/register]
    B --> C[กรอกชื่อ, นามสกุล, อีเมล, เบอร์โทร, รหัสผ่าน]
    C --> D[กดปุ่ม สมัครสมาชิก]
    D --> E{POST /api/auth/register}
    E --> F{อีเมลซ้ำ?}
    F -- ใช่ --> G[แสดง error: อีเมลนี้ถูกใช้งานไปแล้ว]
    G --> C
    F -- ไม่ --> H[Hash password ด้วย bcryptjs]
    H --> I[บันทึก User ลง MongoDB]
    I --> J[แสดง: สมัครสมาชิกสำเร็จ]
    J --> K[Redirect ไปหน้า /auth/login]
    K --> L([จบ])
```

---

## 2. User Login (เข้าสู่ระบบ)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[เปิดหน้า /auth/login]
    B --> C[กรอกอีเมลและรหัสผ่าน]
    C --> D[กดปุ่ม เข้าสู่ระบบ]
    D --> E{POST /api/auth/login}
    E --> F{ตรวจสอบ email + password}
    F -- ไม่ถูกต้อง --> G[แสดง error: อีเมลหรือรหัสผ่านไม่ถูกต้อง]
    G --> C
    F -- ถูกต้อง --> H[สร้าง user session]
    H --> I[Set cookie + localStorage]
    I --> J{มี localCart?}
    J -- ใช่ --> K[Migrate localCart → DB Cart]
    K --> L{role = admin?}
    J -- ไม่ --> L
    L -- admin --> M[Redirect → /admin]
    L -- user --> N[Redirect → / หรือ redirect param]
    M --> O([จบ])
    N --> O
```

---

## 3. Browse & Search Products (เลือกดูสินค้า)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[เปิดหน้า /shop]
    B --> C{GET /api/products}
    C --> D[แสดงสินค้าจัดกลุ่มตาม category]
    D --> E{ผู้ใช้ทำอะไร?}
    E --> F[ค้นหาสินค้า]
    E --> G[กรองตาม category]
    E --> H[เรียงลำดับ: ใหม่/ราคา/ยอดนิยม]
    E --> I[คลิกดูรายละเอียดสินค้า]
    F --> J[Filter ตาม keyword]
    J --> D
    G --> K[Filter ตาม category]
    K --> D
    H --> L[Sort products]
    L --> D
    I --> M[เปิดหน้า /product/:id]
    M --> N([จบ])
```

---

## 4. Add to Cart (เพิ่มสินค้าลงตะกร้า)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[กดปุ่ม เพิ่มลงตะกร้า]
    B --> C{ผู้ใช้ login แล้ว?}
    C -- ไม่ --> D[เก็บใน localStorage - localCart]
    D --> E[อัปเดต UI ตะกร้า]
    C -- ใช่ --> F{POST /api/cart}
    F --> G{สินค้ามีอยู่?}
    G -- ไม่ --> H[Return 404: Product not found]
    G -- ใช่ --> I{stock เพียงพอ?}
    I -- ไม่ --> J[Return 400: Stock available: X]
    I -- ใช่ --> K{มีในตะกร้าแล้ว?}
    K -- ใช่ --> L[เพิ่ม quantity]
    K -- ไม่ --> M[เพิ่ม item ใหม่]
    L --> N[บันทึก Cart]
    M --> N
    N --> E
    E --> O([จบ])
```

---

## 5. Checkout Process (ชำระเงิน)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[กดปุ่ม ชำระเงิน จากหน้าตะกร้า]
    B --> C[กรอกที่อยู่จัดส่ง + เบอร์โทร]
    C --> D{มีคูปอง?}
    D -- ใช่ --> E[ใส่รหัสคูปอง]
    E --> F[คำนวณส่วนลด]
    D -- ไม่ --> G[คำนวณยอดรวม]
    F --> G
    G --> H[กดยืนยันการสั่งซื้อ]
    H --> I{POST /api/checkout — Start Transaction}
    I --> J{ตรวจสอบ stock ทุกรายการ}
    J -- stock ไม่พอ --> K[Abort Transaction + แจ้ง error]
    J -- สินค้าถูกลบ --> L[ลบออกจากตะกร้า + แจ้ง error]
    J -- ผ่าน --> M[หัก stock สินค้า]
    M --> N[สร้าง Order - status: pending]
    N --> O{มีคูปอง?}
    O -- ใช่ --> P[บันทึก CouponUsage]
    O -- ไม่ --> Q[ล้างตะกร้า]
    P --> Q
    Q --> R[Commit Transaction]
    R --> S[แสดง QR Code PromptPay]
    S --> T([จบ])
    K --> U([จบ - Error])
    L --> U
```

---

## 6. Payment & Slip Verification (ชำระเงินและตรวจสลิป)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[ผู้ใช้โอนเงินผ่าน PromptPay]
    B --> C[ถ่ายรูปสลิปการโอน]
    C --> D[อัปโหลดสลิป — POST /api/payment/confirm]
    D --> E[บันทึกไฟล์สลิปลง /uploads/slips/]
    E --> F{เรียก Slip2Go API ตรวจสอบ}
    F --> G{สลิปถูกต้อง + ยอดตรง?}
    G -- ใช่ --> H[Order status → confirmed]
    H --> I[paymentStatus → completed]
    I --> J[สร้าง Invoice อัตโนมัติ]
    J --> K[แสดง: ตรวจสอบสลิปสำเร็จ]
    G -- ไม่ --> L[บันทึกสลิปไว้ + แจ้ง error]
    L --> M[รอ Admin ตรวจสอบด้วยตนเอง]
    F -- API Error --> M
    K --> N([จบ])
    M --> N
```

---

## 7. Admin Order Management (จัดการคำสั่งซื้อ)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[Admin เปิดหน้า /admin/orders]
    B --> C[ดึงรายการ orders ทั้งหมด]
    C --> D[กรองตาม วันที่ / สถานะ / ค้นหา]
    D --> E[เลือก order ที่ต้องการจัดการ]
    E --> F{เลือกการกระทำ}
    F --> G[ดูรายละเอียด order]
    F --> H[เปลี่ยนสถานะ]
    F --> I[ตรวจสอบสลิปอัตโนมัติ]
    F --> J[ยืนยันด้วยตนเอง]
    F --> K[ยกเลิก order]
    H --> L{เลือกสถานะใหม่}
    L --> M[pending → confirmed → processing → shipped → delivered]
    M --> N[PUT /api/orders/:id]
    I --> O[POST /api/verify-slip]
    O --> P{ผลตรวจสอบ}
    P -- ผ่าน --> Q[อัปเดต status → confirmed]
    P -- ไม่ผ่าน --> R[แสดงผลตรวจสอบ]
    K --> S[กรอกเหตุผลการยกเลิก]
    S --> T[PUT /api/orders/:id — status: cancelled]
    N --> U([จบ])
    Q --> U
    R --> U
    T --> U
```

---

## 8. Return Request (ขอคืนสินค้า)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[ผู้ใช้เปิดหน้า /return-request/:orderId]
    B --> C{ดึงข้อมูล order + return request}
    C --> D{มีคำขอคืนอยู่แล้ว?}
    D -- ใช่ --> E[แสดงสถานะคำขอ + Timeline]
    D -- ไม่ --> F{ภายใน 7 วัน?}
    F -- ไม่ --> G[แสดง: ไม่สามารถขอคืนได้ - เกิน 7 วัน]
    F -- ใช่ --> H[แสดงฟอร์มขอคืนสินค้า]
    H --> I[เลือกสินค้าที่ต้องการคืน]
    I --> J[เลือกเหตุผล + อธิบายรายละเอียด]
    J --> K[อัปโหลดรูปภาพ ถ้ามี]
    K --> L[เลือกวิธีคืนเงิน]
    L --> M{วิธีคืนเงิน?}
    M -- โอนเข้าบัญชี --> N[กรอกข้อมูลบัญชีธนาคาร]
    M -- คืนวิธีเดิม --> O[ข้ามขั้นตอน]
    N --> P[กดส่งคำขอ — POST /api/returns]
    O --> P
    P --> Q{ตรวจสอบข้อมูล}
    Q -- ผ่าน --> R[สร้าง ReturnRequest + returnNumber]
    Q -- ไม่ผ่าน --> S[แสดง error]
    R --> T[แสดงสถานะ: รอแอดมินตรวจสอบ]
    E --> U([จบ])
    G --> U
    T --> U
    S --> H
```

---

## 9. Admin Return Management (จัดการคำขอคืนสินค้า)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[Admin เปิดหน้า /admin/returns]
    B --> C[ดึงรายการคำขอคืนทั้งหมด]
    C --> D[เลือกคำขอที่ต้องการจัดการ]
    D --> E{เลือกการกระทำ}
    E --> F[อนุมัติ — status: approved]
    E --> G[ปฏิเสธ — status: rejected]
    E --> H[ได้รับสินค้าคืน — status: received]
    E --> I[คืนเงินแล้ว — status: refunded]
    F --> J[PUT /api/returns — approvedDate set]
    G --> K[กรอกเหตุผลปฏิเสธ]
    K --> L[PUT /api/returns — rejectedDate + rejectionReason]
    H --> M[PUT /api/returns — receivedDate set]
    I --> N[PUT /api/returns — refundedDate set]
    J --> O([จบ])
    L --> O
    M --> O
    N --> O
```

---

## 10. Invoice/Receipt Generation (สร้างใบกำกับภาษี/ใบเสร็จ)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B{สร้างจากที่ไหน?}
    B --> C[อัตโนมัติ: สลิปผ่านการตรวจสอบ]
    B --> D[ผู้ใช้: หน้า /order-detail/:id]
    C --> E[ดึง Settings — invoice prefix, tax rate]
    E --> F[Generate invoiceNumber]
    F --> G[คำนวณ subtotal, tax, total]
    G --> H[สร้าง Invoice — documentType: invoice]
    H --> I[บันทึกลง MongoDB]
    D --> J[เลือกประเภท: ใบกำกับภาษี หรือ ใบเสร็จ]
    J --> K{ประเภท?}
    K -- ใบกำกับภาษี --> L[กรอกข้อมูลบริษัท + Tax ID]
    K -- ใบเสร็จ --> M[ใช้ข้อมูลลูกค้าจาก order]
    L --> N[POST /api/invoices — documentType: invoice]
    M --> O[POST /api/invoices — documentType: receipt]
    N --> P[Generate invoiceNumber]
    O --> P
    P --> Q[บันทึกลง MongoDB]
    I --> R([จบ])
    Q --> R
```

---

## 11. Real-time Chat (แชทสด)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[ผู้ใช้เปิดหน้าแชท]
    B --> C[เชื่อมต่อ Socket.io]
    C --> D[Emit: join-chat — messageId, userId]
    D --> E[Server: เข้าร่วม room]
    E --> F[Broadcast: user-joined]
    F --> G{ผู้ใช้ทำอะไร?}
    G --> H[พิมพ์ข้อความ]
    G --> I[หยุดพิมพ์]
    G --> J[ส่งข้อความ]
    G --> K[ออกจากแชท]
    H --> L[Emit: typing]
    L --> M[Server broadcast: user-typing]
    I --> N[Emit: stop-typing]
    N --> O[Server broadcast: user-stop-typing]
    J --> P[Emit: new-message]
    P --> Q[Server: บันทึกลง MongoDB]
    Q --> R[Broadcast: message-received]
    R --> S[ทุก client ในห้องเห็นข้อความ]
    K --> T[Socket disconnect]
    T --> U[Server: Broadcast user-left]
    U --> V[ลบ connection จาก Map]
    S --> G
    V --> W([จบ])
```

---

## 12. Admin Product Management (จัดการสินค้า)

```mermaid
flowchart TD
    A([เริ่มต้น]) --> B[Admin เปิดหน้า /admin/products]
    B --> C[GET /api/products?admin=true]
    C --> D[แสดงตารางสินค้าทั้งหมด]
    D --> E{เลือกการกระทำ}
    E --> F[เพิ่มสินค้าใหม่]
    E --> G[แก้ไขสินค้า]
    E --> H[ลบสินค้า]
    F --> I[เปิด Modal — AdminProductForm]
    I --> J[กรอกข้อมูล: ชื่อ, ราคา, รูป, หมวดหมู่, stock]
    J --> K[POST /api/products]
    K --> L[Refresh รายการ]
    G --> M[เปิด Modal — AdminProductForm พร้อมข้อมูลเดิม]
    M --> N[แก้ไขข้อมูล]
    N --> O[PUT /api/products/:id]
    O --> P[อัปเดตใน state]
    H --> Q{ยืนยันการลบ?}
    Q -- ใช่ --> R[DELETE /api/products/:id]
    R --> S[ลบออกจาก state]
    Q -- ไม่ --> D
    L --> D
    P --> D
    S --> D
    D --> T([จบ])
```
