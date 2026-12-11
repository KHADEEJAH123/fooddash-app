const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const authService = require('../services/authService');
const { sendSuccess } = require('../utils/response');

const registerSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().min(7),
  role: z.enum(['CUSTOMER', 'RESTAURANT_ADMIN', 'RIDER']).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({ refreshToken: z.string() });
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try { sendSuccess(res, await authService.register(req.body), 201); } catch (e) { next(e); }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try { sendSuccess(res, await authService.login(req.body)); } catch (e) { next(e); }
});

router.post('/logout', authenticate, (req, res) => {
  sendSuccess(res, { message: 'Logged out successfully' });
});

router.post('/refresh', validate(refreshSchema), async (req, res, next) => {
  try { sendSuccess(res, await authService.refresh(req.body)); } catch (e) { next(e); }
});

router.put('/password', authenticate, validate(changePasswordSchema), async (req, res, next) => {
  try { sendSuccess(res, await authService.changePassword({ userId: req.user.id, ...req.body })); } catch (e) { next(e); }
});

module.exports = router;
