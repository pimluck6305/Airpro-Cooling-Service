# Windows Troubleshooting Guide

## 🚨 Turbopack Panic Error - SOLVED

### What Happened?
You got this error when running on Windows:
```
FATAL: An unexpected Turbopack error occurred.
A panic log has been written to C:\Users\...\AppData\Local\Temp\next-panic-*.log
```

### Why?
Turbopack (Next.js 16's new bundler) has compatibility issues on Windows with file paths.

### What We Fixed
✅ Disabled Turbopack in `server.js`
✅ Disabled Turbopack in `next.config.mjs`
✅ Added proper error handling

### What You Need to Do

**Option 1: Clean Start (Recommended)**
```bash
# 1. Stop the server (Ctrl+C)
# 2. Delete cache
rmdir /s /q .next

# 3. Run again
npm run dev
```

**Option 2: Full Reinstall**
```bash
# 1. Stop the server (Ctrl+C)
# 2. Delete everything
rmdir /s /q node_modules
rmdir /s /q .next
del package-lock.json

# 3. Reinstall
npm install

# 4. Run
npm run dev
```

---

## 🔧 Other Common Windows Issues

### Port 3000 Already in Use
```bash
# Find what's using port 3000
netstat -ano | findstr :3000

# Kill it (replace PID with the number shown)
taskkill /PID <PID> /F

# Or use a different port
set PORT=3001
npm run dev
```

### npm install Fails
```bash
# Try with legacy peer deps
npm install --legacy-peer-deps

# Or force it
npm install --force
```

### MongoDB Connection Error
1. Check `.env.local` has correct `MONGODB_URI`
2. Go to MongoDB Atlas → Network Access
3. Add your IP address (or 0.0.0.0/0 for dev)
4. Restart server

### Socket.io Not Connecting
1. Check `.env.local` has `NEXT_PUBLIC_APP_URL=http://localhost:3000`
2. Open Windows Defender Firewall
3. Allow Node.js through firewall
4. Restart server

---

## ✅ Verification Checklist

After fixing, verify everything works:

```bash
# 1. Server starts without errors
npm run dev
# Should show: > Ready on http://localhost:3000

# 2. Open browser
http://localhost:3000

# 3. Check browser console (F12)
# Should NOT show WebSocket errors

# 4. Try logging in or using chat
# Should work without errors
```

---

## 📁 Files Modified

- `server.js` - Added Turbopack disable + error handling
- `next.config.mjs` - Added Turbopack disable globally

---

## 🆘 Still Not Working?

1. **Check Node.js version**
   ```bash
   node --version
   # Should be v18.0.0 or higher
   ```

2. **Check npm version**
   ```bash
   npm --version
   # Should be v9.0.0 or higher
   ```

3. **Clear npm cache**
   ```bash
   npm cache clean --force
   ```

4. **Read detailed guide**
   - See `WINDOWS_SETUP.md` for comprehensive troubleshooting

---

## 🌐 For Network Access (Other Machines)

1. **Find your Windows IP**
   ```bash
   ipconfig
   # Look for IPv4 Address (e.g., 192.168.1.100)
   ```

2. **Update `.env.local`**
   ```env
   NEXT_PUBLIC_API_URL=http://192.168.1.100:3000
   NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000
   ```

3. **Allow firewall**
   - Windows Defender Firewall → Allow an app through firewall
   - Add Node.js

4. **Access from other machine**
   ```
   http://192.168.1.100:3000
   ```

---

**Last Updated**: February 2026

