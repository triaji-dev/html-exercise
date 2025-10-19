# Local Testing Guide

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Process question database
npm run prepare

# 3. Start local development server
npm run dev:local
```

Then open http://localhost:3000 in your browser.

## Testing Scenarios

### 1. User Registration & Authentication
- [ ] Open homepage and click "Get Started"
- [ ] Register with email: `test@example.com`, password: `123456`
- [ ] Verify successful registration message
- [ ] Login with same credentials
- [ ] Verify redirect to dashboard

### 2. Quiz System Testing
- [ ] Start Level 1 quiz
- [ ] Verify 10 questions are loaded
- [ ] Test timer functionality (60 seconds per question)
- [ ] Answer questions (mix of correct/wrong)
- [ ] Submit quiz and verify results page

### 3. Progress Tracking
- [ ] Complete Level 1 with 80%+ score
- [ ] Verify Level 2 is unlocked
- [ ] Complete Level 1 with lower score
- [ ] Verify Level 2 remains locked
- [ ] Check progress persistence across sessions

### 4. Scoring System
- [ ] Test with 100% score (all correct)
- [ ] Test with 0% score (all wrong)
- [ ] Test with exactly 80% score (8/10 correct)
- [ ] Verify percentage calculations

### 5. Certification Testing
- [ ] Complete all 3 levels with 80%+ each
- [ ] Access certification page
- [ ] Generate and download certificate
- [ ] Test social sharing buttons

### 6. Responsive Design
- [ ] Test on mobile viewport (375px width)
- [ ] Test on tablet viewport (768px width)
- [ ] Test on desktop viewport (1200px width)
- [ ] Verify all features work on all sizes

### 7. Error Handling
- [ ] Try login with wrong credentials
- [ ] Try accessing quiz without login
- [ ] Test network errors (disconnect internet)
- [ ] Verify user-friendly error messages

## Mock Database Features

The local server includes:
- **In-memory storage** - Data resets on server restart
- **Mock JWT tokens** - Simple token format for testing
- **Realistic delays** - 100ms delay to simulate network
- **Console logging** - See all API calls in terminal

## API Testing

You can test API endpoints directly:

```bash
# Register user
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'

# Login user
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'

# Get development info
curl http://localhost:3000/api/dev-info
```

## File Structure for Testing

```
html-exercise/
├── scripts/
│   ├── localServer.js       # Local development server
│   ├── setup-local.sh       # Setup script
│   └── parseMarkdown.js     # Question processor
├── public/
│   └── questionBank.json    # Generated questions (300 total)
├── .env.development         # Local environment template
├── .env.local              # Your local configuration
└── package.json            # Updated with dev:local script
```

## Debugging Tips

### Console Logs
- Open browser DevTools → Console
- Watch for authentication status
- Check API responses and errors

### Network Tab
- Monitor API calls to `/api/*`
- Verify request/response formats
- Check for failed requests

### Server Logs
- Watch terminal for colored logs:
  - 🆕 New registrations
  - ✅ Successful logins
  - 📊 Progress updates
  - 📈 Score improvements

### Common Issues

1. **Questions not loading**
   - Run `npm run prepare` to regenerate questionBank.json
   - Check public/questionBank.json exists

2. **Authentication errors**
   - Clear localStorage: `localStorage.clear()`
   - Check .env.local file exists

3. **Server won't start**
   - Check port 3000 is available
   - Run `npm install` to ensure dependencies

## Production vs Local Differences

| Feature | Local Server | Production (Vercel) |
|---------|-------------|-------------------|
| Database | In-memory mock | Vercel Postgres |
| Authentication | Simple mock JWT | Real JWT with secrets |
| Data persistence | Lost on restart | Permanent storage |
| SSL | HTTP only | HTTPS automatically |
| Deployment | Manual start | Auto-deploy on push |

## Performance Testing

Test with different scenarios:
- [ ] 100 users (simulate with multiple tabs)
- [ ] Slow network (DevTools → Network → Slow 3G)
- [ ] Large question sets (modify QUESTIONS.md)
- [ ] Memory usage (DevTools → Memory tab)

Happy testing! 🚀