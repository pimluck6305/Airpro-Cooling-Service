# Aircon Shop - Setup & Installation Guide

## 📋 Table of Contents
1. [System Architecture](#system-architecture)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Configuration](#configuration)
5. [Running the Project](#running-the-project)
6. [Database Setup](#database-setup)
7. [Troubleshooting](#troubleshooting)

**⚠️ Windows Users**: See [WINDOWS_SETUP.md](./WINDOWS_SETUP.md) for Windows-specific setup and troubleshooting

---

## 🏗️ System Architecture

### Technology Stack
- **Frontend**: Next.js 16.1.4 + React 19.2.3
- **Backend**: Node.js with Next.js API Routes
- **Database**: MongoDB (Cloud) + MySQL (Optional)
- **Real-time Communication**: Socket.io
- **UI Components**: Radix UI + Tailwind CSS
- **Authentication**: JWT + bcryptjs
- **File Upload**: Cloudinary
- **Email**: Nodemailer
- **Payment**: PromptPay QR Code

### Project Structure
```
aircon-shop/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (admin)/           # Admin routes (protected)
│   │   ├── admin/             # Admin pages
│   │   ├── api/               # API routes
│   │   ├── my-*/              # User pages
│   │   └── page.jsx           # Home page
│   ├── components/            # React components
│   ├── context/               # React Context
│   ├── hooks/                 # Custom hooks
│   ├── lib/                   # Utilities & helpers
│   │   ├── auth.js           # JWT authentication
│   │   ├── db.js             # Database connection
│   │   ├── mongodb.js        # MongoDB setup
│   │   ├── socket.js         # Socket.io setup
│   │   └── utils.js          # Helper functions
│   ├── models/                # MongoDB schemas
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── Message.js
│   │   ├── Admin.js
│   │   └── ... (other models)
│   └── scripts/               # Utility scripts
├── public/                    # Static files & uploads
├── docker-compose.yml         # Docker services
├── server.js                  # Custom Node server (Socket.io)
├── package.json              # Dependencies
├── .env.local                # Environment variables
└── next.config.mjs           # Next.js config

### Core Features
1. **E-commerce**: Products, Cart, Orders, Checkout
2. **User Management**: Registration, Login, Profile
3. **Admin Panel**: Manage products, orders, users, promotions
4. **Real-time Chat**: Socket.io messaging system
5. **Services**: Service booking system
6. **Promotions**: Coupons, banners, promotions
7. **Payment**: PromptPay QR code generation
```

---

## 📦 Prerequisites

### Required Software
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher (or yarn/pnpm)
- **Git**: For version control
- **Docker** (Optional): For MySQL + phpMyAdmin

### Required Accounts
- **MongoDB Atlas**: Cloud database (free tier available)
  - Sign up at: https://www.mongodb.com/cloud/atlas
- **Cloudinary** (Optional): For image uploads
  - Sign up at: https://cloudinary.com/

### System Requirements
- **RAM**: Minimum 2GB
- **Disk Space**: Minimum 1GB
- **OS**: Windows, macOS, or Linux

---

## 🚀 Installation

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd aircon-shop
```

### Step 2: Install Dependencies
```bash
npm install
# or
yarn install
# or
pnpm install
```

### Step 3: Verify Installation
```bash
npm list
```

---

## ⚙️ Configuration

### Step 1: Create Environment Variables
Copy `.env.local` and update with your values:

```bash
# Database
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority

# API URLs
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# JWT Secret (Change this in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Mock Data (true for development without real database)
USE_MOCK_DATA=false

# Optional: Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Optional: Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Step 2: MongoDB Setup
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster
4. Get connection string
5. Add your IP to whitelist
6. Update `MONGODB_URI` in `.env.local`

### Step 3: (Optional) Docker Setup for MySQL
```bash
docker-compose up -d
```
This will start:
- MySQL on port 3306
- phpMyAdmin on http://localhost:8080

---

## 🏃 Running the Project

### Development Mode
```bash
npm run dev
```
- Server runs on: http://localhost:3000
- Hot reload enabled
- Socket.io real-time features active

### Production Build
```bash
npm run build
npm start
```

### Linting
```bash
npm run lint
```

---

## 🗄️ Database Setup

### MongoDB Collections (Auto-created)
The application automatically creates these collections:
- `users` - User accounts
- `products` - Product catalog
- `orders` - Customer orders
- `messages` - Chat messages
- `admins` - Admin accounts
- `categories` - Product categories
- `coupons` - Discount coupons
- `banners` - Promotional banners
- `promotions` - Promotions
- `servicebookings` - Service bookings
- `carts` - Shopping carts
- `wishlists` - User wishlists
- `addresses` - Delivery addresses
- `settings` - System settings

### Initial Data
Run migration script (if available):
```bash
npm run migrate
# or
node src/scripts/migrate.js
```

---

## 🔑 Key API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product (admin)
- `PUT /api/products/[id]` - Update product (admin)
- `DELETE /api/products/[id]` - Delete product (admin)

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create order
- `GET /api/admin/orders` - Get all orders (admin)

### Messages
- `GET /api/messages` - Get messages
- `POST /api/messages` - Send message
- `GET /api/admin/messages` - Get all messages (admin)

### Cart
- `GET /api/cart` - Get cart items
- `POST /api/cart` - Add to cart
- `DELETE /api/cart/[id]` - Remove from cart

---

## 🔌 Socket.io Events

### Client Events
- `join-chat` - Join a chat room
- `new-message` - Send new message
- `typing` - User is typing
- `stop-typing` - User stopped typing

### Server Events
- `user-joined` - User joined chat
- `message-received` - New message received
- `user-typing` - User is typing
- `user-stop-typing` - User stopped typing
- `user-left` - User left chat

---

## 🐛 Troubleshooting

### Issue: MongoDB Connection Error
**Solution:**
- Check MongoDB URI in `.env.local`
- Verify IP whitelist in MongoDB Atlas
- Ensure internet connection
- Check credentials

### Issue: Port 3000 Already in Use
**Solution:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
# or specify different port
PORT=3001 npm run dev
```

### Issue: Dependencies Not Installing
**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: Socket.io Connection Failed
**Solution:**
- Check `NEXT_PUBLIC_APP_URL` in `.env.local`
- Ensure server is running
- Check browser console for errors
- Verify CORS settings in `server.js`

### Issue: Image Upload Not Working
**Solution:**
- Add Cloudinary credentials to `.env.local`
- Verify Cloudinary account is active
- Check file size limits

---

## 📝 Development Tips

### Adding New Features
1. Create API route in `src/app/api/`
2. Create MongoDB model in `src/models/`
3. Create React component in `src/components/`
4. Create page in `src/app/`

### Database Queries
```javascript
// Import model
import User from '@/models/User';

// Connect to DB
import { connectDB } from '@/lib/mongodb';
await connectDB();

// Query
const user = await User.findById(id);
```

### Authentication
```javascript
// Check if user is authenticated
import { verifyToken } from '@/lib/auth';
const token = req.headers.authorization?.split(' ')[1];
const decoded = verifyToken(token);
```

### Real-time Updates
```javascript
// Emit event to all clients
io.emit('event-name', data);

// Emit to specific room
io.to(roomId).emit('event-name', data);
```

---

## 🚀 Deployment

### Vercel (Recommended for Next.js)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables
4. Deploy

### Other Platforms
- Heroku
- Railway
- Render
- AWS EC2

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section
2. Review API documentation
3. Check browser console for errors
4. Check server logs

---

## 📄 License

This project is private and proprietary.

---

**Last Updated**: February 2026
