const prisma = require('../config/database');
const { AppError } = require('../utils/errors');

async function getOrCreateCart(customerId) {
  let cart = await prisma.cart.findUnique({ where: { customerId }, include: { items: { include: { foodItem: true } } } });
  if (!cart) cart = await prisma.cart.create({ data: { customerId }, include: { items: { include: { foodItem: true } } } });
  return cart;
}

function formatCart(cart) {
  const subtotal = cart.items.reduce((sum, i) => sum + Number(i.unitPrice) * i.quantity, 0);
  return { cart, items: cart.items, subtotal: Math.round(subtotal * 100) / 100, itemCount: cart.items.reduce((s, i) => s + i.quantity, 0) };
}

async function getCart(userId) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId } });
  const cart = await getOrCreateCart(profile.id);
  return formatCart(cart);
}

async function addItem(userId, { foodItemId, quantity }) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId } });
  const item = await prisma.foodItem.findUnique({ where: { id: foodItemId } });
  if (!item || !item.isAvailable) throw new AppError(422, 'ITEM_UNAVAILABLE', 'Item is not available');
  const cart = await getOrCreateCart(profile.id);
  if (cart.restaurantId && cart.restaurantId !== item.restaurantId) {
    throw new AppError(422, 'CART_RESTAURANT_MISMATCH', 'Your cart contains items from a different restaurant. Clear your cart first');
  }
  const existing = cart.items.find(i => i.foodItemId === foodItemId);
  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: existing.quantity + quantity } });
  } else {
    await prisma.cartItem.create({ data: { cartId: cart.id, foodItemId, quantity, unitPrice: item.price } });
  }
  await prisma.cart.update({ where: { id: cart.id }, data: { restaurantId: item.restaurantId } });
  const updated = await getOrCreateCart(profile.id);
  return formatCart(updated);
}

async function updateItem(userId, cartItemId, quantity) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId } });
  const cart = await prisma.cart.findUnique({ where: { customerId: profile.id }, include: { items: true } });
  const ci = cart.items.find(i => i.id === cartItemId);
  if (!ci) throw new AppError(403, 'FORBIDDEN', 'Cart item not found');
  await prisma.cartItem.update({ where: { id: cartItemId }, data: { quantity } });
  const updated = await getOrCreateCart(profile.id);
  return formatCart(updated);
}

async function removeItem(userId, cartItemId) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId } });
  const cart = await prisma.cart.findUnique({ where: { customerId: profile.id }, include: { items: true } });
  const ci = cart.items.find(i => i.id === cartItemId);
  if (!ci) throw new AppError(403, 'FORBIDDEN', 'Cart item not found');
  await prisma.cartItem.delete({ where: { id: cartItemId } });
  const remaining = cart.items.filter(i => i.id !== cartItemId);
  if (remaining.length === 0) await prisma.cart.update({ where: { id: cart.id }, data: { restaurantId: null } });
  const updated = await getOrCreateCart(profile.id);
  return formatCart(updated);
}

async function clearCart(userId) {
  const profile = await prisma.customerProfile.findUnique({ where: { userId } });
  const cart = await prisma.cart.findUnique({ where: { customerId: profile.id } });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    await prisma.cart.update({ where: { id: cart.id }, data: { restaurantId: null } });
  }
  return { message: 'Cart cleared' };
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
