const prisma = require('../config/database');

async function listUsers({ role, isActive, page = 1, pageSize = 20 } = {}) {
  const where = {};
  if (role) where.role = role;
  if (isActive !== undefined) where.isActive = isActive === 'true' || isActive === true;
  const skip = (page - 1) * pageSize;
  const [data, total] = await Promise.all([
    prisma.user.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' }, select: { id: true, firstName: true, lastName: true, email: true, phone: true, role: true, isActive: true, createdAt: true } }),
    prisma.user.count({ where }),
  ]);
  return { data, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
}

async function toggleUserActive(userId, isActive) {
  return prisma.user.update({ where: { id: userId }, data: { isActive }, select: { id: true, email: true, isActive: true } });
}

async function listRestaurants({ isApproved, isActive, page = 1, pageSize = 20 } = {}) {
  const where = {};
  if (isApproved !== undefined) where.isApproved = isApproved === 'true' || isApproved === true;
  if (isActive !== undefined) where.isActive = isActive === 'true' || isActive === true;
  const skip = (page - 1) * pageSize;
  const [data, total] = await Promise.all([
    prisma.restaurant.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
    prisma.restaurant.count({ where }),
  ]);
  return { data, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
}

async function approveRestaurant(restaurantId) {
  return prisma.restaurant.update({ where: { id: restaurantId }, data: { isApproved: true } });
}

async function suspendRestaurant(restaurantId) {
  return prisma.restaurant.update({ where: { id: restaurantId }, data: { isActive: false } });
}

async function getSettings() {
  const settings = await prisma.platformSetting.findMany();
  return Object.fromEntries(settings.map(s => [s.key, s.value]));
}

async function updateSetting(key, value) {
  return prisma.platformSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
}

async function listCoupons({ isActive, page = 1, pageSize = 20 } = {}) {
  const where = {};
  if (isActive !== undefined) where.isActive = isActive === 'true' || isActive === true;
  const skip = (page - 1) * pageSize;
  const [data, total] = await Promise.all([
    prisma.coupon.findMany({ where, skip, take: pageSize, orderBy: { id: 'desc' } }),
    prisma.coupon.count({ where }),
  ]);
  return { data, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
}

async function createCoupon(data) { return prisma.coupon.create({ data }); }
async function updateCoupon(id, data) { return prisma.coupon.update({ where: { id }, data }); }
async function deactivateCoupon(id) { return prisma.coupon.update({ where: { id }, data: { isActive: false } }); }

async function listAllOrders({ status, restaurantId, page = 1, pageSize = 20 } = {}) {
  const where = {};
  if (status) where.status = status;
  if (restaurantId) where.restaurantId = Number(restaurantId);
  const skip = (page - 1) * pageSize;
  const [data, total] = await Promise.all([
    prisma.order.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' }, include: { restaurant: true, customer: { select: { firstName: true, lastName: true, email: true } } } }),
    prisma.order.count({ where }),
  ]);
  return { data, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
}

async function getSalesReport({ fromDate, toDate } = {}) {
  const where = { status: { not: 'CANCELLED' } };
  if (fromDate) where.createdAt = { gte: new Date(fromDate) };
  if (toDate) where.createdAt = { ...where.createdAt, lte: new Date(toDate) };
  const orders = await prisma.order.findMany({ where, orderBy: { createdAt: 'asc' } });
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((s, o) => s + Number(o.totalAmount), 0);
  const totalDiscounts = orders.reduce((s, o) => s + Number(o.discountAmount), 0);
  return { totalOrders, totalRevenue: Math.round(totalRevenue * 100) / 100, totalDiscounts: Math.round(totalDiscounts * 100) / 100 };
}

async function getPopularItems() {
  const items = await prisma.orderItem.groupBy({ by: ['foodItemId', 'name'], _sum: { quantity: true }, orderBy: { _sum: { quantity: 'desc' } }, take: 20 });
  return items.map(i => ({ foodItemId: i.foodItemId, name: i.name, totalOrdered: i._sum.quantity }));
}

module.exports = { listUsers, toggleUserActive, listRestaurants, approveRestaurant, suspendRestaurant, getSettings, updateSetting, listCoupons, createCoupon, updateCoupon, deactivateCoupon, listAllOrders, getSalesReport, getPopularItems };
