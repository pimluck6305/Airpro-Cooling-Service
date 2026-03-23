# Chat System - Quick Setup (5 Minutes)

## ⚡ Super Quick Setup

### Step 1: Clone & Install (2 min)
```bash
git clone <repository-url>
cd aircon-shop
npm install
```

### Step 2: Setup Environment (1 min)
```bash
# Edit .env.local
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aircon-shop
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
JWT_SECRET=your-secret-key
```

### Step 3: Run Server (1 min)
```bash
npm run dev
```

### Step 4: Test Chat (1 min)
Open browser: http://localhost:3000/my-messages

---

## 🌐 Setup for Different Machines

### Same Computer (Localhost)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
✅ Just run `npm run dev`

### Different Computer on Network
```bash
# 1. Find server IP
ifconfig | grep "inet " | grep -v 127.0.0.1
# Output: 192.168.1.100

# 2. Update .env.local
NEXT_PUBLIC_API_URL=http://192.168.1.100:3000
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000

# 3. Run server
npm run dev

# 4. From other computer, open
http://192.168.1.100:3000/my-messages
```

### Production Server
```env
NEXT_PUBLIC_API_URL=https://your-domain.com
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

---

## ✅ Verify Chat is Working

### Check 1: Server Running
```bash
# Terminal shows:
> Ready on http://localhost:3000
```

### Check 2: Socket.io Connected
```javascript
// Browser console (F12)
const socket = io('http://localhost:3000');
socket.on('connect', () => console.log('✅ Connected!'));
```

### Check 3: Send Test Message
```javascript
// Browser console
socket.emit('new-message', {
  content: 'Test',
  senderId: 'user1',
  receiverId: 'user2'
});
```

---

## 🚨 Common Issues & Quick Fixes

| Issue | Fix |
|-------|-----|
| Port 3000 in use | `lsof -ti:3000 \| xargs kill -9` |
| MongoDB error | Check `MONGODB_URI` in `.env.local` |
| Socket not connecting | Verify `NEXT_PUBLIC_APP_URL` matches server URL |
| Messages not saving | Check MongoDB connection |
| Can't access from other machine | Update URL to server IP, check firewall |

---

## 📱 Test on Multiple Devices

### Setup
1. Server machine: `npm run dev`
2. Get server IP: `ifconfig | grep "inet "`
3. Update `.env.local` with server IP
4. Other machines: Open `http://SERVER_IP:3000`

### Test Chat
1. Login as User A on Machine 1
2. Login as User B on Machine 2
3. Send message from Machine 1
4. Verify message appears on Machine 2 in real-time

---

## 🔧 Key Files

| File | Purpose |
|------|---------|
| `server.js` | Socket.io server |
| `src/app/api/messages/route.js` | Message API |
| `src/models/Message.js` | Message schema |
| `src/app/my-messages/page.jsx` | Chat page |
| `.env.local` | Configuration |

---

## 📋 Checklist

- [ ] Node.js v18+ installed
- [ ] MongoDB URI configured
- [ ] `.env.local` created
- [ ] `npm install` completed
- [ ] `npm run dev` running
- [ ] Browser can access http://localhost:3000
- [ ] Socket.io connected (check console)
- [ ] Can send/receive messages

---

## 🎯 Next Steps

1. Read [CHAT_SETUP_GUIDE.md](./CHAT_SETUP_GUIDE.md) for detailed setup
2. Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for message endpoints
3. Review [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) for chat flow

---

**Ready to chat!** 💬
