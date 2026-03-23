# System Architecture Documentation

## 🏛️ Overall Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                             │
│  (Browser - React 19 + Next.js 16 + Tailwind CSS)           │
│  ├── Pages (App Router)                                      │
│  ├── Components (Radix UI)                                   │
│  ├── Context (State Management)                              │
│  └── Socket.io Client (Real-time)                            │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP/WebSocket
┌────────────────────▼────────────────────────────────────────┐
│                   SERVER LAYER                               │
│  (Node.js + Next.js API Routes + Socket.io)                 │
│  ├── API Routes (/api/*)                                     │
│  ├── Authentication (JWT)                                    │
│  ├── Business Logic                                          │
│  ├── Socket.io Server (Real-time Chat)                       │
│  └── File Upload Handler (Cloudinary)                        │
└────────────────────┬────────────────────────────────────────┘
                     │ Database Queries
┌────────────────────▼────────────────────────────────────────┐
│                  DATABASE LAYER                              │
│  ├── MongoDB (Primary - Cloud)                               │
│  │   ├── Users Collection                                    │
│  │   ├── Products Collection                                 │
│  │   ├── Orders Collection                                   │
│  │   ├── Messages Collection                                 │
│  │   └── ... (other collections)                             │
│  └── MySQL (Optional - Docker)                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Directory Structure & Responsibilities

### `/src/app` - Next.js App Router
```
app/
├── (admin)/                    # Protected admin routes
│   ├── admins/                # Manage admins
│   ├── banners/               # Manage banners
│   ├── messages/              # View messages
│   ├── orders/                # View orders
│   ├── products/              # Manage products
│   ├── promotions/            # Manage promotions
│   ├── settings/              # System settings
│   └── users/                 # Manage users
│
├── admin/                      # Admin pages (alternative)
│   ├── products/create/       # Create product form
│   ├── messages/[id]/         # Message detail
│   └── ... (other admin pages)
│
├── api/                        # API Routes
│   ├── auth/                  # Authentication endpoints
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── products/              # Product endpoints
│   ├── orders/                # Order endpoints
│   ├── cart/                  # Cart endpoints
│   ├── messages/              # Message endpoints
│   ├── categories/            # Category endpoints
│   ├── coupons/               # Coupon endpoints
│   ├── banners/               # Banner endpoints
│   ├── checkout/              # Checkout endpoints
│   └── admin/                 # Admin-only endpoints
│
├── cart/                       # Shopping cart page
├── shop/                       # Product listing page
├── services/                   # Services page
├── my-services/               # User services page
├── my-messages/               # User messages page
├── my-promotions/             # User promotions page
├── orders-history/            # Order history page
├── coupon-history/            # Coupon history page
└── page.jsx                   # Home page
```

### `/src/components` - React Components
```
components/
├── Navbar.jsx                 # Navigation bar
├── HomeClient.jsx             # Home page client component
├── AdminServiceForm.jsx       # Service form for admin
├── ... (other components)
```

### `/src/models` - MongoDB Schemas
```
models/
├── User.js                    # User schema
├── Product.js                 # Product schema
├── Order.js                   # Order schema
├── Message.js                 # Message schema
├── Admin.js                   # Admin schema
├── Category.js                # Category schema
├── Coupon.js                  # Coupon schema
├── CouponUsage.js             # Coupon usage tracking
├── Banner.js                  # Banner schema
├── Promotion.js               # Promotion schema
├── ServiceBooking.js          # Service booking schema
├── Cart.js                    # Cart schema
├── Wishlist.js                # Wishlist schema
├── Address.js                 # Address schema
├── Settings.js                # Settings schema
└── ... (other models)
```

### `/src/lib` - Utilities & Helpers
```
lib/
├── auth.js                    # JWT authentication
│   ├── generateToken()
│   ├── verifyToken()
│   └── hashPassword()
├── db.js                      # Database connection
├── mongodb.js                 # MongoDB setup
├── socket.js                  # Socket.io setup
├── messageStorage.js          # Message persistence
├── apiResponse.js             # API response formatter
└── utils.js                   # General utilities
```

---

## 🔐 Authentication Flow

```
User Input (Email/Password)
        ↓
POST /api/auth/login
        ↓
Verify Credentials (bcryptjs)
        ↓
Generate JWT Token
        ↓
Return Token to Client
        ↓
Store Token (localStorage/cookie)
        ↓
Include Token in API Requests
        ↓
Verify Token (middleware)
        ↓
Grant Access to Protected Routes
```

### JWT Structure
```javascript
Header: { alg: "HS256", typ: "JWT" }
Payload: { userId, email, role, iat, exp }
Signature: HMACSHA256(header.payload, JWT_SECRET)
```

---

## 💬 Real-time Chat System (Socket.io)

### Connection Flow
```
Client connects to server.js
        ↓
Socket.io handshake
        ↓
Client emits 'join-chat' event
        ↓
Server stores connection in userConnections Map
        ↓
Server broadcasts 'user-joined' to room
        ↓
Chat ready for messaging
```

### Message Flow
```
User types message
        ↓
Client emits 'new-message' event
        ↓
Server receives event
        ↓
Server saves to MongoDB (Message model)
        ↓
Server broadcasts 'message-received' to room
        ↓
All clients in room receive message
        ↓
UI updates in real-time
```

### Typing Indicator
```
User starts typing
        ↓
Client emits 'typing' event
        ↓
Server broadcasts to room (except sender)
        ↓
Other users see "User is typing..."
        ↓
User stops typing
        ↓
Client emits 'stop-typing' event
        ↓
Server broadcasts to room
        ↓
"User is typing..." disappears
```

---

## 🛒 E-commerce Flow

### Product Browsing
```
User visits /shop
        ↓
GET /api/products
        ↓
Server queries MongoDB (Product model)
        ↓
Return products with images
        ↓
Display in grid/list
```

### Shopping Cart
```
User clicks "Add to Cart"
        ↓
POST /api/cart (with productId, quantity)
        ↓
Server updates Cart model
        ↓
Cart count updates in Navbar
        ↓
User can view cart at /cart
```

### Checkout Process
```
User clicks "Checkout"
        ↓
POST /api/checkout
        ↓
Validate cart items
        ↓
Calculate total with discounts
        ↓
Generate PromptPay QR code
        ↓
Create Order in MongoDB
        ↓
Clear cart
        ↓
Redirect to order confirmation
```

### Order Management
```
Admin views /admin/orders
        ↓
GET /api/admin/orders
        ↓
Display all orders with status
        ↓
Admin can update order status
        ↓
PUT /api/admin/orders/[id]
        ↓
Send notification to customer
```

---

## 📧 Email System

### Password Reset Flow
```
User clicks "Forgot Password"
        ↓
POST /api/auth/forgot-password
        ↓
Generate reset token
        ↓
Send email with reset link (Nodemailer)
        ↓
User clicks link
        ↓
POST /api/auth/reset-password
        ↓
Verify token
        ↓
Update password
        ↓
Redirect to login
```

---

## 🖼️ File Upload System

### Image Upload Flow
```
User selects image
        ↓
POST /api/upload (multipart/form-data)
        ↓
Upload to Cloudinary
        ↓
Get secure URL
        ↓
Save URL to MongoDB
        ↓
Display image in UI
```

---

## 🔄 Data Models Relationships

```
User
├── has many Orders
├── has many Messages
├── has many Carts
├── has many Wishlists
└── has many Addresses

Product
├── belongs to Category
├── has many Orders (through OrderItems)
├── has many Carts (through CartItems)
└── has many Wishlists

Order
├── belongs to User
├── has many OrderItems
├── has many Products (through OrderItems)
└── has Coupon (optional)

Message
├── belongs to User (sender)
├── belongs to User (receiver)
└── has Attachments (optional)

Admin
├── can manage Users
├── can manage Products
├── can manage Orders
├── can manage Messages
└── can manage Settings

Coupon
├── has many CouponUsages
└── belongs to many Users (through CouponUsage)

ServiceBooking
├── belongs to User
└── has Service details
```

---

## 🔌 API Response Format

### Success Response
```javascript
{
  success: true,
  message: "Operation successful",
  data: { /* actual data */ }
}
```

### Error Response
```javascript
{
  success: false,
  message: "Error description",
  error: "error_code"
}
```

---

## 🔒 Security Measures

1. **JWT Authentication**: Secure token-based auth
2. **Password Hashing**: bcryptjs for password encryption
3. **CORS**: Configured in Socket.io
4. **Environment Variables**: Sensitive data in .env.local
5. **Input Validation**: Server-side validation
6. **Rate Limiting**: (Can be added)
7. **HTTPS**: Required in production

---

## 📊 Database Schema Examples

### User Model
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  name: String,
  phone: String,
  avatar: String (URL),
  role: String (user/admin),
  createdAt: Date,
  updatedAt: Date
}
```

### Product Model
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  price: Number,
  image: String (URL),
  category: ObjectId (ref: Category),
  stock: Number,
  rating: Number,
  reviews: Array,
  createdAt: Date,
  updatedAt: Date
}
```

### Order Model
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  items: Array,
  totalPrice: Number,
  status: String (pending/processing/shipped/delivered),
  paymentMethod: String,
  shippingAddress: Object,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🚀 Performance Optimization

1. **Next.js Image Optimization**: Use next/image
2. **Code Splitting**: Automatic with Next.js
3. **Database Indexing**: Add indexes to frequently queried fields
4. **Caching**: Implement Redis (optional)
5. **CDN**: Use Cloudinary for images
6. **Lazy Loading**: Load components on demand

---

## 📈 Scalability Considerations

1. **Database**: MongoDB Atlas auto-scaling
2. **File Storage**: Cloudinary handles scaling
3. **Real-time**: Socket.io can use Redis adapter for multiple servers
4. **API**: Stateless design allows horizontal scaling
5. **Load Balancing**: Use Nginx or cloud provider's LB

---

**Last Updated**: February 2026
