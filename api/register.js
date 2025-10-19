const bcrypt = require('bcryptjs');
const { sql } = require('./db');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ 
      error: 'Email and password are required' 
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      error: 'Invalid email format' 
    });
  }

  // Validate password strength (minimum 6 characters)
  if (password.length < 6) {
    return res.status(400).json({ 
      error: 'Password must be at least 6 characters long' 
    });
  }

  try {
    // Hash password before storing
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user into database
    const result = await sql`
      INSERT INTO users (email, hashed_password) 
      VALUES (${email}, ${hashedPassword}) 
      RETURNING id, email, created_at
    `;

    return res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: result.rows[0].id,
        email: result.rows[0].email,
        created_at: result.rows[0].created_at
      }
    });

  } catch (error) {
    // Handle duplicate email error
    if (error.code === '23505') {
      return res.status(409).json({ 
        error: 'Email already exists' 
      });
    }
    
    console.error('Registration error:', error);
    return res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
}