const prisma = require('../config/database');
const { AppError } = require('../utils/errors');
const { notifyCustomerOrderStatus } = require('./emailService');

const VALID_TRANSITIONS = {
  ACCEPTED: ['PREPARING'],
  PREPARING: ['READY_FOR_PICKUP'],
};

async function getRestaurantId(adminUserId) {
  const p = await prisma.restaurantAdminProfile.findUnique({ where: { userId: adminUserId } });
  if (!p) throw new AppError(403, 'FORBIDDEN', 'No restaurant linked to this account');
  return p.restaurantId;
}

async function listOrders(adminUserId, { status, page = 1, pageSize = 20 } = {}) {
  const restaurantId = await getRestaurantId(adminUserId);
  const where = { restaurantId };
  if (status) where.status = status;
  const skip = (page - 1) * pageSize;
  const sortOrder = status === 'PENDING' ? 'asc' : 'desc';
  const [data, total] = await Promise.all([
    prisma.order.findMany({ where, skip, take: pageSize, orderBy: { createdAt: sortOrder }, include: { items: true, customer: { select: { firstName: true, lastName: true, phone: true } }, deliveryAddress: true } }),
    prisma.order.count({ where }),
  ]);
  return { data, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
}

async function acceptOrder(adminUserId, orderId) {
  const restaurantId = await getRestaurantId(adminUserId);
  const order = await prisma.order.findFirst({ where: { id: orderId, restaurantId } });
  if (!order) throw new AppError(403, 'FORBIDDEN', 'Order not found');
  if (order.status !== 'PENDING') throw new AppError(422, 'INVALID_STATUS_TRANSITION', 'Only PENDING orders can be accepted');
  const updated = await prisma.order.update({ where: { id: orderId }, data: { status: 'ACCEPTED' } });
  void notifyCustomerOrderStatus(prisma, updated.customerId, updated, 'ACCEPTED');
  return updated;
}

async function rejectOrder(adminUserId, orderId) {
  const restaurantId = await getRestaurantId(adminUserId);
  const order = await prisma.order.findFirst({ where: { id: orderId, restaurantId }, include: { payment: true } });
  if (!order) throw new AppError(403, 'FORBIDDEN', 'Order not found');
  if (order.status !== 'PENDING') throw new AppError(422, 'INVALID_STATUS_TRANSITION', 'Only PENDING orders can be rejected');
  await prisma.order.update({ where: { id: orderId }, data: { status: 'REJECTED' } });
  if (order.payment?.status === 'PAID') {
    await prisma.payment.update({ where: { orderId }, data: { status: 'REFUNDED' } });
  }
  const rejected = await prisma.order.findUnique({ where: { id: orderId } });
  void notifyCustomerOrderStatus(prisma, rejected.customerId, rejected, 'REJECTED');
  return rejected;
}

async function updateStatus(adminUserId, orderId, newStatus) {
  const restaurantId = await getRestaurantId(adminUserId);
  const order = await prisma.order.findFirst({ where: { id: orderId, restaurantId } });
  if (!order) throw new AppError(403, 'FORBIDDEN', 'Order not found');
  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(newStatus)) {
    throw new AppError(422, 'INVALID_STATUS_TRANSITION', `Cannot transition from ${order.status} to ${newStatus}`);
  }
  const updated = await prisma.order.update({ where: { id: orderId }, data: { status: newStatus } });
  if (newStatus === 'READY_FOR_PICKUP') {
    const availableRider = await prisma.riderProfile.findFirst({ where: { isAvailable: true } });
    if (availableRider) {
      await prisma.deliveryAssignment.create({ data: { orderId, riderId: availableRider.id } });
      await prisma.riderProfile.update({ where: { id: availableRider.id }, data: { isAvailable: false } });
    }
  }
  void notifyCustomerOrderStatus(prisma, updated.customerId, updated, newStatus);
  return updated;
}

module.exports = { listOrders, acceptOrder, rejectOrder, updateStatus };
