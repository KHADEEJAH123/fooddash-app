const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const { AppError } = require('../utils/errors');
const emailService = require('./emailService');

const SALT_ROUNDS = 12;

function signAccessToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '15m' });
}

function signRefreshToken(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

function sanitizeUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}

async function register({ firstName, lastName, email, password, phone, role = 'CUSTOMER' }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError(409, 'EMAIL_EXISTS', 'Email already in use');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email, passwordHash, firstName, lastName, phone, role,
      ...(role === 'CUSTOMER' && { customerProfile: { create: {} } }),
      ...(role === 'RIDER' && { riderProfile: { create: { vehicleType: 'Unknown', licenseNumber: 'PENDING' } } }),
    },
  });

  if (role === 'RESTAURANT_ADMIN') {
    const restaurant = await prisma.restaurant.create({
      data: {
        name: `${firstName}'s Restaurant`,
        cuisineType: 'General',
        address: 'TBD',
        city: 'TBD',
        phone,
        openingTime: '09:00',
        closingTime: '21:00',
        ownerId: user.id,
      },
    });
    await prisma.restaurantAdminProfile.create({ data: { userId: user.id, restaurantId: restaurant.id } });
  }

  await emailService.sendWelcomeEmail(user);
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  return { user: sanitizeUser(user), accessToken, refreshToken };
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  if (!user.isActive) throw new AppError(403, 'ACCOUNT_DISABLED', 'Your account has been deactivated');
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  return { user: sanitizeUser(user), accessToken, refreshToken };
}

async function refresh({ refreshToken }) {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token');
  }
  const user = await prisma.user.findUnique({ where: { id: decoded.id } });
  if (!user || !user.isActive) throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token');
  const accessToken = signAccessToken(user);
  return { accessToken };
}

async function changePassword({ userId, currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) throw new AppError(400, 'INVALID_CURRENT_PASSWORD', 'Current password is incorrect');
  if (currentPassword === newPassword) throw new AppError(400, 'VALIDATION_ERROR', 'New password must differ from current password');
  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  return { message: 'Password updated successfully' };
}

module.exports = { register, login, refresh, changePassword };
