# ⚡ Quick Reference Card

## 🚀 Quick Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

---

## 🔧 Environment Variables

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

---

## 🌐 URLs

```
Local:        http://localhost:3000
Network:      http://192.168.1.100:3000  (replace with your IP)
Admin:        http://localhost:3000/admin
Chat:         http://localhost:3000/my-messages
Shop:         http://localhost:3000/shop
```

---

## 📁 Key Directories

```
src/
├── app/              # Pages & API routes
├── components/       # React components
├── models/          # MongoDB schemas
├── lib/             # Utilities
└── context/         # React Context

public/
└── uploads/         # User uploads
```

---

## 🔌 API Endpoints

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
```

### Products
```
GET    /api/products
POST   /api/products
PUT    /api/products/[id]
DELETE /api/products/[id]
```

### Orders
```
GET    /api/orders
POST   /api/orders
GET    /api/admin/orders
```

### Messages
```
GET    /api/messages
POST   /api/messages
GET    /api/admin/messages
```

### Cart
```
GET    /api/cart
POST   /api/cart
DELETE /api/cart/[id]
```

---

## 💬 Socket.io Events

### Client → Server
```javascript
socket.emit('join-chat', { messageId, userId })
socket.emit('new-message', { content, senderId, receiverId })
socket.emit('typing', { userId, userName })
socket.emit('stop-typing', { userId })
```

### Server → Client
```javascript
socket.on('user-joined', (data) => {})
socket.on('message-received', (data) => {})
socket.on('user-typing', (data) => {})
socket.on('user-stop-typing', (data) => {})
socket.on('user-left', (data) => {})
```

---

## 🐛 Common Issues & Fixes

### Turbopack Error (Windows)
```bash
rmdir /s /q .next
npm run dev
```

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### npm install Fails
```bash
npm install --legacy-peer-deps
```

### MongoDB Connection Error
- Check MONGODB_URI in .env.local
- Verify IP whitelist in MongoDB Atlas
- Ensure internet connection

### Socket.io Connection Failed
- Check NEXT_PUBLIC_APP_URL in .env.local
- Verify server is running
- Check browser console (F12)

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| START_HERE.md | Quick navigation |
| README.md | Project overview |
| QUICK_START.md | 5-minute setup |
| SETUP_GUIDE.md | Complete setup |
| SYSTEM_ARCHITECTURE.md | System design |
| API_DOCUMENTATION.md | API reference |
| DEVELOPER_GUIDE.md | Development |
| DEPLOYMENT_GUIDE.md | Production |
| CHAT_SETUP_GUIDE.md | Chat setup |
| WINDOWS_SETUP.md | Windows setup |
| DOCUMENTATION_INDEX.md | Find anything |

---

## 🎯 Common Tasks

### Find Your IP
```bash
# Windows
ipconfig

# Mac/Linux
ifconfig
```

### Check Node Version
```bash
node --version  # Should be v18+
npm --version   # Should be v9+
```

### Clear npm Cache
```bash
npm cache clean --force
```

### Kill Process on Port
```bash
# Windows
taskkill /PID <PID> /F

# Mac/Linux
kill -9 <PID>
```

### View Environment Variables
```bash
# Windows
set

# Mac/Linux
env
```

---

## 🔐 Security Checklist

- [ ] Change JWT_SECRET in production
- [ ] Use HTTPS in production
- [ ] Whitelist MongoDB IP
- [ ] Enable CORS properly
- [ ] Validate user input
- [ ] Hash passwords
- [ ] Use environment variables
- [ ] Enable rate limiting

---

## 📊 Tech Stack

- **Frontend**: Next.js 16 + React 19 + Tailwind
- **Backend**: Node.js + Next.js API Routes
- **Database**: MongoDB
- **Real-time**: Socket.io
- **Auth**: JWT + bcryptjs
- **UI**: Radix UI
- **Upload**: Cloudinary

---

## 🚀 Deployment Checklist

- [ ] Build passes: `npm run build`
- [ ] No console errors
- [ ] Environment variables set
- [ ] Database connected
- [ ] HTTPS enabled
- [ ] CORS configured
- [ ] Rate limiting enabled
- [ ] Monitoring set up

---

## 💡 Pro Tips

1. Use browser DevTools (F12) to debug
2. Check server logs for errors
3. Use MongoDB Atlas UI to view data
4. Test Socket.io in browser console
5. Use Postman to test API endpoints
6. Keep documentation bookmarked
7. Read error messages carefully
8. Check firewall for port issues

---

## 🆘 Need Help?

1. Check **DOCUMENTATION_INDEX.md** to find relevant guide
2. Search documentation for your issue
3. Check browser console (F12)
4. Check server logs
5. Read troubleshooting section in relevant guide

---

## 📞 Quick Links

- Next.js Docs: https://nextjs.org/docs
- MongoDB Docs: https://docs.mongodb.com
- Socket.io Docs: https://socket.io/docs/
- Node.js Docs: https://nodejs.org/docs/

---

**Last Updated**: February 2026

