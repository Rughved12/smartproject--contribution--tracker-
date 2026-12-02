import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Express middleware that verifies a Bearer JWT token and attaches req.user.
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const token = authHeader.slice(7).trim();
    const secret = process.env.JWT_SECRET || 'dev_teamproof_secret_change_me';
    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.userId).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function signToken(user) {
  const secret = process.env.JWT_SECRET || 'dev_teamproof_secret_change_me';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    secret,
    { expiresIn }
  );
}
