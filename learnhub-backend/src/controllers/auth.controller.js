const authService = require('../services/auth.service');
const { success, error } = require('../utils/response.utils');

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return error(res, 'Name, email and password are required', 400);
    }
    if (password.length < 6) {
      return error(res, 'Password must be at least 6 characters', 400);
    }
    const allowedRoles = ['student', 'instructor'];
    const userRole = allowedRoles.includes(role) ? role : 'student';

    const data = await authService.register({ name, email, password, role: userRole });
    return success(res, data, 'Registration successful', 201);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return error(res, 'Email and password are required', 400);
    }
    const data = await authService.login({ email, password });
    return success(res, data, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    return success(res, user, 'Profile fetched');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };