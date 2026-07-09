// ============================================
// CONFIGURATION & STATE MANAGEMENT
// ============================================

const API_BASE_URL = 'http://localhost:5000/api';

let currentUser = null;
let allTasks = [];
let filteredTasks = [];
let currentView = 'login'; // login, dashboard, kanban
let editingTaskId = null;
let searchQuery = '';
let filterStatus = '';
let filterPriority = '';

// ============================================
// API HELPER CLASS
// ============================================

class TaskAPI {
    static async register(username, email, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password, passwordConfirm: password })
            });
            return await response.json();
        } catch (error) {
            console.error('Register error:', error);
            return { success: false, message: error.message };
        }
    }

    static async login(email, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            return await response.json();
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: error.message };
        }
    }

    static getAuthHeader() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    }

    static async getTasks(filters = {}) {
        try {
            let url = `${API_BASE_URL}/tasks`;
            const queryParams = new URLSearchParams();

            if (filters.status) queryParams.append('status', filters.status);
            if (filters.priority) queryParams.append('priority', filters.priority);
            if (filters.search) queryParams.append('search', filters.search);

            if (queryParams.toString()) {
                url += '?' + queryParams.toString();
            }

            const response = await fetch(url, {
                method: 'GET',
                headers: this.getAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Get tasks error:', error);
            return { success: false, message: error.message, tasks: [] };
        }
    }

    static async createTask(data) {
        try {
            const response = await fetch(`${API_BASE_URL}/tasks`, {
                method: 'POST',
                headers: this.getAuthHeader(),
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error('Create task error:', error);
            return { success: false, message: error.message };
        }
    }

    static async updateTask(id, data) {
        try {
            const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
                method: 'PUT',
                headers: this.getAuthHeader(),
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error('Update task error:', error);
            return { success: false, message: error.message };
        }
    }

    static async deleteTask(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
                method: 'DELETE',
                headers: this.getAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Delete task error:', error);
            return { success: false, message: error.message };
        }
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function showToast(msg, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = `fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium fade-in ${
        type === 'error' ? 'bg-red-500' : 'bg-green-500'
    } text-white`;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

function saveToken(token) {
    localStorage.setItem('token', token);
}

function getToken() {
    return localStorage.getItem('token');
}

function clearToken() {
    localStorage.removeItem('token');
}

function isAuthenticated() {
    return !!getToken();
}

function formatDate(dateString) {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// ============================================
// INITIALIZATION & ROUTING
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    
    // Check if user is already logged in
    if (isAuthenticated()) {
        currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        loadDashboard();
    } else {
        renderLoginPage();
    }

    // Setup modal handlers
    setupModalHandlers();
});

// ============================================
// AUTH FLOW
// ============================================

async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    const result = await TaskAPI.login(email, password);

    if (result.success) {
        currentUser = result.user;
        saveToken(result.token);
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        showToast('Login successful!');
        loadDashboard();
    } else {
        showToast(result.message || 'Login failed', 'error');
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    if (!username || !email || !password || !confirmPassword) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }

    const result = await TaskAPI.register(username, email, password);

    if (result.success) {
        currentUser = result.user;
        saveToken(result.token);
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        showToast('Registration successful!');
        loadDashboard();
    } else {
        showToast(result.message || 'Registration failed', 'error');
    }
}

function handleLogout() {
    clearToken();
    localStorage.removeItem('currentUser');
    currentUser = null;
    allTasks = [];
    renderLoginPage();
    showToast('Logged out successfully');
}

// ============================================
// UI RENDERING
// ============================================

function renderLoginPage() {
    const mainContent = document.getElementById('main-content');
    const navActions = document.getElementById('nav-actions');
    
    navActions.innerHTML = '';
    currentView = 'login';

    mainContent.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 min-h-screen place-items-center">
            <!-- Login Form -->
            <div class="w-full max-w-md">
                <div class="bg-white rounded-lg shadow-lg p-8">
                    <h2 class="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
                    <p class="text-slate-600 mb-6">Sign in to your account</p>

                    <form id="loginForm" class="space-y-4" onsubmit="handleLogin(event)">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
                            <input type="email" id="loginEmail" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="you@example.com" required>
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <input type="password" id="loginPassword" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" required>
                        </div>

                        <button type="submit" class="w-full py-2 px-4 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition">
                            Sign In
                        </button>
                    </form>

                    <p class="text-center text-slate-600 mt-4 text-sm">
                        Don't have an account? <button onclick="toggleAuthForm()" class="text-blue-500 font-medium hover:underline">Sign up</button>
                    </p>
                </div>
            </div>

            <!-- Register Form -->
            <div id="registerFormContainer" class="w-full max-w-md hidden">
                <div class="bg-white rounded-lg shadow-lg p-8">
                    <h2 class="text-3xl font-bold text-slate-900 mb-2">Create Account</h2>
                    <p class="text-slate-600 mb-6">Join us to manage your tasks</p>

                    <form id="registerForm" class="space-y-4" onsubmit="handleRegister(event)">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Username</label>
                            <input type="text" id="registerUsername" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="johndoe" required>
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
                            <input type="email" id="registerEmail" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="you@example.com" required>
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <input type="password" id="registerPassword" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" required>
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                            <input type="password" id="registerConfirmPassword" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" required>
                        </div>

                        <button type="submit" class="w-full py-2 px-4 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition">
                            Create Account
                        </button>
                    </form>

                    <p class="text-center text-slate-600 mt-4 text-sm">
                        Already have an account? <button onclick="toggleAuthForm()" class="text-blue-500 font-medium hover:underline">Sign in</button>
                    </p>
                </div>
            </div>

            <!-- Hero Section -->
            <div class="hidden md:flex flex-col justify-center">
                <div class="text-center">
                    <div class="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-6">
                        <i data-lucide="check-square" class="w-8 h-8 text-white"></i>
                    </div>
                    <h1 class="text-4xl font-bold text-slate-900 mb-4">Task Manager</h1>
                    <p class="text-xl text-slate-600 mb-8">Stay organized and boost your productivity with our intuitive task management system.</p>
                    <div class="space-y-4 text-left max-w-sm">
                        <div class="flex gap-3">
                            <i data-lucide="check" class="w-5 h-5 text-green-500 flex-shrink-0 mt-1"></i>
                            <div>
                                <h3 class="font-semibold text-slate-900">Easy Task Management</h3>
                                <p class="text-sm text-slate-600">Create, edit, and organize tasks effortlessly</p>
                            </div>
                        </div>
                        <div class="flex gap-3">
                            <i data-lucide="check" class="w-5 h-5 text-green-500 flex-shrink-0 mt-1"></i>
                            <div>
                                <h3 class="font-semibold text-slate-900">Priority & Status</h3>
                                <p class="text-sm text-slate-600">Track task priorities and real-time status</p>
                            </div>
                        </div>
                        <div class="flex gap-3">
                            <i data-lucide="check" class="w-5 h-5 text-green-500 flex-shrink-0 mt-1"></i>
                            <div>
                                <h3 class="font-semibold text-slate-900">Cloud Sync</h3>
                                <p class="text-sm text-slate-600">Access your tasks from anywhere, anytime</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    lucide.createIcons();
}

function toggleAuthForm() {
    document.getElementById('loginForm').parentElement.parentElement.classList.toggle('hidden');
    document.getElementById('registerFormContainer').classList.toggle('hidden');
    lucide.createIcons();
}

async function loadDashboard() {
    currentView = 'dashboard';
    renderNavbar();
    await refreshTasks();
    renderDashboard();
}

function renderNavbar() {
    const navActions = document.getElementById('nav-actions');
    navActions.innerHTML = `
        <div class="flex items-center gap-4">
            <button onclick="switchView('list')" title="List View" class="view-btn p-2 rounded-lg transition hover:bg-slate-100">
                <i data-lucide="list" class="w-5 h-5"></i>
            </button>
            <button onclick="switchView('kanban')" title="Kanban View" class="view-btn p-2 rounded-lg transition hover:bg-slate-100">
                <i data-lucide="trello" class="w-5 h-5"></i>
            </button>
            <span class="text-sm text-slate-600">${currentUser.username}</span>
            <button onclick="handleLogout()" class="px-3 py-1 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition">
                Logout
            </button>
        </div>
    `;
    lucide.createIcons();
}

function renderDashboard() {
    const mainContent = document.getElementById('main-content');

    mainContent.innerHTML = `
        <div class="space-y-6">
            <!-- Header -->
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold text-slate-900">My Tasks</h1>
                    <p class="text-slate-600 mt-1">You have <span class="font-semibold">${allTasks.length}</span> total tasks</p>
                </div>
                <button onclick="openNewTaskModal()" class="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition flex items-center gap-2">
                    <i data-lucide="plus" class="w-5 h-5"></i>
                    New Task
                </button>
            </div>

            <!-- Filters & Search -->
            <div class="bg-white rounded-lg shadow-sm p-4 space-y-4">
                <div class="flex flex-col md:flex-row gap-4">
                    <input type="text" id="searchInput" placeholder="Search tasks..." class="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" onkeyup="handleSearch()">
                    <select id="filterStatus" class="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" onchange="handleFilterChange()">
                        <option value="">All Status</option>
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                    </select>
                    <select id="filterPriority" class="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" onchange="handleFilterChange()">
                        <option value="">All Priority</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
            </div>

            <!-- Tasks View -->
            <div id="tasksView"></div>
        </div>
    `;

    renderListView();
    lucide.createIcons();
}

function renderListView() {
    const tasksView = document.getElementById('tasksView');

    if (filteredTasks.length === 0) {
        tasksView.innerHTML = `
            <div class="bg-white rounded-lg shadow-sm p-12 text-center">
                <i data-lucide="inbox" class="w-16 h-16 text-slate-300 mx-auto mb-4"></i>
                <h2 class="text-xl font-semibold text-slate-600">No tasks yet</h2>
                <p class="text-slate-500 mt-2">Create your first task to get started</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    tasksView.innerHTML = `
        <div class="space-y-3">
            ${filteredTasks.map(task => renderTaskCard(task)).join('')}
        </div>
    `;

    lucide.createIcons();
}

function renderTaskCard(task) {
    const priorityColors = {
        low: 'bg-green-100 text-green-700',
        medium: 'bg-yellow-100 text-yellow-700',
        high: 'bg-red-100 text-red-700'
    };

    const statusColors = {
        'todo': 'bg-slate-100 text-slate-700',
        'in-progress': 'bg-blue-100 text-blue-700',
        'done': 'bg-green-100 text-green-700'
    };

    return `
        <div class="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition task-card">
            <div class="flex items-start justify-between">
                <div class="flex-1">
                    <h3 class="text-lg font-semibold text-slate-900">${task.title}</h3>
                    ${task.description ? `<p class="text-slate-600 text-sm mt-1">${task.description}</p>` : ''}
                    <div class="flex items-center gap-2 mt-3">
                        <span class="px-2 py-1 text-xs font-medium rounded ${priorityColors[task.priority]}">
                            ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                        </span>
                        <span class="px-2 py-1 text-xs font-medium rounded ${statusColors[task.status]}">
                            ${task.status === 'in-progress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                        </span>
                        ${task.dueDate ? `<span class="text-xs text-slate-500 ml-auto">${formatDate(task.dueDate)}</span>` : ''}
                    </div>
                </div>
                <div class="flex gap-2 ml-4">
                    <button onclick="editTask('${task._id}')" class="p-2 hover:bg-slate-100 rounded transition" title="Edit">
                        <i data-lucide="edit-2" class="w-4 h-4 text-slate-600"></i>
                    </button>
                    <button onclick="deleteTask('${task._id}')" class="p-2 hover:bg-red-100 rounded transition" title="Delete">
                        <i data-lucide="trash-2" class="w-4 h-4 text-red-600"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

function switchView(view) {
    if (view === 'kanban') {
        renderKanbanView();
    } else {
        renderDashboard();
    }
}

function renderKanbanView() {
    const mainContent = document.getElementById('main-content');
    const todo = filteredTasks.filter(t => t.status === 'todo');
    const inProgress = filteredTasks.filter(t => t.status === 'in-progress');
    const done = filteredTasks.filter(t => t.status === 'done');

    mainContent.innerHTML = `
        <div class="space-y-6">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-3xl font-bold text-slate-900">Kanban Board</h1>
                    <p class="text-slate-600 mt-1">Manage your tasks visually</p>
                </div>
                <button onclick="switchView('list')" class="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition flex items-center gap-2">
                    <i data-lucide="list" class="w-5 h-5"></i>
                    List View
                </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                ${renderKanbanColumn('To Do', todo, 'todo')}
                ${renderKanbanColumn('In Progress', inProgress, 'in-progress')}
                ${renderKanbanColumn('Done', done, 'done')}
            </div>
        </div>
    `;

    lucide.createIcons();
}

function renderKanbanColumn(title, tasks, status) {
    return `
        <div class="bg-slate-100 rounded-lg p-4 kanban-col">
            <h2 class="font-bold text-slate-900 mb-4">${title}</h2>
            <div class="space-y-3">
                ${tasks.map(task => `
                    <div class="bg-white rounded-lg shadow-sm p-4 task-card cursor-move" draggable="true" ondragstart="handleDragStart(event, '${task._id}')" ondragend="handleDragEnd(event)">
                        <h3 class="font-medium text-slate-900">${task.title}</h3>
                        <p class="text-xs text-slate-600 mt-2">${task.description || 'No description'}</p>
                        <div class="flex items-center justify-between mt-3">
                            <span class="px-2 py-1 text-xs font-medium rounded bg-${task.priority === 'high' ? 'red' : task.priority === 'medium' ? 'yellow' : 'green'}-100">
                                ${task.priority}
                            </span>
                            <button onclick="deleteTask('${task._id}')" class="p-1 hover:bg-red-100 rounded transition">
                                <i data-lucide="trash-2" class="w-3 h-3 text-red-600"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// ============================================
// MODAL MANAGEMENT
// ============================================

function setupModalHandlers() {
    const modal = document.getElementById('taskModal');
    const closeBtn = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelTask');

    closeBtn.addEventListener('click', closeTaskModal);
    cancelBtn.addEventListener('click', closeTaskModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeTaskModal();
    });

    document.getElementById('taskForm').addEventListener('submit', handleTaskSubmit);
}

function openNewTaskModal() {
    editingTaskId = null;
    document.getElementById('modalTitle').textContent = 'New Task';
    document.getElementById('taskForm').reset();
    document.getElementById('taskModal').classList.remove('hidden');
}

function closeTaskModal() {
    document.getElementById('taskModal').classList.add('hidden');
    editingTaskId = null;
}

async function handleTaskSubmit(event) {
    event.preventDefault();

    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const priority = document.getElementById('taskPriority').value;
    const dueDate = document.getElementById('taskDueDate').value;

    if (!title.trim()) {
        showToast('Please enter a task title', 'error');
        return;
    }

    const taskData = {
        title,
        description,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null
    };

    let result;
    if (editingTaskId) {
        result = await TaskAPI.updateTask(editingTaskId, taskData);
    } else {
        result = await TaskAPI.createTask(taskData);
    }

    if (result.success) {
        showToast(editingTaskId ? 'Task updated successfully' : 'Task created successfully');
        closeTaskModal();
        await refreshTasks();
    } else {
        showToast(result.message || 'Failed to save task', 'error');
    }
}

// ============================================
// TASK OPERATIONS
// ============================================

async function editTask(taskId) {
    const task = allTasks.find(t => t._id === taskId);
    if (!task) return;

    editingTaskId = taskId;
    document.getElementById('modalTitle').textContent = 'Edit Task';
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description;
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskDueDate').value = task.dueDate ? task.dueDate.split('T')[0] : '';
    
    document.getElementById('taskModal').classList.remove('hidden');
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    const result = await TaskAPI.deleteTask(taskId);

    if (result.success) {
        showToast('Task deleted successfully');
        await refreshTasks();
    } else {
        showToast(result.message || 'Failed to delete task', 'error');
    }
}

async function refreshTasks() {
    const filters = {
        status: document.getElementById('filterStatus')?.value,
        priority: document.getElementById('filterPriority')?.value,
        search: document.getElementById('searchInput')?.value
    };

    const result = await TaskAPI.getTasks(filters);

    if (result.success) {
        allTasks = result.tasks || [];
        applyFilters();
    } else {
        showToast('Failed to load tasks', 'error');
        allTasks = [];
    }
}

// ============================================
// FILTERING & SEARCHING
// ============================================

function handleSearch() {
    applyFilters();
}

function handleFilterChange() {
    applyFilters();
}

function applyFilters() {
    const searchQuery = (document.getElementById('searchInput')?.value || '').toLowerCase();
    const statusFilter = document.getElementById('filterStatus')?.value || '';
    const priorityFilter = document.getElementById('filterPriority')?.value || '';

    filteredTasks = allTasks.filter(task => {
        const matchesSearch = !searchQuery || 
            task.title.toLowerCase().includes(searchQuery) || 
            task.description.toLowerCase().includes(searchQuery);
        const matchesStatus = !statusFilter || task.status === statusFilter;
        const matchesPriority = !priorityFilter || task.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    if (currentView === 'dashboard') {
        renderListView();
    }
}

// ============================================
// DRAG AND DROP
// ============================================

let draggedTaskId = null;

function handleDragStart(event, taskId) {
    draggedTaskId = taskId;
    event.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(event) {
    draggedTaskId = null;
}