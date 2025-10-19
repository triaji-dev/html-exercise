const jwt = require('jsonwebtoken');
const { sql } = require('./db');

// Middleware untuk verify JWT
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
  } catch (error) {
    return null;
  }
};

export default async function handler(req, res) {
  // Extract token dari Authorization header
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ 
      error: 'Authorization token required' 
    });
  }

  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ 
      error: 'Invalid or expired token' 
    });
  }

  if (req.method === 'GET') {
    // Fetch user progress
    try {
      const result = await sql`
        SELECT progress FROM users WHERE id = ${decoded.userId}
      `;

      if (result.rows.length === 0) {
        return res.status(404).json({ 
          error: 'User not found' 
        });
      }

      return res.status(200).json({ 
        progress: result.rows[0].progress 
      });

    } catch (error) {
      console.error('Get progress error:', error);
      return res.status(500).json({ 
        error: 'Internal server error' 
      });
    }
  }

  if (req.method === 'POST') {
    // Update user progress
    const { level, score } = req.body;

    if (!level || score === undefined) {
      return res.status(400).json({ 
        error: 'Level and score are required' 
      });
    }

    // Validate level
    const validLevels = ['beginner', 'intermediate', 'advanced'];
    if (!validLevels.includes(level)) {
      return res.status(400).json({ 
        error: 'Invalid level. Must be: beginner, intermediate, or advanced' 
      });
    }

    // Validate score (0-100)
    if (typeof score !== 'number' || score < 0 || score > 100) {
      return res.status(400).json({ 
        error: 'Score must be a number between 0 and 100' 
      });
    }

    try {
      // Get current progress
      const currentResult = await sql`
        SELECT progress FROM users WHERE id = ${decoded.userId}
      `;

      if (currentResult.rows.length === 0) {
        return res.status(404).json({ 
          error: 'User not found' 
        });
      }

      let progress = currentResult.rows[0].progress;

      // Only update if new score is higher (store highest score only)
      if (score > (progress[level] || 0)) {
        progress[level] = score;

        // Update database with new progress
        await sql`
          UPDATE users 
          SET progress = ${JSON.stringify(progress)} 
          WHERE id = ${decoded.userId}
        `;

        return res.status(200).json({
          message: 'Progress updated successfully',
          progress,
          updated: true,
          newHighScore: true
        });
      } else {
        return res.status(200).json({
          message: 'Score recorded (not a new high score)',
          progress,
          updated: false,
          newHighScore: false
        });
      }

    } catch (error) {
      console.error('Update progress error:', error);
      return res.status(500).json({ 
        error: 'Internal server error' 
      });
    }
  }

  return res.status(405).json({ 
    error: 'Method not allowed' 
  });
}