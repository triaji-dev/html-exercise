// Simple Demo Mode Test
function simpleDemo() {
    alert('Demo Mode Test Started!');
    
    try {
        // Store demo data
        localStorage.setItem('token', 'demo-token-' + Date.now());
        localStorage.setItem('userEmail', 'demo@test.com');
        localStorage.setItem('isDemo', 'true');
        localStorage.setItem('demoProgress', JSON.stringify({
            beginner: 85,
            intermediate: 0,
            advanced: 0
        }));
        
        alert('Demo data stored! Check localStorage.');
        
        // Redirect to quiz page
        if (confirm('Go to quiz page?')) {
            window.location.href = '/quiz?level=beginner';
        }
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Test button
console.log('To test demo mode, run: simpleDemo()');