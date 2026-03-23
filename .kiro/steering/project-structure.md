---
inclusion: manual
---

# 📋 Airpro Shop - Project Structure Guide

## 🎯 Overview

โปรเจกต์นี้ใช้ Next.js 16 กับ MongoDB โดยแยกส่วน Admin, User Frontend, และ Backend API ให้ชัดเจน

## 📁 Folder Organization

### 1. Admin Dashboard: `src/app/(admin)/`
- **Purpose**: จัดการระบบ Admin
- **Auth**: ✅ Required (Admin only)
- **Layout**: `src/app/(admin)/layout.jsx`
- **Pages**:
  - `/admin` - Dashboard หลัก
  - `/admin/admins` - จัดการ Admin
  - `/admin/users` - จัดการ User
  - `/admin/products` - จัดการ Product
  - `/admin/orders` - จัดการ Order
  - `/admin/banners` - จัดการ Banner
  - `/admin/promotions` - จัดการ Promotion
  - `/admin/messages` - ข้อความจาก User
  - `/admin/settings` - ตั้งค่าระบบ

### 2. User Frontend: `src/app/(user)/`
- **Purpose**: หน้าเว็บสำหรับ User ทั่วไป
- **Auth**: ✅ Required (User login)
- **Layout**: `src/app/(user)/layout.jsx`
- **Pages**:
  - `/` - Home page
  - `/products` - รายการสินค้า
  - `/product/[id]` - รายละเอียดสินค้า
  - `/cart` - ตะกร้าสินค้า
  - `/checkout` - ชำระเงิน
  - `/dashboard` - Dashboard User
  - `/profile` - โปรไฟล์
  - `/orders-history` - ประวัติการสั่งซื้อ
  - `/messages` - ข้อความ
  - `/wishlist` - รายการโปรด
  - `/coupons` - โปรโมชั่น
  - `/contact` - ติดต่อเรา
  - `/services` - บริการ

### 3. Authentication: `src/app/(user)/auth/`
- **Purpose**: หน้า Login, Register, Reset Password
- **Auth**: ❌ Public (ไม่ต้อง login)
- **Layout**: `src/app/(user)/auth/layout.jsx`
- **Pages**:
  - `/auth/login` - เข้าสู่ระบบ
  - `/auth/register` - สมัครสมาชิก
  - `/auth/forgot-password` - ลืมรหัสผ่าน
  - `/auth/reset-password` - รีเซ็ตรหัสผ่าน

### 4. Backend API: `src/app/api/`
- **Purpose**: API endpoints สำหรับ Frontend
- **Auth**: ✅ Varies (บางอันต้อง login)
- **Structure**: Feature-based

#### Admin API: `src/app/api/admin/`
```
POST   /api/admin/messages    - Get admin messages
GET    /api/admin/orders      - Get admin orders
POST   /api/admin/settings    - Update settings
```

#### Auth API: `src/app/api/auth/`
```
POST   /api/auth/login              - User login
POST   /api/auth/register           - User register
POST   /api/auth/admins             - Admin login
POST   /api/auth/forgot-password    - Forgot password
POST   /api/auth/reset-password     - Reset password
GET    /api/auth/users              - Get current user
```

#### User API: `src/app/api/user/`
```
GET    /api/user/profile            - Get profile
POST   /api/user/profile            - Update profile
GET    /api/user/addresses          - Get addresses
POST   /api/user/address            - Add address
GET    /api/user/orders             - Get orders
GET    /api/user/messages           - Get messages
GET    /api/user/coupons            - Get coupons
POST   /api/user/upload-avatar      - Upload avatar
```

#### Product API: `src/app/api/products/`
```
GET    /api/products                - Get all products
GET    /api/products/[id]           - Get product detail
POST   /api/products                - Create (Admin)
PUT    /api/products/[id]           - Update (Admin)
DELETE /api/products/[id]           - Delete (Admin)
```

#### Order API: `src/app/api/orders/`
```
GET    /api/orders                  - Get all orders (Admin)
GET    /api/orders/[id]             - Get order detail
POST   /api/orders                  - Create order
PUT    /api/orders/[id]             - Update order
```

#### Other APIs
- `src/app/api/cart/` - Cart management
- `src/app/api/checkout/` - Checkout process
- `src/app/api/payment/` - Payment confirmation
- `src/app/api/banners/` - Banner management
- `src/app/api/coupons/` - Coupon management
- `src/app/api/promotions/` - Promotion management
- `src/app/api/messages/` - Message management
- `src/app/api/wishlist/` - Wishlist management
- `src/app/api/contact/` - Contact form
- `src/app/api/setup/` - Initial setup

## 🔐 Authentication & Authorization

### Admin Routes
- Protected by `src/app/(admin)/layout.jsx`
- Requires admin token in cookies
- Redirects to login if not authenticated

### User Routes
- Protected by `src/app/(user)/layout.jsx`
- Requires user token in cookies
- Redirects to login if not authenticated

### Public Routes
- Auth pages: `/(user)/auth/*`
- Home page: `/`
- Product listing: `/products`
- Product detail: `/product/[id]`

## 📦 Other Directories

### `src/components/`
- Shared React components
- Example: `AdminLayout.jsx`

### `src/hooks/`
- Custom React hooks
- Reusable logic

### `src/lib/`
- Utility functions
- Helpers
- Example: `auth.js` - Authentication utilities

### `src/models/`
- MongoDB models
- Database schemas
- Example: `User.js`, `Product.js`, `Order.js`, `Promotion.js`

### `src/services/`
- API service functions
- Data fetching logic

## 🚀 Development Guidelines

### Adding a New Admin Page
1. Create folder in `src/app/(admin)/[feature]/`
2. Add `page.jsx` file
3. Use `AdminLayout` component
4. Create API route in `src/app/api/admin/[feature]/`

### Adding a New User Page
1. Create folder in `src/app/(user)/[feature]/`
2. Add `page.jsx` file
3. Page will be protected by `(user)/layout.jsx`
4. Create API route in `src/app/api/user/[feature]/`

### Adding a New API Endpoint
1. Create folder in `src/app/api/[feature]/`
2. Add `route.js` file
3. Export `GET`, `POST`, `PUT`, `DELETE` functions
4. Add authentication check if needed

### Database Model
1. Create file in `src/models/[Model].js`
2. Define MongoDB schema
3. Export model

## 📝 File Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Pages | `page.jsx` | `src/app/(user)/products/page.jsx` |
| Layouts | `layout.jsx` | `src/app/(user)/layout.jsx` |
| API Routes | `route.js` | `src/app/api/products/route.js` |
| Components | `PascalCase.jsx` | `AdminLayout.jsx` |
| Hooks | `useCamelCase.js` | `useAuth.js` |
| Models | `PascalCase.js` | `Product.js` |
| Utils | `camelCase.js` | `auth.js` |

## 🔗 Route Groups

Next.js Route Groups (folders with parentheses) allow:
- Organizing routes without affecting URL
- Creating separate layouts
- Grouping related pages

Example:
- `(admin)` → Routes: `/admin/*` (not `/(admin)/*`)
- `(user)` → Routes: `/*` (not `/(user)/*`)

## 🎨 Styling

- Global styles: `src/app/globals.css`
- Tailwind CSS configured
- Component-level CSS: Inline or CSS modules

## 🔄 Common Workflows

### User Login Flow
1. User visits `/auth/login`
2. Submits credentials to `POST /api/auth/login`
3. API returns token (stored in cookies)
4. User redirected to `/dashboard`
5. `(user)/layout.jsx` verifies token

### Admin Login Flow
1. Admin visits `/admin`
2. Redirected to `/auth/login` if not authenticated
3. Submits credentials to `POST /api/auth/admins`
4. API returns admin token
5. Admin redirected to `/admin`

### Product Management (Admin)
1. Admin visits `/admin/products`
2. Fetches products from `GET /api/products`
3. Can create/edit/delete via API
4. Changes reflected in real-time

## ⚠️ Important Notes

- Always check authentication in layouts
- API routes should validate user permissions
- Use environment variables for sensitive data
- Database models should have proper validation
- Error handling should be consistent
- Follow existing code patterns

## 📚 Related Files

- `PROJECT_STRUCTURE.md` - Detailed structure overview
- `package.json` - Dependencies
- `next.config.mjs` - Next.js configuration
- `.env.local` - Environment variables
