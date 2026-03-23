# Aircon Shop - E-commerce Platform

A full-stack e-commerce platform built with Next.js, React, Node.js, and MongoDB with real-time chat using Socket.io.

## 🚀 Quick Start

### For macOS/Linux
```bash
git clone <repository-url>
cd aircon-shop
npm install
npm run dev
# Open http://localhost:3000
```

### For Windows
```bash
git clone <repository-url>
cd aircon-shop
npm install
npm run dev
# Open http://localhost:3000
# See WINDOWS_SETUP.md if you get errors
```

---

## 📚 Documentation

### Getting Started
- **[QUICK_START.md](./QUICK_START.md)** - 5-minute setup guide
- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Complete installation & configuration
- **[WINDOWS_SETUP.md](./WINDOWS_SETUP.md)** - Windows-specific setup & troubleshooting

### System & Architecture
- **[SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)** - System design & data flow
- **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** - All API endpoints

### Chat System
- **[CHAT_SETUP_GUIDE.md](./CHAT_SETUP_GUIDE.md)** - Socket.io configuration
- **[CHAT_QUICK_SETUP.md](./CHAT_QUICK_SETUP.md)** - Quick chat reference
- **[CHAT_TROUBLESHOOTING.md](./CHAT_TROUBLESHOOTING.md)** - Chat system issues

### Development & Deployment
- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - Development best practices
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Production deployment

### Troubleshooting
- **[TROUBLESHOOTING_WINDOWS.md](./TROUBLESHOOTING_WINDOWS.md)** - Windows error fixes
- **[WINDOWS_QUICK_FIX.md](./WINDOWS_QUICK_FIX.md)** - Quick Windows fixes

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 16.1.4 + React 19.2.3 + Tailwind CSS
- **Backend**: Node.js + Next.js API Routes
- **Database**: MongoDB (Cloud)
- **Real-time**: Socket.io
- **UI**: Radix UI Components
- **Authentication**: JWT + bcryptjs
- **File Upload**: Cloudinary
- **Payment**: PromptPay QR Code

---

## ✨ Features

### E-commerce
- Product catalog with categories
- Shopping cart & checkout
- Order management
- Payment with PromptPay QR code

### User Management
- User registration & login
- Profile management
- Order history
- Wishlist

### Admin Panel
- Manage products, categories, orders
- User management
- Promotions & coupons
- System settings

### Real-time Chat
- Socket.io messaging
- Typing indicators
- Message history
- Multi-user support

### Services
- Service booking system
- Service management

---

## 🚀 Running the Project

### Development
```bash
npm run dev
# Server: http://localhost:3000
# Hot reload enabled
```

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

## ⚙️ Configuration

### Environment Variables
Create `.env.local`:

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aircon-shop

# API URLs
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# JWT Secret
JWT_SECRET=your-secret-key-here

# Optional
USE_MOCK_DATA=false
```

### For Network Access (Other Machines)
```env
# Replace with your server IP
NEXT_PUBLIC_API_URL=http://192.168.1.100:3000
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000
```

---

## 📁 Project Structure

```
aircon-shop/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (admin)/           # Protected admin routes
│   │   ├── admin/             # Admin pages
│   │   ├── api/               # API routes
│   │   └── ...                # User pages
│   ├── components/            # React components
│   ├── models/                # MongoDB schemas
│   ├── lib/                   # Utilities & helpers
│   └── context/               # React Context
├── public/                    # Static files
├── server.js                  # Socket.io server
├── package.json              # Dependencies
├── next.config.mjs           # Next.js config
└── .env.local                # Environment variables
```

---

## 🔌 Key API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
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

## 💬 Socket.io Events

### Client → Server
- `join-chat` - Join chat room
- `new-message` - Send message
- `typing` - User typing
- `stop-typing` - Stop typing

### Server → Client
- `user-joined` - User joined
- `message-received` - New message
- `user-typing` - User typing
- `user-stop-typing` - Stop typing
- `user-left` - User left

---

## 🐛 Troubleshooting

### Windows Users
See [WINDOWS_SETUP.md](./WINDOWS_SETUP.md) for Windows-specific issues

### Port Already in Use
```bash
# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### MongoDB Connection Error
- Check `MONGODB_URI` in `.env.local`
- Verify IP whitelist in MongoDB Atlas
- Ensure internet connection

### Socket.io Connection Failed
- Check `NEXT_PUBLIC_APP_URL` in `.env.local`
- Verify server is running
- Check browser console for errors

---

## 📖 Documentation Files

| File | Purpose |
|------|---------|
| QUICK_START.md | 5-minute setup |
| SETUP_GUIDE.md | Complete setup |
| SYSTEM_ARCHITECTURE.md | System design |
| API_DOCUMENTATION.md | API reference |
| CHAT_SETUP_GUIDE.md | Chat configuration |
| DEVELOPER_GUIDE.md | Development guide |
| DEPLOYMENT_GUIDE.md | Production deployment |
| WINDOWS_SETUP.md | Windows setup |
| TROUBLESHOOTING_WINDOWS.md | Windows troubleshooting |

---

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect to Vercel
3. Set environment variables
4. Deploy

### Other Platforms
- Heroku
- Railway
- Render
- AWS EC2

---

## 📝 Development Tips

### Adding New Features
1. Create API route in `src/app/api/`
2. Create MongoDB model in `src/models/`
3. Create React component in `src/components/`
4. Create page in `src/app/`

### Database Queries
```javascript
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';

await connectDB();
const user = await User.findById(id);
```

### Authentication
```javascript
import { verifyToken } from '@/lib/auth';

const token = req.headers.authorization?.split(' ')[1];
const decoded = verifyToken(token);
```

---

## 🔐 Security

- JWT authentication
- Password hashing with bcryptjs
- CORS configuration
- Environment variables for secrets
- Input validation
- HTTPS in production

---

## 📞 Support

For issues:
1. Check relevant documentation file
2. Review browser console (F12)
3. Check server logs
4. See troubleshooting guides

---

## 📄 License

This project is private and proprietary.

---

**Last Updated**: February 2026

