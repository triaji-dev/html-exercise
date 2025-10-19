// ================================
// HTML Practice Hub - Results JS
// Results Processing & Analysis
// ================================

// Global state
let quizResults = null;
let filteredResults = [];

// DOM Elements
let scoreValue, scoreProgress, scoreText, correctCount, timeTaken, quizLevel;
let resultMessage, nextLevelMessage, topicBreakdown, suggestionsList;
let resultsTable, tableBody, loadingOverlay;

// Initialize results page
document.addEventListener('DOMContentLoaded', () => {
    initializeDOMElements();
    loadResults();
});

// Initialize DOM elements
function initializeDOMElements() {
    scoreValue = document.getElementById('scoreValue');
    scoreProgress = document.getElementById('scoreProgress');
    scoreText = document.getElementById('scoreText');
    correctCount = document.getElementById('correctCount');
    timeTaken = document.getElementById('timeTaken');
    quizLevel = document.getElementById('quizLevel');
    
    resultMessage = document.getElementById('resultMessage');
    nextLevelMessage = document.getElementById('nextLevelMessage');
    topicBreakdown = document.getElementById('topicBreakdown');
    suggestionsList = document.getElementById('suggestionsList');
    
    resultsTable = document.getElementById('resultsTable');
    tableBody = document.getElementById('tableBody');
    loadingOverlay = document.getElementById('loadingOverlay');
}

// Load and display results
function loadResults() {
    showLoading(true);
    
    try {
        // Get results from localStorage
        const resultsData = localStorage.getItem('quizResults');
        
        if (!resultsData) {
            throw new Error('No quiz results found');
        }
        
        quizResults = JSON.parse(resultsData);
        
        // Display results
        displayScore();
        displayResultMessage();
        analyzePerformance();
        generateSuggestions();
        generateResultsTable();
        
        // Auto-submit score if user is logged in
        submitScoreIfLoggedIn();
        
    } catch (error) {
        console.error('Error loading results:', error);
        alert('Error loading results. Redirecting to home.');
        window.location.href = 'index.html';
    } finally {
        showLoading(false);
    }
}

// Display score with animation
function displayScore() {
    const score = quizResults.score;
    
    // Animate score number
    animateNumber(scoreValue, 0, score, 2000);
    
    // Animate progress circle
    const circumference = 283; // 2 * Math.PI * 45
    const offset = circumference - (score / 100) * circumference;
    
    setTimeout(() => {
        scoreProgress.style.strokeDashoffset = offset;
    }, 500);
    
    // Set score text and color
    if (score >= 90) {
        scoreText.textContent = 'Excellent!';
        scoreProgress.style.stroke = '#10b981'; // Green
    } else if (score >= 80) {
        scoreText.textContent = 'Great Job!';
        scoreProgress.style.stroke = '#3b82f6'; // Blue
    } else if (score >= 70) {
        scoreText.textContent = 'Good Work!';
        scoreProgress.style.stroke = '#f59e0b'; // Yellow
    } else {
        scoreText.textContent = 'Keep Practicing!';
        scoreProgress.style.stroke = '#ef4444'; // Red
    }
    
    // Update other details
    correctCount.textContent = `${quizResults.correct}/${quizResults.total}`;
    timeTaken.textContent = formatTime(quizResults.timeElapsed);
    quizLevel.textContent = capitalizeFirst(quizResults.level);
}

// Display result message and level unlock info
function displayResultMessage() {
    const score = quizResults.score;
    const level = quizResults.level;
    
    let message = '';
    let showNextLevel = false;
    
    if (score >= 80) {
        message = `🎉 Congratulations! You scored ${score}% and passed the ${level} level!`;
        
        // Check if next level is unlocked
        if (level === 'beginner') {
            showNextLevel = true;
            nextLevelMessage.innerHTML = `
                <h4>🚀 Intermediate Level Unlocked!</h4>
                <p>You can now access intermediate HTML concepts and challenges.</p>
                <a href="quiz.html?level=intermediate" class="btn-primary">Start Intermediate Quiz</a>
            `;
        } else if (level === 'intermediate') {
            showNextLevel = true;
            nextLevelMessage.innerHTML = `
                <h4>⭐ Advanced Level Unlocked!</h4>
                <p>You're ready for advanced HTML practices and modern techniques.</p>
                <a href="quiz.html?level=advanced" class="btn-primary">Start Advanced Quiz</a>
            `;
        } else if (level === 'advanced') {
            showNextLevel = true;
            nextLevelMessage.innerHTML = `
                <h4>🎓 All Levels Completed!</h4>
                <p>Amazing! You've mastered all HTML concepts. Check out your certificate!</p>
                <a href="certification.html" class="btn-primary">View Certificate</a>
            `;
        }
    } else {
        message = `You scored ${score}%. You need 80% or higher to unlock the next level. Keep practicing!`;
    }
    
    resultMessage.innerHTML = `<p>${message}</p>`;
    
    if (showNextLevel) {
        nextLevelMessage.style.display = 'block';
    }
}

// Analyze performance by topic
function analyzePerformance() {
    const topicStats = {};
    
    // Calculate stats for each topic
    quizResults.questions.forEach((question, index) => {
        const topic = question.topic;
        const userAnswer = quizResults.answers[index];
        const isCorrect = userAnswer === question.correctAnswer;
        
        if (!topicStats[topic]) {
            topicStats[topic] = {
                correct: 0,
                total: 0,
                percentage: 0
            };
        }
        
        topicStats[topic].total++;
        if (isCorrect) {
            topicStats[topic].correct++;
        }
    });
    
    // Calculate percentages
    Object.keys(topicStats).forEach(topic => {
        const stats = topicStats[topic];
        stats.percentage = Math.round((stats.correct / stats.total) * 100);
    });
    
    // Display topic breakdown
    displayTopicBreakdown(topicStats);
}

// Display topic performance breakdown
function displayTopicBreakdown(topicStats) {
    topicBreakdown.innerHTML = '';
    
    Object.entries(topicStats).forEach(([topic, stats]) => {
        const topicItem = document.createElement('div');
        topicItem.className = 'topic-item';
        
        const percentage = stats.percentage;
        let colorClass = 'success';
        if (percentage < 60) colorClass = 'danger';
        else if (percentage < 80) colorClass = 'warning';
        
        topicItem.innerHTML = `
            <div class="topic-name">${topic}</div>
            <div class="topic-score ${colorClass}">${percentage}%</div>
            <div class="topic-details">${stats.correct}/${stats.total} correct</div>
            <div class="topic-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
        
        topicBreakdown.appendChild(topicItem);
    });
}

// Generate personalized learning suggestions
function generateSuggestions() {
    const suggestions = [];
    const topicStats = {};
    
    // Calculate topic performance
    quizResults.questions.forEach((question, index) => {
        const topic = question.topic;
        const userAnswer = quizResults.answers[index];
        const isCorrect = userAnswer === question.correctAnswer;
        
        if (!topicStats[topic]) {
            topicStats[topic] = { correct: 0, total: 0 };
        }
        
        topicStats[topic].total++;
        if (isCorrect) {
            topicStats[topic].correct++;
        }
    });
    
    // Generate suggestions for weak topics
    Object.entries(topicStats).forEach(([topic, stats]) => {
        const percentage = (stats.correct / stats.total) * 100;
        
        if (percentage < 80) {
            const suggestion = generateTopicSuggestion(topic, percentage);
            suggestions.push(suggestion);
        }
    });
    
    // Add general suggestions if overall score is low
    if (quizResults.score < 70) {
        suggestions.push({
            topic: 'General Study Tips',
            text: 'Consider reviewing HTML fundamentals and practicing with more examples. Take your time to understand each concept before moving on.',
            resources: ['https://www.w3schools.com/html/', 'https://developer.mozilla.org/en-US/docs/Web/HTML']
        });
    }
    
    // Display suggestions
    displaySuggestions(suggestions);
}

// Generate suggestion for specific topic
function generateTopicSuggestion(topic, percentage) {
    const suggestions = {
        'Basic Tags': {
            text: 'Review HTML document structure, essential tags like <html>, <head>, <body>, and basic text formatting elements.',
            resources: ['https://www.w3schools.com/html/html_basic.asp']
        },
        'Text Formatting': {
            text: 'Practice using text formatting tags like <strong>, <em>, <mark>, and understand when to use semantic vs presentation elements.',
            resources: ['https://www.w3schools.com/html/html_formatting.asp']
        },
        'Tables': {
            text: 'Study table structure with <table>, <tr>, <td>, <th> elements and learn about table headers, captions, and accessibility.',
            resources: ['https://www.w3schools.com/html/html_tables.asp']
        },
        'Forms': {
            text: 'Focus on form elements like <input>, <textarea>, <select>, form validation, and proper labeling for accessibility.',
            resources: ['https://www.w3schools.com/html/html_forms.asp']
        },
        'Images & Links': {
            text: 'Practice with <img> attributes (src, alt, width, height) and different types of links (internal, external, anchors).',
            resources: ['https://www.w3schools.com/html/html_images.asp', 'https://www.w3schools.com/html/html_links.asp']
        },
        'Attributes': {
            text: 'Learn about global attributes like class, id, style, data attributes, and how they\'re used in HTML elements.',
            resources: ['https://www.w3schools.com/html/html_attributes.asp']
        },
        'Semantic HTML': {
            text: 'Study semantic elements like <header>, <nav>, <main>, <article>, <section>, and their proper usage for document structure.',
            resources: ['https://www.w3schools.com/html/html5_semantic_elements.asp']
        },
        'Lists': {
            text: 'Practice creating ordered (<ol>) and unordered (<ul>) lists, nested lists, and description lists (<dl>).',
            resources: ['https://www.w3schools.com/html/html_lists.asp']
        }
    };
    
    return {
        topic: topic,
        text: suggestions[topic]?.text || `Review ${topic} concepts and practice more examples.`,
        resources: suggestions[topic]?.resources || ['https://www.w3schools.com/html/']
    };
}

// Display suggestions
function displaySuggestions(suggestions) {
    suggestionsList.innerHTML = '';
    
    if (suggestions.length === 0) {
        suggestionsList.innerHTML = `
            <div class="suggestion-item excellent">
                <div class="suggestion-topic">🎉 Excellent Performance!</div>
                <div class="suggestion-text">
                    You've mastered all topics in this level. Consider challenging yourself with the next difficulty level or exploring advanced HTML concepts.
                </div>
            </div>
        `;
        return;
    }
    
    suggestions.forEach(suggestion => {
        const suggestionItem = document.createElement('div');
        suggestionItem.className = 'suggestion-item';
        
        suggestionItem.innerHTML = `
            <div class="suggestion-topic">${suggestion.topic}</div>
            <div class="suggestion-text">${suggestion.text}</div>
            ${suggestion.resources ? `
                <div class="suggestion-resources">
                    <strong>Recommended Resources:</strong>
                    ${suggestion.resources.map(resource => `<a href="${resource}" target="_blank" class="resource-link">${resource}</a>`).join(', ')}
                </div>
            ` : ''}
        `;
        
        suggestionsList.appendChild(suggestionItem);
    });
}

// Generate detailed results table
function generateResultsTable() {
    tableBody.innerHTML = '';
    filteredResults = [...quizResults.questions];
    
    quizResults.questions.forEach((question, index) => {
        const userAnswer = quizResults.answers[index] || 'Not answered';
        const isCorrect = userAnswer === question.correctAnswer;
        const wasReviewed = quizResults.reviewMarked.includes(index);
        
        const row = document.createElement('tr');
        row.className = `result-row ${isCorrect ? 'correct' : 'incorrect'}`;
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><span class="topic-badge">${question.topic}</span></td>
            <td class="question-text">${question.question}</td>
            <td class="user-answer ${isCorrect ? 'correct' : 'incorrect'}">${userAnswer}</td>
            <td class="correct-answer">${question.correctAnswer}</td>
            <td>
                <span class="status-badge ${isCorrect ? 'status-correct' : 'status-incorrect'}">
                    ${isCorrect ? '✓ Correct' : '✗ Incorrect'}
                </span>
                ${wasReviewed ? '<span class="review-badge">👁️ Reviewed</span>' : ''}
            </td>
            <td>
                <a href="${question.w3schoolLink}" target="_blank" class="learn-link">
                    📚 Learn More
                </a>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Filter results table
function filterResults(filter) {
    const rows = tableBody.querySelectorAll('.result-row');
    
    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    rows.forEach((row, index) => {
        const isCorrect = row.classList.contains('correct');
        const wasReviewed = quizResults.reviewMarked.includes(index);
        
        let show = false;
        
        switch (filter) {
            case 'all':
                show = true;
                break;
            case 'correct':
                show = isCorrect;
                break;
            case 'incorrect':
                show = !isCorrect;
                break;
            case 'review':
                show = wasReviewed;
                break;
        }
        
        row.style.display = show ? '' : 'none';
    });
}

// Submit score to API if user is logged in
async function submitScoreIfLoggedIn() {
    const token = localStorage.getItem('token');
    
    if (!token) {
        console.log('User not logged in, skipping score submission');
        return;
    }
    
    try {
        const response = await fetch('/api/progress', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                level: quizResults.level,
                score: quizResults.score
            })
        });
        
        const data = await response.json();
        
        if (response.ok && data.newHighScore) {
            console.log('New high score submitted successfully');
        }
        
    } catch (error) {
        console.warn('Failed to submit score:', error);
    }
}

// Retry quiz
function retryQuiz() {
    if (confirm('Are you sure you want to retry this quiz? This will start a new attempt.')) {
        localStorage.removeItem('quizResults');
        window.location.href = `quiz.html?level=${quizResults.level}`;
    }
}

// Share results
function shareResults() {
    const shareText = `🎯 HTML Practice Hub Results

Level: ${capitalizeFirst(quizResults.level)}
Score: ${quizResults.score}% (${quizResults.correct}/${quizResults.total})
Time: ${formatTime(quizResults.timeElapsed)}

${quizResults.score >= 80 ? '✅ Passed!' : '📚 Keep practicing!'}

Master HTML with hands-on practice at HTML Practice Hub!`;

    document.getElementById('shareText').value = shareText;
    document.getElementById('shareModal').style.display = 'flex';
}

// Copy share text to clipboard
function copyShareText() {
    const shareText = document.getElementById('shareText');
    shareText.select();
    document.execCommand('copy');
    alert('Results copied to clipboard!');
}

// Close share modal
function closeShareModal() {
    document.getElementById('shareModal').style.display = 'none';
}

// Utility functions
function animateNumber(element, start, end, duration) {
    const startTime = performance.now();
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * progress);
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}

function formatTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function showLoading(show) {
    if (loadingOverlay) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
}

// Export functions for global access
window.filterResults = filterResults;
window.retryQuiz = retryQuiz;
window.shareResults = shareResults;
window.copyShareText = copyShareText;
window.closeShareModal = closeShareModal;