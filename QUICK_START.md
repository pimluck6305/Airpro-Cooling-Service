# Quick Start Guide

## ⚡ 5-Minute Setup

### 1. Clone & Install
```bash
git clone <repository-url>
cd aircon-shop
npm install
```

### 2. Setup Environment
```bash
# Copy and edit .env.local
cp .env.local .env.local.example

# Add your MongoDB URI
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aircon-shop
JWT_SECRET=your-secret-key-here
```

### 3. Run Development Server
```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## 🎯 Common Tasks

### Add a New Product
1. Go to Admin Panel: http://localhost:3000/admin
2. Navigate to Products → Create
3. Fill in product details
4. Upload image
5. Click Save

### Create a New User
1. Go to http://localhost:3000
2. Click Register
3. Enter email and password
4. Verify email (if configured)

### View Orders
**As Admin:**
- Go to http://localhost:3000/admin/orders

**As User:**
- Go to http://localhost:3000/orders-history

### Send Message
1. Go to http://localhost:3000/my-messages
2. Click "New Message"
3. Select recipient
4. Type message
5. Send (real-time via Socket.io)

---

## 🔧 Useful Commands

```bash
# Development
npm run dev              # Start dev server

# Production
npm run build            # Build for production
npm start                # Start production server

# Linting
npm run lint             # Check code quality

# Database
npm run migrate          # Run migrations (if available)

# Docker (Optional)
docker-compose up -d    # Start MySQL + phpMyAdmin
docker-compose down     # Stop services
```

---

## 📍 Key URLs

| Page | URL | Access |
|------|-----|--------|
| Home | http://localhost:3000 | Public |
| Shop | http://localhost:3000/shop | Public |
| Services | http://localhost:3000/services | Public |
| Cart | http://localhost:3000/cart | Logged In |
| My Messages | http://localhost:3000/my-messages | Logged In |
| My Orders | http://localhost:3000/orders-history | Logged In |
| Admin Dashboard | http://localhost:3000/admin | Admin Only |
| Admin Products | http://localhost:3000/admin/products | Admin Only |
| Admin Orders | http://localhost:3000/admin/orders | Admin Only |
| Admin Users | http://localhost:3000/admin/users | Admin Only |
| phpMyAdmin | http://localhost:8080 | Local Only |

---

## 🔑 Default Credentials

**Admin Account** (Create via registration):
- Email: admin@example.com
- Password: (set during registration)

**MySQL** (if using Docker):
- Host: localhost:3306
- User: root
- Password: myrootpassword
- Database: aircon_shop

**phpMyAdmin**:
- URL: http://localhost:8080
- User: root
- Password: myrootpassword

---

## ❌ Troubleshooting

### Port 3000 in use?
```bash
lsof -ti:3000 | xargs kill -9
npm run dev
```

### MongoDB connection error?
- Check `.env.local` has correct URI
- Verify IP whitelist in MongoDB Atlas
- Check internet connection

### Dependencies issue?
```bash
rm -rf node_modules package-lock.json
npm install
```

### Socket.io not connecting?
- Check `NEXT_PUBLIC_APP_URL` in `.env.local`
- Ensure server is running
- Check browser console for errors

---

## 📚 Next Steps

1. Read [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed setup
2. Read [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) for system design
3. Read [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API details
4. Check `/src/models` for database schemas
5. Check `/src/app/api` for API endpoints

---

## 💡 Tips

- Use `USE_MOCK_DATA=true` in `.env.local` for testing without database
- Check browser DevTools Console for client-side errors
- Check terminal for server-side errors
- Use MongoDB Atlas UI to view/manage data
- Use Cloudinary dashboard to manage uploaded images

---

**Ready to code!** 🚀
