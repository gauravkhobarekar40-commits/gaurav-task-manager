## 🚀 Quick Start Guide

Get your Task Management App running in 5 minutes!

---

## Step 1: MongoDB Atlas Setup (5 minutes)

### 1.1 Create Account
- Go to https://www.mongodb.com/cloud/atlas
- Sign up with email/Google
- Verify your email

### 1.2 Create Free Cluster
- Click "Build a Deployment"
- Select "M0 FREE" tier
- Choose region near you
- Click "Create Deployment"
- Wait 2-3 minutes for creation

### 1.3 Create Database User
1. Click "Security" → "Database Access"
2. Click "Add New Database User"
3. Username: `taskuser`
4. Password: Choose a strong one (SAVE IT!)
5. Click "Add User"

### 1.4 Whitelist Your IP
1. Click "Security" → "Network Access"
2. Click "Add IP Address"
3. Select "Allow from anywhere"
4. Click "Confirm"

### 1.5 Get Connection String
1. Click "Deployment" → Click "Connect" on your cluster
2. Select "Drivers"
3. Copy the MongoDB URI
4. The URI looks like:
   ```
   mongodb+srv://taskuser:PASSWORD@cluster0.mongodb.net/taskmanagement?retryWrites=true&w=majority
   ```

---

## Step 2: Backend Setup (2 minutes)

### 2.1 Open Terminal in Backend Folder
```bash
cd "c:\SEM 5\TY BCA THIRANEX\tak managment\backend"
```

### 2.2 Install Dependencies
```bash
npm install
```
Wait for installation to complete (1-2 minutes)

### 2.3 Update .env File
1. Open `backend\.env` with notepad
2. Replace the MongoDB URI:
   ```
   MONGODB_URI=mongodb+srv://taskuser:YOUR_PASSWORD@cluster0.mongodb.net/taskmanagement?retryWrites=true&w=majority
   ```
3. Save the file

### 2.4 Start Backend Server
```bash
npm start
```

You should see:
```
🚀 Server running on port 5000
✅ MongoDB Connected: cluster0-...
```

**Keep this terminal open!** ← Important

---

## Step 3: Frontend Setup (1 minute)

### Open in Two Ways:

#### Option A: Direct File (Easiest)
1. Open File Explorer
2. Navigate to: `c:\SEM 5\TY BCA THIRANEX\tak managment\`
3. Double-click `index.html`
4. Your browser opens the app!

#### Option B: Local Server (Better)
1. Open new terminal in frontend folder:
   ```bash
   cd "c:\SEM 5\TY BCA THIRANEX\tak managment"
   ```
2. Start local server:
   ```bash
   npx http-server
   ```
3. Open browser: `http://localhost:8080`

---

## Step 4: Test the App!

### 4.1 Create Account
1. Go to frontend URL
2. Click "Sign up" in login form
3. Fill in:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `password123`
4. Click "Create Account"

### 4.2 Create Your First Task
1. Click "New Task" button
2. Enter:
   - Title: `Learn React`
   - Priority: `High`
   - Due Date: Tomorrow
3. Click "Save Task"

### 4.3 Test Features
- ✅ Create 3-4 more tasks
- ✅ Try filtering by priority/status
- ✅ Try searching tasks
- ✅ Click "Kanban View" to see visual board
- ✅ Edit a task
- ✅ Delete a task
- ✅ Click "Logout"
- ✅ Login with your credentials

---

## Troubleshooting

### ❌ Error: "Cannot connect to MongoDB"
**Solution:**
- Check if password in `.env` is correct (special characters?)
- Verify IP is whitelisted in MongoDB Atlas
- Try copying connection string again

### ❌ Error: "Port 5000 already in use"
**Solution:**
Windows:
```bash
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### ❌ Error: "API calls failing" (404/500 errors)
**Solution:**
- Verify backend is running (`npm start`)
- Check browser console (F12) for errors
- Check terminal for server errors

### ❌ App not loading/blank page
**Solution:**
- Hard refresh: Ctrl+Shift+R
- Clear browser cache
- Check browser console (F12) for errors

---

## File Structure Reminder

```
c:\SEM 5\TY BCA THIRANEX\tak managment\
├── index.html              ← Frontend (open in browser)
├── script.js               ← Frontend logic
├── styles.css              ← Frontend styling
├── README.md               ← Full documentation
└── backend\
    ├── server.js           ← Run: npm start
    ├── package.json
    ├── .env                ← Edit MongoDB URI here
    └── ... (more files)
```

---

## Essential Commands Reference

```bash
# Backend folder
npm install           # Install dependencies (do once)
npm start            # Start server
npm run dev          # Start with auto-reload

# Frontend folder
npx http-server      # Start local web server (optional)
```

---

## Next Steps

After testing the app:

1. **Learn the code:**
   - Read `IMPLEMENTATION_GUIDE.md` for architecture
   - Understand how frontend connects to backend
   - Review database schema

2. **Customize:**
   - Change colors in `styles.css`
   - Add new features
   - Deploy to the web

3. **Deploy (Future):**
   - Backend: Deploy to Heroku/AWS/Render
   - Frontend: Deploy to Netlify/Vercel
   - Both will need configuration

---

## Support

Need help?

1. Check the troubleshooting section above
2. Look at browser console (F12) → Console tab
3. Check backend terminal for errors
4. Read `IMPLEMENTATION_GUIDE.md` for detailed info
5. Read `README.md` for API documentation

---

## Success Checklist

- [ ] MongoDB Atlas account created
- [ ] Cluster deployed
- [ ] Database user created
- [ ] Connection string copied
- [ ] `.env` file updated
- [ ] `npm install` completed
- [ ] Backend server running
- [ ] Frontend loaded in browser
- [ ] Account registered successfully
- [ ] First task created
- [ ] All features tested

---

## You're All Set! 🎉

Your task management app is now running!

**Frontend:** Open `index.html` in browser
**Backend:** Running on `http://localhost:5000`
**Database:** Connected to MongoDB Atlas

Start creating tasks! ✅
