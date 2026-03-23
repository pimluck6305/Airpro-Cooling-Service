# System Diagrams — Airpro E-commerce Platform

เอกสาร System Diagram แสดงสถาปัตยกรรมและความสัมพันธ์ของระบบทั้งหมด

---

## 1. System Architecture Overview (ภาพรวมสถาปัตยกรรม)

```mermaid
graph TB
    subgraph Client["🖥️ Client Layer — Browser"]
        UI[React 19 + Next.js 16]
        TW[Tailwind CSS + Radix UI]
        SC[Socket.io Client]
        LS[localStorage / Cookie]
    end

    subgraph Server["⚙️ Server Layer — Node.js"]
        NX[Next.js App Router]
        API[API Routes — /api/*]
        AUTH[JWT Authentication]
        SIO[Socket.io Server]
        UP[File Upload Handler]
    end

    subgraph Database["🗄️ Database Layer"]
        MDB[(MongoDB Atlas)]
    end

    subgraph External["🌐 External Services"]
        S2G[Slip2Go API — ตรวจสลิป]
        CLD[Cloudinary — รูปภาพ]
        NM[Nodemailer — อีเมล]
        PP[PromptPay QR Generator]
    end

    UI --> NX
    UI --> SC
    SC --> SIO
    NX --> API
    API --> AUTH
    API --> MDB
    API --> S2G
    API --> CLD
    API --> NM
    API --> PP
    UP --> CLD
    SIO --> MDB
    AUTH --> MDB
    LS --> UI
```

---

## 2. Component Architecture (โครงสร้าง Component)

```mermaid
graph TB
    subgraph Pages["📄 Pages — src/app/"]
        HP[page.jsx — หน้าแรก]
        SP[shop/page.jsx — ร้านค้า]
        CP[cart/page.jsx — ตะกร้า]
        LP[auth/login — เข้าสู่ระบบ]
        RP[auth/register — สมัครสมาชิก]
        OD[order-detail/:id — รายละเอียด order]
        RR[return-request/:orderId — คืนสินค้า]
        CT[contact — ติดต่อ]
        OH[orders-history — ประวัติ]
    end

    subgraph AdminPages["🔧 Admin Pages — src/app/admin/"]
        AD[page.jsx — Dashboard]
        AP[products — จัดการสินค้า]
        AO[orders — จัดการ orders]
        AU[users — จัดการผู้ใช้]
        AB[banners — จัดการแบนเนอร์]
        APR[promotions — โปรโมชั่น]
        AM[messages — ข้อความ]
        AR[returns — คืนสินค้า]
        AI[invoices — ใบกำกับภาษี]
        AS[settings — ตั้งค่า]
        AC[categories — หมวดหมู่]
    end

    subgraph Components["🧩 Shared Components"]
        NB[Navbar]
        HC[HomeClient]
        ACB[AddToCartButton]
        WB[WishlistButton]
        IV[InvoiceViewer]
        IO[InvoiceOptions]
        SI[StoreInfo]
        MD[Modal]
        APF[AdminProductForm]
        PMD[PaymentMethodDisplay]
        TS[Toast]
    end

    HP --> HC
    HP --> NB
    SP --> ACB
    SP --> WB
    SP --> NB
    OD --> IV
    OD --> IO
    AD --> TS
    AP --> MD
    AP --> APF
```

---

## 3. API Routes Map (แผนผัง API)

```mermaid
graph LR
    subgraph Auth["🔐 Authentication"]
        A1[POST /api/auth/register]
        A2[POST /api/auth/login]
        A3[POST /api/auth/forgot-password]
        A4[POST /api/auth/reset-password]
        A5[GET/PUT /api/auth/users]
        A6[GET/POST /api/auth/admins]
    end

    subgraph Products["📦 Products"]
        P1[GET /api/products]
        P2[POST /api/products]
        P3[PUT /api/products/:id]
        P4[DELETE /api/products/:id]
    end

    subgraph Shopping["🛒 Shopping"]
        S1[GET/POST/PUT/DELETE /api/cart]
        S2[POST /api/checkout]
        S3[GET/POST /api/orders]
        S4[PUT /api/orders/:id]
    end

    subgraph Payment["💳 Payment"]
        PM1[POST /api/payment/confirm]
        PM2[POST /api/verify-slip]
    end

    subgraph Documents["📄 Documents"]
        D1[GET/POST/PUT /api/invoices]
        D2[GET/POST/PUT /api/returns]
    end

    subgraph Admin["⚙️ Admin"]
        AD1[GET /api/admin/orders]
        AD2[GET/PUT /api/admin/messages]
        AD3[GET/POST /api/admin/settings]
    end

    subgraph Content["📢 Content"]
        C1[GET/POST /api/categories]
        C2[GET/POST /api/banners]
        C3[GET/POST /api/promotions]
        C4[GET/POST /api/coupons]
        C5[GET/POST /api/messages]
    end
```

---

## 4. Database Schema — Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String name
        String email UK
        String password
        String phone
        String avatar
        String role
        Boolean isActive
    }

    PRODUCT {
        ObjectId _id PK
        String name
        String description
        Number price
        Number sale_price
        String image
        String category
        Number stock
        Number rating
        Boolean isActive
    }

    ORDER {
        ObjectId _id PK
        ObjectId userId FK
        Array items
        Number totalAmount
        String status
        String paymentStatus
        String paymentMethod
        Object shippingAddress
        String couponCode
        Object slipVerification
    }

    CART {
        ObjectId _id PK
        ObjectId userId FK
        Array items
    }

    INVOICE {
        ObjectId _id PK
        ObjectId orderId FK
        ObjectId userId FK
        String invoiceNumber UK
        String documentType
        Number subtotal
        Number taxRate
        Number taxAmount
        Number totalAmount
        String status
    }

    RETURN_REQUEST {
        ObjectId _id PK
        ObjectId orderId FK
        ObjectId userId FK
        String returnNumber UK
        Array items
        String reason
        Number refundAmount
        String refundMethod
        String status
    }

    CATEGORY {
        ObjectId _id PK
        String name UK
        String description
        Boolean isActive
        Number position
    }

    PROMOTION {
        ObjectId _id PK
        String code UK
        String title
        String discountType
        Number discountValue
        Number minSpend
        Date startDate
        Date endDate
        Boolean isActive
    }

    BANNER {
        ObjectId _id PK
        String title
        String image
        Number position
        Boolean isActive
    }

    MESSAGE {
        ObjectId _id PK
        ObjectId userId FK
        String subject
        String message
        String status
        Array replies
    }

    WISHLIST {
        ObjectId _id PK
        ObjectId userId FK
        Array products
    }

    SETTINGS {
        ObjectId _id PK
        String storeName
        Array paymentMethods
        Object invoiceSettings
        Array shippingMethods
    }

    ADMIN {
        ObjectId _id PK
        String name
        String email UK
        String password
        String role
        Boolean isActive
    }

    COUPON {
        ObjectId _id PK
        String code UK
        String discountType
        Number discountValue
        Number maxUses
        Number usedCount
        Date expiryDate
    }

    USER ||--o{ ORDER : "places"
    USER ||--o| CART : "has"
    USER ||--o| WISHLIST : "has"
    USER ||--o{ MESSAGE : "sends"
    USER ||--o{ RETURN_REQUEST : "requests"
    USER ||--o{ INVOICE : "receives"
    ORDER ||--o{ INVOICE : "generates"
    ORDER ||--o| RETURN_REQUEST : "may have"
    ORDER }o--|| PROMOTION : "uses"
    PRODUCT }o--o{ ORDER : "included in"
    PRODUCT }o--o{ CART : "added to"
    PRODUCT }o--o{ WISHLIST : "saved in"
```

---

## 5. Deployment Architecture (สถาปัตยกรรมการ Deploy)

```mermaid
graph TB
    subgraph Client["👤 Users"]
        BR[Browser / Mobile]
    end

    subgraph Hosting["☁️ Hosting — Vercel / VPS"]
        NS[Node.js Server — server.js]
        NXA[Next.js App — SSR + API]
        SIO2[Socket.io — WebSocket]
    end

    subgraph Storage["📁 Storage"]
        FS[Local File System — /public/uploads/]
        CLD2[Cloudinary CDN — รูปภาพ]
    end

    subgraph DB["🗄️ Database"]
        MA[MongoDB Atlas — Cloud]
    end

    subgraph APIs["🌐 External APIs"]
        S2G2[Slip2Go — ตรวจสลิป]
        SMTP[SMTP — Nodemailer]
    end

    BR -->|HTTP/HTTPS| NS
    BR -->|WebSocket| SIO2
    NS --> NXA
    NXA --> MA
    NXA --> FS
    NXA --> CLD2
    NXA --> S2G2
    NXA --> SMTP
```

---

## 6. Authentication & Authorization Flow

```mermaid
sequenceDiagram
    participant U as User/Browser
    participant S as Server (API)
    participant DB as MongoDB
    participant JWT as JWT Module

    U->>S: POST /api/auth/login {email, password}
    S->>DB: User.findOne({email})
    DB-->>S: user document
    S->>S: bcrypt.compare(password, user.password)
    alt Password Match
        S->>JWT: generateToken(userId, role)
        JWT-->>S: token
        S->>U: 200 {user, token} + Set-Cookie
        U->>U: Store in localStorage + cookie
    else Password Mismatch
        S->>U: 401 {error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง"}
    end

    Note over U,S: Subsequent Requests
    U->>S: GET /api/orders (with cookie/token)
    S->>JWT: verifyToken(token)
    alt Valid Token
        JWT-->>S: {userId, role}
        S->>DB: Query with userId
        DB-->>S: data
        S->>U: 200 {data}
    else Invalid Token
        S->>U: 401 Unauthorized
    end
```

---

## 7. Checkout & Payment Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant API as API Server
    participant DB as MongoDB
    participant S2G as Slip2Go API

    U->>API: POST /api/checkout {userId, items, address, coupon}
    API->>DB: Start Transaction
    
    loop For each item
        API->>DB: Check product stock
        alt Stock insufficient
            API->>DB: Abort Transaction
            API->>U: 400 {error: "สินค้ามีไม่พอ"}
        end
        API->>DB: Decrement stock
    end

    API->>DB: Create Order (status: pending)
    
    opt Has Coupon
        API->>DB: Record CouponUsage
    end

    API->>DB: Clear Cart
    API->>DB: Commit Transaction
    API->>U: 200 {orderId}

    Note over U: User transfers money via PromptPay

    U->>API: POST /api/payment/confirm {slip, orderId}
    API->>API: Save slip file to /uploads/slips/
    API->>DB: Get order (totalAmount)
    API->>S2G: verifySlipFromImage(buffer, {checkAmount})
    
    alt Slip Verified
        API->>DB: Update Order (confirmed, completed)
        API->>DB: Create Invoice automatically
        API->>U: 200 {success: "ตรวจสอบสลิปสำเร็จ"}
    else Slip Failed
        API->>DB: Save slip path + error
        API->>U: 400 {error: "สลิปไม่ถูกต้อง"}
    end
```

---

## 8. Return Request Flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as API Server
    participant DB as MongoDB
    participant A as Admin

    U->>API: GET /api/orders?orderId=xxx
    API->>DB: Find order
    DB-->>API: order data
    API-->>U: order details

    U->>U: Check: within 7 days?
    
    alt Within 7 days
        U->>API: POST /api/returns {orderId, items, reason, refundMethod}
        API->>DB: Check existing return request
        alt Already exists
            API->>U: 400 "มีคำขอคืนสินค้าอยู่แล้ว"
        else New request
            API->>DB: Generate returnNumber
            API->>DB: Create ReturnRequest (status: pending)
            API->>U: 201 {returnRequest}
        end
    else Over 7 days
        U->>U: Show "ไม่สามารถขอคืนได้"
    end

    Note over A: Admin reviews return request

    A->>API: PUT /api/returns {returnId, status: approved}
    API->>DB: Update status + approvedDate
    
    Note over U: User ships product back

    A->>API: PUT /api/returns {returnId, status: received}
    API->>DB: Update status + receivedDate

    A->>API: PUT /api/returns {returnId, status: refunded}
    API->>DB: Update status + refundedDate
```

---

## 9. Real-time Chat Architecture

```mermaid
sequenceDiagram
    participant U1 as User
    participant SIO as Socket.io Server
    participant DB as MongoDB
    participant U2 as Admin

    U1->>SIO: connect()
    SIO-->>U1: connected (socket.id)
    
    U1->>SIO: emit("join-chat", {messageId, userId})
    SIO->>SIO: socket.join("chat-{messageId}")
    SIO->>SIO: Store in userConnections Map
    SIO-->>U2: emit("user-joined", {userId})

    U1->>SIO: emit("typing", {userId})
    SIO-->>U2: emit("user-typing", {userId})

    U1->>SIO: emit("new-message", {text, sender})
    SIO->>DB: Save message to MongoDB
    SIO-->>U1: emit("message-received", {text, sender})
    SIO-->>U2: emit("message-received", {text, sender})

    U1->>SIO: disconnect()
    SIO->>SIO: Remove from userConnections
    SIO-->>U2: emit("user-left", {userId})
```

---

## 10. Data Flow Overview (ภาพรวมการไหลของข้อมูล)

```mermaid
graph LR
    subgraph UserActions["👤 User Actions"]
        REG[สมัครสมาชิก]
        LOG[เข้าสู่ระบบ]
        BRW[เลือกดูสินค้า]
        ATC[เพิ่มตะกร้า]
        CHK[ชำระเงิน]
        PAY[อัปโหลดสลิป]
        VIW[ดู order]
        RET[ขอคืนสินค้า]
        MSG[ส่งข้อความ]
    end

    subgraph APILayer["⚙️ API Layer"]
        AAUTH[/api/auth/]
        APROD[/api/products/]
        ACART[/api/cart/]
        ACHK[/api/checkout/]
        APAY[/api/payment/]
        AORD[/api/orders/]
        ARET[/api/returns/]
        AINV[/api/invoices/]
        AMSG[/api/messages/]
    end

    subgraph DataStore["🗄️ MongoDB Collections"]
        USERS[(users)]
        PRODUCTS[(products)]
        CARTS[(carts)]
        ORDERS[(orders)]
        INVOICES[(invoices)]
        RETURNS[(returnrequests)]
        MESSAGES[(messages)]
    end

    REG --> AAUTH --> USERS
    LOG --> AAUTH --> USERS
    BRW --> APROD --> PRODUCTS
    ATC --> ACART --> CARTS
    CHK --> ACHK --> ORDERS
    CHK --> ACHK --> CARTS
    PAY --> APAY --> ORDERS
    PAY --> APAY --> INVOICES
    VIW --> AORD --> ORDERS
    RET --> ARET --> RETURNS
    MSG --> AMSG --> MESSAGES
```
