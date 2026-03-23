# 🚀 START HERE - Aircon Shop Setup

## ⚡ Quick Fix (If You Got Turbopack Error)

```bash
# 1. Stop the server (Ctrl+C)
# 2. Delete cache
rmdir /s /q .next

# 3. Run again
npm run dev
```

✅ Done! Open http://localhost:3000

---

## 📚 Documentation Map

### 🆕 First Time Setup?
1. Read **[README.md](./README.md)** (5 min)
2. Follow **[QUICK_START.md](./QUICK_START.md)** (5 min)
3. Done! 🎉

### 🪟 On Windows?
1. **npm not recognized?** → See **[NODEJS_INSTALLATION_WINDOWS.md](./NODEJS_INSTALLATION_WINDOWS.md)**
2. **Turbopack error?** → See **[WINDOWS_ERROR_FIXED.md](./WINDOWS_ERROR_FIXED.md)**
3. **Other issues?** → See **[WINDOWS_SETUP.md](./WINDOWS_SETUP.md)**

### 🏗️ Want to Understand the System?
- **[SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)** - How everything works

### 💬 Setting Up Chat?
- **[CHAT_SETUP_GUIDE.md](./CHAT_SETUP_GUIDE.md)** - Socket.io configuration

### 👨‍💻 Ready to Develop?
- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - Development best practices

### 🚀 Deploying to Production?
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Production setup

### 🔍 Need to Find Something?
- **[DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)** - Complete index

---

## 🎯 Common Tasks

### I want to run the project locally
```bash
npm install
npm run dev
# Open http://localhost:3000
```

### I want to run it on another machine
```bash
# 1. Find your IP
ipconfig  # Windows
ifconfig  # Mac/Linux

# 2. Update .env.local
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000

# 3. Run server
npm run dev

# 4. Access from other machine
http://192.168.1.100:3000
```

### I got a Turbopack error
```bash
# Delete cache and try again
rmdir /s /q .next
npm run dev
```

### I got "Port 3000 already in use"
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### I want to understand the API
- See **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)**

### I want to set up chat
- See **[CHAT_SETUP_GUIDE.md](./CHAT_SETUP_GUIDE.md)**

### I want to deploy to production
- See **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)**

---

## 📋 All Documentation Files

```
📚 Documentation Files:

Getting Started:
├── README.md                    ← Start here!
├── QUICK_START.md              ← 5-minute setup
├── START_HERE.md               ← This file
└── DOCUMENTATION_INDEX.md      ← Find anything

Setup & Configuration:
├── SETUP_GUIDE.md              ← Complete setup
├── WINDOWS_SETUP.md            ← Windows setup
├── WINDOWS_QUICK_FIX.md        ← Windows quick fix
├── WINDOWS_ERROR_FIXED.md      ← Turbopack fix
└── TROUBLESHOOTING_WINDOWS.md  ← Windows issues

System & Architecture:
├── SYSTEM_ARCHITECTURE.md      ← System design
└── API_DOCUMENTATION.md        ← API reference

Chat System:
├── CHAT_SETUP_GUIDE.md         ← Socket.io setup
├── CHAT_QUICK_SETUP.md         ← Quick reference
└── CHAT_TROUBLESHOOTING.md     ← Chat issues

Development & Deployment:
├── DEVELOPER_GUIDE.md          ← Development guide
└── DEPLOYMENT_GUIDE.md         ← Production setup

Summary:
└── SOLUTION_SUMMARY.md         ← What was fixed
```

---

## ✅ Setup Checklist

- [ ] Node.js v18+ installed
- [ ] npm v9+ installed
- [ ] Repository cloned
- [ ] `npm install` completed
- [ ] `.env.local` configured
- [ ] `npm run dev` running
- [ ] Browser opens to http://localhost:3000
- [ ] No errors in console

---

## 🆘 Troubleshooting

### Windows Turbopack Error
→ See **[WINDOWS_ERROR_FIXED.md](./WINDOWS_ERROR_FIXED.md)**

### Port Already in Use
→ See **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** or **[WINDOWS_SETUP.md](./WINDOWS_SETUP.md)**

### MongoDB Connection Error
→ See **[SETUP_GUIDE.md](./SETUP_GUIDE.md)**

### Socket.io Connection Failed
→ See **[CHAT_TROUBLESHOOTING.md](./CHAT_TROUBLESHOOTING.md)**

### npm install Fails
→ See **[WINDOWS_SETUP.md](./WINDOWS_SETUP.md)**

### Other Issues
→ See **[DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)**

---

## 🎯 Your Next Step

**Choose one:**

1. **New to the project?**
   → Read **[README.md](./README.md)**

2. **Want to set up quickly?**
   → Follow **[QUICK_START.md](./QUICK_START.md)**

3. **On Windows with errors?**
   → See **[WINDOWS_ERROR_FIXED.md](./WINDOWS_ERROR_FIXED.md)**

4. **Need complete setup guide?**
   → Read **[SETUP_GUIDE.md](./SETUP_GUIDE.md)**

5. **Want to understand the system?**
   → Read **[SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)**

6. **Looking for something specific?**
   → Check **[DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)**

---

## 💡 Pro Tips

- Keep **[DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)** bookmarked
- Use browser search (Ctrl+F) to find topics in docs
- Check browser console (F12) for errors
- Read error messages carefully - they usually tell you what's wrong
- For Windows issues, always check **[WINDOWS_SETUP.md](./WINDOWS_SETUP.md)** first

---

## 🎉 Ready?

```bash
npm run dev
```

Open http://localhost:3000 and enjoy! 🚀

---

**Last Updated**: February 2026

