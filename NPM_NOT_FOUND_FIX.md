# ⚡ Quick Fix: npm Not Recognized

## ❌ Error You Got
```
npm : The term 'npm' is not recognized as the name of a cmdlet, function, script file, or operable program.
```

## ✅ What This Means
Node.js is not installed on your computer.

---

## 🚀 Quick Fix (5 Minutes)

### Step 1: Download Node.js
1. Go to **https://nodejs.org/**
2. Click **LTS** button (green button)
3. Download the Windows installer

### Step 2: Install
1. Double-click the downloaded file
2. Click **Next** → **Next** → **Install** → **Finish**

### Step 3: Restart Computer
**Important!** Restart your computer.

### Step 4: Verify
Open a **new** PowerShell/Command Prompt and run:
```bash
node --version
npm --version
```

Should show version numbers like:
```
v20.10.0
9.8.1
```

### Step 5: Run Project
```bash
cd D:\5term2\project2\Airpro-main
npm install
npm run dev
```

---

## 🎯 That's It!

If you see version numbers in Step 4, you're good to go!

---

## 🆘 Still Not Working?

See **[NODEJS_INSTALLATION_WINDOWS.md](./NODEJS_INSTALLATION_WINDOWS.md)** for detailed troubleshooting.

