// ================================
// HTML Practice Hub - Certification JS
// Certificate Logic & Progress Display
// ================================

// Global state
let userProgress = null;
let userEmail = null;
let isQualified = false;

// DOM Elements
let certificateContainer, progressContainer, loadingOverlay;
let certificateName, certificateDate, certificateId;
let beginnerCertScore, intermediateCertScore, advancedCertScore, overallScore;
let beginnerStatus, intermediateStatus, advancedStatus;
let beginnerProgressBar, intermediateProgressBar, advancedProgressBar;
let beginnerProgressScore, intermediateProgressScore, advancedProgressScore;
let nextSteps, learningStats;
let printBtn, downloadBtn, shareBtn;

// Initialize certification page
document.addEventListener('DOMContentLoaded', () => {
    initializeDOMElements();
    loadCertificationData();
});

// Initialize DOM elements
function initializeDOMElements() {
    certificateContainer = document.getElementById('certificateContainer');
    progressContainer = document.getElementById('progressContainer');
    loadingOverlay = document.getElementById('loadingOverlay');
    
    // Certificate elements
    certificateName = document.getElementById('certificateName');
    certificateDate = document.getElementById('certificateDate');
    certificateId = document.getElementById('certificateId');
    beginnerCertScore = document.getElementById('beginnerCertScore');
    intermediateCertScore = document.getElementById('intermediateCertScore');
    advancedCertScore = document.getElementById('advancedCertScore');
    overallScore = document.getElementById('overallScore');
    
    // Progress elements
    beginnerStatus = document.getElementById('beginnerStatus');
    intermediateStatus = document.getElementById('intermediateStatus');
    advancedStatus = document.getElementById('advancedStatus');
    beginnerProgressBar = document.getElementById('beginnerProgressBar');
    intermediateProgressBar = document.getElementById('intermediateProgressBar');
    advancedProgressBar = document.getElementById('advancedProgressBar');
    beginnerProgressScore = document.getElementById('beginnerProgressScore');
    intermediateProgressScore = document.getElementById('intermediateProgressScore');
    advancedProgressScore = document.getElementById('advancedProgressScore');
    
    nextSteps = document.getElementById('nextSteps');
    learningStats = document.getElementById('learningStats');
    
    // Action buttons
    printBtn = document.getElementById('printBtn');
    downloadBtn = document.getElementById('downloadBtn');
    shareBtn = document.getElementById('shareBtn');
}

// Load certification data
async function loadCertificationData() {
    showLoading(true);
    
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            showNotLoggedIn();
            return;
        }
        
        // Fetch user progress from API
        await fetchUserProgress(token);
        
        // Extract user email from token
        extractUserInfo(token);
        
        // Check qualification and display appropriate content
        checkQualification();
        
        if (isQualified) {
            displayCertificate();
        } else {
            displayProgress();
        }
        
        // Generate learning statistics
        generateLearningStats();
        
    } catch (error) {
        console.error('Error loading certification data:', error);
        showError('Failed to load certification data. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Fetch user progress from API
async function fetchUserProgress(token) {
    const response = await fetch('/api/progress', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });
    
    if (!response.ok) {
        throw new Error('Failed to fetch user progress');
    }
    
    const data = await response.json();
    userProgress = data.progress;
}

// Extract user info from token
function extractUserInfo(token) {
    try {
        const tokenPayload = JSON.parse(atob(token.split('.')[1]));
        userEmail = tokenPayload.email;
    } catch (error) {
        console.error('Error extracting user info:', error);
        userEmail = 'HTML Learner';
    }
}

// Check if user qualifies for certificate
function checkQualification() {
    const beginnerScore = userProgress.beginner || 0;
    const intermediateScore = userProgress.intermediate || 0;
    const advancedScore = userProgress.advanced || 0;
    
    isQualified = beginnerScore >= 80 && 
                  intermediateScore >= 80 && 
                  advancedScore >= 80;
}

// Display certificate for qualified users
function displayCertificate() {
    certificateContainer.style.display = 'block';
    progressContainer.style.display = 'none';
    
    // Set certificate details
    const userName = extractNameFromEmail(userEmail);
    certificateName.textContent = userName;
    
    const currentDate = new Date();
    certificateDate.textContent = currentDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Generate unique certificate ID
    const certId = generateCertificateId(userEmail, currentDate);
    certificateId.textContent = `HPH-${certId}`;
    
    // Set scores
    beginnerCertScore.textContent = `${userProgress.beginner}%`;
    intermediateCertScore.textContent = `${userProgress.intermediate}%`;
    advancedCertScore.textContent = `${userProgress.advanced}%`;
    
    // Calculate overall score
    const overall = Math.round(
        (userProgress.beginner + userProgress.intermediate + userProgress.advanced) / 3
    );
    overallScore.textContent = `${overall}%`;
    
    // Show action buttons
    printBtn.style.display = 'inline-flex';
    downloadBtn.style.display = 'inline-flex';
    shareBtn.style.display = 'inline-flex';
}

// Display progress for non-qualified users
function displayProgress() {
    certificateContainer.style.display = 'none';
    progressContainer.style.display = 'block';
    
    const beginnerScore = userProgress.beginner || 0;
    const intermediateScore = userProgress.intermediate || 0;
    const advancedScore = userProgress.advanced || 0;
    
    // Update beginner progress
    updateLevelProgress('beginner', beginnerScore, true);
    
    // Update intermediate progress
    const intermediateUnlocked = beginnerScore >= 80;
    updateLevelProgress('intermediate', intermediateScore, intermediateUnlocked);
    
    // Update advanced progress
    const advancedUnlocked = intermediateScore >= 80;
    updateLevelProgress('advanced', advancedScore, advancedUnlocked);
    
    // Generate encouragement messages
    generateEncouragementMessages();
}

// Update individual level progress
function updateLevelProgress(level, score, unlocked) {
    const statusElement = document.getElementById(`${level}Status`);
    const progressBarElement = document.getElementById(`${level}ProgressBar`);
    const scoreElement = document.getElementById(`${level}ProgressScore`);
    
    if (score >= 80) {
        statusElement.textContent = 'Completed';
        statusElement.className = 'status-badge completed';
    } else if (unlocked) {
        statusElement.textContent = score > 0 ? 'In Progress' : 'Available';
        statusElement.className = 'status-badge available';
    } else {
        statusElement.textContent = 'Locked';
        statusElement.className = 'status-badge locked';
    }
    
    progressBarElement.style.width = `${score}%`;
    scoreElement.textContent = `${score}%`;
}

// Generate encouragement messages
function generateEncouragementMessages() {
    const beginnerScore = userProgress.beginner || 0;
    const intermediateScore = userProgress.intermediate || 0;
    const advancedScore = userProgress.advanced || 0;
    
    const messages = [];
    
    if (beginnerScore < 80) {
        messages.push({
            icon: '🌱',
            title: 'Start with Beginner Level',
            description: 'Master HTML fundamentals to unlock intermediate concepts.',
            action: '<a href="quiz.html?level=beginner" class="btn-primary btn-small">Take Beginner Quiz</a>'
        });
    } else if (intermediateScore < 80) {
        messages.push({
            icon: '🚀',
            title: 'Continue with Intermediate',
            description: 'Great job on beginner! Now tackle forms, tables, and attributes.',
            action: '<a href="quiz.html?level=intermediate" class="btn-primary btn-small">Take Intermediate Quiz</a>'
        });
    } else if (advancedScore < 80) {
        messages.push({
            icon: '⭐',
            title: 'Complete Advanced Level',
            description: 'You\'re almost there! Master semantic HTML and modern practices.',
            action: '<a href="quiz.html?level=advanced" class="btn-primary btn-small">Take Advanced Quiz</a>'
        });
    }
    
    // Add study tips
    if (beginnerScore < 80 || intermediateScore < 80 || advancedScore < 80) {
        messages.push({
            icon: '📚',
            title: 'Study Tips',
            description: 'Review the learning resources, practice regularly, and don\'t rush. Quality learning takes time.',
            action: '<a href="https://www.w3schools.com/html/" target="_blank" class="btn-outline btn-small">W3Schools HTML</a>'
        });
    }
    
    displayEncouragementMessages(messages);
}

// Display encouragement messages
function displayEncouragementMessages(messages) {
    nextSteps.innerHTML = '';
    
    messages.forEach(message => {
        const stepElement = document.createElement('div');
        stepElement.className = 'next-step';
        
        stepElement.innerHTML = `
            <div class="step-icon">${message.icon}</div>
            <div class="step-content">
                <h4>${message.title}</h4>
                <p>${message.description}</p>
                ${message.action}
            </div>
        `;
        
        nextSteps.appendChild(stepElement);
    });
}

// Generate learning statistics
function generateLearningStats() {
    const beginnerScore = userProgress.beginner || 0;
    const intermediateScore = userProgress.intermediate || 0;
    const advancedScore = userProgress.advanced || 0;
    
    const stats = [
        {
            label: 'Levels Completed',
            value: [beginnerScore, intermediateScore, advancedScore].filter(score => score >= 80).length + '/3'
        },
        {
            label: 'Average Score',
            value: Math.round((beginnerScore + intermediateScore + advancedScore) / 3) + '%'
        },
        {
            label: 'Highest Score',
            value: Math.max(beginnerScore, intermediateScore, advancedScore) + '%'
        },
        {
            label: 'Total Progress',
            value: Math.round(((beginnerScore + intermediateScore + advancedScore) / 300) * 100) + '%'
        }
    ];
    
    displayLearningStats(stats);
}

// Display learning statistics
function displayLearningStats(stats) {
    if (!learningStats) return;
    
    learningStats.innerHTML = '';
    
    stats.forEach(stat => {
        const statElement = document.createElement('div');
        statElement.className = 'stats-item';
        
        statElement.innerHTML = `
            <span class="stats-value">${stat.value}</span>
            <span class="stats-label">${stat.label}</span>
        `;
        
        learningStats.appendChild(statElement);
    });
}

// Show not logged in message
function showNotLoggedIn() {
    progressContainer.innerHTML = `
        <div class="not-logged-in">
            <h2>🔒 Login Required</h2>
            <p>Please login to view your certification status and progress.</p>
            <a href="index.html" class="btn-primary">Go to Login</a>
        </div>
    `;
    progressContainer.style.display = 'block';
    certificateContainer.style.display = 'none';
}

// Show error message
function showError(message) {
    progressContainer.innerHTML = `
        <div class="error-message">
            <h2>❌ Error</h2>
            <p>${message}</p>
            <a href="index.html" class="btn-secondary">Back to Home</a>
        </div>
    `;
    progressContainer.style.display = 'block';
    certificateContainer.style.display = 'none';
}

// Print certificate
function printCertificate() {
    window.print();
}

// Download certificate as PDF
function downloadCertificate() {
    // For now, just trigger print dialog
    // In a real implementation, you could use libraries like jsPDF
    alert('Print to PDF: Use your browser\'s print function and select "Save as PDF" as the destination.');
    printCertificate();
}

// Share certificate achievement
function shareCertificate() {
    const userName = extractNameFromEmail(userEmail);
    const overallScoreValue = Math.round(
        (userProgress.beginner + userProgress.intermediate + userProgress.advanced) / 3
    );
    
    const shareText = `🎓 I've earned my HTML Mastery Certificate!

✅ Completed all 3 levels at HTML Practice Hub
📊 Overall Score: ${overallScoreValue}%
🏆 Beginner: ${userProgress.beginner}%
🚀 Intermediate: ${userProgress.intermediate}%  
⭐ Advanced: ${userProgress.advanced}%

Master HTML with hands-on practice at HTML Practice Hub!

#HTMLMastery #WebDevelopment #Certification`;

    document.getElementById('shareText').value = shareText;
    document.getElementById('shareModal').style.display = 'flex';
}

// Copy share text to clipboard
function copyShareText() {
    const shareText = document.getElementById('shareText');
    shareText.select();
    document.execCommand('copy');
    alert('Achievement text copied to clipboard!');
}

// Share on Twitter
function shareTwitter() {
    const shareText = document.getElementById('shareText').value;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(twitterUrl, '_blank');
}

// Share on LinkedIn
function shareLinkedIn() {
    const userName = extractNameFromEmail(userEmail);
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`;
    window.open(linkedInUrl, '_blank');
}

// Close share modal
function closeShareModal() {
    document.getElementById('shareModal').style.display = 'none';
}

// Utility functions
function extractNameFromEmail(email) {
    if (!email) return 'HTML Learner';
    
    const name = email.split('@')[0];
    return name.split(/[._-]/)
               .map(part => part.charAt(0).toUpperCase() + part.slice(1))
               .join(' ');
}

function generateCertificateId(email, date) {
    // Simple hash function for generating unique ID
    const str = email + date.toISOString();
    let hash = 0;
    
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    
    return Math.abs(hash).toString(36).toUpperCase().slice(0, 8);
}

function showLoading(show) {
    if (loadingOverlay) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
}

// Export functions for global access
window.printCertificate = printCertificate;
window.downloadCertificate = downloadCertificate;
window.shareCertificate = shareCertificate;
window.copyShareText = copyShareText;
window.shareTwitter = shareTwitter;
window.shareLinkedIn = shareLinkedIn;
window.closeShareModal = closeShareModal;