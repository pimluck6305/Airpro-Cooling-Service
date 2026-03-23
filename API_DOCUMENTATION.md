# API Documentation

## 📋 Base URL
```
http://localhost:3000/api
```

## 🔐 Authentication

All protected endpoints require JWT token in header:
```
Authorization: Bearer <token>
```

---

## 👤 Authentication Endpoints

### Register User
```
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "phone": "0812345678"
}

Response (201):
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response (200):
{
  "success": true,
  "message": "Login successful",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Forgot Password
```
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}

Response (200):
{
  "success": true,
  "message": "Reset link sent to email"
}
```

### Reset Password
```
POST /auth/reset-password
Content-Type: application/json

{
  "token": "reset-token-from-email",
  "newPassword": "newpassword123"
}

Response (200):
{
  "success": true,
  "message": "Password reset successfully"
}
```

### Admin Login
```
POST /auth/admins
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "adminpass123"
}

Response (200):
{
  "success": true,
  "message": "Admin login successful",
  "data": {
    "adminId": "507f1f77bcf86cd799439011",
    "email": "admin@example.com",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

## 🛍️ Product Endpoints

### Get All Products
```
GET /products?page=1&limit=10&category=electronics&search=aircon

Response (200):
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Aircon Unit A",
      "description": "High efficiency aircon",
      "price": 15000,
      "image": "https://cloudinary.com/...",
      "category": "507f1f77bcf86cd799439012",
      "stock": 50,
      "rating": 4.5,
      "reviews": []
    }
  ],
  "total": 100,
  "page": 1,
  "pages": 10
}
```

### Get Single Product
```
GET /products/507f1f77bcf86cd799439011

Response (200):
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Aircon Unit A",
    "description": "High efficiency aircon",
    "price": 15000,
    "image": "https://cloudinary.com/...",
    "category": "507f1f77bcf86cd799439012",
    "stock": 50,
    "rating": 4.5,
    "reviews": [
      {
        "userId": "507f1f77bcf86cd799439013",
        "rating": 5,
        "comment": "Great product!"
      }
    ]
  }
}
```

### Create Product (Admin)
```
POST /products
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data

{
  "name": "New Aircon",
  "description": "Description here",
  "price": 20000,
  "category": "507f1f77bcf86cd799439012",
  "stock": 100,
  "image": <file>
}

Response (201):
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "name": "New Aircon",
    ...
  }
}
```

### Update Product (Admin)
```
PUT /products/507f1f77bcf86cd799439011
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 18000,
  "stock": 75
}

Response (200):
{
  "success": true,
  "message": "Product updated successfully",
  "data": { ... }
}
```

### Delete Product (Admin)
```
DELETE /products/507f1f77bcf86cd799439011
Authorization: Bearer <admin-token>

Response (200):
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

## 🛒 Cart Endpoints

### Get Cart
```
GET /cart
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439015",
    "userId": "507f1f77bcf86cd799439011",
    "items": [
      {
        "productId": "507f1f77bcf86cd799439014",
        "quantity": 2,
        "price": 15000
      }
    ],
    "total": 30000
  }
}
```

### Add to Cart
```
POST /cart
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "507f1f77bcf86cd799439014",
  "quantity": 2
}

Response (201):
{
  "success": true,
  "message": "Item added to cart",
  "data": { ... }
}
```

### Update Cart Item
```
PUT /cart/507f1f77bcf86cd799439014
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 5
}

Response (200):
{
  "success": true,
  "message": "Cart updated",
  "data": { ... }
}
```

### Remove from Cart
```
DELETE /cart/507f1f77bcf86cd799439014
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Item removed from cart"
}
```

---

## 📦 Order Endpoints

### Get User Orders
```
GET /orders?status=pending
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439016",
      "userId": "507f1f77bcf86cd799439011",
      "items": [ ... ],
      "totalPrice": 30000,
      "status": "pending",
      "paymentMethod": "promptpay",
      "shippingAddress": { ... },
      "createdAt": "2026-02-27T10:00:00Z"
    }
  ]
}
```

### Create Order
```
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "productId": "507f1f77bcf86cd799439014",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "Bangkok",
    "postalCode": "10110",
    "country": "Thailand"
  },
  "paymentMethod": "promptpay"
}

Response (201):
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439016",
    "totalPrice": 30000,
    "qrCode": "data:image/png;base64,..."
  }
}
```

### Get All Orders (Admin)
```
GET /admin/orders?status=pending&page=1
Authorization: Bearer <admin-token>

Response (200):
{
  "success": true,
  "data": [ ... ],
  "total": 50,
  "page": 1
}
```

### Update Order Status (Admin)
```
PUT /admin/orders/507f1f77bcf86cd799439016
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "shipped"
}

Response (200):
{
  "success": true,
  "message": "Order status updated",
  "data": { ... }
}
```

---

## 💬 Message Endpoints

### Get Messages
```
GET /messages?conversationId=507f1f77bcf86cd799439017
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439018",
      "senderId": "507f1f77bcf86cd799439011",
      "receiverId": "507f1f77bcf86cd799439012",
      "content": "Hello!",
      "timestamp": "2026-02-27T10:00:00Z",
      "read": false
    }
  ]
}
```

### Send Message
```
POST /messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "receiverId": "507f1f77bcf86cd799439012",
  "content": "Hello, how are you?"
}

Response (201):
{
  "success": true,
  "message": "Message sent",
  "data": {
    "_id": "507f1f77bcf86cd799439018",
    "senderId": "507f1f77bcf86cd799439011",
    "receiverId": "507f1f77bcf86cd799439012",
    "content": "Hello, how are you?",
    "timestamp": "2026-02-27T10:00:00Z"
  }
}
```

### Get All Messages (Admin)
```
GET /admin/messages?page=1&limit=20
Authorization: Bearer <admin-token>

Response (200):
{
  "success": true,
  "data": [ ... ],
  "total": 500,
  "page": 1
}
```

---

## 🏷️ Category Endpoints

### Get All Categories
```
GET /categories

Response (200):
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Air Conditioners",
      "description": "AC units",
      "image": "https://cloudinary.com/..."
    }
  ]
}
```

### Create Category (Admin)
```
POST /categories
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "New Category",
  "description": "Description"
}

Response (201):
{
  "success": true,
  "data": { ... }
}
```

---

## 🎟️ Coupon Endpoints

### Get Coupons
```
GET /coupons?active=true

Response (200):
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439019",
      "code": "SAVE20",
      "discount": 20,
      "discountType": "percentage",
      "expiryDate": "2026-12-31",
      "active": true
    }
  ]
}
```

### Validate Coupon
```
POST /coupons/validate
Content-Type: application/json

{
  "code": "SAVE20",
  "cartTotal": 30000
}

Response (200):
{
  "success": true,
  "data": {
    "valid": true,
    "discount": 6000,
    "finalTotal": 24000
  }
}
```

---

## 🎨 Banner Endpoints

### Get Banners
```
GET /banners?active=true

Response (200):
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439020",
      "title": "Summer Sale",
      "image": "https://cloudinary.com/...",
      "link": "/shop?sale=summer",
      "active": true
    }
  ]
}
```

### Create Banner (Admin)
```
POST /banners
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data

{
  "title": "New Banner",
  "link": "/shop",
  "image": <file>
}

Response (201):
{
  "success": true,
  "data": { ... }
}
```

---

## 📞 Contact Endpoint

### Send Contact Message
```
POST /contact
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Inquiry",
  "message": "I have a question..."
}

Response (200):
{
  "success": true,
  "message": "Message sent successfully"
}
```

---

## 🔄 Socket.io Events

### Client → Server
```javascript
// Join chat room
socket.emit('join-chat', {
  messageId: '507f1f77bcf86cd799439021',
  userId: '507f1f77bcf86cd799439011'
});

// Send message
socket.emit('new-message', {
  content: 'Hello!',
  senderId: '507f1f77bcf86cd799439011',
  receiverId: '507f1f77bcf86cd799439012'
});

// Typing indicator
socket.emit('typing', {
  userId: '507f1f77bcf86cd799439011',
  userName: 'John'
});

// Stop typing
socket.emit('stop-typing', {
  userId: '507f1f77bcf86cd799439011'
});
```

### Server → Client
```javascript
// User joined
socket.on('user-joined', (data) => {
  console.log(data.userId, 'joined');
});

// Message received
socket.on('message-received', (data) => {
  console.log(data.content);
});

// User typing
socket.on('user-typing', (data) => {
  console.log(data.userName, 'is typing...');
});

// User stopped typing
socket.on('user-stop-typing', (data) => {
  console.log(data.userId, 'stopped typing');
});

// User left
socket.on('user-left', (data) => {
  console.log(data.userId, 'left');
});
```

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Invalid input",
  "error": "INVALID_INPUT"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Unauthorized",
  "error": "UNAUTHORIZED"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied",
  "error": "FORBIDDEN"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found",
  "error": "NOT_FOUND"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "SERVER_ERROR"
}
```

---

## 🧪 Testing with cURL

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "phone": "0812345678"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Products
```bash
curl http://localhost:3000/api/products
```

### Add to Cart (with token)
```bash
curl -X POST http://localhost:3000/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "507f1f77bcf86cd799439014",
    "quantity": 2
  }'
```

---

**Last Updated**: February 2026
