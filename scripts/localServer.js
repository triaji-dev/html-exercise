const express = require('express');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('.'));

// Mock database untuk testing lokal
let users = [];
let progress = [];
let nextUserId = 1;

// Middleware untuk simulasi delay seperti database
const simulateDelay = (ms = 100) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Mock API endpoints untuk testing lokal
app.post('/api/register', async (req, res) => {
  await simulateDelay();
  
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }
  
  // Check if user exists
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ error: 'User already exists' });
  }
  
  // Create new user
  const user = {
    id: nextUserId++,
    email,
    password, // In real app, this would be hashed
    created_at: new Date().toISOString()
  };
  
  users.push(user);
  
  console.log(`✅ User registered: ${email}`);
  res.json({ message: 'User registered successfully', userId: user.id });
});

app.post('/api/login', async (req, res) => {
  await simulateDelay();
  
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }
  
  // Find user
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  // Mock JWT token
  const token = `mock-jwt-token-user-${user.id}-${Date.now()}`;
  
  console.log(`✅ User logged in: ${email}`);
  res.json({ token, userId: user.id });
});

app.get('/api/progress', async (req, res) => {
  await simulateDelay();
  
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization required' });
  }
  
  // Extract user ID from mock token
  const token = authHeader.substring(7);
  const userIdMatch = token.match(/user-(\d+)-/);
  if (!userIdMatch) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  const userId = parseInt(userIdMatch[1]);
  const userProgress = progress.filter(p => p.user_id === userId);
  
  console.log(`📊 Progress fetched for user ${userId}: ${userProgress.length} records`);
  res.json(userProgress);
});

app.post('/api/progress', async (req, res) => {
  await simulateDelay();
  
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization required' });
  }
  
  // Extract user ID from mock token
  const token = authHeader.substring(7);
  const userIdMatch = token.match(/user-(\d+)-/);
  if (!userIdMatch) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  const userId = parseInt(userIdMatch[1]);
  const { level, score } = req.body;
  
  if (typeof level !== 'number' || typeof score !== 'number') {
    return res.status(400).json({ error: 'Level and score must be numbers' });
  }
  
  // Find existing progress for this level
  const existingIndex = progress.findIndex(p => p.user_id === userId && p.level === level);
  
  const progressRecord = {
    user_id: userId,
    level,
    score,
    completed_at: new Date().toISOString()
  };
  
  if (existingIndex >= 0) {
    // Update existing record only if new score is higher
    if (progress[existingIndex].score < score) {
      progress[existingIndex] = progressRecord;
      console.log(`📈 Progress updated for user ${userId}, level ${level}: ${score}%`);
    } else {
      console.log(`📊 Progress unchanged for user ${userId}, level ${level}: existing ${progress[existingIndex].score}% >= new ${score}%`);
    }
  } else {
    // Add new record
    progress.push(progressRecord);
    console.log(`🆕 New progress for user ${userId}, level ${level}: ${score}%`);
  }
  
  res.json({ message: 'Progress saved' });
});

// Serve static files and handle SPA routing
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.get('/quiz', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'quiz.html'));
});

app.get('/results', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'results.html'));
});

app.get('/certification', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'certification.html'));
});

// Development info endpoint
app.get('/api/dev-info', (req, res) => {
  res.json({
    mode: 'local-development',
    users: users.length,
    progressRecords: progress.length,
    endpoints: [
      'POST /api/register',
      'POST /api/login', 
      'GET /api/progress',
      'POST /api/progress',
      'GET /api/dev-info'
    ],
    note: 'This is a mock server for local testing. Data is not persisted.'
  });
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 HTML Practice Hub - Local Development Server');
  console.log(`📍 Server running at: http://localhost:${PORT}`);
  console.log('📝 Mock Database Status:');
  console.log(`   👤 Users: ${users.length}`);
  console.log(`   📊 Progress records: ${progress.length}`);
  console.log('');
  console.log('🔧 Available endpoints:');
  console.log('   GET  /                 - Landing page');
  console.log('   GET  /quiz             - Quiz interface');
  console.log('   GET  /results          - Results page');
  console.log('   GET  /certification    - Certificate page');
  console.log('   POST /api/register     - User registration');
  console.log('   POST /api/login        - User login');
  console.log('   GET  /api/progress     - Get user progress');
  console.log('   POST /api/progress     - Save quiz results');
  console.log('   GET  /api/dev-info     - Development info');
  console.log('');
  console.log('💡 Press Ctrl+C to stop the server');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  console.log('👋 Thanks for testing HTML Practice Hub!');
  process.exit(0);
});