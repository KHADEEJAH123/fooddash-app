const prisma = require('../config/database');
const { AppError } = require('../utils/errors');
const { calculateDiscount, calculateOrderTotals, MIN_ORDER_AMOUNT } = require('../utils/pricing');
const { validateCoupon } = require('./couponService');
const { notifyCustomerOrderStatus } = require('./emailService');
const { randomUUID } = require('crypto');

async function createOrder(userId, { deliveryAddressId, paymentMethod, couponCode, notes }) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId }, include: { cart: { include: { items: { include: { foodItem: true } } } } } });
  if (!profile?.cart?.items?.length) throw new AppError(422, 'CART_INVALID', 'Your cart is empty');
  const cart = profile.cart;

  const restaurant = await prisma.restaurant.findFirst({ where: { id: cart.restaurantId, isActive: true, isApproved: true } });
  if (!restaurant) throw new AppError(422, 'CART_INVALID', 'Restaurant is no longer available');

  const address = await prisma.deliveryAddress.findUnique({ where: { id: deliveryAddressId } });
  if (!address || address.customerId !== profile.id) throw new AppError(403, 'FORBIDDEN', 'Invalid delivery address');

  const subtotal = cart.items.reduce((sum, i) => sum + Number(i.unitPrice) * i.quantity, 0);

  let discountAmount = 0;
  let couponId = null;
  if (couponCode) {
    const { coupon, discountAmount: d } = await validateCoupon({ code: couponCode, subtotal });
    discountAmount = d;
    couponId = coupon.id;
  }

  if (subtotal - discountAmount < MIN_ORDER_AMOUNT) {
    throw new AppError(422, 'ORDER_BELOW_MINIMUM', `Minimum order amount is $${MIN_ORDER_AMOUNT}`);
  }

  const { taxAmount, deliveryFee, totalAmount } = calculateOrderTotals(subtotal, discountAmount);

  const order = await prisma.$transaction(async (tx) => {
    for (const ci of cart.items) {
      if (ci.foodItem.stockQuantity !== null) {
        const updated = await tx.foodItem.update({
          where: { id: ci.foodItemId },
          data: { stockQuantity: { decrement: ci.quantity } },
        });
        if (updated.stockQuantity < 0) throw new AppError(422, 'INSUFFICIENT_STOCK', `Insufficient stock for ${ci.foodItem.name}`);
        if (updated.stockQuantity === 0) await tx.foodItem.update({ where: { id: ci.foodItemId }, data: { isAvailable: false } });
      }
    }

    const o = await tx.order.create({
      data: {
        customerId: userId,
        restaurantId: cart.restaurantId,
        status: 'PENDING',
        deliveryAddressId,
        subtotal, deliveryFee, taxAmount,
        discountAmount, totalAmount,
        paymentMethod,
        paymentStatus: paymentMethod === 'CARD' ? 'PAID' : 'PENDING',
        couponId,
        notes,
        items: {
          create: cart.items.map(ci => ({
            foodItemId: ci.foodItemId,
            name: ci.foodItem.name,
            price: ci.unitPrice,
            quantity: ci.quantity,
          })),
        },
        payment: {
          create: {
            amount: totalAmount,
            method: paymentMethod,
            status: paymentMethod === 'CARD' ? 'PAID' : 'PENDING',
            transactionRef: paymentMethod === 'CARD' ? `SIM-${randomUUID()}` : null,
          },
        },
      },
      include: { items: true, payment: true, deliveryAddress: true },
    });

    if (couponId) {
      await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
      await tx.couponUsage.create({ data: { couponId, customerId: userId, orderId: o.id } });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cart.update({ where: { id: cart.id }, data: { restaurantId: null } });

    return o;
  });

  await notifyCustomerOrderStatus(prisma, userId, order, 'PLACED');
  return order;
}

async function getOrder(userId, orderId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, payment: true, deliveryAddress: true, deliveryAssignment: true, review: true },
  });
  if (!order) throw new AppError(404, 'NOT_FOUND', 'Order not found');
  if (order.customerId !== userId) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  return order;
}

async function listOrders(userId, { page = 1, pageSize = 20 } = {}) {
  const skip = (page - 1) * pageSize;
  const [data, total] = await Promise.all([
    prisma.order.findMany({ where: { customerId: userId }, skip, take: pageSize, orderBy: { createdAt: 'desc' }, include: { items: true, restaurant: true } }),
    prisma.order.count({ where: { customerId: userId } }),
  ]);
  return { data, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
}

async function cancelOrder(userId, orderId) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payment: true } });
  if (!order) throw new AppError(404, 'NOT_FOUND', 'Order not found');
  if (order.customerId !== userId) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  if (order.status !== 'PENDING') throw new AppError(422, 'CANNOT_CANCEL', 'Order cannot be cancelled after the restaurant has accepted it');
  await prisma.order.update({ where: { id: orderId }, data: { status: 'CANCELLED' } });
  if (order.payment && order.payment.status === 'PAID') {
    await prisma.payment.update({ where: { orderId }, data: { status: 'REFUNDED' } });
  }
  const cancelled = await prisma.order.findUnique({ where: { id: orderId }, include: { payment: true } });
  void notifyCustomerOrderStatus(prisma, userId, cancelled, 'CANCELLED');
  return cancelled;
}

async function createReview(userId, orderId, { rating, comment }) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.customerId !== userId) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  if (order.status !== 'DELIVERED') throw new AppError(422, 'REVIEW_NOT_ALLOWED', 'You can only review a delivered order');
  const existing = await prisma.review.findUnique({ where: { orderId } });
  if (existing) throw new AppError(409, 'REVIEW_EXISTS', 'You have already reviewed this order');
  return prisma.review.create({ data: { customerId: userId, restaurantId: order.restaurantId, orderId, rating, comment } });
}

module.exports = { createOrder, getOrder, listOrders, cancelOrder, createReview };
