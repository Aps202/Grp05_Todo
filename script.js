// Application State
let todos = [];
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const dateDisplay = document.getElementById('date-display');
const itemsLeft = document.getElementById('items-left');
const clearCompletedBtn = document.getElementById('clear-completed');

// Filter Buttons
const filterBtns = {
    all: document.getElementById('filter-all'),
    active: document.getElementById('filter-active'),
    completed: document.getElementById('filter-completed')
};

// Count Badges
const countBadges = {
    all: document.getElementById('count-all'),
    active: document.getElementById('count-active'),
    completed: document.getElementById('count-completed')
};

// Default Tasks for First-Time Users
const defaultTodos = [
    { id: '1', text: 'Welcome to FocusFlow! 🚀', completed: false },
    { id: '2', text: 'Tap the circle to mark a task as completed', completed: true },
    { id: '3', text: 'Filter tasks using the tabs above', completed: false },
    { id: '4', text: 'Swipe or click the trash icon to delete', completed: false }
];

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initDate();
    loadTodos();
    setupEventListeners();
    render();
});

// Display Current Date
function initDate() {
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    const today = new Date();
    dateDisplay.textContent = today.toLocaleDateString('en-US', options);
}

// Load tasks from LocalStorage
function loadTodos() {
    const storedTodos = localStorage.getItem('focusflow_todos');
    if (storedTodos) {
        todos = JSON.parse(storedTodos);
    } else {
        todos = [...defaultTodos];
        saveTodos();
    }
}

// Save tasks to LocalStorage
function saveTodos() {
    localStorage.setItem('focusflow_todos', JSON.stringify(todos));
}

// Set up all event listeners
function setupEventListeners() {
    // Form submission to add new task
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text) {
            addTodo(text);
            todoInput.value = '';
        }
    });

    // Event delegation on task list (toggling and deleting)
    todoList.addEventListener('click', (e) => {
        const itemEl = e.target.closest('.todo-item');
        if (!itemEl) return;
        
        const id = itemEl.dataset.id;

        // If clicking delete button
        if (e.target.closest('.delete-btn')) {
            e.stopPropagation();
            deleteTodo(id, itemEl);
            return;
        }

        // If clicking the text or custom checkbox
        if (e.target.closest('.todo-content')) {
            toggleTodo(id);
        }
    });

    // Filter Buttons action
    Object.keys(filterBtns).forEach(filter => {
        filterBtns[filter].addEventListener('click', () => {
            setFilter(filter);
        });
    });

    // Clear completed tasks
    clearCompletedBtn.addEventListener('click', clearCompleted);
}

// Add a new todo item
function addTodo(text) {
    const newTodo = {
        id: Date.now().toString(),
        text: text,
        completed: false
    };
    
    // Add to state
    todos.unshift(newTodo); // Add to the top of the list
    saveTodos();
    render();
}

// Toggle task completion
function toggleTodo(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveTodos();
    render();
}

// Delete todo with slide-out animation
function deleteTodo(id, itemEl) {
    // Add animation class
    itemEl.classList.add('slide-out');
    
    // Wait for the CSS transition to complete, then remove from DOM and state
    itemEl.addEventListener('animationend', () => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        render();
    }, { once: true });
}

// Clear all completed tasks
function clearCompleted() {
    // Filter out completed ones
    const completedItems = todos.filter(todo => todo.completed);
    if (completedItems.length === 0) return;

    // Optional: add slide-out class to all completed elements first for transition
    const completedEls = todoList.querySelectorAll('.todo-item.completed');
    completedEls.forEach(el => el.classList.add('slide-out'));

    // Wait for transition before deleting
    setTimeout(() => {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        render();
    }, 250);
}

// Filter switching
function setFilter(filter) {
    currentFilter = filter;
    
    // Update active class on filter buttons
    Object.keys(filterBtns).forEach(key => {
        if (key === filter) {
            filterBtns[key].classList.add('active');
        } else {
            filterBtns[key].classList.remove('active');
        }
    });

    render();
}

// Update badges and footer remaining task counts
function updateStats() {
    const totalCount = todos.length;
    const activeCount = todos.filter(todo => !todo.completed).length;
    const completedCount = totalCount - activeCount;

    // Update filter badge counts
    countBadges.all.textContent = totalCount;
    countBadges.active.textContent = activeCount;
    countBadges.completed.textContent = completedCount;

    // Update remaining count text
    itemsLeft.textContent = `${activeCount} ${activeCount === 1 ? 'item' : 'items'} remaining`;

    // Toggle Clear Completed visibility
    if (completedCount > 0) {
        clearCompletedBtn.style.opacity = '1';
        clearCompletedBtn.style.pointerEvents = 'auto';
    } else {
        clearCompletedBtn.style.opacity = '0.5';
        clearCompletedBtn.style.pointerEvents = 'none';
    }
}

// Render todos list based on state and current filter
function render() {
    // Update count labels and stats
    updateStats();

    // Filter tasks
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    // Clear current DOM list
    todoList.innerHTML = '';

    // Show empty state if no tasks match the filter
    if (filteredTodos.length === 0) {
        emptyState.style.display = 'flex';
        todoList.style.display = 'none';
        
        // Dynamic empty state text
        const emptyText = emptyState.querySelector('p');
        const emptyIcon = emptyState.querySelector('i');
        
        if (currentFilter === 'active') {
            emptyText.textContent = "No active tasks! You are all caught up.";
            emptyIcon.className = "fa-regular fa-circle-check";
        } else if (currentFilter === 'completed') {
            emptyText.textContent = "No completed tasks yet. Keep moving forward!";
            emptyIcon.className = "fa-solid fa-circle-check";
        } else {
            emptyText.textContent = "No tasks yet. Add one to get started!";
            emptyIcon.className = "fa-regular fa-clipboard";
        }
    } else {
        emptyState.style.display = 'none';
        todoList.style.display = 'flex';

        // Render each task item
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;
            
            li.innerHTML = `
                <div class="todo-content" role="checkbox" aria-checked="${todo.completed}">
                    <div class="custom-checkbox">
                        <i class="fa-solid fa-check"></i>
                    </div>
                    <span class="todo-text">${escapeHtml(todo.text)}</span>
                </div>
                <button class="delete-btn" aria-label="Delete task: ${todo.text}">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            `;
            
            todoList.appendChild(li);
        });
    }
}

// Helper to escape HTML to prevent XSS issues
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}
