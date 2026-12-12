const prisma = require('../config/database');
const { AppError } = require('../utils/errors');
const { notifyCustomerOrderStatus } = require('./emailService');

async function getRiderProfile(userId) {
  return prisma.riderProfile.findUnique({ where: { userId }, include: { user: { select: { firstName: true, lastName: true, email: true, phone: true } } } });
}

async function setAvailability(userId, isAvailable) {
  return prisma.riderProfile.update({ where: { userId }, data: { isAvailable } });
}

async function listAssignments(userId, { status } = {}) {
  const rp = await prisma.riderProfile.findUnique({ where: { userId } });
  const where = { riderId: rp.id };
  if (status === 'active') where.status = { in: ['ASSIGNED', 'ACCEPTED'] };
  else if (status === 'completed') where.status = 'DELIVERED';
  return prisma.deliveryAssignment.findMany({
    where, orderBy: { assignedAt: 'desc' },
    include: { order: { include: { items: true, deliveryAddress: true, restaurant: true } } },
  });
}

async function acceptAssignment(userId, assignmentId) {
  const rp = await prisma.riderProfile.findUnique({ where: { userId } });
  const a = await prisma.deliveryAssignment.findFirst({ where: { id: assignmentId, riderId: rp.id } });
  if (!a) throw new AppError(403, 'FORBIDDEN', 'Assignment not found');
  return prisma.deliveryAssignment.update({ where: { id: assignmentId }, data: { acceptedAt: new Date(), status: 'ACCEPTED' } });
}

async function rejectAssignment(userId, assignmentId) {
  const rp = await prisma.riderProfile.findUnique({ where: { userId } });
  const a = await prisma.deliveryAssignment.findFirst({ where: { id: assignmentId, riderId: rp.id } });
  if (!a) throw new AppError(403, 'FORBIDDEN', 'Assignment not found');
  await prisma.deliveryAssignment.update({ where: { id: assignmentId }, data: { status: 'REJECTED' } });
  await prisma.riderProfile.update({ where: { id: rp.id }, data: { isAvailable: true } });
  // Try to reassign
  const nextRider = await prisma.riderProfile.findFirst({ where: { isAvailable: true, id: { not: rp.id } } });
  if (nextRider) {
    await prisma.deliveryAssignment.create({ data: { orderId: a.orderId, riderId: nextRider.id } });
    await prisma.riderProfile.update({ where: { id: nextRider.id }, data: { isAvailable: false } });
  }
  return { message: 'Assignment rejected' };
}

async function confirmPickup(userId, assignmentId) {
  const rp = await prisma.riderProfile.findUnique({ where: { userId } });
  const a = await prisma.deliveryAssignment.findFirst({ where: { id: assignmentId, riderId: rp.id } });
  if (!a) throw new AppError(403, 'FORBIDDEN', 'Assignment not found');
  await prisma.deliveryAssignment.update({ where: { id: assignmentId }, data: { pickedUpAt: new Date() } });
  const updatedOrder = await prisma.order.update({ where: { id: a.orderId }, data: { status: 'PICKED_UP' } });
  void notifyCustomerOrderStatus(prisma, updatedOrder.customerId, updatedOrder, 'PICKED_UP');
  return prisma.deliveryAssignment.findUnique({ where: { id: assignmentId }, include: { order: true } });
}

async function confirmDelivered(userId, assignmentId) {
  const rp = await prisma.riderProfile.findUnique({ where: { userId } });
  const a = await prisma.deliveryAssignment.findFirst({ where: { id: assignmentId, riderId: rp.id }, include: { order: { include: { payment: true } } } });
  if (!a) throw new AppError(403, 'FORBIDDEN', 'Assignment not found');
  await prisma.deliveryAssignment.update({ where: { id: assignmentId }, data: { deliveredAt: new Date(), status: 'DELIVERED' } });
  const updatedOrder = await prisma.order.update({ where: { id: a.orderId }, data: { status: 'DELIVERED' } });
  if (a.order.paymentMethod === 'CASH') {
    await prisma.payment.update({ where: { orderId: a.orderId }, data: { status: 'PAID' } });
  }
  await prisma.riderProfile.update({ where: { id: rp.id }, data: { isAvailable: true } });
  void notifyCustomerOrderStatus(prisma, updatedOrder.customerId, updatedOrder, 'DELIVERED');
  return prisma.deliveryAssignment.findUnique({ where: { id: assignmentId }, include: { order: true } });
}

module.exports = { getRiderProfile, setAvailability, listAssignments, acceptAssignment, rejectAssignment, confirmPickup, confirmDelivered };
