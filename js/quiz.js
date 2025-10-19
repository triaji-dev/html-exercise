// ================================
// HTML Practice Hub - Quiz JS
// Quiz Interface & Logic
// ================================

// Global state
let currentQuiz = {
    level: '',
    questions: [],
    answers: {},
    reviewMarked: new Set(),
    currentQuestion: 0,
    startTime: null,
    timeElapsed: 0,
    timerInterval: null
};

// DOM Elements
let levelTitle, levelDescription, progressFill, questionCount;
let questionTopic, questionNumber, questionText, optionsContainer;
let previousBtn, nextBtn, finishBtn, questionNav;
let answeredCount, reviewCount, remainingCount;
let confirmModal, confirmMessage, confirmBtn;
let loadingOverlay;

// Initialize quiz on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initializeDOMElements();
    initializeQuiz();
});

// Initialize DOM elements
function initializeDOMElements() {
    levelTitle = document.getElementById('levelTitle');
    levelDescription = document.getElementById('levelDescription');
    progressFill = document.getElementById('progressFill');
    questionCount = document.getElementById('questionCount');
    
    questionTopic = document.getElementById('questionTopic');
    questionNumber = document.getElementById('questionNumber');
    questionText = document.getElementById('questionText');
    optionsContainer = document.getElementById('optionsContainer');
    
    previousBtn = document.getElementById('previousBtn');
    nextBtn = document.getElementById('nextBtn');
    finishBtn = document.getElementById('finishBtn');
    questionNav = document.getElementById('questionNav');
    
    answeredCount = document.getElementById('answeredCount');
    reviewCount = document.getElementById('reviewCount');
    remainingCount = document.getElementById('remainingCount');
    
    confirmModal = document.getElementById('confirmModal');
    confirmMessage = document.getElementById('confirmMessage');
    confirmBtn = document.getElementById('confirmBtn');
    loadingOverlay = document.getElementById('loadingOverlay');
}

// Initialize quiz
async function initializeQuiz() {
    showLoading(true);
    
    try {
        // Check authentication first
        const token = localStorage.getItem('token');
        const isDemo = localStorage.getItem('isDemo') === 'true';
        
        if (!token && !isDemo) {
            console.warn('No authentication found, redirecting to homepage');
            alert('Please login or use demo mode to access the quiz.');
            window.location.href = '/';
            return;
        }
        
        console.log('🔐 Authentication check passed:', { hasToken: !!token, isDemo });
        
        // Get level from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const level = urlParams.get('level');
        
        if (!level || !['beginner', 'intermediate', 'advanced'].includes(level)) {
            throw new Error('Invalid level specified');
        }
        
        currentQuiz.level = level;
        console.log('📚 Quiz level set:', level);
        
        // Load questions
        await loadQuestions();
        
        // Setup quiz interface
        setupQuizInterface();
        
        // Start timer
        startTimer();
        
        // Show first question
        showQuestion(0);
        
        console.log('✅ Quiz initialized successfully');
        
    } catch (error) {
        console.error('Quiz initialization error:', error);
        alert('Failed to load quiz: ' + error.message);
        window.location.href = '/';
    } finally {
        showLoading(false);
    }
}

// Load questions from questionBank.json
async function loadQuestions() {
    try {
        const response = await fetch('public/questionBank.json');
        
        if (!response.ok) {
            throw new Error('Failed to load questions');
        }
        
        const allQuestions = await response.json();
        
        // Filter questions by level
        const levelQuestions = allQuestions.filter(q => q.level === currentQuiz.level);
        
        if (levelQuestions.length === 0) {
            throw new Error(`No questions found for ${currentQuiz.level} level`);
        }
        
        // Randomly select 40 questions
        currentQuiz.questions = shuffleArray(levelQuestions).slice(0, 40);
        
    } catch (error) {
        console.error('Error loading questions:', error);
        throw error;
    }
}

// Setup quiz interface
function setupQuizInterface() {
    // Set level title and description
    const levelInfo = {
        beginner: {
            title: 'Beginner Level',
            description: 'Master the fundamentals of HTML structure and basic tags'
        },
        intermediate: {
            title: 'Intermediate Level', 
            description: 'Learn forms, tables, attributes, and semantic elements'
        },
        advanced: {
            title: 'Advanced Level',
            description: 'Advanced concepts, accessibility, and modern HTML practices'
        }
    };
    
    levelTitle.textContent = levelInfo[currentQuiz.level].title;
    levelDescription.textContent = levelInfo[currentQuiz.level].description;
    
    // Generate question navigator
    generateQuestionNavigator();
    
    // Update counters
    updateCounters();
}

// Generate question navigator
function generateQuestionNavigator() {
    questionNav.innerHTML = '';
    
    for (let i = 0; i < currentQuiz.questions.length; i++) {
        const navBtn = document.createElement('button');
        navBtn.className = 'nav-btn';
        navBtn.textContent = i + 1;
        navBtn.onclick = () => showQuestion(i);
        questionNav.appendChild(navBtn);
    }
}

// Show specific question
function showQuestion(index) {
    if (index < 0 || index >= currentQuiz.questions.length) return;
    
    currentQuiz.currentQuestion = index;
    const question = currentQuiz.questions[index];
    
    // Update question content
    questionTopic.textContent = question.topic;
    questionNumber.textContent = `#${index + 1}`;
    questionText.textContent = question.question;
    
    // Update progress
    const progress = ((index + 1) / currentQuiz.questions.length) * 100;
    progressFill.style.width = `${progress}%`;
    questionCount.textContent = `Question ${index + 1} of ${currentQuiz.questions.length}`;
    
    // Generate options
    generateOptions(question, index);
    
    // Update navigation buttons
    updateNavigationButtons();
    
    // Update question navigator
    updateQuestionNavigator();
    
    // Update counters
    updateCounters();
}

// Generate answer options
function generateOptions(question, questionIndex) {
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, optionIndex) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        
        // Check if this option is selected
        const selectedAnswer = currentQuiz.answers[questionIndex];
        if (selectedAnswer === option) {
            optionDiv.classList.add('selected');
        }
        
        optionDiv.onclick = () => selectAnswer(questionIndex, option, optionDiv);
        
        optionDiv.innerHTML = `
            <div class="option-radio"></div>
            <span class="option-text">${option}</span>
        `;
        
        optionsContainer.appendChild(optionDiv);
    });
}

// Select an answer
function selectAnswer(questionIndex, answer, optionElement) {
    // Remove previous selection
    document.querySelectorAll('.option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    // Add selection to clicked option
    optionElement.classList.add('selected');
    
    // Store answer
    currentQuiz.answers[questionIndex] = answer;
    
    // Update navigation and counters
    updateNavigationButtons();
    updateQuestionNavigator();
    updateCounters();
}

// Update navigation buttons
function updateNavigationButtons() {
    const currentIndex = currentQuiz.currentQuestion;
    const totalQuestions = currentQuiz.questions.length;
    const hasAnswer = currentQuiz.answers.hasOwnProperty(currentIndex);
    
    // Previous button
    previousBtn.disabled = currentIndex === 0;
    
    // Next button
    if (currentIndex === totalQuestions - 1) {
        nextBtn.style.display = 'none';
        finishBtn.style.display = 'inline-flex';
    } else {
        nextBtn.style.display = 'inline-flex';
        nextBtn.disabled = false; // Allow navigation without answering
        finishBtn.style.display = 'none';
    }
    
    // Update mark for review button
    const reviewBtn = document.getElementById('reviewText');
    if (currentQuiz.reviewMarked.has(currentIndex)) {
        reviewBtn.textContent = 'Unmark Review';
    } else {
        reviewBtn.textContent = 'Mark for Review';
    }
}

// Update question navigator
function updateQuestionNavigator() {
    const navButtons = questionNav.querySelectorAll('.nav-btn');
    
    navButtons.forEach((btn, index) => {
        btn.classList.remove('current', 'answered', 'review');
        
        if (index === currentQuiz.currentQuestion) {
            btn.classList.add('current');
        } else if (currentQuiz.answers.hasOwnProperty(index)) {
            btn.classList.add('answered');
        }
        
        if (currentQuiz.reviewMarked.has(index)) {
            btn.classList.add('review');
        }
    });
}

// Update counters
function updateCounters() {
    const totalQuestions = currentQuiz.questions.length;
    const answered = Object.keys(currentQuiz.answers).length;
    const review = currentQuiz.reviewMarked.size;
    const remaining = totalQuestions - answered;
    
    answeredCount.textContent = answered;
    reviewCount.textContent = review;
    remainingCount.textContent = remaining;
}

// Navigation functions
function previousQuestion() {
    if (currentQuiz.currentQuestion > 0) {
        showQuestion(currentQuiz.currentQuestion - 1);
    }
}

function nextQuestion() {
    if (currentQuiz.currentQuestion < currentQuiz.questions.length - 1) {
        showQuestion(currentQuiz.currentQuestion + 1);
    }
}

// Mark question for review
function markForReview() {
    const currentIndex = currentQuiz.currentQuestion;
    
    if (currentQuiz.reviewMarked.has(currentIndex)) {
        currentQuiz.reviewMarked.delete(currentIndex);
    } else {
        currentQuiz.reviewMarked.add(currentIndex);
    }
    
    updateNavigationButtons();
    updateQuestionNavigator();
    updateCounters();
}

// Finish quiz
function finishQuiz() {
    const totalQuestions = currentQuiz.questions.length;
    const answered = Object.keys(currentQuiz.answers).length;
    const unanswered = totalQuestions - answered;
    
    let message = `You are about to submit your quiz.

Answered: ${answered}/${totalQuestions} questions`;
    
    if (unanswered > 0) {
        message += `\nUnanswered: ${unanswered} questions (will be marked as incorrect)`;
    }
    
    message += '\n\nAre you sure you want to submit?';
    
    showConfirmModal(message, submitQuiz);
}

// Submit quiz and calculate results
async function submitQuiz() {
    closeModal();
    showLoading(true);
    
    try {
        // Stop timer
        stopTimer();
        
        // Calculate results
        const results = calculateResults();
        
        // Save results to localStorage for results page
        localStorage.setItem('quizResults', JSON.stringify({
            level: currentQuiz.level,
            score: results.score,
            correct: results.correct,
            total: results.total,
            timeElapsed: currentQuiz.timeElapsed,
            questions: currentQuiz.questions,
            answers: currentQuiz.answers,
            reviewMarked: Array.from(currentQuiz.reviewMarked),
            timestamp: new Date().toISOString()
        }));
        
        // Submit score to API if user is logged in
        const token = localStorage.getItem('token');
        if (token) {
            await submitScoreToAPI(results.score);
        }
        
        // Redirect to results page
        window.location.href = 'results.html';
        
    } catch (error) {
        console.error('Error submitting quiz:', error);
        alert('Error submitting quiz. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Calculate quiz results
function calculateResults() {
    let correct = 0;
    const total = currentQuiz.questions.length;
    
    currentQuiz.questions.forEach((question, index) => {
        const userAnswer = currentQuiz.answers[index];
        if (userAnswer === question.correctAnswer) {
            correct++;
        }
    });
    
    const score = Math.round((correct / total) * 100);
    
    return { correct, total, score };
}

// Submit score to API
async function submitScoreToAPI(score) {
    try {
        const token = localStorage.getItem('token');
        const isDemo = localStorage.getItem('isDemo') === 'true';
        
        if (isDemo) {
            // Handle demo mode - save to localStorage
            const demoProgress = JSON.parse(localStorage.getItem('demoProgress') || '{}');
            
            // Convert level name to match expected format
            const levelMap = { 'beginner': 'beginner', 'intermediate': 'intermediate', 'advanced': 'advanced' };
            const levelName = levelMap[currentQuiz.level];
            
            if (levelName) {
                // Only update if new score is higher
                if (!demoProgress[levelName] || demoProgress[levelName] < score) {
                    demoProgress[levelName] = score;
                    localStorage.setItem('demoProgress', JSON.stringify(demoProgress));
                    console.log(`Demo progress updated: ${levelName} = ${score}%`);
                }
            }
            
            return; // Skip API call for demo mode
        }
        
        // Normal mode - submit to API
        const response = await fetch('/api/progress', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                level: getLevelNumber(currentQuiz.level),
                score: score
            })
        });
        
        if (!response.ok) {
            console.warn('Failed to submit score to API');
        }
        
    } catch (error) {
        console.warn('Error submitting score:', error);
    }
}

// Helper function to convert level name to number
function getLevelNumber(levelName) {
    const levelMap = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
    return levelMap[levelName] || 1;
}

// Timer functions
function startTimer() {
    currentQuiz.startTime = Date.now();
    
    currentQuiz.timerInterval = setInterval(() => {
        currentQuiz.timeElapsed = Date.now() - currentQuiz.startTime;
        updateTimerDisplay();
    }, 1000);
}

function stopTimer() {
    if (currentQuiz.timerInterval) {
        clearInterval(currentQuiz.timerInterval);
    }
}

function updateTimerDisplay() {
    const timer = document.getElementById('timer');
    if (timer) {
        const minutes = Math.floor(currentQuiz.timeElapsed / 60000);
        const seconds = Math.floor((currentQuiz.timeElapsed % 60000) / 1000);
        timer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

// Confirm exit quiz
function confirmExit() {
    const message = 'Are you sure you want to exit the quiz? Your progress will be lost.';
    showConfirmModal(message, () => {
        window.location.href = 'index.html';
    });
}

// Go back to previous page
function goBack() {
    confirmExit();
}

// Modal functions
function showConfirmModal(message, onConfirm) {
    confirmMessage.textContent = message;
    confirmModal.style.display = 'flex';
    
    confirmBtn.onclick = onConfirm;
}

function closeModal() {
    confirmModal.style.display = 'none';
}

// Utility functions
function showLoading(show) {
    if (loadingOverlay) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
}

function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        previousQuestion();
    } else if (e.key === 'ArrowRight') {
        nextQuestion();
    } else if (e.key === 'Enter') {
        if (currentQuiz.currentQuestion === currentQuiz.questions.length - 1) {
            finishQuiz();
        } else {
            nextQuestion();
        }
    } else if (e.key === 'Escape') {
        confirmExit();
    }
});

// Handle page visibility change (prevent cheating)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Page hidden - quiz paused');
        // Could implement pause functionality here
    } else {
        console.log('Page visible - quiz resumed');
    }
});

// Prevent right-click and F12 (basic anti-cheat)
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('keydown', (e) => {
    if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        e.preventDefault();
    }
});

// Export functions for global access
window.previousQuestion = previousQuestion;
window.nextQuestion = nextQuestion;
window.markForReview = markForReview;
window.finishQuiz = finishQuiz;
window.confirmExit = confirmExit;
window.goBack = goBack;
window.closeModal = closeModal;