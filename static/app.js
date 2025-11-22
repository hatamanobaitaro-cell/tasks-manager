// static/app.js
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const authSection = document.getElementById('auth-section');
    const appSection = document.getElementById('app-section');
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskModal = document.getElementById('task-modal');
    const closeModal = document.getElementById('close-modal');
    const cancelBtn = document.getElementById('cancel-btn');
    const taskForm = document.getElementById('task-form');
    const taskList = document.getElementById('task-list');
    const filterCategory = document.getElementById('filter-category');
    const filterStatus = document.getElementById('filter-status');
    const filterSort = document.getElementById('filter-sort');
    const toastContainer = document.getElementById('toast-container');
    
    // Sound effects
    const addSound = document.getElementById('add-sound');
    const completeSound = document.getElementById('complete-sound');
    const deleteSound = document.getElementById('delete-sound');
    
    // State
    let currentUser = null;
    let tasks = [];
    let editingTaskId = null;
    
    // Initialize app
    init();
    
    function init() {
        // Check if user is logged in
        checkAuthStatus();
        
        // Set up event listeners
        setupEventListeners();
        
        // Load theme preference
        loadTheme();
    }
    
    function setupEventListeners() {
        // Auth tabs
        loginTab.addEventListener('click', () => {
            showLoginForm();
        });
        
        registerTab.addEventListener('click', () => {
            showRegisterForm();
        });
        
        // Auth forms
        loginForm.addEventListener('submit', handleLogin);
        registerForm.addEventListener('submit', handleRegister);
        
        // Logout
        logoutBtn.addEventListener('click', handleLogout);
        
        // Theme toggle
        themeToggle.addEventListener('click', toggleTheme);
        
        // Task management
        addTaskBtn.addEventListener('click', () => {
            openTaskModal();
        });
        
        closeModal.addEventListener('click', closeTaskModal);
        cancelBtn.addEventListener('click', closeTaskModal);
        
        taskForm.addEventListener('submit', handleTaskSubmit);
        
        // Filters
        filterCategory.addEventListener('change', renderTasks);
        filterStatus.addEventListener('change', renderTasks);
        filterSort.addEventListener('change', renderTasks);
        
        // Close modal when clicking outside
        taskModal.addEventListener('click', (e) => {
            if (e.target === taskModal) {
                closeTaskModal();
            }
        });
    }
    
    // Authentication Functions
    async function checkAuthStatus() {
        try {
            const response = await fetch('/api/auth/me');
            
            if (response.ok) {
                const data = await response.json();
                currentUser = data.user;
                showApp();
                loadTasks();
                loadDashboard();
            } else {
                showAuth();
            }
        } catch (error) {
            console.error('Error checking auth status:', error);
            showAuth();
        }
    }
    
    async function handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                currentUser = data.user;
                showApp();
                loadTasks();
                loadDashboard();
                showToast('Login successful!', 'success');
            } else {
                showToast(data.error || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            showToast('An error occurred during login', 'error');
        }
    }
    
    async function handleRegister(e) {
        e.preventDefault();
        
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                currentUser = data.user;
                showApp();
                loadTasks();
                loadDashboard();
                showToast('Registration successful!', 'success');
            } else {
                showToast(data.error || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            showToast('An error occurred during registration', 'error');
        }
    }
    
    async function handleLogout() {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST'
            });
            
            if (response.ok) {
                currentUser = null;
                showAuth();
                showToast('Logged out successfully', 'info');
            } else {
                showToast('Logout failed', 'error');
            }
        } catch (error) {
            console.error('Logout error:', error);
            showToast('An error occurred during logout', 'error');
        }
    }
    
    // UI Functions
    function showAuth() {
        authSection.classList.remove('hidden');
        appSection.classList.add('hidden');
        userMenu.classList.add('hidden');
    }
    
    function showApp() {
        authSection.classList.add('hidden');
        appSection.classList.remove('hidden');
        userMenu.classList.remove('hidden');
        userName.textContent = currentUser.username;
    }
    
    function showLoginForm() {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    }
    
    function showRegisterForm() {
        loginTab.classList.remove('active');
        registerTab.classList.add('active');
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
    }
    
    // Theme Functions
    function loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    }
    
    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    }
    
    function updateThemeIcon(theme) {
        const icon = themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
    
    // Task Functions
    async function loadTasks() {
        try {
            const response = await fetch('/api/tasks');
            
            if (response.ok) {
                const data = await response.json();
                tasks = data.tasks;
                renderTasks();
                updateCategoryFilter();
            } else {
                showToast('Failed to load tasks', 'error');
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
            showToast('An error occurred while loading tasks', 'error');
        }
    }
    
    function renderTasks() {
        const categoryFilter = filterCategory.value;
        const statusFilter = filterStatus.value;
        const sortBy = filterSort.value;
        
        let filteredTasks = [...tasks];
        
        // Apply filters
        if (categoryFilter !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.category === categoryFilter);
        }
        
        if (statusFilter === 'pending') {
            filteredTasks = filteredTasks.filter(task => !task.completed);
        } else if (statusFilter === 'completed') {
            filteredTasks = filteredTasks.filter(task => task.completed);
        }
        
        // Apply sorting
        if (sortBy === 'newest') {
            filteredTasks.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        } else if (sortBy === 'oldest') {
            filteredTasks.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        } else if (sortBy === 'deadline') {
            filteredTasks.sort((a, b) => {
                if (!a.deadline) return 1;
                if (!b.deadline) return -1;
                return new Date(a.deadline) - new Date(b.deadline);
            });
        }
        
        // Clear task list
        taskList.innerHTML = '';
        
        // Render tasks
        if (filteredTasks.length === 0) {
            taskList.innerHTML = '<p class="no-tasks">No tasks found</p>';
            return;
        }
        
        filteredTasks.forEach(task => {
            const taskItem = createTaskElement(task);
            taskList.appendChild(taskItem);
        });
    }
    
    function createTaskElement(task) {
        const taskItem = document.createElement('div');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.dataset.taskId = task.id;
        
        const taskCheckbox = document.createElement('div');
        taskCheckbox.className = `task-checkbox ${task.completed ? 'checked' : ''}`;
        taskCheckbox.innerHTML = task.completed ? '<i class="fas fa-check"></i>' : '';
        taskCheckbox.addEventListener('click', () => toggleTaskComplete(task.id));
        
        const taskContent = document.createElement('div');
        taskContent.className = 'task-content';
        
        const taskTitle = document.createElement('div');
        taskTitle.className = 'task-title';
        taskTitle.textContent = task.title;
        
        const taskMeta = document.createElement('div');
        taskMeta.className = 'task-meta';
        
        const taskCategory = document.createElement('span');
        taskCategory.className = 'task-category';
        taskCategory.textContent = task.category;
        
        taskMeta.appendChild(taskCategory);
        
        if (task.deadline) {
            const taskDeadline = document.createElement('span');
            taskDeadline.className = 'task-deadline';
            
            const deadlineDate = new Date(task.deadline);
            const now = new Date();
            
            if (deadlineDate < now && !task.completed) {
                taskDeadline.classList.add('overdue');
            }
            
            taskDeadline.innerHTML = `<i class="fas fa-calendar-alt"></i> ${formatDate(deadlineDate)}`;
            taskMeta.appendChild(taskDeadline);
        }
        
        taskContent.appendChild(taskTitle);
        taskContent.appendChild(taskMeta);
        
        const taskActions = document.createElement('div');
        taskActions.className = 'task-actions';
        
        const editBtn = document.createElement('button');
        editBtn.className = 'task-action-btn edit';
        editBtn.innerHTML = '<i class="fas fa-edit"></i>';
        editBtn.addEventListener('click', () => editTask(task.id));
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-action-btn delete';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
        
        taskActions.appendChild(editBtn);
        taskActions.appendChild(deleteBtn);
        
        taskItem.appendChild(taskCheckbox);
        taskItem.appendChild(taskContent);
        taskItem.appendChild(taskActions);
        
        return taskItem;
    }
    
    async function toggleTaskComplete(taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;
        
        try {
            const response = await fetch(`/api/tasks/${taskId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ completed: !task.completed })
            });
            
            if (response.ok) {
                task.completed = !task.completed;
                renderTasks();
                loadDashboard();
                
                if (task.completed) {
                    playSound(completeSound);
                    showToast('Task completed!', 'success');
                }
            } else {
                showToast('Failed to update task', 'error');
            }
        } catch (error) {
            console.error('Error updating task:', error);
            showToast('An error occurred while updating the task', 'error');
        }
    }
    
    function editTask(taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;
        
        editingTaskId = taskId;
        
        document.getElementById('modal-title').textContent = 'Edit Task';
        document.getElementById('task-id').value = task.id;
        document.getElementById('task-title').value = task.title;
        document.getElementById('task-description').value = task.description || '';
        document.getElementById('task-category').value = task.category;
        
        if (task.deadline) {
            const deadline = new Date(task.deadline);
            const formattedDeadline = deadline.toISOString().slice(0, 16);
            document.getElementById('task-deadline').value = formattedDeadline;
        } else {
            document.getElementById('task-deadline').value = '';
        }
        
        openTaskModal();
    }
    
    async function deleteTask(taskId) {
        if (!confirm('Are you sure you want to delete this task?')) return;
        
        try {
            const response = await fetch(`/api/tasks/${taskId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                tasks = tasks.filter(t => t.id !== taskId);
                renderTasks();
                loadDashboard();
                playSound(deleteSound);
                showToast('Task deleted successfully', 'info');
            } else {
                showToast('Failed to delete task', 'error');
            }
        } catch (error) {
            console.error('Error deleting task:', error);
            showToast('An error occurred while deleting the task', 'error');
        }
    }
    
    async function handleTaskSubmit(e) {
        e.preventDefault();
        
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-description').value;
        const category = document.getElementById('task-category').value;
        const deadline = document.getElementById('task-deadline').value;
        
        const taskData = {
            title,
            description,
            category,
            deadline: deadline ? new Date(deadline).toISOString() : null
        };
        
        try {
            let response;
            
            if (editingTaskId) {
                // Update existing task
                response = await fetch(`/api/tasks/${editingTaskId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(taskData)
                });
            } else {
                // Create new task
                response = await fetch('/api/tasks', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(taskData)
                });
            }
            
            if (response.ok) {
                closeTaskModal();
                loadTasks();
                loadDashboard();
                playSound(addSound);
                showToast(editingTaskId ? 'Task updated successfully' : 'Task created successfully', 'success');
            } else {
                const data = await response.json();
                showToast(data.error || 'Failed to save task', 'error');
            }
        } catch (error) {
            console.error('Error saving task:', error);
            showToast('An error occurred while saving the task', 'error');
        }
    }
    
    function openTaskModal() {
        taskModal.classList.add('active');
    }
    
    function closeTaskModal() {
        taskModal.classList.remove('active');
        taskForm.reset();
        editingTaskId = null;
        document.getElementById('modal-title').textContent = 'Add New Task';
    }
    
    function updateCategoryFilter() {
        const categories = [...new Set(tasks.map(task => task.category))];
        
        // Clear existing options except "All Categories"
        while (filterCategory.children.length > 1) {
            filterCategory.removeChild(filterCategory.lastChild);
        }
        
        // Add category options
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            filterCategory.appendChild(option);
        });
    }
    
    // Dashboard Functions
    async function loadDashboard() {
        try {
            const response = await fetch('/api/dashboard');
            
            if (response.ok) {
                const data = await response.json();
                renderDashboard(data);
            } else {
                showToast('Failed to load dashboard', 'error');
            }
        } catch (error) {
            console.error('Error loading dashboard:', error);
            showToast('An error occurred while loading the dashboard', 'error');
        }
    }
    
    function renderDashboard(data) {
        // Update stats
        document.getElementById('total-tasks').textContent = data.total_tasks;
        document.getElementById('pending-tasks').textContent = data.pending_tasks;
        document.getElementById('completed-tasks').textContent = data.completed_tasks;
        
        // Render category chart
        renderCategoryChart(data.tasks_by_category);
        
        // Render upcoming deadlines
        renderUpcomingDeadlines(data.upcoming_deadlines);
    }
    
    function renderCategoryChart(tasksByCategory) {
        const chartContainer = document.getElementById('category-chart');
        chartContainer.innerHTML = '';
        
        const categories = Object.keys(tasksByCategory);
        const counts = Object.values(tasksByCategory);
        const maxCount = Math.max(...counts, 1);
        
        categories.forEach((category, index) => {
            const barContainer = document.createElement('div');
            barContainer.style.display = 'flex';
            barContainer.style.flexDirection = 'column';
            barContainer.style.alignItems = 'center';
            barContainer.style.height = '100%';
            barContainer.style.justifyContent = 'flex-end';
            
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.height = `${(counts[index] / maxCount) * 100}%`;
            
            const barValue = document.createElement('div');
            barValue.className = 'bar-value';
            barValue.textContent = counts[index];
            
            const barLabel = document.createElement('div');
            barLabel.className = 'bar-label';
            barLabel.textContent = category;
            
            bar.appendChild(barValue);
            bar.appendChild(barLabel);
            barContainer.appendChild(bar);
            chartContainer.appendChild(barContainer);
        });
    }
    
    function renderUpcomingDeadlines(deadlines) {
        const deadlineList = document.getElementById('upcoming-deadlines-list');
        deadlineList.innerHTML = '';
        
        if (deadlines.length === 0) {
            deadlineList.innerHTML = '<p class="no-deadlines">No upcoming deadlines</p>';
            return;
        }
        
        deadlines.forEach(task => {
            const deadlineItem = document.createElement('div');
            deadlineItem.className = 'deadline-item';
            
            const deadlineTitle = document.createElement('div');
            deadlineTitle.className = 'deadline-title';
            deadlineTitle.textContent = task.title;
            
            const deadlineDate = document.createElement('div');
            deadlineDate.className = 'deadline-date';
            deadlineDate.innerHTML = `<i class="fas fa-calendar-alt"></i> ${formatDate(new Date(task.deadline))}`;
            
            deadlineItem.appendChild(deadlineTitle);
            deadlineItem.appendChild(deadlineDate);
            deadlineList.appendChild(deadlineItem);
        });
    }
    
    // Utility Functions
    function formatDate(date) {
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        return date.toLocaleDateString(undefined, options);
    }
    
    function playSound(audio) {
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(e => console.error('Error playing sound:', e));
        }
    }
    
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'fa-info-circle';
        if (type === 'success') icon = 'fa-check-circle';
        else if (type === 'error') icon = 'fa-exclamation-circle';
        else if (type === 'warning') icon = 'fa-exclamation-triangle';
        
        toast.innerHTML = `
            <div class="toast-icon"><i class="fas ${icon}"></i></div>
            <div class="toast-message">${message}</div>
        `;
        
        toastContainer.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                toastContainer.removeChild(toast);
            }, 300);
        }, 3000);
    }
});