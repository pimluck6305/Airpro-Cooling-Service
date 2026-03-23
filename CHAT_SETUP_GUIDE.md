# Chat System Setup Guide - Socket.io Configuration

## 🎯 Overview

ระบบแชทใช้ Socket.io สำหรับการสื่อสารแบบ real-time ระหว่างผู้ใช้ ไฟล์หลักคือ `server.js` ที่รัน HTTP server พร้อม Socket.io

---

## 📋 Prerequisites

- Node.js v18+
- npm v9+
- MongoDB (สำหรับเก็บข้อมูลข้อความ)
- Internet connection (สำหรับ WebSocket)

---

## 🚀 Installation Steps

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd aircon-shop
```

### Step 2: Install Dependencies
```bash
npm install
```

ตรวจสอบว่า `socket.io` ติดตั้งแล้ว:
```bash
npm list socket.io
# Output: socket.io@4.7.2
```

### Step 3: Setup Environment Variables
สร้างไฟล์ `.env.local`:
```bash
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aircon-shop

# API URLs (สำคัญ: ต้องตรงกับ domain ของเครื่องที่รัน)
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# JWT
JWT_SECRET=your-secret-key-here

# Optional
USE_MOCK_DATA=false
```

### Step 4: Start Development Server
```bash
npm run dev
```

Output ที่คาดหวัง:
```
> Ready on http://localhost:3000
```

---

## 🔧 Configuration for Different Machines

### Local Machine (Same Computer)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Network Machine (Different Computer on Same Network)
```env
# Replace 192.168.1.100 with your server's IP
NEXT_PUBLIC_API_URL=http://192.168.1.100:3000
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000
```

**Find your IP:**
```bash
# macOS/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```

### Production Server (Cloud/VPS)
```env
NEXT_PUBLIC_API_URL=https://your-domain.com
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

---

## 📁 Chat System Files

### Main Server File
```
server.js                    # Socket.io server configuration
```

### Chat Components
```
src/components/
├── ChatWindow.jsx          # Chat UI component
└── MessageList.jsx         # Message display

src/app/my-messages/
├── page.jsx               # Messages list page
└── [id]/page.jsx          # Chat detail page
```

### Chat API Routes
```
src/app/api/messages/
├── route.js               # Get/Send messages
└── [id]/route.js          # Message detail
```

### Chat Models
```
src/models/
├── Message.js             # Message schema
└── User.js                # User schema (for chat)
```

---

## 🔌 Socket.io Connection Flow

### Server Configuration (server.js)
```javascript
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});
```

**Key Points:**
- `origin`: ต้องตรงกับ URL ของ client
- `transports`: ใช้ WebSocket หรือ polling
- `credentials: true`: อนุญาต cookies

### Client Connection (React Component)
```javascript
import io from 'socket.io-client';

const socket = io(process.env.NEXT_PUBLIC_APP_URL, {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});
```

---

## 💬 Chat Events

### Client → Server Events

#### 1. Join Chat Room
```javascript
socket.emit('join-chat', {
  messageId: '507f1f77bcf86cd799439021',
  userId: '507f1f77bcf86cd799439011'
});
```

#### 2. Send Message
```javascript
socket.emit('new-message', {
  content: 'Hello!',
  senderId: '507f1f77bcf86cd799439011',
  receiverId: '507f1f77bcf86cd799439012',
  timestamp: new Date()
});
```

#### 3. Typing Indicator
```javascript
socket.emit('typing', {
  userId: '507f1f77bcf86cd799439011',
  userName: 'John Doe'
});

socket.emit('stop-typing', {
  userId: '507f1f77bcf86cd799439011'
});
```

### Server → Client Events

#### 1. User Joined
```javascript
socket.on('user-joined', (data) => {
  console.log(data.userId, 'joined');
  // data: { userId, socketId }
});
```

#### 2. Message Received
```javascript
socket.on('message-received', (data) => {
  console.log('New message:', data.content);
  // data: { content, senderId, receiverId, timestamp }
});
```

#### 3. User Typing
```javascript
socket.on('user-typing', (data) => {
  console.log(data.userName, 'is typing...');
  // data: { userId, userName }
});

socket.on('user-stop-typing', (data) => {
  console.log(data.userId, 'stopped typing');
});
```

#### 4. User Left
```javascript
socket.on('user-left', (data) => {
  console.log(data.userId, 'left');
});
```

---

## 🛠️ Implementation Example

### Chat Component
```javascript
// src/components/ChatWindow.jsx
'use client';

import { useEffect, useState } from 'react';
import io from 'socket.io-client';

export default function ChatWindow({ messageId, userId, receiverId }) {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);

  // Initialize Socket.io connection
  useEffect(() => {
    const newSocket = io(process.env.NEXT_PUBLIC_APP_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    newSocket.on('connect', () => {
      console.log('Connected to chat server');
      
      // Join chat room
      newSocket.emit('join-chat', {
        messageId,
        userId
      });
    });

    // Listen for messages
    newSocket.on('message-received', (data) => {
      setMessages(prev => [...prev, data]);
    });

    // Listen for typing indicators
    newSocket.on('user-typing', (data) => {
      if (data.userId !== userId) {
        setOtherUserTyping(true);
      }
    });

    newSocket.on('user-stop-typing', (data) => {
      if (data.userId !== userId) {
        setOtherUserTyping(false);
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from chat server');
    });

    setSocket(newSocket);

    return () => newSocket.close();
  }, [messageId, userId]);

  // Handle typing
  const handleInputChange = (e) => {
    setInput(e.target.value);

    if (!isTyping) {
      setIsTyping(true);
      socket?.emit('typing', {
        userId,
        userName: 'User'
      });
    }
  };

  // Stop typing after 3 seconds of inactivity
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        socket?.emit('stop-typing', { userId });
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [input, isTyping, socket, userId]);

  // Send message
  const handleSendMessage = () => {
    if (!input.trim()) return;

    socket?.emit('new-message', {
      content: input,
      senderId: userId,
      receiverId,
      timestamp: new Date()
    });

    setInput('');
    setIsTyping(false);
    socket?.emit('stop-typing', { userId });
  };

  return (
    <div className="chat-window">
      <div className="messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.senderId === userId ? 'sent' : 'received'}`}>
            <p>{msg.content}</p>
            <small>{new Date(msg.timestamp).toLocaleTimeString()}</small>
          </div>
        ))}
        {otherUserTyping && <p className="typing">User is typing...</p>}
      </div>

      <div className="input-area">
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          placeholder="Type a message..."
        />
        <button onClick={handleSendMessage}>Send</button>
      </div>
    </div>
  );
}
```

---

## 🔍 Troubleshooting Chat Issues

### Issue 1: Socket.io Connection Failed

**Symptoms:**
- "Failed to connect" in browser console
- Messages not sending/receiving

**Solutions:**

1. **Check CORS Configuration**
```javascript
// server.js - Verify CORS settings
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  }
});
```

2. **Verify Environment Variables**
```bash
# Check .env.local
echo $NEXT_PUBLIC_APP_URL
# Should output: http://localhost:3000 (or your server URL)
```

3. **Check Firewall**
```bash
# macOS
sudo lsof -i :3000

# Linux
sudo netstat -tlnp | grep 3000

# Windows
netstat -ano | findstr :3000
```

4. **Restart Server**
```bash
# Stop current server (Ctrl+C)
npm run dev
```

### Issue 2: Messages Not Persisting

**Symptoms:**
- Messages disappear after refresh
- Chat history not loading

**Solutions:**

1. **Check MongoDB Connection**
```bash
# Verify MONGODB_URI in .env.local
# Test connection
node -e "require('mongoose').connect(process.env.MONGODB_URI).then(() => console.log('Connected')).catch(e => console.error(e))"
```

2. **Verify Message Model**
```javascript
// src/models/Message.js - Check schema
const messageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  content: String,
  timestamp: { type: Date, default: Date.now }
});
```

3. **Check API Route**
```javascript
// src/app/api/messages/route.js
export async function GET(req) {
  await connectDB();
  const messages = await Message.find();
  return Response.json(messages);
}
```

### Issue 3: Real-time Updates Not Working

**Symptoms:**
- Typing indicator not showing
- Messages delayed

**Solutions:**

1. **Check WebSocket Support**
```bash
# Browser console
console.log(io.io.engine.transport.name);
# Should output: websocket or polling
```

2. **Enable Polling Fallback**
```javascript
const socket = io(process.env.NEXT_PUBLIC_APP_URL, {
  transports: ['websocket', 'polling'],
  reconnection: true
});
```

3. **Check Network Tab**
- Open DevTools → Network
- Filter by "WS" (WebSocket)
- Verify connection is established

### Issue 4: Cross-Machine Connection Failed

**Symptoms:**
- Works on localhost but not on network
- "Connection refused" error

**Solutions:**

1. **Update Environment Variables**
```env
# Get server IP
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000
```

2. **Check Firewall Rules**
```bash
# macOS - Allow port 3000
sudo pfctl -f /etc/pf.conf

# Linux - Allow port 3000
sudo ufw allow 3000

# Windows - Allow port 3000 in Windows Defender Firewall
```

3. **Verify Server is Accessible**
```bash
# From client machine
curl http://192.168.1.100:3000
# Should return HTML
```

4. **Check CORS Origin**
```javascript
// server.js - Update CORS
const io = new Server(httpServer, {
  cors: {
    origin: 'http://192.168.1.100:3000', // Use actual IP
    methods: ['GET', 'POST'],
    credentials: true,
  }
});
```

---

## 📊 Testing Chat System

### Test 1: Local Connection
```bash
# Terminal 1
npm run dev

# Terminal 2 - Open browser
http://localhost:3000/my-messages
```

### Test 2: Network Connection
```bash
# Get server IP
ifconfig | grep "inet " | grep -v 127.0.0.1

# From another machine
http://192.168.1.100:3000/my-messages
```

### Test 3: Socket.io Connection
```javascript
// Browser console
const socket = io('http://localhost:3000');
socket.on('connect', () => console.log('Connected!'));
socket.on('disconnect', () => console.log('Disconnected!'));
```

### Test 4: Send Message
```javascript
// Browser console
socket.emit('new-message', {
  content: 'Test message',
  senderId: 'user1',
  receiverId: 'user2'
});

socket.on('message-received', (data) => {
  console.log('Received:', data);
});
```

---

## 🚀 Production Deployment

### For Vercel
```env
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

### For AWS/VPS
```env
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

**Important:** Socket.io requires WebSocket support on production server

---

## 📝 Common Configuration Scenarios

### Scenario 1: Development (Single Machine)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Scenario 2: Team Development (Network)
```env
# Server machine
NEXT_PUBLIC_API_URL=http://192.168.1.100:3000
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000

# Client machines use same URL
```

### Scenario 3: Production (Cloud)
```env
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_APP_URL=https://example.com
```

### Scenario 4: Docker Container
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 🔐 Security Considerations

1. **Use HTTPS in Production**
```env
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

2. **Validate User Authentication**
```javascript
socket.on('join-chat', (data) => {
  // Verify user token
  const decoded = verifyToken(data.token);
  if (!decoded) {
    socket.disconnect();
    return;
  }
});
```

3. **Sanitize Messages**
```javascript
const sanitizedContent = DOMPurify.sanitize(message.content);
```

4. **Rate Limiting**
```javascript
// Prevent spam
const messageLimit = new Map();
socket.on('new-message', (data) => {
  if (messageLimit.get(socket.id) > 10) {
    socket.disconnect();
  }
});
```

---

## 📞 Support & Resources

- Socket.io Docs: https://socket.io/docs/
- Next.js Docs: https://nextjs.org/docs
- MongoDB Docs: https://docs.mongodb.com
- Troubleshooting: Check browser console and server logs

---

**Last Updated**: February 2026
