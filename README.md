# Task Management Application

A full-stack task management web application built with HTML, CSS, JavaScript (frontend) and Node.js/Express (backend) with MongoDB Atlas for data persistence.

## Features

✅ **User Authentication**
- User registration and login
- JWT-based authentication
- Secure password hashing with bcryptjs
- Token-based authorization

✅ **Task Management**
- Create, read, update, and delete tasks
- Task properties: title, description, priority (low/medium/high), status (todo/in-progress/done), due date
- Each user only sees their own tasks

✅ **Task Filtering & Search**
- Filter tasks by status and priority
- Search tasks by title and description

✅ **Multiple Views**
- List view for detailed task overview
- Kanban board view for visual task management

✅ **Responsive Design**
- Modern, clean UI with Tailwind CSS
- Mobile-friendly layout
- Smooth animations and transitions

---

## Project Structure

```
task-management/
├── frontend/
│   ├── index.html          # Main HTML file
│   ├── script.js           # Frontend JavaScript (API calls, UI logic)
│   └── styles.css          # Custom CSS styles
├── backend/
│   ├── server.js           # Express server entry point
│   ├── package.json        # Backend dependencies
│   ├── .env                # Environment variables
│   ├── .gitignore          # Git ignore rules
│   ├── config/
│   │   └── db.js           # MongoDB connection setup
│   ├── models/
│   │   ├── User.js         # User schema
│   │   └── Task.js         # Task schema
│   ├── controllers/
│   │   ├── authController.js   # Authentication logic
│   │   └── taskController.js   # Task CRUD logic
│   ├── routes/
│   │   ├── auth.js         # Authentication routes
│   │   └── tasks.js        # Task routes
│   └── middleware/
│       └── auth.js         # JWT authentication middleware
└── README.md               # This file
```

---

## Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB Atlas Account** (Free tier available) - [Sign up](https://www.mongodb.com/cloud/atlas)
- **Git** (optional) - [Download](https://git-scm.com/)

---

## MongoDB Atlas Setup

### 1. Create a MongoDB Atlas Account
- Go to https://www.mongodb.com/cloud/atlas
- Click "Sign Up" and create a free account
- Verify your email

### 2. Create a Cluster
- After logging in, click "Create a Deployment"
- Select "M0 FREE" tier (always free)
- Choose your region (closest to your location)
- Click "Create Deployment"
- Wait for the cluster to be created (2-3 minutes)

### 3. Create Database User
- In the left sidebar, click "Security" → "Database Access"
- Click "Add New Database User"
- Set username: `taskuser`
- Set password: Choose a strong password (save this!)
- Click "Add User"

### 4. Get Connection String
- Click "Database" in the left sidebar
- Click the "Connect" button on your cluster
- Select "Drivers" option
- Copy the connection string (MongoDB URI)
- Replace `<password>` with your actual password

### 5. Add IP Whitelist
- Go to "Security" → "Network Access"
- Click "Add IP Address"
- Select "Allow access from anywhere" (for development)
- Click "Confirm"

---

## Installation & Setup

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   - Open `.env` file
   - Update the following values:
   ```
   PORT=5000
   MONGODB_URI=mongodb+srv://taskuser:YOUR_PASSWORD@cluster0.mongodb.net/taskmanagement?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=development
   ```

4. **Start the backend server:**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

   You should see:
   ```
   🚀 Server running on port 5000
   ✅ MongoDB Connected: ...
   ```

### Frontend Setup

The frontend runs directly from HTML/CSS/JS files. No installation needed!

1. **Open the application:**
   - Option 1: Open `index.html` directly in your browser
   - Option 2: Use a local server:
     ```bash
     # Python 3
     python -m http.server 8000
     
     # Or Node.js http-server
     npx http-server
     ```

2. **Access the application:**
   - Navigate to `http://localhost:8000` (or `http://localhost:3000` depending on your server)

---

## API Endpoints

All endpoints require JWT authentication (except login/register).

### Authentication Endpoints

**Register User**
```
POST /api/auth/register
Body: {
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
Response: { success: true, token: "...", user: {...} }
```

**Login**
```
POST /api/auth/login
Body: {
  "email": "john@example.com",
  "password": "password123"
}
Response: { success: true, token: "...", user: {...} }
```

**Get Current User**
```
GET /api/auth/me
Headers: { Authorization: "Bearer TOKEN" }
Response: { success: true, user: {...} }
```

### Task Endpoints

**Get All Tasks**
```
GET /api/tasks?status=todo&priority=high&search=keyword
Headers: { Authorization: "Bearer TOKEN" }
Response: { success: true, count: 5, tasks: [...] }
```

**Create Task**
```
POST /api/tasks
Headers: { Authorization: "Bearer TOKEN" }
Body: {
  "title": "Complete project",
  "description": "Finish the task management app",
  "priority": "high",
  "dueDate": "2024-12-31"
}
Response: { success: true, task: {...} }
```

**Update Task**
```
PUT /api/tasks/:id
Headers: { Authorization: "Bearer TOKEN" }
Body: { "status": "in-progress", ... }
Response: { success: true, task: {...} }
```

**Delete Task**
```
DELETE /api/tasks/:id
Headers: { Authorization: "Bearer TOKEN" }
Response: { success: true, message: "Task deleted successfully" }
```

---

## Testing the Application

### Test Users
You can create test users through the application's registration form.

### Test Data
1. Register a new account
2. Create several tasks with different priorities and statuses
3. Test filtering and search functionality
4. Switch between List and Kanban views
5. Edit and delete tasks

### Common Test Cases
- ✅ User registration with validation
- ✅ User login with incorrect credentials
- ✅ Create task without title (should fail)
- ✅ Search for specific keywords
- ✅ Filter by priority and status
- ✅ Edit existing task
- ✅ Delete task with confirmation
- ✅ Switch between list and Kanban views

---

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED
```
**Solution:**
- Check your MongoDB URI in `.env`
- Ensure your IP is whitelisted in MongoDB Atlas
- Verify username and password are correct
- Check your internet connection

### CORS Error
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Solution:**
- CORS is already enabled in `server.js`
- Make sure backend is running on `http://localhost:5000`
- Check that `API_BASE_URL` in `script.js` is correct

### Token Expired Error
**Solution:**
- Clear localStorage and login again
- Token expires after 7 days
- A new token is issued on each login

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:**
```bash
# Kill process on port 5000
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

---

## Security Considerations

🔒 **Important for Production:**

1. **Change JWT Secret**
   - Update `JWT_SECRET` in `.env` with a strong, unique value
   - Never use the default in production

2. **Environment Variables**
   - Never commit `.env` file to version control
   - Use environment-specific `.env` files

3. **CORS**
   - Restrict CORS origins to your frontend domain
   - Currently allows all origins (for development)

4. **Password Security**
   - Passwords are hashed with bcryptjs (10 salt rounds)
   - Never store plain text passwords

5. **Token Security**
   - Tokens are sent in Authorization header
   - Consider using httpOnly cookies in production

---

## Future Enhancements

- [ ] Task categories/projects
- [ ] Task subtasks and checklists
- [ ] Task comments and collaboration
- [ ] Notifications and reminders
- [ ] Task attachments
- [ ] User profile settings
- [ ] Dark mode
- [ ] Calendar view
- [ ] Mobile app (React Native)
- [ ] Email notifications

---

## Technologies Used

**Frontend:**
- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- Tailwind CSS
- Lucide Icons

**Backend:**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- CORS

**Database:**
- MongoDB Atlas (Cloud)

---

## License

This project is open source and available under the MIT License.

---

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the browser console for error messages
3. Check backend logs for server errors
4. Verify all configuration steps were completed correctly

---

## Quick Start Checklist

- [ ] Node.js installed
- [ ] MongoDB Atlas account created and cluster set up
- [ ] Database user created with password
- [ ] IP whitelist configured
- [ ] `.env` file updated with MongoDB URI
- [ ] Backend dependencies installed (`npm install`)
- [ ] Backend server running (`npm start`)
- [ ] Frontend accessible in browser
- [ ] Registration and login working
- [ ] Can create, edit, and delete tasks

Happy task managing! 🚀
