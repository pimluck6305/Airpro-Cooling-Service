# Flowchart Diagrams — Airpro E-commerce Platform

เอกสาร Flowchart Diagram แบบ Start/Stop แสดง flow การทำงานของทุก use case ในระบบ

---

## 1. User Registration (สมัครสมาชิก)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[เปิดหน้า /auth/register]
    A --> B[กรอกชื่อ, อีเมล, เบอร์โทร, รหัสผ่าน]
    B --> C[กดปุ่ม สมัครสมาชิก]
    C --> D{POST /api/auth/register}
    D --> E{อีเมลซ้ำในระบบ?}
    E -- ใช่ --> F[แสดง Error: อีเมลนี้ถูกใช้งานไปแล้ว]
    F --> B
    E -- ไม่ --> G[Hash password ด้วย bcryptjs]
    G --> H[สร้าง User ใหม่ — role: user]
    H --> I[บันทึกลง MongoDB]
    I --> J[แสดง: สมัครสมาชิกสำเร็จ]
    J --> K[Redirect ไปหน้า /auth/login]
    K --> STOP([🔴 Stop])
```

---

## 2. User Login (เข้าสู่ระบบ)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[เปิดหน้า /auth/login]
    A --> B[กรอกอีเมลและรหัสผ่าน]
    B --> C[กดปุ่ม เข้าสู่ระบบ]
    C --> D{POST /api/auth/login}
    D --> E{ค้นหา User จาก email}
    E -- ไม่พบ --> F[แสดง Error: อีเมลหรือรหัสผ่านไม่ถูกต้อง]
    F --> B
    E -- พบ --> G{bcrypt.compare password}
    G -- ไม่ตรง --> F
    G -- ตรง --> H[สร้าง user session object]
    H --> I[Set cookie — maxAge 7 วัน]
    I --> J[เก็บ user ใน localStorage]
    J --> K{มี localCart?}
    K -- ใช่ --> L[Migrate localCart → DB Cart]
    L --> M{role = admin?}
    K -- ไม่ --> M
    M -- admin --> N[Redirect → /admin]
    M -- user --> O[Redirect → / หรือ redirect param]
    N --> STOP([🔴 Stop])
    O --> STOP
```


---

## 3. Forgot Password (ลืมรหัสผ่าน)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[เปิดหน้า /auth/forgot-password]
    A --> B[กรอกอีเมล]
    B --> C[กดปุ่ม ส่งลิงก์รีเซ็ต]
    C --> D{POST /api/auth/forgot-password}
    D --> E{ค้นหา email ในระบบ}
    E -- ไม่พบ --> F[แสดง Error: ไม่พบอีเมลนี้ในระบบ]
    F --> B
    E -- พบ --> G[สร้าง resetToken ด้วย crypto.randomBytes]
    G --> H[ตั้ง resetTokenExpires = 1 ชั่วโมง]
    H --> I[บันทึก token ลง DB]
    I --> J[ส่งอีเมลผ่าน Nodemailer — Gmail SMTP]
    J --> K{ส่งอีเมลสำเร็จ?}
    K -- ไม่ --> L[แสดง Error: ระบบส่งอีเมลขัดข้อง]
    L --> STOP1([🔴 Stop])
    K -- ใช่ --> M[แสดง: ส่งลิงก์รีเซ็ตไปยังอีเมลแล้ว]
    M --> N[ผู้ใช้เปิดอีเมล คลิกลิงก์]
    N --> O[เปิดหน้า /reset-password?token=xxx]
    O --> P[กรอกรหัสผ่านใหม่]
    P --> Q{POST /api/auth/reset-password}
    Q --> R{token ถูกต้อง + ไม่หมดอายุ?}
    R -- ไม่ --> S[แสดง Error: token ไม่ถูกต้อง]
    S --> STOP2([🔴 Stop])
    R -- ใช่ --> T[Hash password ใหม่]
    T --> U[อัปเดต password ใน DB]
    U --> V[ลบ resetToken]
    V --> W[แสดง: รีเซ็ตรหัสผ่านสำเร็จ]
    W --> X[Redirect → /auth/login]
    X --> STOP3([🔴 Stop])
```

---

## 4. Browse & Search Products (เลือกดูสินค้า)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[เปิดหน้า /shop]
    A --> B{GET /api/products}
    B --> C[แสดงสินค้าจัดกลุ่มตาม category]
    C --> D{ผู้ใช้ทำอะไร?}
    D --> E[ค้นหาสินค้า — keyword]
    D --> F[กรองตาม category]
    D --> G[เรียงลำดับ: ใหม่ / ราคา / ยอดนิยม]
    D --> H[คลิกดูรายละเอียดสินค้า]
    D --> I[ออกจากหน้า shop]
    E --> J[Filter ตาม keyword]
    J --> C
    F --> K[Filter ตาม category]
    K --> C
    G --> L[Sort products]
    L --> C
    H --> M[เปิดหน้า /product/:id]
    M --> N[แสดงรายละเอียด: ชื่อ, ราคา, รูป, stock, reviews]
    N --> STOP1([🔴 Stop])
    I --> STOP2([🔴 Stop])
```

---

## 5. Add to Cart (เพิ่มสินค้าลงตะกร้า)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[กดปุ่ม เพิ่มลงตะกร้า]
    A --> B{ผู้ใช้ login แล้ว?}
    B -- ไม่ --> C[เก็บใน localStorage — localCart]
    C --> D[อัปเดต UI ตะกร้า]
    D --> STOP1([🔴 Stop])
    B -- ใช่ --> E{POST /api/cart}
    E --> F{สินค้ามีอยู่ใน DB?}
    F -- ไม่ --> G[Return 404: Product not found]
    G --> STOP2([🔴 Stop])
    F -- ใช่ --> H{stock เพียงพอ?}
    H -- ไม่ --> I[Return 400: Stock available: X]
    I --> STOP3([🔴 Stop])
    H -- ใช่ --> J{มีในตะกร้าแล้ว?}
    J -- ใช่ --> K[เพิ่ม quantity]
    J -- ไม่ --> L[เพิ่ม item ใหม่ในตะกร้า]
    K --> M[บันทึก Cart ลง MongoDB]
    L --> M
    M --> N[อัปเดต UI ตะกร้า]
    N --> STOP4([🔴 Stop])
```


---

## 6. Wishlist (รายการโปรด)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[กดปุ่ม ❤️ ที่สินค้า]
    A --> B{ผู้ใช้ login แล้ว?}
    B -- ไม่ --> C[แจ้งให้ login ก่อน]
    C --> STOP1([🔴 Stop])
    B -- ใช่ --> D{POST /api/wishlist — userId, productId}
    D --> E{มี Wishlist อยู่แล้ว?}
    E -- ไม่ --> F[สร้าง Wishlist ใหม่]
    F --> G[เพิ่ม productId]
    E -- ใช่ --> H{สินค้าอยู่ใน Wishlist แล้ว?}
    H -- ใช่ --> I[ลบ productId ออก — Toggle off]
    H -- ไม่ --> G
    G --> J[บันทึก Wishlist]
    I --> J
    J --> K[อัปเดต UI — liked: true/false]
    K --> STOP2([🔴 Stop])
```

---

## 7. Checkout Process (ชำระเงิน)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[กดปุ่ม ชำระเงิน จากหน้าตะกร้า]
    A --> B[กรอกที่อยู่จัดส่ง + เบอร์โทร]
    B --> C{มีคูปอง?}
    C -- ใช่ --> D[ใส่รหัสคูปอง]
    D --> E[ตรวจสอบคูปอง — isActive, วันหมดอายุ, minSpend]
    E --> F{คูปองใช้ได้?}
    F -- ไม่ --> G[แสดง Error: คูปองไม่ถูกต้อง]
    G --> C
    F -- ใช่ --> H[คำนวณส่วนลด — percentage หรือ fixed]
    C -- ไม่ --> I[คำนวณยอดรวม]
    H --> I
    I --> J[กดยืนยันการสั่งซื้อ]
    J --> K{POST /api/checkout — Start MongoDB Transaction}
    K --> L{ตรวจสอบ stock ทุกรายการ}
    L -- สินค้าถูกลบ --> M[ลบออกจากตะกร้า + Abort Transaction]
    M --> N[แสดง Error: สินค้าไม่สามารถจำหน่ายได้]
    N --> STOP1([🔴 Stop])
    L -- stock ไม่พอ --> O[Abort Transaction]
    O --> P[แสดง Error: สินค้ามีไม่พอ เหลือ X ชิ้น]
    P --> STOP2([🔴 Stop])
    L -- ผ่าน --> Q[หัก stock สินค้าทุกรายการ]
    Q --> R[สร้าง Order — status: pending, paymentStatus: pending]
    R --> S{มีคูปอง?}
    S -- ใช่ --> T[บันทึก CouponUsage — userId, promotionId, orderId]
    S -- ไม่ --> U[ล้างตะกร้า — Cart items = empty]
    T --> U
    U --> V[Commit Transaction]
    V --> W[Return orderId]
    W --> X[แสดง QR Code PromptPay สำหรับชำระเงิน]
    X --> STOP3([🔴 Stop])
```

---

## 8. Payment & Slip Verification (ชำระเงินและตรวจสลิป)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[ผู้ใช้โอนเงินผ่าน PromptPay]
    A --> B[ถ่ายรูปสลิปการโอน]
    B --> C[อัปโหลดสลิป — POST /api/payment/confirm — FormData]
    C --> D{มีไฟล์สลิป + orderId?}
    D -- ไม่ --> E[Return 400: กรุณาแนบสลิป]
    E --> STOP1([🔴 Stop])
    D -- ใช่ --> F[แปลงไฟล์เป็น Buffer]
    F --> G[บันทึกไฟล์ลง /public/uploads/slips/]
    G --> H[ดึงข้อมูล Order จาก DB]
    H --> I{พบ Order?}
    I -- ไม่ --> J[Return 404: ไม่พบคำสั่งซื้อ]
    J --> STOP2([🔴 Stop])
    I -- ใช่ --> K[เรียก Slip2Go API — verifySlipFromImage]
    K --> L{ตรวจสอบสลิป: ถูกต้อง + ยอดตรง?}
    L -- API Error --> M[บันทึก status: pending_verification]
    M --> N[แสดง: รอแอดมินตรวจสอบสลิป]
    N --> STOP3([🔴 Stop])
    L -- สลิปไม่ผ่าน --> M
    L -- สลิปผ่าน --> O[อัปเดต Order — status: confirmed, paymentStatus: completed]
    O --> P[บันทึก slipVerification data]
    P --> Q[ดึง Settings — invoice prefix, tax rate]
    Q --> R[Generate invoiceNumber]
    R --> S[คำนวณ subtotal, taxAmount, totalAmount]
    S --> T[สร้าง Invoice อัตโนมัติ — status: issued]
    T --> U[บันทึก Invoice ลง MongoDB]
    U --> V[แสดง: ตรวจสอบสลิปสำเร็จ]
    V --> STOP4([🔴 Stop])
```


---

## 9. Collect Coupon / Promotion (เก็บคูปอง)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[ผู้ใช้เปิดหน้า /my-promotions]
    A --> B[แสดงรายการโปรโมชั่นที่ใช้ได้]
    B --> C[กดปุ่ม เก็บคูปอง]
    C --> D{POST /api/coupons — promoId, userId}
    D --> E{Promotion มีอยู่?}
    E -- ไม่ --> F[Return 404: Promotion not found]
    F --> STOP1([🔴 Stop])
    E -- ใช่ --> G{isActive = true?}
    G -- ไม่ --> H[Return 400: Promotion is not active]
    H --> STOP2([🔴 Stop])
    G -- ใช่ --> I{อยู่ในช่วงเวลา startDate - endDate?}
    I -- ยังไม่เริ่ม --> J[Return 400: Promotion has not started yet]
    J --> STOP3([🔴 Stop])
    I -- หมดอายุ --> K[Return 400: Promotion has expired]
    K --> STOP4([🔴 Stop])
    I -- ใช้ได้ --> L[เพิ่ม promoId เข้า User.collectedPromotions]
    L --> M[บันทึกลง MongoDB]
    M --> N[แสดง: เก็บคูปองสำเร็จ]
    N --> STOP5([🔴 Stop])
```

---

## 10. Admin Order Management (จัดการคำสั่งซื้อ)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[Admin เปิดหน้า /admin/orders]
    A --> B[GET /api/orders — ดึง orders ทั้งหมด]
    B --> C[แสดงรายการ orders พร้อมตัวกรอง]
    C --> D[กรองตาม: วันที่ / สถานะ / ค้นหา Order ID, ชื่อ, Email]
    D --> E[เลือก order ที่ต้องการจัดการ]
    E --> F{เลือกการกระทำ}
    F --> G[ดูรายละเอียด order]
    F --> H[เปลี่ยนสถานะ]
    F --> I[ตรวจสอบสลิปอัตโนมัติ]
    F --> J[ยืนยันด้วยตนเอง]
    F --> K[ยกเลิก order]
    H --> L{เลือกสถานะใหม่}
    L --> M[pending → confirmed → processing → shipped → delivered]
    M --> N[PUT /api/orders/:id — อัปเดตสถานะ]
    N --> STOP1([🔴 Stop])
    I --> O[POST /api/verify-slip — ส่ง slipUrl + orderId]
    O --> P{ผลตรวจสอบ Slip2Go}
    P -- ผ่าน --> Q[อัปเดต status: confirmed, paymentStatus: completed]
    Q --> R[แสดงข้อมูลสลิป: จำนวนเงิน, ผู้โอน, เลขอ้างอิง]
    R --> STOP2([🔴 Stop])
    P -- ไม่ผ่าน --> S[แสดง Error: ตรวจสอบสลิปไม่สำเร็จ]
    S --> STOP3([🔴 Stop])
    J --> T[PUT /api/orders/:id — status: confirmed]
    T --> STOP4([🔴 Stop])
    K --> U[กรอกเหตุผลการยกเลิก]
    U --> V{มีเหตุผล?}
    V -- ไม่ --> W[แสดง Alert: กรุณาระบุเหตุผล]
    W --> U
    V -- ใช่ --> X[PUT /api/orders/:id — status: cancelled + cancelReason]
    X --> STOP5([🔴 Stop])
```

---

## 11. Return Request — Customer (ลูกค้าขอคืนสินค้า)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[ผู้ใช้เปิดหน้า /return-request/:orderId]
    A --> B{GET /api/returns?orderId=xxx}
    B --> C{มีคำขอคืนอยู่แล้ว?}
    C -- ใช่ --> D[แสดงสถานะคำขอ + Timeline]
    D --> STOP1([🔴 Stop])
    C -- ไม่ --> E{ดึงข้อมูล Order}
    E --> F{ภายใน 7 วันจากวันสั่งซื้อ?}
    F -- ไม่ --> G[แสดง: ไม่สามารถขอคืนได้ — เกิน 7 วัน]
    G --> STOP2([🔴 Stop])
    F -- ใช่ --> H[แสดงฟอร์มขอคืนสินค้า]
    H --> I[เลือกสินค้าที่ต้องการคืน]
    I --> J[เลือกเหตุผล: สินค้าเสีย / เสียหาย / ผิด / ไม่ตรง / อื่นๆ]
    J --> K[กรอกรายละเอียดเพิ่มเติม]
    K --> L[อัปโหลดรูปภาพสินค้า — ถ้ามี]
    L --> M{เลือกวิธีคืนเงิน}
    M -- โอนเข้าบัญชี --> N[กรอก: ธนาคาร, ชื่อบัญชี, เลขบัญชี]
    M -- คืนวิธีเดิม --> O[ข้ามขั้นตอน]
    N --> P[กดส่งคำขอ — POST /api/returns]
    O --> P
    P --> Q{ตรวจสอบข้อมูลครบถ้วน?}
    Q -- ไม่ --> R[แสดง Error: กรุณากรอกข้อมูลให้ครบ]
    R --> H
    Q -- ใช่ --> S[Generate returnNumber — RET-YYYYMMDD-XXXX]
    S --> T[คำนวณ refundAmount จากสินค้าที่เลือก]
    T --> U[สร้าง ReturnRequest — status: pending]
    U --> V[บันทึกลง MongoDB]
    V --> W[แสดง: ส่งคำขอสำเร็จ — รอแอดมินตรวจสอบ]
    W --> STOP3([🔴 Stop])
```


---

## 12. Admin Return Management (แอดมินจัดการคำขอคืนสินค้า)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[Admin เปิดหน้า /admin/returns]
    A --> B[GET /api/returns — ดึงคำขอคืนทั้งหมด]
    B --> C[แสดงรายการ + กรองตามสถานะ]
    C --> D[เลือกคำขอที่ต้องการจัดการ]
    D --> E[ดูรายละเอียด: ลูกค้า, สินค้า, เหตุผล, รูปภาพ]
    E --> F{สถานะปัจจุบัน?}
    F -- pending --> G{เลือกการกระทำ}
    G --> H[อนุมัติ]
    G --> I[ปฏิเสธ]
    H --> J[กรอกหมายเหตุ — ถ้ามี]
    J --> K[PUT /api/returns — status: approved + approvedDate]
    K --> STOP1([🔴 Stop])
    I --> L{กรอกเหตุผลปฏิเสธ?}
    L -- ไม่ --> M[แสดง Alert: กรุณาระบุเหตุผล]
    M --> I
    L -- ใช่ --> N[PUT /api/returns — status: rejected + rejectionReason + rejectedDate]
    N --> STOP2([🔴 Stop])
    F -- approved --> O[ลูกค้าส่งสินค้าคืนมาแล้ว]
    O --> P[กดยืนยันรับสินค้า]
    P --> Q[PUT /api/returns — status: received + receivedDate]
    Q --> STOP3([🔴 Stop])
    F -- received --> R[กรอกเลขอ้างอิงการโอนเงินคืน]
    R --> S{มีเลขอ้างอิง?}
    S -- ไม่ --> T[ปุ่มถูก disable]
    T --> R
    S -- ใช่ --> U[PUT /api/returns — status: refunded + refundedDate + refundTransactionId]
    U --> STOP4([🔴 Stop])
```

---

## 13. Invoice / Receipt Generation (สร้างใบกำกับภาษี / ใบเสร็จ)

```mermaid
flowchart TD
    START([🟢 Start]) --> A{สร้างจากที่ไหน?}
    A -- อัตโนมัติ: สลิปผ่านการตรวจสอบ --> B[ดึง Settings — invoicePrefix, taxRate]
    B --> C[Generate invoiceNumber — PREFIX-XXXX]
    C --> D[อัปเดต invoiceCurrentNumber + 1]
    D --> E[คำนวณ subtotal, taxAmount, totalAmount]
    E --> F[ดึงข้อมูลร้านค้า — invoiceHeader]
    F --> G[สร้าง Invoice — documentType: invoice, status: issued]
    G --> H[บันทึกลง MongoDB]
    H --> STOP1([🔴 Stop])
    A -- ผู้ใช้: หน้า /order-detail/:id --> I[กดปุ่ม ออกใบกำกับภาษี/ใบเสร็จ]
    I --> J{เลือกประเภทเอกสาร}
    J -- ใบกำกับภาษี --> K[กรอกข้อมูลบริษัท + Tax ID]
    K --> L[POST /api/invoices — documentType: invoice]
    J -- ใบเสร็จ --> M[ใช้ข้อมูลลูกค้าจาก Order]
    M --> N[POST /api/invoices — documentType: receipt]
    L --> O{issueInvoice = true?}
    N --> O
    O -- ไม่ --> P[Return null — ไม่สร้าง]
    P --> STOP2([🔴 Stop])
    O -- ใช่ --> Q[ดึง Order + populate items]
    Q --> R{พบ Order?}
    R -- ไม่ --> S[Return 404: Order not found]
    S --> STOP3([🔴 Stop])
    R -- ใช่ --> T[Generate invoiceNumber]
    T --> U[คำนวณ tax + total]
    U --> V[สร้าง Invoice + invoiceHeader จาก Settings]
    V --> W[บันทึกลง MongoDB]
    W --> STOP4([🔴 Stop])
```

---

## 14. Admin Product Management (จัดการสินค้า)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[Admin เปิดหน้า /admin/products]
    A --> B[GET /api/products?admin=true]
    B --> C[แสดงตารางสินค้าทั้งหมด]
    C --> D{เลือกการกระทำ}
    D --> E[เพิ่มสินค้าใหม่]
    D --> F[แก้ไขสินค้า]
    D --> G[ลบสินค้า]
    E --> H[เปิด Modal — AdminProductForm]
    H --> I[กรอก: ชื่อ, ราคา, sale_price, รูป, หมวดหมู่, stock, คำอธิบาย]
    I --> J[POST /api/products]
    J --> K[Refresh รายการสินค้า]
    K --> C
    F --> L[เปิด Modal — AdminProductForm พร้อมข้อมูลเดิม]
    L --> M[แก้ไขข้อมูลที่ต้องการ]
    M --> N[PUT /api/products/:id]
    N --> O[อัปเดตใน state]
    O --> C
    G --> P{ยืนยันการลบ?}
    P -- ไม่ --> C
    P -- ใช่ --> Q[DELETE /api/products/:id]
    Q --> R[ลบออกจาก state]
    R --> C
    C --> STOP([🔴 Stop])
```


---

## 15. Admin Promotion Management (จัดการโปรโมชั่น)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[Admin เปิดหน้า /admin/promotions]
    A --> B[GET /api/promotions?admin=true]
    B --> C[แสดงรายการโปรโมชั่นทั้งหมด]
    C --> D{เลือกการกระทำ}
    D --> E[เพิ่มโปรโมชั่นใหม่]
    D --> F[แก้ไขโปรโมชั่น]
    D --> G[ลบ/ปิดโปรโมชั่น]
    E --> H[กรอก: ชื่อ, คำอธิบาย, รูป, ประเภทส่วนลด, มูลค่า, ขั้นต่ำ, วันเริ่ม-สิ้นสุด]
    H --> I[POST /api/promotions]
    I --> J[สร้าง Promotion — isActive: true]
    J --> K[บันทึกลง MongoDB]
    K --> C
    F --> L[แก้ไขข้อมูลโปรโมชั่น]
    L --> M[PUT /api/promotions/:id]
    M --> C
    G --> N[DELETE /api/promotions/:id หรือ isActive: false]
    N --> C
    C --> STOP([🔴 Stop])
```

---

## 16. Real-time Chat (แชทสด)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[ผู้ใช้เปิดหน้าแชท]
    A --> B[เชื่อมต่อ Socket.io Server]
    B --> C{เชื่อมต่อสำเร็จ?}
    C -- ไม่ --> D[แสดง Error: ไม่สามารถเชื่อมต่อได้]
    D --> STOP1([🔴 Stop])
    C -- ใช่ --> E[Emit: join-chat — messageId, userId]
    E --> F[Server: socket.join room — chat-messageId]
    F --> G[Server: เก็บ connection ใน userConnections Map]
    G --> H[Broadcast: user-joined]
    H --> I{ผู้ใช้ทำอะไร?}
    I --> J[พิมพ์ข้อความ]
    I --> K[ส่งข้อความ]
    I --> L[ออกจากแชท]
    J --> M[Emit: typing — userId, userName]
    M --> N[Server broadcast: user-typing]
    N --> O[ฝั่งตรงข้ามเห็น กำลังพิมพ์...]
    O --> P[หยุดพิมพ์ → Emit: stop-typing]
    P --> I
    K --> Q[Emit: new-message — text, sender]
    Q --> R[Server: บันทึกข้อความลง MongoDB]
    R --> S[Broadcast: message-received ไปทุก client ในห้อง]
    S --> T[ทุกคนเห็นข้อความใหม่]
    T --> I
    L --> U[Socket disconnect]
    U --> V[Server: ลบ connection จาก userConnections Map]
    V --> W[Broadcast: user-left]
    W --> STOP2([🔴 Stop])
```

---

## 17. Admin User Management (จัดการผู้ใช้)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[Admin เปิดหน้า /admin/users]
    A --> B[GET /api/auth/users — ดึงรายชื่อผู้ใช้ทั้งหมด]
    B --> C[แสดงตารางผู้ใช้: ชื่อ, อีเมล, เบอร์โทร, role, สถานะ]
    C --> D{เลือกการกระทำ}
    D --> E[ดูรายละเอียดผู้ใช้]
    D --> F[แก้ไขข้อมูลผู้ใช้]
    D --> G[ปิดการใช้งาน / เปิดการใช้งาน]
    E --> H[แสดง: ข้อมูลส่วนตัว, ประวัติสั่งซื้อ, คูปอง]
    H --> STOP1([🔴 Stop])
    F --> I[แก้ไข: ชื่อ, เบอร์โทร, role, isActive]
    I --> J[PUT /api/auth/users/:id]
    J --> K[อัปเดตใน state]
    K --> C
    G --> L[PUT /api/auth/users/:id — isActive: toggle]
    L --> C
    C --> STOP2([🔴 Stop])
```

---

## 18. Banner Management (จัดการแบนเนอร์)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[Admin เปิดหน้า /admin/banners]
    A --> B[GET /api/banners — ดึงแบนเนอร์ทั้งหมด]
    B --> C[แสดงรายการแบนเนอร์]
    C --> D{เลือกการกระทำ}
    D --> E[เพิ่มแบนเนอร์ใหม่]
    D --> F[แก้ไขแบนเนอร์]
    D --> G[ลบแบนเนอร์]
    E --> H[กรอก: ชื่อ, รูปภาพ, ลิงก์, ตำแหน่ง]
    H --> I[POST /api/banners — multipart/form-data]
    I --> J[อัปโหลดรูปไป Cloudinary]
    J --> K[บันทึกลง MongoDB]
    K --> C
    F --> L[แก้ไขข้อมูลแบนเนอร์]
    L --> M[PUT /api/banners/:id]
    M --> C
    G --> N{ยืนยันการลบ?}
    N -- ใช่ --> O[DELETE /api/banners/:id]
    O --> C
    N -- ไม่ --> C
    C --> STOP([🔴 Stop])
```


---

## 19. Category Management (จัดการหมวดหมู่)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[Admin เปิดหน้า /admin/categories]
    A --> B[GET /api/categories — ดึงหมวดหมู่ทั้งหมด]
    B --> C[แสดงรายการหมวดหมู่]
    C --> D{เลือกการกระทำ}
    D --> E[เพิ่มหมวดหมู่ใหม่]
    D --> F[แก้ไขหมวดหมู่]
    D --> G[ลบหมวดหมู่]
    E --> H[กรอก: ชื่อ, คำอธิบาย]
    H --> I[POST /api/categories]
    I --> J[บันทึกลง MongoDB]
    J --> C
    F --> K[แก้ไขข้อมูลหมวดหมู่]
    K --> L[PUT /api/categories/:id]
    L --> C
    G --> M{ยืนยันการลบ?}
    M -- ใช่ --> N[DELETE /api/categories/:id]
    N --> C
    M -- ไม่ --> C
    C --> STOP([🔴 Stop])
```

---

## 20. Admin Settings (ตั้งค่าระบบ)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[Admin เปิดหน้า /admin/settings]
    A --> B[GET /api/admin/settings — ดึงการตั้งค่าปัจจุบัน]
    B --> C[แสดงฟอร์มตั้งค่า]
    C --> D{เลือกหมวดตั้งค่า}
    D --> E[ข้อมูลร้านค้า: ชื่อ, ที่อยู่, เบอร์โทร, อีเมล]
    D --> F[ตั้งค่าใบกำกับภาษี: prefix, taxRate, storeTaxId, logo]
    D --> G[วิธีชำระเงิน: PromptPay ID, ชื่อบัญชี]
    D --> H[วิธีจัดส่ง: ค่าจัดส่ง, เงื่อนไข]
    E --> I[แก้ไขข้อมูล]
    F --> I
    G --> I
    H --> I
    I --> J[กดบันทึก — POST/PUT /api/admin/settings]
    J --> K[บันทึกลง MongoDB — Settings collection]
    K --> L[แสดง: บันทึกสำเร็จ]
    L --> STOP([🔴 Stop])
```

---

## 21. Order Lifecycle — Full Status Flow (วงจรชีวิตคำสั่งซื้อ)

```mermaid
flowchart TD
    START([🟢 Start — สร้าง Order]) --> A[status: pending — รอชำระเงิน]
    A --> B{ลูกค้าอัปโหลดสลิป?}
    B -- ไม่ --> C{Admin ยกเลิก?}
    C -- ใช่ --> D[status: cancelled — ยกเลิก]
    D --> STOP1([🔴 Stop])
    C -- ไม่ --> B
    B -- ใช่ --> E{Slip2Go ตรวจสอบ}
    E -- ผ่าน --> F[status: confirmed — ชำระเงินแล้ว]
    E -- ไม่ผ่าน --> G[status: pending_verification — รอตรวจสอบสลิป]
    G --> H{Admin ตรวจสอบ}
    H -- ยืนยัน --> F
    H -- ยกเลิก --> D
    F --> I[status: processing — กำลังเตรียมสินค้า]
    I --> J[status: shipped — จัดส่งแล้ว]
    J --> K[status: delivered — ส่งถึงแล้ว]
    K --> L{ลูกค้าขอคืนสินค้า? — ภายใน 7 วัน}
    L -- ไม่ --> STOP2([🔴 Stop — สำเร็จ])
    L -- ใช่ --> M[เข้าสู่ Return Request Flow]
    M --> STOP3([🔴 Stop])
```

---

## 22. Return Request Lifecycle — Full Status Flow (วงจรชีวิตคำขอคืนสินค้า)

```mermaid
flowchart TD
    START([🟢 Start — สร้าง Return Request]) --> A[status: pending — รอแอดมินตรวจสอบ]
    A --> B{Admin ตัดสินใจ}
    B -- อนุมัติ --> C[status: approved — อนุมัติแล้ว + approvedDate]
    B -- ปฏิเสธ --> D[status: rejected — ปฏิเสธ + rejectionReason + rejectedDate]
    D --> STOP1([🔴 Stop])
    C --> E[ลูกค้าส่งสินค้าคืน]
    E --> F[status: shipped — ส่งคืนแล้ว + shippedDate]
    F --> G[Admin ได้รับสินค้า]
    G --> H[status: received — ได้รับสินค้าแล้ว + receivedDate]
    H --> I[Admin โอนเงินคืน]
    I --> J[status: refunded — คืนเงินแล้ว + refundedDate + refundTransactionId]
    J --> STOP2([🔴 Stop — เสร็จสมบูรณ์])
```

---

## 23. Contact / Send Message (ติดต่อ / ส่งข้อความ)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[ผู้ใช้เปิดหน้า /contact]
    A --> B[กรอก: ชื่อ, อีเมล, หัวข้อ, ข้อความ]
    B --> C[กดปุ่ม ส่งข้อความ]
    C --> D{POST /api/messages}
    D --> E{ข้อมูลครบถ้วน?}
    E -- ไม่ --> F[แสดง Error: กรุณากรอกข้อมูลให้ครบ]
    F --> B
    E -- ใช่ --> G[สร้าง Message — status: unread]
    G --> H[บันทึกลง MongoDB]
    H --> I[แสดง: ส่งข้อความสำเร็จ]
    I --> STOP([🔴 Stop])
```

---

## 24. Admin Message Management (จัดการข้อความ)

```mermaid
flowchart TD
    START([🟢 Start]) --> A[Admin เปิดหน้า /admin/messages]
    A --> B[GET /api/messages — ดึงข้อความทั้งหมด]
    B --> C[แสดงรายการข้อความ: หัวข้อ, ผู้ส่ง, สถานะ]
    C --> D[เลือกข้อความที่ต้องการดู]
    D --> E[เปิดหน้า /admin/messages/:id]
    E --> F[แสดงรายละเอียดข้อความ + ประวัติการตอบกลับ]
    F --> G{ต้องการตอบกลับ?}
    G -- ไม่ --> STOP1([🔴 Stop])
    G -- ใช่ --> H[พิมพ์ข้อความตอบกลับ]
    H --> I[กดส่ง — PUT /api/messages/:id — เพิ่ม reply]
    I --> J[อัปเดต status: replied]
    J --> K[แสดง: ตอบกลับสำเร็จ]
    K --> STOP2([🔴 Stop])
```
