import User from '../models/User.js';

export const authorizeRoles = (...allowed) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.userId).select('role');
      if (!user) return res.status(401).json({ message: 'Unauthorized' });
      if (!allowed.includes(user.role)) return res.status(403).json({ message: 'Forbidden' });
      return next();
    } catch (e) {
      return res.status(500).json({ message: 'Server error', error: e.message });
    }
  };
};



