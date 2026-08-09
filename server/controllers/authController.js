import { executeQuery } from '../database/db.js';
import { hashPassword, comparePassword } from '../utils/hashUtils.js';
import { generateToken } from '../utils/jwtUtils.js';

export const register = async (req, res) => {
  try {
    const { fullName, age, gender, height, weight, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'All required fields must be provided.' });
    }

    const existing = await executeQuery('SELECT * FROM users WHERE email = ?', [email]);
    const existingList = Array.isArray(existing[0]) ? existing[0] : (Array.isArray(existing) ? existing : []);
    if (existingList && existingList.length > 0) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await hashPassword(password);
    const result = await executeQuery(
      'INSERT INTO users (full_name, email, password, age, gender, height, weight, assessment_completed) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [fullName, email, hashedPassword, age || 25, gender || 'Other', height || '175cm', weight || '70kg', 0]
    );

    const rawId = Array.isArray(result) ? (Array.isArray(result[0]) ? result[0][0]?.insertId : result[0]?.insertId) : result?.insertId;
    const userId = Number(rawId) || Number(result?.insertId) || Date.now();
    const token = generateToken({ id: userId, userId, email });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        id: userId,
        fullName,
        email,
        assessmentCompleted: false,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Server error during registration' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const userList = Array.isArray(rows[0]) ? rows[0] : (Array.isArray(rows) ? rows : []);
    if (!userList || userList.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = userList[0];
    if (!user || !user.password) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isAssessmentDone = Boolean(user.assessment_completed);

    const token = generateToken({ id: user.id, email: user.email });
    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        assessmentCompleted: isAssessmentDone,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error during login' });
  }
};

export const getMe = async (req, res) => {
  return res.json({
    success: true,
    user: req.user,
  });
};
