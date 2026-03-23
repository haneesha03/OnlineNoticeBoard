const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let editingNoticeId = null;

// ==================== AUTH FUNCTIONS ====================

// Check if user is logged in (check localStorage for token)
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        currentUser = JSON.parse(user);
        updateAuthUI();
        return true;
    }
    return false;
}

// Update UI based on auth status
function updateAuthUI() {
    const authLink = document.getElementById('authLink');
    const logoutLink = document.getElementById('logoutLink');
    const userInfo = document.getElementById('userInfo');
    const staffActions = document.getElementById('staffActions');

    if (currentUser) {
        if (authLink) authLink.style.display = 'none';
        if (logoutLink) {
            logoutLink.style.display = 'inline-block';
            logoutLink.textContent = 'Logout';
            logoutLink.href = '#';
            logoutLink.onclick = (e) => {
                e.preventDefault();
                logout();
            };
        }
        if (userInfo) userInfo.textContent = `👤 ${currentUser.name} (${currentUser.role})`;
        
        // Show staff actions only for staff
        if (staffActions && currentUser.role === 'staff') {
            staffActions.style.display = 'block';
        }
    } else {
        if (authLink) {
            authLink.style.display = 'inline-block';
            authLink.textContent = 'Admin Login';
            authLink.href = '#';
        }
        if (logoutLink) logoutLink.style.display = 'none';
        if (userInfo) userInfo.textContent = '';
        if (staffActions) staffActions.style.display = 'none';
    }
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    updateAuthUI();
    displayNotices();
    alert('Logged out successfully');
    if (window.location.pathname.includes('admin.html')) {
        window.location.href = 'index.html';
    }
}

// Show login modal
function showLoginModal() {
    const loginHTML = `
        <div id="loginModal" class="modal" style="display: block;">
            <div class="modal-content">
                <span class="close" onclick="closeLoginModal()">&times;</span>
                <h2>Login</h2>
                <form id="loginForm" onsubmit="handleLogin(event)">
                    <label for="loginEmail">Email:</label>
                    <input type="email" id="loginEmail" required>
                    
                    <label for="loginPassword">Password:</label>
                    <input type="password" id="loginPassword" required>
                    
                    <p style="font-size: 0.9em; color: #666;">
                        <strong>Demo Credentials:</strong><br>
                        Staff: staff@college.com / staff123<br>
                        Student: student@college.com / student123
                    </p>
                    
                    <button type="submit">Login</button>
                    <p id="loginError" style="color: red; display: none;"></p>
                </form>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', loginHTML);
}

function closeLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) modal.remove();
}

// Handle login
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const loginError = document.getElementById('loginError');
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            loginError.textContent = data.error || 'Login failed';
            loginError.style.display = 'block';
            return;
        }
        
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        currentUser = data.user;
        
        updateAuthUI();
        closeLoginModal();
        displayNotices();
        
        alert(`Welcome ${currentUser.name}!`);
        
        if (currentUser.role === 'staff') {
            window.location.href = 'index.html';
        }
    } catch (err) {
        console.error('Login error:', err);
        loginError.textContent = 'Server error. Please try again.';
        loginError.style.display = 'block';
    }
}

// ==================== NOTICE FUNCTIONS ====================

// Get token for API requests
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    if (!token) return { 'Content-Type': 'application/json' };
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    };
}

// Fetch and display all notices
async function displayNotices(filterText = '', filterCategory = '') {
    try {
        const response = await fetch(`${API_URL}/notices`);
        if (!response.ok) throw new Error('Failed to fetch notices');
        
        const notices = await response.json();
        const container = document.getElementById('noticesContainer');
        const noNotices = document.getElementById('noNotices');
        
        if (!container) return;
        
        // Filter notices
        const filtered = notices.filter(notice => {
            const matchesText = notice.title.toLowerCase().includes(filterText.toLowerCase());
            const matchesCategory = filterCategory ? notice.category === filterCategory : true;
            return matchesText && matchesCategory;
        });
        
        container.innerHTML = '';
        
        if (filtered.length === 0) {
            if (noNotices) noNotices.style.display = 'block';
            return;
        }
        
        if (noNotices) noNotices.style.display = 'none';
        
        filtered.forEach(notice => {
            const card = createNoticeCard(notice);
            container.appendChild(card);
        });
    } catch (err) {
        console.error('Error fetching notices:', err);
        const container = document.getElementById('noticesContainer');
        if (container) container.innerHTML = '<p style="text-align: center; color: red;">Error loading notices</p>';
    }
}

// Create notice card element
function createNoticeCard(notice) {
    const card = document.createElement('div');
    card.className = 'notice-card';
    
    const title = document.createElement('h3');
    title.textContent = notice.title;
    
    const category = document.createElement('div');
    category.className = 'category';
    category.textContent = notice.category;
    
    const date = document.createElement('div');
    date.className = 'date';
    date.textContent = new Date(notice.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    
    const author = document.createElement('div');
    author.className = 'author';
    author.textContent = `By: ${notice.author}`;
    
    const content = document.createElement('p');
    content.textContent = notice.content;
    
    card.appendChild(title);
    card.appendChild(category);
    card.appendChild(date);
    card.appendChild(author);
    card.appendChild(content);
    
    // Show edit/delete buttons for staff
    if (currentUser && currentUser.role === 'staff') {
        const actions = document.createElement('div');
        actions.className = 'notice-actions';
        
        const editBtn = document.createElement('button');
        editBtn.className = 'btn btn-edit';
        editBtn.textContent = 'Edit';
        editBtn.onclick = () => editNotice(notice);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-danger';
        deleteBtn.textContent = 'Delete';
        deleteBtn.onclick = () => deleteNotice(notice.id);
        
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);
        card.appendChild(actions);
    }
    
    return card;
}

// Handle notice form submission (add or edit)
async function handleNoticeSubmit(event) {
    event.preventDefault();
    
    const title = document.getElementById('noticeTitle').value;
    const content = document.getElementById('noticeContent').value;
    const category = document.getElementById('noticeCategory').value;
    const messageEl = document.getElementById('message');
    const errorMessageEl = document.getElementById('errorMessage');
    
    // Hide messages
    if (messageEl) messageEl.style.display = 'none';
    if (errorMessageEl) errorMessageEl.style.display = 'none';
    
    try {
        let response;
        
        if (editingNoticeId) {
            // Update existing notice
            response = await fetch(`${API_URL}/notices/${editingNoticeId}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ title, content, category }),
            });
        } else {
            // Create new notice
            response = await fetch(`${API_URL}/notices`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ title, content, category }),
            });
        }
        
        const data = await response.json();
        
        if (!response.ok) {
            if (errorMessageEl) {
                errorMessageEl.textContent = data.error || 'Failed to save notice';
                errorMessageEl.style.display = 'block';
            }
            return;
        }
        
        if (messageEl) {
            messageEl.textContent = editingNoticeId ? 'Notice updated successfully!' : 'Notice published successfully!';
            messageEl.style.display = 'block';
        }
        
        document.getElementById('noticeForm').reset();
        editingNoticeId = null;
        
        setTimeout(() => {
            if (document.getElementById('noticeModal')) {
                document.getElementById('noticeModal').style.display = 'none';
            }
            displayNotices();
        }, 1500);
    } catch (err) {
        console.error('Error saving notice:', err);
        if (errorMessageEl) {
            errorMessageEl.textContent = 'Server error. Please try again.';
            errorMessageEl.style.display = 'block';
        }
    }
}

// Edit notice
function editNotice(notice) {
    editingNoticeId = notice.id;
    document.getElementById('noticeTitle').value = notice.title;
    document.getElementById('noticeContent').value = notice.content;
    document.getElementById('noticeCategory').value = notice.category;
    
    const modalTitle = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('submitBtn');
    if (modalTitle) modalTitle.textContent = 'Edit Notice';
    if (submitBtn) submitBtn.textContent = 'Update Notice';
    
    const modal = document.getElementById('noticeModal');
    if (modal) modal.style.display = 'block';
}

// Delete notice
async function deleteNotice(noticeId) {
    if (!confirm('Delete this notice? This action cannot be undone.')) return;
    
    try {
        const response = await fetch(`${API_URL}/notices/${noticeId}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
        
        if (!response.ok) throw new Error('Failed to delete notice');
        
        alert('Notice deleted successfully');
        displayNotices();
    } catch (err) {
        console.error('Error deleting notice:', err);
        alert('Error deleting notice');
    }
}

// ==================== EVENT LISTENERS ====================

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing...');
    checkAuth();
    
    // Admin login button handler
    const authLink = document.getElementById('authLink');
    if (authLink) {
        authLink.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Admin login clicked');
            showLoginModal();
        });
    }
    
    // Filter listeners
    const searchBar = document.getElementById('searchBar');
    const categoryFilter = document.getElementById('categoryFilter');
    
    if (searchBar) {
        searchBar.addEventListener('input', () => {
            const text = searchBar.value;
            const cat = categoryFilter ? categoryFilter.value : '';
            displayNotices(text, cat);
        });
    }
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', () => {
            const text = searchBar ? searchBar.value : '';
            const cat = categoryFilter.value;
            displayNotices(text, cat);
        });
    }
    
    // Notice form listener
    const noticeForm = document.getElementById('noticeForm');
    if (noticeForm) {
        noticeForm.addEventListener('submit', handleNoticeSubmit);
    }
    
    // Modal for index.html
    const addNoticeBtn = document.getElementById('addNoticeBtn');
    const noticeModal = document.getElementById('noticeModal');
    const closeBtn = document.querySelector('.close');
    
    if (addNoticeBtn && noticeModal) {
        addNoticeBtn.addEventListener('click', () => {
            editingNoticeId = null;
            document.getElementById('noticeForm').reset();
            const modalTitle = document.getElementById('modalTitle');
            const submitBtn = document.getElementById('submitBtn');
            if (modalTitle) modalTitle.textContent = 'Add New Notice';
            if (submitBtn) submitBtn.textContent = 'Publish Notice';
            noticeModal.style.display = 'block';
        });
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                noticeModal.style.display = 'none';
            });
        }
        
        window.addEventListener('click', (event) => {
            if (event.target === noticeModal) {
                noticeModal.style.display = 'none';
            }
        });
    }
    
    // Initial display
    displayNotices();
});
