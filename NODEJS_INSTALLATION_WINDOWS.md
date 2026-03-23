# Node.js Installation Guide for Windows

## ❌ Problem
```
npm : The term 'npm' is not recognized as the name of a cmdlet, function, script file, or operable program.
```

This means Node.js and npm are not installed on your machine.

---

## ✅ Solution: Install Node.js

### Step 1: Download Node.js

1. Go to **https://nodejs.org/**
2. Click the **LTS** (Long Term Support) button
   - Current LTS: v20.x or v22.x
3. Download the Windows installer (.msi file)

### Step 2: Run the Installer

1. Double-click the downloaded `.msi` file
2. Click **Next** through the installation wizard
3. Accept the license agreement
4. Choose installation location (default is fine)
5. Click **Install**
6. Wait for installation to complete
7. Click **Finish**

### Step 3: Restart Your Computer

**Important:** Restart your computer to update the PATH environment variable.

### Step 4: Verify Installation

Open a **new PowerShell or Command Prompt** and run:

```bash
node --version
npm --version
```

You should see version numbers like:
```
v20.10.0
9.8.1
```

---

## 🚀 If Installation Doesn't Work

### Option 1: Add Node.js to PATH Manually

1. **Find Node.js Installation Path**
   - Usually: `C:\Program Files\nodejs`
   - Or: `C:\Program Files (x86)\nodejs`

2. **Add to PATH**
   - Right-click **This PC** → **Properties**
   - Click **Advanced system settings**
   - Click **Environment Variables**
   - Under "System variables", find **Path**
   - Click **Edit**
   - Click **New**
   - Add: `C:\Program Files\nodejs`
   - Click **OK** on all dialogs
   - **Restart your computer**

3. **Verify**
   ```bash
   node --version
   npm --version
   ```

### Option 2: Use Chocolatey (Advanced)

If you have Chocolatey installed:

```bash
choco install nodejs
```

### Option 3: Use Windows Package Manager

If you have Windows Package Manager:

```bash
winget install OpenJS.NodeJS
```

---

## 🔍 Troubleshooting

### Issue: Still Getting "npm not recognized"

**Solution:**
1. Close all PowerShell/Command Prompt windows
2. Restart your computer
3. Open a **new** PowerShell/Command Prompt
4. Try again

### Issue: Multiple Node.js Versions Installed

**Solution:**
```bash
# Find all Node.js installations
where node
where npm

# Use the first one or uninstall duplicates
```

### Issue: PowerShell Execution Policy Error

**Solution:**
```bash
# Run PowerShell as Administrator
# Then run:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

## ✅ After Installation

Once Node.js is installed, you can proceed with the project:

```bash
# Navigate to project directory
cd D:\5term2\project2\Airpro-main

# Install dependencies
npm install

# Run development server
npm run dev

# Open browser
http://localhost:3000
```

---

## 📋 Verification Checklist

- [ ] Downloaded Node.js LTS from nodejs.org
- [ ] Ran the installer
- [ ] Restarted computer
- [ ] Opened new PowerShell/Command Prompt
- [ ] Ran `node --version` (shows version)
- [ ] Ran `npm --version` (shows version)
- [ ] Navigated to project directory
- [ ] Ran `npm install` (no errors)
- [ ] Ran `npm run dev` (server started)

---

## 🎯 Next Steps

After Node.js is installed:

1. **Navigate to project**
   ```bash
   cd D:\5term2\project2\Airpro-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the project**
   ```bash
   npm run dev
   ```

4. **Open browser**
   ```
   http://localhost:3000
   ```

---

## 📞 Common Commands After Installation

```bash
# Check versions
node --version
npm --version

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

# Clear npm cache
npm cache clean --force
```

---

## 🔗 Useful Links

- Node.js Official: https://nodejs.org/
- npm Documentation: https://docs.npmjs.com/
- Node.js on Windows Guide: https://nodejs.org/en/docs/guides/nodejs-on-windows/

---

## ⚠️ Important Notes

1. **Always use LTS version** - More stable for production
2. **Restart after installation** - PATH won't update without restart
3. **Use new terminal window** - Old windows won't see the new PATH
4. **Run as Administrator** - If you get permission errors
5. **Check firewall** - If npm install fails to download packages

---

**Last Updated**: February 28, 2026

