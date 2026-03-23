# Chat System Troubleshooting Guide

## 🔍 Diagnostic Checklist

### 1. Server Status
```bash
# Check if server is running
curl http://localhost:3000

# Expected output: HTML content (not error)
```

### 2. Socket.io Connection
```javascript
// Browser console (F12)
const socket = io('http://localhost:3000');
socket.on('connect', () => console.log('✅ Connected'));
socket.on('connect_error', (error) => console.error('❌ Error:', error));
```

### 3. MongoDB Connection
```bash
# Test MongoDB URI
node -e "
require('mongoose').connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(e => console.error('❌ MongoDB Error:', e.message))
"
```

### 4. Environment Variables
```bash
# Check .env.local exists
ls -la .env.local

# Verify key variables
grep NEXT_PUBLIC_APP_URL .env.local
grep MONGODB_URI .env.local
```

---

## ❌ Error Messages & Solutions

### Error 1: "Failed to connect to server"

**Symptoms:**
```
WebSocket connection to 'ws://localhost:3000/socket.io/?...' failed
```

**Causes & Solutions:**

1. **Server not running**
```bash
# Check if server is running
ps aux | grep "node server.js"

# If not running, start it
npm run dev
```

2. **Wrong URL in .env.local**
```env
# Check this matches your server
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

3. **Port 3000 in use**
```bash
# Find process using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

4. **Firewall blocking**
```bash
# macOS - Check firewall
sudo pfctl -s all

# Linux - Check firewall
sudo ufw status

# Windows - Check Windows Defender Firewall
```

---

### Error 2: "CORS error" or "Cross-Origin Request Blocked"

**Symptoms:**
```
Access to XMLHttpRequest at 'http://localhost:3000' from origin 'http://192.168.1.100:3000' 
has been blocked by CORS policy
```

**Causes & Solutions:**

1. **CORS not configured for your URL**
```javascript
// server.js - Update CORS
const io = new Server(httpServer, {
  cors: {
    origin: 'http://192.168.1.100:3000', // Add your URL
    methods: ['GET', 'POST'],
    credentials: true,
  }
});
```

2. **Environment variable mismatch**
```env
# Client URL must match server CORS origin
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000
```

3. **Restart server after changes**
```bash
# Stop server (Ctrl+C)
npm run dev
```

---

### Error 3: "Messages not sending"

**Symptoms:**
- Click send button, nothing happens
- No error in console
- Message doesn't appear

**Causes & Solutions:**

1. **Socket not connected**
```javascript
// Browser console
socket.connected  // Should be true
socket.id         // Should have a value
```

2. **Event not emitted correctly**
```javascript
// Check event is being sent
socket.emit('new-message', {
  content: 'Test',
  senderId: 'user1',
  receiverId: 'user2'
});

// Listen for confirmation
socket.on('message-received', (data) => {
  console.log('Message received:', data);
});
```

3. **MongoDB not saving**
```bash
# Check MongoDB connection
mongo "mongodb+srv://username:password@cluster.mongodb.net/aircon-shop"

# Check messages collection
db.messages.find()
```

---

### Error 4: "Messages not persisting after refresh"

**Symptoms:**
- Messages appear in chat
- After page refresh, messages disappear
- Chat history is empty

**Causes & Solutions:**

1. **MongoDB not connected**
```bash
# Verify MongoDB URI
echo $MONGODB_URI

# Test connection
node -e "require('mongoose').connect(process.env.MONGODB_URI).then(() => console.log('OK')).catch(e => console.error(e))"
```

2. **Message model not saving**
```javascript
// src/models/Message.js - Check schema
const messageSchema = new mongoose.Schema({
  senderId: String,
  receiverId: String,
  content: String,
  timestamp: { type: Date, default: Date.now }
});
```

3. **API route not saving to DB**
```javascript
// src/app/api/messages/route.js
export async function POST(req) {
  await connectDB();
  const data = await req.json();
  
  const message = new Message(data);
  await message.save();  // Make sure this is called
  
  return Response.json(message);
}
```

---

### Error 5: "Real-time updates not working"

**Symptoms:**
- Typing indicator not showing
- Messages delayed
- Other user's activity not visible

**Causes & Solutions:**

1. **WebSocket not supported**
```javascript
// Browser console
console.log(io.io.engine.transport.name);
// Should be 'websocket' or 'polling'
```

2. **Polling fallback not enabled**
```javascript
// Client-side
const socket = io(process.env.NEXT_PUBLIC_APP_URL, {
  transports: ['websocket', 'polling'],  // Add polling
  reconnection: true
});
```

3. **Event listeners not set up**
```javascript
// Make sure all listeners are registered
socket.on('message-received', (data) => {
  console.log('Message:', data);
});

socket.on('user-typing', (data) => {
  console.log('User typing:', data);
});
```

---

### Error 6: "Can't connect from other machine"

**Symptoms:**
- Works on localhost
- Doesn't work from other computer on network
- "Connection refused" error

**Causes & Solutions:**

1. **Using localhost instead of IP**
```env
# ❌ Wrong - only works on same machine
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ✅ Correct - works on network
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000
```

2. **Firewall blocking port 3000**
```bash
# macOS
sudo pfctl -f /etc/pf.conf

# Linux
sudo ufw allow 3000

# Windows - Open Windows Defender Firewall
# Add inbound rule for port 3000
```

3. **Server not listening on all interfaces**
```javascript
// server.js - Check listen configuration
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Ready on http://0.0.0.0:${PORT}`);
});
```

4. **Wrong server IP**
```bash
# Get correct server IP
ifconfig | grep "inet " | grep -v 127.0.0.1

# Example output: inet 192.168.1.100

# Update .env.local
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000
```

---

### Error 7: "Socket.io polling not working"

**Symptoms:**
- WebSocket fails
- Polling doesn't fallback
- Chat completely broken

**Causes & Solutions:**

1. **Polling disabled in server**
```javascript
// server.js - Enable polling
const io = new Server(httpServer, {
  transports: ['websocket', 'polling'],  // Add polling
  cors: { ... }
});
```

2. **Polling disabled in client**
```javascript
// Client-side
const socket = io(process.env.NEXT_PUBLIC_APP_URL, {
  transports: ['websocket', 'polling'],  // Enable both
  reconnection: true
});
```

---

## 🧪 Testing & Debugging

### Test 1: Basic Connection
```bash
# Terminal 1
npm run dev

# Terminal 2
curl http://localhost:3000
# Should return HTML
```

### Test 2: Socket.io Connection
```javascript
// Browser console
const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('✅ Connected');
  console.log('Socket ID:', socket.id);
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected');
});

socket.on('error', (error) => {
  console.error('❌ Error:', error);
});
```

### Test 3: Send Event
```javascript
// Browser console
socket.emit('join-chat', {
  messageId: 'test-room',
  userId: 'test-user'
});

socket.on('user-joined', (data) => {
  console.log('✅ User joined:', data);
});
```

### Test 4: Send Message
```javascript
// Browser console
socket.emit('new-message', {
  content: 'Hello World',
  senderId: 'user1',
  receiverId: 'user2'
});

socket.on('message-received', (data) => {
  console.log('✅ Message received:', data);
});
```

### Test 5: Typing Indicator
```javascript
// Browser console
socket.emit('typing', {
  userId: 'user1',
  userName: 'John'
});

socket.on('user-typing', (data) => {
  console.log('✅ User typing:', data);
});
```

---

## 📊 Debug Logs

### Enable Server Logging
```javascript
// server.js - Add logging
io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  socket.on('join-chat', (data) => {
    console.log('📍 Join chat:', data);
  });

  socket.on('new-message', (data) => {
    console.log('💬 New message:', data);
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});
```

### Enable Client Logging
```javascript
// Browser console
socket.onAny((event, ...args) => {
  console.log(`📨 Event: ${event}`, args);
});
```

### Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Filter by "WS" (WebSocket)
4. Look for `/socket.io/` connection
5. Should show "101 Switching Protocols"

---

## 🔧 Advanced Debugging

### Check Socket.io Version
```bash
npm list socket.io
# Should be 4.7.2 or higher
```

### Check Node.js Version
```bash
node --version
# Should be v18.0.0 or higher
```

### Check MongoDB Connection
```bash
# Test with mongo shell
mongo "mongodb+srv://username:password@cluster.mongodb.net/aircon-shop"

# List databases
show dbs

# Use aircon-shop database
use aircon-shop

# Check messages collection
db.messages.find().pretty()
```

### Monitor Socket.io Events
```javascript
// server.js - Add event monitoring
io.on('connection', (socket) => {
  socket.onAny((event, ...args) => {
    console.log(`[${new Date().toISOString()}] Event: ${event}`, args);
  });
});
```

---

## 📋 Troubleshooting Checklist

- [ ] Server running (`npm run dev`)
- [ ] Port 3000 available
- [ ] `.env.local` configured
- [ ] MongoDB URI correct
- [ ] `NEXT_PUBLIC_APP_URL` matches server URL
- [ ] Firewall allows port 3000
- [ ] Socket.io connected (browser console)
- [ ] Events being emitted (check logs)
- [ ] Messages saving to MongoDB
- [ ] Real-time updates working

---

## 🆘 Still Having Issues?

### Collect Debug Info
```bash
# 1. Check Node version
node --version

# 2. Check npm version
npm --version

# 3. Check dependencies
npm list socket.io mongoose

# 4. Check environment
cat .env.local

# 5. Check server logs
npm run dev 2>&1 | tee server.log
```

### Share Debug Info
When asking for help, provide:
1. Error message (exact text)
2. Browser console errors
3. Server logs
4. `.env.local` (without secrets)
5. Steps to reproduce

---

## 📞 Resources

- Socket.io Docs: https://socket.io/docs/
- Socket.io Troubleshooting: https://socket.io/docs/v4/troubleshooting-connection-issues/
- MongoDB Docs: https://docs.mongodb.com
- Next.js Docs: https://nextjs.org/docs

---

**Last Updated**: February 2026
