# Windows Quick Fix - Turbopack Error

## ⚡ Quick Solution (Copy & Paste)

If you're getting the **Turbopack panic error** on Windows, follow these steps:

### Step 1: Stop the Server
```
Press Ctrl+C in the terminal
```

### Step 2: Clear Cache
```bash
rmdir /s /q .next
```

### Step 3: Run Again
```bash
npm run dev
```

---

## ✅ If That Doesn't Work

### Option A: Clear Everything and Reinstall
```bash
# Stop server (Ctrl+C)
rmdir /s /q node_modules
rmdir /s /q .next
del package-lock.json
npm install
npm run dev
```

### Option B: Use Different Port
```bash
# If port 3000 is in use
set PORT=3001
npm run dev
```

### Option C: Check Node.js Version
```bash
node --version
# Should be v18.0.0 or higher
# If not, download from https://nodejs.org/
```

---

## 🔍 What Was Fixed

The project has been updated to disable Turbopack on Windows:

✅ `server.js` - Turbopack disabled
✅ `next.config.mjs` - Turbopack disabled globally

**You don't need to do anything** - just run `npm run dev`

---

## 📞 Still Having Issues?

See [WINDOWS_SETUP.md](./WINDOWS_SETUP.md) for detailed troubleshooting

