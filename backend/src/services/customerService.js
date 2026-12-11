const prisma = require('../config/database');
const { AppError } = require('../utils/errors');

async function getProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { customerProfile: { include: { addresses: true } } },
  });
  if (!user) throw new AppError(404, 'NOT_FOUND', 'User not found');
  const { passwordHash, ...rest } = user;
  return rest;
}

async function updateProfile(userId, { firstName, lastName, phone }) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { ...(firstName && { firstName }), ...(lastName && { lastName }), ...(phone && { phone }) },
  });
  const { passwordHash, ...rest } = user;
  return rest;
}

async function getAddresses(userId) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId }, include: { addresses: true } });
  if (!profile) throw new AppError(404, 'NOT_FOUND', 'Profile not found');
  return profile.addresses;
}

async function createAddress(userId, data) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError(404, 'NOT_FOUND', 'Profile not found');
  if (data.isDefault) {
    await prisma.deliveryAddress.updateMany({ where: { customerId: profile.id }, data: { isDefault: false } });
  }
  return prisma.deliveryAddress.create({ data: { ...data, customerId: profile.id } });
}

async function updateAddress(userId, addressId, data) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId } });
  const address = await prisma.deliveryAddress.findUnique({ where: { id: addressId } });
  if (!address || address.customerId !== profile.id) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  if (data.isDefault) {
    await prisma.deliveryAddress.updateMany({ where: { customerId: profile.id }, data: { isDefault: false } });
  }
  return prisma.deliveryAddress.update({ where: { id: addressId }, data });
}

async function deleteAddress(userId, addressId) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId } });
  const address = await prisma.deliveryAddress.findUnique({ where: { id: addressId } });
  if (!address || address.customerId !== profile.id) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  await prisma.deliveryAddress.delete({ where: { id: addressId } });
  return { message: 'Address deleted' };
}

module.exports = { getProfile, updateProfile, getAddresses, createAddress, updateAddress, deleteAddress };
