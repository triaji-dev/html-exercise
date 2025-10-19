# HTML Practice Hub - Deployment Guide

## Quick Start

1. **Prepare Environment**
   ```bash
   npm install
   npm run prepare
   ```

2. **Deploy to Vercel**
   - Connect your GitHub repo to Vercel
   - Vercel will auto-detect this as a Node.js project
   - Add environment variables in Vercel dashboard

## Detailed Setup

### 1. Database Setup (Vercel Postgres)

1. Go to your Vercel project dashboard
2. Navigate to **Storage** tab
3. Click **Create Database** → **Postgres**
4. Choose database name and region
5. Vercel will auto-populate these environment variables:
   - `POSTGRES_URL`
   - `POSTGRES_PRISMA_URL`
   - `POSTGRES_URL_NON_POOLING`
   - `POSTGRES_USER`
   - `POSTGRES_HOST`
   - `POSTGRES_PASSWORD`
   - `POSTGRES_DATABASE`

### 2. Environment Variables

Add these in Vercel dashboard → Settings → Environment Variables:

```
JWT_SECRET=your-super-secret-key-here
NODE_ENV=production
```

Generate JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Database Tables

The API will auto-create tables on first run:

**users table:**
```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**progress table:**
```sql
CREATE TABLE IF NOT EXISTS progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  level INTEGER NOT NULL,
  score INTEGER NOT NULL,
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, level)
);
```

### 4. Build Process

The `npm run prepare` script will:
1. Parse `QUESTIONS.md` and `ANSWERS.md`
2. Generate `public/questionBank.json`
3. Infer topics and add W3Schools links
4. Group questions by level (10 per topic)

### 5. File Structure

```
html-exercise/
├── api/
│   ├── db.js              # Database connection
│   ├── login.js           # User authentication
│   ├── progress.js        # Progress tracking
│   └── register.js        # User registration
├── js/
│   ├── certification.js   # Certificate logic
│   ├── main.js           # Authentication flow
│   ├── quiz.js           # Quiz mechanics
│   └── results.js        # Results analysis
├── public/
│   └── questionBank.json  # Generated question data
├── scripts/
│   └── parseMarkdown.js   # Build script
├── certification.html     # Certificate page
├── index.html            # Landing page
├── quiz.html             # Quiz interface
├── results.html          # Results page
├── style.css             # Complete styling
└── package.json          # Build configuration
```

### 6. Features Implemented

- ✅ **Authentication System**: JWT-based with localStorage
- ✅ **Progressive Unlocking**: 80% score requirement
- ✅ **Quiz System**: Timer, randomization, validation
- ✅ **Results Analysis**: Detailed scoring and feedback
- ✅ **Certification**: Generate certificates for qualified users
- ✅ **Responsive Design**: Mobile-first approach
- ✅ **Accessibility**: ARIA labels and keyboard navigation
- ✅ **Data Processing**: Automatic topic inference
- ✅ **Error Handling**: Comprehensive user feedback

### 7. Domain Configuration

1. **Custom Domain** (optional):
   - Add your domain in Vercel dashboard
   - Configure DNS settings
   - SSL is automatically handled

2. **Default Domain**:
   - Your app will be available at `your-project.vercel.app`

### 8. Testing

After deployment, test these features:

1. **Registration/Login** - User authentication flow
2. **Quiz System** - Timer, question randomization, scoring
3. **Progress Tracking** - Level unlocking with 80% requirement
4. **Certification** - Certificate generation for qualified users
5. **Responsive Design** - Mobile and desktop layouts

### 9. Monitoring

- **Vercel Analytics**: Built-in performance monitoring
- **Function Logs**: Check API endpoint responses
- **Database Queries**: Monitor Postgres performance

### 10. Updates

To update content:
1. Modify `QUESTIONS.md` and `ANSWERS.md`
2. Push to GitHub
3. Vercel auto-deploys and runs build script
4. New `questionBank.json` is generated

## Support

The platform is designed to be:
- **Self-contained**: No external dependencies except Vercel services
- **Maintainable**: Clear separation of concerns
- **Scalable**: Serverless architecture with efficient database queries
- **User-friendly**: Intuitive interface with comprehensive feedback

Happy learning! 🚀