# HTML Practice Hub - Development Guide

## Project Overview

**App Name:** HTML Practice Hub  
**Headline:** Master HTML with Hands-On Practice  
**Purpose:** An interactive platform for users to practice HTML questions, with a progression system that unlocks levels based on performance.

## Technology Stack

### Front-end
- **Framework:** Vanilla HTML, CSS, and JavaScript (ES6+) - No frameworks
- **Styling:** Plain CSS with modern minimalist aesthetics
- **Animations:** Smooth and professional hover states and transitions

### Back-end
- **Runtime:** Node.js Serverless Functions (Vercel)
- **Database:** Vercel Postgres (or serverless-compatible database)
- **Authentication:** JWT-based session management

## 1. Data Parsing System (Critical Task)

### Source Files
- `QUESTIONS.md` - Contains questions and multiple choice options
- `ANSWERS.md` - Contains answer keys with correct answers

### Task Requirements
Create a Node.js script at `scripts/parseMarkdown.js` that:

1. **Reads** both markdown files
2. **Processes** content by level (BEGINNER, INTERMEDIATE, ADVANCED)
3. **Parses** questions and answers according to specific rules
4. **Generates** a unified `public/questionBank.json` file

### Parsing Rules

#### QUESTIONS.md Format
- Lines starting with number + period = questions
- Following 4 indented lines = answer options

#### ANSWERS.md Format  
- Lines starting with number + period = answer key
- Extract full text of correct answer (bold text)

#### Topic Inference Logic
- Group every 10 consecutive questions within a level
- Analyze content for keywords: 'table', 'form', 'img', 'link', 'attribute'
- Programmatically assign relevant topics

### Output Structure
Generate `public/questionBank.json` as array of objects:

```json
{
  "id": "b001",
  "level": "beginner", 
  "topic": "Basic Tags",
  "question": "What does HTML stand for?",
  "options": [
    "Hyper Text Markup Language",
    "High Tech Modern Language", 
    "Home Tool Markup Language",
    "Hyperlinks and Text Markup Language"
  ],
  "correctAnswer": "Hyper Text Markup Language",
  "w3schoolLink": "https://www.w3schools.com/tags/tag_html.asp"
}
```

### Build Integration
Add to `package.json`:
```json
"prepare": "node scripts/parseMarkdown.js"
```
*Vercel will execute this during build process*

## 2. Back-end API & Data Persistence

### Directory Structure
Create `/api` directory at project root for serverless functions

### Database Schema (Vercel Postgres)

#### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  hashed_password VARCHAR(255) NOT NULL,
  progress JSONB DEFAULT '{}'
);
```

#### Progress Data Format
```json
{
  "beginner": 95,
  "intermediate": 88, 
  "advanced": 0
}
```

### API Endpoints

#### `POST /api/register`
- **Purpose:** Create new user account
- **Security:** Hash password before database storage
- **Response:** User creation confirmation

#### `POST /api/login` 
- **Purpose:** Authenticate existing user
- **Security:** Validate credentials
- **Response:** JWT token for session management

#### `GET /api/progress`
- **Purpose:** Fetch user progress data
- **Authentication:** Requires valid JWT
- **Response:** User progress object

#### `POST /api/progress`
- **Purpose:** Save/update level scores  
- **Authentication:** Requires valid JWT
- **Logic:** Store only highest score per level
- **Response:** Updated progress confirmation

### Environment Variables
Configure in Vercel settings:
- `POSTGRES_URL` - Database connection string
- `JWT_SECRET` - Token signing secret

## 3. Front-end Structure & Logic

### File Architecture
```
├── index.html          # Homepage
├── quiz.html          # Quiz interface
├── results.html       # Score results  
├── certification.html # Certificate page
├── style.css          # Shared styles
└── js/
    ├── main.js         # Homepage logic
    ├── quiz.js         # Quiz functionality
    ├── results.js      # Results processing
    └── certification.js # Certificate logic
```

### Authentication Flow (Client-Side)

#### Login Process
1. **Store JWT:** Save received token in `localStorage`
2. **API Requests:** Include JWT in `Authorization: Bearer <token>` header
3. **Logout:** Remove JWT from `localStorage`

### Page Specifications

#### Homepage (`index.html`)
**Components:**
- Hero section with app branding
- Three level cards (Beginner, Intermediate, Advanced)

**Logic:**
- Check login status on page load
- Fetch progress via `GET /api/progress` if authenticated
- Enable/disable level cards based on progress
- Locked cards: grayscale styling, non-clickable

#### Quiz Page (`quiz.html`) 
**URL Format:** `quiz.html?level=beginner`

**Functionality:**
- Extract level from URL parameters
- Fetch `public/questionBank.json`
- Randomly select 40 questions for specified level
- Dynamically render questions and options

#### Results Page (`results.html`)
**Display Elements:**
- Final score format: "35/40 - 87%"
- Level unlock notification (conditional)
- Comprehensive results table
- Topic-based improvement suggestions

**Data Processing:**
- Auto-submit score via `POST /api/progress` (if logged in)
- Generate question-by-question analysis table
- Analyze wrong answers by topic for suggestions

#### Certification Page (`certification.html`)
**Logic Flow:**
1. Call `GET /api/progress` to fetch user data
2. **If >= 80% on ALL levels:** Display printable certificate
3. **Otherwise:** Show current progress + encouragement

**Certificate Content:**
- User name (from API data)
- Scores for all three levels
- Printable format

## 4. User Flow & Progression System

### Level Unlock Logic
- **Passing Score:** 80% or higher required to unlock next level
- **Default State:** Intermediate and Advanced levels locked initially
- **Retry Policy:** Unlimited attempts on unlocked levels
- **Score Storage:** Only highest score per level is saved

### Progression Requirements
```
Beginner (Always Available)
    ↓ (Score ≥ 80%)
Intermediate (Unlocked)
    ↓ (Score ≥ 80%) 
Advanced (Unlocked)
```

## 5. Deployment Configuration

### Vercel Setup
**Auto-Detection Features:**
- `/api` directory → Serverless functions deployment
- `prepare` script → Automatic execution during build
- Static files → CDN distribution

### Build Process
1. **Install Dependencies:** `npm install`
2. **Execute Prepare Script:** `node scripts/parseMarkdown.js`
3. **Generate Question Bank:** `public/questionBank.json`
4. **Deploy Functions:** All `/api/*.js` files
5. **Serve Static Files:** HTML, CSS, JS, JSON

### Environment Configuration
**Required Variables (Vercel Dashboard):**
- `POSTGRES_URL` - Database connection
- `JWT_SECRET` - Token encryption key

### Documentation Requirements
Create comprehensive `README.md` with:
- Local development setup instructions
- Environment variable configuration guide
- Vercel deployment steps
- Project structure explanation

---

## Implementation Checklist

### Core Components
- [ ] `scripts/parseMarkdown.js` - Question bank generator
- [ ] `/api` serverless functions (register, login, progress)
- [ ] Front-end HTML pages (index, quiz, results, certification)
- [ ] CSS styling system
- [ ] JavaScript functionality modules
- [ ] Database schema setup
- [ ] Environment configuration
- [ ] README documentation

**Start with `scripts/parseMarkdown.js` and proceed through serverless API functions, then complete the front-end implementation.**