# Windows Setup Guide - Aircon Shop

## 🪟 Windows-Specific Issues & Solutions

### Issue 0: npm Not Recognized (Node.js Not Installed)

**Error Message:**
```
npm : The term 'npm' is not recognized as the name of a cmdlet, function, script file, or operable program.
```

**Cause:**
Node.js is not installed on your machine.

**Solution:**
See **[NODEJS_INSTALLATION_WINDOWS.md](./NODEJS_INSTALLATION_WINDOWS.md)** for complete installation guide.

**Quick Steps:**
1. Download Node.js LTS from https://nodejs.org/
2. Run the installer
3. Restart your computer
4. Verify: `node --version` and `npm --version`

---

### Issue 1: Turbopack Panic Error

**Error Message:**
```
FATAL: An unexpected Turbopack error occurred.
A panic log has been written to C:\Users\...\AppData\Local\Temp\next-panic-*.log
```

**Cause:**
Turbopack (Next.js 16's default bundler) has compatibility issues on Windows, especially with file paths.

**Solution:**
✅ Already fixed in the project! Turbopack is disabled in:
- `next.config.mjs` - Global configuration
- `server.js` - Server-specific configuration

**If you still get the error:**

1. **Clear cache and reinstall**
```bash
# Stop the server (Ctrl+C)
rmdir /s /q node_modules
rmdir /s /q .next
del package-lock.json
npm install
npm run dev
```

2. **Use SWC instead of Turbopack**
```bash
# Edit next.config.mjs
# Add this:
experimental: {
  turbopack: false,
  swcMinify: true
}
```

3. **Check Node.js version**
```bash
node --version
# Should be v18.0.0 or higher
```

---

### Issue 2: Port 3000 Already in Use

**Error Message:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**

**Option 1: Kill the process using port 3000**
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

**Option 2: Use a different port**
```bash
# Set PORT environment variable
set PORT=3001
npm run dev

# Or in one command
PORT=3001 npm run dev
```

---

### Issue 3: npm install Fails

**Error Message:**
```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**Solution:**

```bash
# Use legacy peer deps flag
npm install --legacy-peer-deps

# Or use npm 7+ force resolution
npm install --force
```

---

### Issue 4: MongoDB Connection Error

**Error Message:**
```
MongooseError: Cannot connect to MongoDB
```

**Solution:**

1. **Check .env.local file**
```bash
# Verify MONGODB_URI is set correctly
type .env.local | findstr MONGODB_URI
```

2. **Verify MongoDB Atlas whitelist**
- Go to https://www.mongodb.com/cloud/atlas
- Click "Network Access"
- Add your IP address (or 0.0.0.0/0 for development)

3. **Test connection**
```bash
# Create test.js
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected!'))
  .catch(e => console.error('Error:', e));

# Run it
node test.js
```

---

### Issue 5: Socket.io Connection Failed

**Error Message:**
```
WebSocket connection to 'ws://localhost:3000/socket.io' failed
```

**Solution:**

1. **Check environment variables**
```bash
# Verify NEXT_PUBLIC_APP_URL
type .env.local | findstr NEXT_PUBLIC_APP_URL
# Should be: http://localhost:3000
```

2. **Check firewall**
- Open Windows Defender Firewall
- Click "Allow an app through firewall"
- Add Node.js to allowed apps

3. **Restart server**
```bash
# Stop (Ctrl+C)
npm run dev
```

---

### Issue 6: File Path Issues

**Error Message:**
```
ENOENT: no such file or directory
```

**Cause:**
Windows uses backslashes `\` while Node.js expects forward slashes `/`

**Solution:**

Use `path` module in Node.js:
```javascript
const path = require('path');
const filePath = path.join(__dirname, 'src', 'models', 'User.js');
```

---

### Issue 7: npm Scripts Not Working

**Error Message:**
```
'npm' is not recognized as an internal or external command
```

**Solution:**

1. **Reinstall Node.js**
   - Download from https://nodejs.org/
   - Choose LTS version
   - Run installer
   - Restart terminal

2. **Add Node.js to PATH**
   - Right-click "This PC" → Properties
   - Click "Advanced system settings"
   - Click "Environment Variables"
   - Add Node.js installation path to PATH

---

### Issue 8: Git Line Endings (CRLF vs LF)

**Error Message:**
```
warning: LF will be replaced by CRLF
```

**Solution:**

```bash
# Configure Git for Windows
git config --global core.autocrlf true

# Or for this project only
git config core.autocrlf true
```

---

## 🚀 Windows Development Setup Checklist

- [ ] Node.js v18+ installed
- [ ] npm v9+ installed
- [ ] Git installed
- [ ] MongoDB Atlas account created
- [ ] `.env.local` file configured
- [ ] `npm install` completed successfully
- [ ] `npm run dev` runs without errors
- [ ] Browser opens to http://localhost:3000
- [ ] Socket.io connection works (check browser console)

---

## 📝 Environment Variables for Windows

Create `.env.local` in project root:

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aircon-shop?retryWrites=true&w=majority

# API URLs
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# JWT Secret
JWT_SECRET=your-secret-key-here-change-in-production

# Optional
USE_MOCK_DATA=false
```

---

## 🔧 Useful Windows Commands

```bash
# Check Node.js version
node --version

# Check npm version
npm --version

# List processes using port 3000
netstat -ano | findstr :3000

# Kill process by PID
taskkill /PID <PID> /F

# Clear npm cache
npm cache clean --force

# View environment variables
set

# Set environment variable (temporary)
set PORT=3001

# Set environment variable (permanent)
setx PORT 3001
```

---

## 🌐 Network Access (For Other Machines)

### Find Your Windows IP Address

```bash
# Method 1: Using ipconfig
ipconfig

# Look for "IPv4 Address" under your network adapter
# Example: 192.168.1.100
```

### Configure for Network Access

1. **Update `.env.local`**
```env
NEXT_PUBLIC_API_URL=http://192.168.1.100:3000
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000
```

2. **Allow firewall access**
   - Windows Defender Firewall → Allow an app through firewall
   - Add Node.js

3. **Access from other machine**
```
http://192.168.1.100:3000
```

---

## 🐛 Debugging Tips

### Enable Verbose Logging

```bash
# Run with debug output
set DEBUG=*
npm run dev
```

### Check Server Logs

```bash
# Server logs appear in terminal
# Look for:
# - "Ready on http://localhost:3000"
# - "User connected:" (Socket.io)
# - Any error messages
```

### Browser Console Debugging

1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for Socket.io connection messages
4. Check Network tab for WebSocket connections

---

## 📞 Common Windows-Specific Resources

- Node.js on Windows: https://nodejs.org/en/docs/guides/nodejs-on-windows/
- npm on Windows: https://docs.npmjs.com/cli/v9/configuring-npm/folders
- Windows Firewall: https://support.microsoft.com/en-us/windows/open-windows-defender-firewall-1e213ea5-e86f-a15a-30b0-6979a7c6676c

---

**Last Updated**: February 2026

