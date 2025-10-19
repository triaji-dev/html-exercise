// ================================
// HTML Practice Hub - Main JS
// Homepage Logic & Authentication
// ================================

// Global state
let currentUser = null;
let userProgress = null;

// DOM Elements
const authSection = document.getElementById('authSection');
const heroSection = document.getElementById('heroSection');
const levelsSection = document.getElementById('levelsSection');
const certificateCta = document.getElementById('certificateCta');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const userEmail = document.getElementById('userEmail');
const logoutBtn = document.getElementById('logoutBtn');
const loginBtn = document.getElementById('loginBtn');
const loadingOverlay = document.getElementById('loadingOverlay');

// Initialize app on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

// Initialize application
async function initializeApp() {
    showLoading(true);
    
    try {
        // Check if user is already logged in
        const token = localStorage.getItem('token');
        
        if (token) {
            await loadUserData();
        } else {
            showAuthSection();
        }
        
    } catch (error) {
        console.error('Initialization error:', error);
        showAuthSection();
    } finally {
        showLoading(false);
    }
}

// Load user data and progress
async function loadUserData() {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            showAuthSection();
            return;
        }

        // Fetch user progress
        const response = await fetch('/api/progress', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            userProgress = data.progress;
            
            // Extract email from token (simple decode)
            const tokenPayload = JSON.parse(atob(token.split('.')[1]));
            currentUser = { email: tokenPayload.email };
            
            showMainInterface();
        } else {
            // Token might be expired or invalid
            localStorage.removeItem('token');
            showAuthSection();
        }
        
    } catch (error) {
        console.error('Error loading user data:', error);
        localStorage.removeItem('token');
        showAuthSection();
    }
}

// Show main interface with levels
function showMainInterface() {
    console.log('🎯 Showing main interface...');
    
    // Hide auth, show main content (with null checks)
    if (authSection) authSection.style.display = 'none';
    if (heroSection) heroSection.style.display = 'block';
    if (levelsSection) levelsSection.style.display = 'grid';
    
    // Update navigation (with null checks)
    if (userEmail && currentUser) {
        userEmail.textContent = currentUser.email;
        userEmail.style.display = 'inline';
    }
    if (logoutBtn) logoutBtn.style.display = 'inline-block';
    if (loginBtn) loginBtn.style.display = 'none';
    
    // Update level cards based on progress
    updateLevelCards();
    
    // Show certificate CTA if user has completed levels
    checkCertificateEligibility();
    
    console.log('✅ Main interface shown successfully');
}

// Show authentication section
function showAuthSection() {
    authSection.style.display = 'flex';
    heroSection.style.display = 'none';
    levelsSection.style.display = 'none';
    certificateCta.style.display = 'none';
    
    // Update navigation
    userEmail.style.display = 'none';
    logoutBtn.style.display = 'none';
    loginBtn.style.display = 'inline-block';
}

// Update level cards based on user progress
function updateLevelCards() {
    if (!userProgress) {
        console.warn('No user progress available');
        return;
    }
    
    const beginnerCard = document.getElementById('beginnerCard');
    const intermediateCard = document.getElementById('intermediateCard');
    const advancedCard = document.getElementById('advancedCard');
    
    const beginnerScore = userProgress.beginner || 0;
    const intermediateScore = userProgress.intermediate || 0;
    const advancedScore = userProgress.advanced || 0;
    
    console.log('📊 Updating level cards:', { beginnerScore, intermediateScore, advancedScore });
    
    // Update beginner (always unlocked)
    updateProgressCard('beginner', beginnerScore);
    if (beginnerCard) beginnerCard.classList.remove('locked');
    
    // Update intermediate (unlocked if beginner >= 80%)
    updateProgressCard('intermediate', intermediateScore);
    if (intermediateCard) {
        if (beginnerScore >= 80) {
            intermediateCard.classList.remove('locked');
        } else {
            intermediateCard.classList.add('locked');
        }
    }
    
    // Update advanced (unlocked if intermediate >= 80%)
    updateProgressCard('advanced', advancedScore);
    if (advancedCard) {
        if (intermediateScore >= 80) {
            advancedCard.classList.remove('locked');
        } else {
            advancedCard.classList.add('locked');
        }
    }
}

// Update individual progress card
function updateProgressCard(level, score) {
    const progressFill = document.getElementById(`${level}Progress`);
    const scoreText = document.getElementById(`${level}Score`);
    
    if (progressFill && scoreText) {
        progressFill.style.width = `${score}%`;
        
        if (score > 0) {
            scoreText.textContent = `${score}% completed`;
        } else {
            scoreText.textContent = level === 'beginner' ? 'Not started' : 'Locked';
        }
    }
}

// Check if user is eligible for certificate
function checkCertificateEligibility() {
    const beginnerScore = userProgress.beginner || 0;
    const intermediateScore = userProgress.intermediate || 0;
    const advancedScore = userProgress.advanced || 0;
    
    const allLevelsCompleted = beginnerScore >= 80 && 
                              intermediateScore >= 80 && 
                              advancedScore >= 80;
    
    if (allLevelsCompleted) {
        certificateCta.style.display = 'block';
    } else {
        certificateCta.style.display = 'none';
    }
}

// Authentication Functions
async function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    if (!email || !password) {
        showError(errorDiv, 'Please enter both email and password');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store token
            localStorage.setItem('token', data.token);
            
            // Update user data
            currentUser = data.user;
            userProgress = data.user.progress;
            
            // Clear form
            document.getElementById('loginEmail').value = '';
            document.getElementById('loginPassword').value = '';
            hideError(errorDiv);
            
            // Show main interface
            showMainInterface();
            
        } else {
            showError(errorDiv, data.error || 'Login failed');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showError(errorDiv, 'Network error. Please try again.');
    } finally {
        showLoading(false);
    }
}

async function handleRegister() {
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const errorDiv = document.getElementById('registerError');
    
    if (!email || !password) {
        showError(errorDiv, 'Please enter both email and password');
        return;
    }
    
    if (password.length < 6) {
        showError(errorDiv, 'Password must be at least 6 characters long');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Clear form
            document.getElementById('registerEmail').value = '';
            document.getElementById('registerPassword').value = '';
            hideError(errorDiv);
            
            // Show success message and switch to login
            alert('Registration successful! Please login with your credentials.');
            toggleAuthForm();
            
        } else {
            showError(errorDiv, data.error || 'Registration failed');
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        showError(errorDiv, 'Network error. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Toggle between login and register forms
function toggleAuthForm() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm.style.display === 'none') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    }
    
    // Clear any error messages
    hideError(document.getElementById('loginError'));
    hideError(document.getElementById('registerError'));
}

// Logout function
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('token');
        currentUser = null;
        userProgress = null;
        showAuthSection();
    }
}

// Attach logout to button
if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
}

// Utility Functions
function showError(errorElement, message) {
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function hideError(errorElement) {
    if (errorElement) {
        errorElement.style.display = 'none';
    }
}

function showLoading(show) {
    if (loadingOverlay) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
}

// Show notification message
function showNotification(message, type = 'info') {
    // Create notification element if it doesn't exist
    let notification = document.getElementById('notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'notification';
        notification.className = 'notification';
        document.body.appendChild(notification);
    }
    
    // Set content and type
    notification.textContent = message;
    notification.className = `notification notification-${type} show`;
    
    // Auto hide after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Handle Enter key in forms
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const activeForm = document.querySelector('.auth-form:not([style*="display: none"])');
        
        if (activeForm) {
            if (activeForm.id === 'loginForm') {
                handleLogin();
            } else if (activeForm.id === 'registerForm') {
                handleRegister();
            }
        }
    }
});

// Demo Mode - Quick access without signup
function enterDemoMode() {
    console.log('🚀 Starting demo mode...');
    
    try {
        // Clear any existing auth data
        localStorage.removeItem('token');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('isDemo');
        localStorage.removeItem('demoProgress');
        
        // Store demo session
        const demoToken = 'demo-token-' + Date.now();
        localStorage.setItem('token', demoToken);
        localStorage.setItem('userEmail', 'demo@htmlpractice.com');
        localStorage.setItem('isDemo', 'true');
        
        // Set demo progress 
        const demoProgress = {
            beginner: 0,     // Start fresh for better demo
            intermediate: 0, 
            advanced: 0      
        };
        
        localStorage.setItem('demoProgress', JSON.stringify(demoProgress));
        
        console.log('✅ Demo mode setup completed');
        console.log('Token:', demoToken);
        console.log('isDemo:', localStorage.getItem('isDemo'));
        
        // Verify data is set
        const verification = {
            token: localStorage.getItem('token'),
            email: localStorage.getItem('userEmail'),
            isDemo: localStorage.getItem('isDemo'),
            progress: localStorage.getItem('demoProgress')
        };
        
        console.log('🔍 Verification:', verification);
        
        // Show confirmation and redirect
        alert('🚀 Demo Mode Activated!\n\nRedirecting to Level 1 Quiz...');
        
        // Small delay to ensure localStorage is written
        setTimeout(() => {
            console.log('🎯 Redirecting to quiz...');
            window.location.href = '/quiz?level=beginner';
        }, 100);
        
    } catch (error) {
        console.error('Demo mode error:', error);
        alert('❌ Failed to start demo mode: ' + error.message);
    }
}

// Check if user is in demo mode
function isDemoMode() {
    return localStorage.getItem('isDemo') === 'true';
}

// Modified loadUserData to handle demo mode
async function loadUserData() {
    const token = localStorage.getItem('token');
    const userEmail = localStorage.getItem('userEmail');
    
    if (!token || !userEmail) {
        throw new Error('No authentication found');
    }
    
    // Handle demo mode
    if (isDemoMode()) {
        currentUser = {
            email: userEmail,
            userId: 'demo',
            token: token,
            isDemo: true
        };
        
        // Load demo progress
        const demoProgress = localStorage.getItem('demoProgress');
        userProgress = demoProgress ? JSON.parse(demoProgress) : { beginner: 0, intermediate: 0, advanced: 0 };
        
        showMainInterface();
        return;
    }
    
    // Normal user mode - fetch from API
    try {
        const response = await fetch('/api/progress', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load user data');
        }
        
        const progressData = await response.json();
        
        // Convert progress array to object
        userProgress = {
            beginner: 0,
            intermediate: 0,
            advanced: 0
        };
        
        // Map level numbers to names
        const levelMap = { 1: 'beginner', 2: 'intermediate', 3: 'advanced' };
        
        progressData.forEach(record => {
            const levelName = levelMap[record.level];
            if (levelName) {
                userProgress[levelName] = record.score;
            }
        });
        
        currentUser = { email: userEmail, token: token };
        showMainInterface();
        
    } catch (error) {
        console.error('Error loading user data:', error);
        throw error;
    }
}

// Helper functions for other pages
function showAbout() {
    alert(`HTML Practice Hub

An interactive platform for mastering HTML through hands-on practice.

Features:
• Progressive learning system with 3 difficulty levels
• 120+ carefully crafted questions
• Instant feedback and detailed explanations  
• Performance tracking and analytics
• Printable certificates for achievements
• Responsive design for all devices

Built with vanilla HTML, CSS, and JavaScript.`);
}

function showHelp() {
    alert(`How to Use HTML Practice Hub:

1. Register/Login: Create an account to track your progress
2. Start with Beginner: Complete basic HTML concepts
3. Score 80%+: Unlock the next difficulty level  
4. Take Quiz: Answer 40 random questions per level
5. Review Results: Analyze your performance by topic
6. Earn Certificate: Complete all levels with 80%+ scores

Tips:
• Take your time - there's no time limit
• Mark questions for review if uncertain
• Study the explanations for wrong answers
• Practice multiple times to improve scores

Need more help? The questions include links to W3Schools for further learning.`);
}

// Export functions for global access
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.toggleAuthForm = toggleAuthForm;
window.enterDemoMode = enterDemoMode;
window.showAbout = showAbout;
window.showHelp = showHelp;