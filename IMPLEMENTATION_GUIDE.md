# Task Management Application - Implementation Guide

## Overview

This is a complete full-stack task management application with a modern web interface, secure backend API, and cloud-based MongoDB database.

---

## Architecture

### System Flow

```
User Browser (Frontend)
    ↓
HTML/CSS/JS UI
    ↓
API Calls (HTTP/JSON)
    ↓
Node.js/Express Backend
    ↓
MongoDB Atlas Database
```

### Data Flow

```
User Action → JavaScript Event Handler
    ↓
API Call via fetch()
    ↓
Express Route Handler
    ↓
Controller (Business Logic)
    ↓
Mongoose Model
    ↓
MongoDB (CRUD Operation)
    ↓
Response back to Frontend
    ↓
Update UI / Show Toast
```

---

## Frontend Architecture

### State Management

**Global State Variables:**
```javascript
currentUser          // Logged-in user object
allTasks            // All tasks from database
filteredTasks       // Tasks after applying filters
currentView         // 'login', 'dashboard', 'kanban'
editingTaskId       // ID of task being edited (if any)
```

### View Types

1. **Login View**
   - Registration form
   - Login form
   - Toggle between forms
   - Hero section

2. **Dashboard View (List)**
   - Task list with cards
   - Search and filter controls
   - Create/Edit/Delete buttons
   - Pagination ready

3. **Kanban View**
   - Three columns: To Do, In Progress, Done
   - Drag & drop between columns
   - Quick edit/delete from cards

### Component Hierarchy

```
App Container
├── Navbar
│   ├── Logo/Brand
│   ├── View Switcher
│   ├── User Info
│   └── Logout Button
├── Main Content
│   ├── Login Page (if not authenticated)
│   └── Dashboard (if authenticated)
│       ├── Header
│       ├── Filter/Search Bar
│       └── Tasks View
│           ├── List View
│           └── Kanban View
├── Task Modal
│   ├── Form Fields
│   └── Submit/Cancel Buttons
└── Toast Notification
```

### API Client Class

The `TaskAPI` class abstracts all API calls:
```javascript
class TaskAPI {
  static register(username, email, password)
  static login(email, password)
  static getTasks(filters)
  static createTask(data)
  static updateTask(id, data)
  static deleteTask(id)
}
```

Benefits:
- Centralized API logic
- Easy to modify endpoints
- Consistent error handling
- Header management

---

## Backend Architecture

### Server Setup

**Express Application Flow:**
```
Express App
    ↓
Middleware (CORS, JSON parser)
    ↓
MongoDB Connection
    ↓
Routes
    ├── /api/auth
    └── /api/tasks
        ↓
    Controllers → Models → Database
```

### Authentication Flow

```
Registration:
User submits form
    ↓
Validate input
    ↓
Check if user exists
    ↓
Hash password with bcryptjs
    ↓
Save to MongoDB
    ↓
Generate JWT token
    ↓
Return token to frontend

Login:
User submits credentials
    ↓
Find user in database
    ↓
Compare password with hash
    ↓
Generate JWT token
    ↓
Return token to frontend

Subsequent Requests:
Token sent in Authorization header
    ↓
Middleware verifies token
    ↓
Extract user ID from token
    ↓
Attach user to request
    ↓
Controller executes with user context
```

### Models

**User Model**
- Fields: username, email, password (hashed)
- Methods: comparePassword()
- Unique constraints: email, username
- Timestamps: createdAt, updatedAt

**Task Model**
- Fields: userId (reference), title, description, status, priority, dueDate
- Enums: status (todo/in-progress/done), priority (low/medium/high)
- Timestamps: createdAt, updatedAt
- Relationship: Many tasks belong to one user

### Middleware

**Authentication Middleware (`protect`)**
- Checks for Authorization header
- Verifies JWT token signature
- Extracts user ID from token
- Attaches user to request object
- Returns 401 if invalid/missing

### Error Handling

**Validation:**
- Required fields checked in controller
- Mongoose schema validation
- Input sanitization

**HTTP Status Codes:**
- 200: Success
- 201: Created
- 400: Bad Request (validation error)
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error

---

## Database Schema

### Users Collection

```javascript
{
  _id: ObjectId,
  username: String (unique, 3-30 chars),
  email: String (unique, valid format),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Tasks Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: "User"),
  title: String (required, max 100 chars),
  description: String (max 500 chars),
  status: String (enum: ["todo", "in-progress", "done"]),
  priority: String (enum: ["low", "medium", "high"]),
  dueDate: Date (optional),
  completed: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### Indexing Strategy

For optimal performance:
- Compound index: `{ userId, status }`
- Compound index: `{ userId, priority }`
- Text index on title and description for search

---

## API Request/Response Examples

### Registration

**Request:**
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securePassword123",
  "passwordConfirm": "securePassword123"
}
```

**Response (Success - 201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

**Response (Error - 400):**
```json
{
  "success": false,
  "message": "Email already in use"
}
```

### Get Tasks with Filters

**Request:**
```http
GET /api/tasks?status=in-progress&priority=high&search=urgent
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (Success - 200):**
```json
{
  "success": true,
  "count": 2,
  "tasks": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "userId": "507f1f77bcf86cd799439011",
      "title": "Urgent Fix Required",
      "description": "Fix critical bug",
      "status": "in-progress",
      "priority": "high",
      "dueDate": "2024-12-15T00:00:00.000Z",
      "completed": false,
      "createdAt": "2024-01-10T10:30:00.000Z",
      "updatedAt": "2024-01-11T14:20:00.000Z"
    },
    ...
  ]
}
```

### Create Task

**Request:**
```http
POST /api/tasks
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "title": "Implement new feature",
  "description": "Add user profile page",
  "priority": "medium",
  "dueDate": "2024-12-25T00:00:00.000Z"
}
```

**Response (Success - 201):**
```json
{
  "success": true,
  "task": {
    "_id": "507f1f77bcf86cd799439013",
    "userId": "507f1f77bcf86cd799439011",
    "title": "Implement new feature",
    "description": "Add user profile page",
    "status": "todo",
    "priority": "medium",
    "dueDate": "2024-12-25T00:00:00.000Z",
    "completed": false,
    "createdAt": "2024-01-12T09:00:00.000Z",
    "updatedAt": "2024-01-12T09:00:00.000Z"
  }
}
```

---

## Key Features Explained

### 1. Authentication & Authorization

**Why JWT?**
- Stateless (no session storage needed)
- Scalable for multiple servers
- Works well with APIs
- Secure token-based approach

**Token Expiration:**
- Default: 7 days
- Configurable in controller
- User must login again after expiration

**Password Security:**
- Hashed with bcryptjs (10 rounds)
- 10 rounds = ~10 hashes per second
- Collision probability: essentially zero

### 2. Task Filtering

**Query Parameters Approach:**
```javascript
GET /api/tasks?status=todo&priority=high&search=bug
```

**Frontend Filtering:**
- User selects filters
- JavaScript applies filters to `allTasks`
- Updates `filteredTasks` array
- Re-renders view

**Backend Filtering:**
- MongoDB `find()` with filter object
- Regex search for text matching
- Case-insensitive search with `$options: 'i'`

### 3. Kanban Board

**Drag & Drop:**
- HTML5 Drag and Drop API
- `dragstart`, `dragend`, `drop` events
- Currently shows visually but doesn't persist yet
- Can be extended to update task status

### 4. Real-time Updates

**Current Approach:**
- Manual refresh of tasks
- Click refresh button or perform action
- Re-fetch all tasks from server

**Future Enhancement:**
- WebSocket for real-time updates
- Server push notifications
- Instant UI updates when other users modify tasks

---

## Development Workflow

### Making Changes

**Frontend:**
1. Edit `index.html`, `script.js`, or `styles.css`
2. Reload browser (F5)
3. See changes immediately

**Backend:**
1. Edit files in backend folder
2. If using `npm run dev`, server auto-restarts
3. Otherwise: stop server and run `npm start`
4. Test API with curl or Postman

### Testing Flow

1. **Register new user** through UI
2. **Create test tasks** with different priorities/statuses
3. **Test filters** - verify filtering works
4. **Test search** - verify text search works
5. **Edit task** - verify updates work
6. **Delete task** - verify deletion works
7. **Switch views** - verify list and Kanban views work
8. **Logout & Login** - verify session persistence

### Debug Workflow

1. **Browser Developer Tools (F12)**
   - Console: Check for JavaScript errors
   - Network: View API requests/responses
   - Storage: Check localStorage for token

2. **Backend Logs**
   - Terminal running `npm start`
   - Look for error messages
   - Console logs from `console.log()`

3. **MongoDB Tools**
   - MongoDB Atlas UI
   - View collections and documents
   - Check data integrity

---

## Performance Optimization

### Frontend
- Lazy loading of tasks
- Debounce search input
- Cache API responses
- Minimize DOM reflows

### Backend
- Database indexing
- Query optimization
- Pagination for large datasets
- Caching strategies

### Database
- Compound indexes on frequently filtered fields
- Proper field types
- Connection pooling

---

## Security Checklist

- [x] Password hashing with bcryptjs
- [x] JWT authentication
- [x] CORS enabled
- [x] Input validation
- [x] SQL injection prevention (using MongoDB, not SQL)
- [x] XSS prevention (using textContent, not innerHTML)
- [ ] Rate limiting (future)
- [ ] HTTPS (production)
- [ ] Environment variables for secrets
- [ ] Database backups

---

## Deployment Considerations

### MongoDB Atlas
- Already on cloud, no deployment needed
- Automatic backups
- Scalable pricing model

### Backend Deployment Options
1. **Heroku** (simple, free tier)
2. **AWS EC2** (flexible, scalable)
3. **DigitalOcean** (affordable, simple)
4. **Render** (easy deployment)

### Frontend Deployment Options
1. **Netlify** (recommended, simple)
2. **Vercel** (optimized for modern web)
3. **GitHub Pages** (free, simple)
4. **AWS S3 + CloudFront**

### Environment Setup
```bash
# Production .env
NODE_ENV=production
MONGODB_URI=<production_uri>
JWT_SECRET=<strong_production_secret>
PORT=5000
```

---

## Testing

### Manual Testing Checklist
- [ ] Register new account
- [ ] Login with correct credentials
- [ ] Login with wrong credentials (should fail)
- [ ] Create task without title (should fail)
- [ ] Create task with all fields
- [ ] View all tasks
- [ ] Search for specific task
- [ ] Filter by status
- [ ] Filter by priority
- [ ] Edit task
- [ ] Delete task
- [ ] Logout and login again

### API Testing with Curl

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","password":"pass123","passwordConfirm":"pass123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass123"}'

# Get tasks (replace TOKEN)
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer TOKEN"
```

---

## Common Issues & Solutions

### Issue: CORS Error
- **Cause**: Backend not running or wrong port
- **Solution**: Check backend is running on port 5000

### Issue: MongoDB Connection Failed
- **Cause**: Wrong URI or IP not whitelisted
- **Solution**: Verify MongoDB Atlas settings

### Issue: Token Expired
- **Cause**: Token older than 7 days
- **Solution**: Login again to get new token

### Issue: Changes Not Visible
- **Cause**: Browser cache or old data
- **Solution**: Hard refresh (Ctrl+Shift+R) or clear cache

---

## Next Steps

1. **Setup MongoDB Atlas** (if not done)
2. **Install backend dependencies** - `npm install`
3. **Configure .env** with MongoDB URI
4. **Start backend** - `npm start`
5. **Open frontend** in browser
6. **Test the application** with all features
7. **Deploy** when ready

---

## Support Resources

- MongoDB Docs: https://docs.mongodb.com/
- Express Docs: https://expressjs.com/
- MDN Web Docs: https://developer.mozilla.org/
- Node.js Docs: https://nodejs.org/docs/

---

Happy coding! 🚀
