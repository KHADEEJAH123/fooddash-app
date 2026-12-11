const prisma = require('../config/database');
const { AppError } = require('../utils/errors');

async function listRestaurants({ search, cuisineType, page = 1, pageSize = 20 } = {}) {
  const where = { isActive: true, isApproved: true };
  if (cuisineType) where.cuisineType = cuisineType;
  if (search) where.OR = [
    { name: { contains: search, mode: 'insensitive' } },
    { cuisineType: { contains: search, mode: 'insensitive' } },
  ];
  const skip = (page - 1) * pageSize;
  const [data, total] = await Promise.all([
    prisma.restaurant.findMany({ where, skip, take: pageSize, orderBy: { name: 'asc' } }),
    prisma.restaurant.count({ where }),
  ]);
  return { data, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
}

async function getRestaurant(id) {
  const r = await prisma.restaurant.findFirst({ where: { id, isActive: true } });
  if (!r) throw new AppError(404, 'NOT_FOUND', 'Restaurant not found');
  return r;
}

async function getMenu(restaurantId) {
  const r = await prisma.restaurant.findFirst({ where: { id: restaurantId, isActive: true, isApproved: true } });
  if (!r) throw new AppError(404, 'NOT_FOUND', 'Restaurant not found');
  const categories = await prisma.foodCategory.findMany({
    where: { restaurantId, isActive: true },
    include: { items: { where: { isAvailable: true }, orderBy: { name: 'asc' } } },
    orderBy: { sortOrder: 'asc' },
  });
  return { restaurant: r, categories };
}

async function updateRestaurant(adminUserId, restaurantId, data) {
  const profile = await prisma.restaurantAdminProfile.findFirst({ where: { userId: adminUserId, restaurantId } });
  if (!profile) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  return prisma.restaurant.update({ where: { id: restaurantId }, data });
}

async function createCategory(adminUserId, restaurantId, data) {
  const profile = await prisma.restaurantAdminProfile.findFirst({ where: { userId: adminUserId, restaurantId } });
  if (!profile) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  return prisma.foodCategory.create({ data: { ...data, restaurantId } });
}

async function listCategories(restaurantId) {
  return prisma.foodCategory.findMany({ where: { restaurantId }, orderBy: { sortOrder: 'asc' } });
}

async function updateCategory(adminUserId, restaurantId, catId, data) {
  const profile = await prisma.restaurantAdminProfile.findFirst({ where: { userId: adminUserId, restaurantId } });
  if (!profile) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  return prisma.foodCategory.update({ where: { id: catId }, data });
}

async function deleteCategory(adminUserId, restaurantId, catId) {
  const profile = await prisma.restaurantAdminProfile.findFirst({ where: { userId: adminUserId, restaurantId } });
  if (!profile) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  await prisma.foodCategory.update({ where: { id: catId }, data: { isActive: false } });
  return { message: 'Category deactivated' };
}

async function createItem(adminUserId, restaurantId, data) {
  const profile = await prisma.restaurantAdminProfile.findFirst({ where: { userId: adminUserId, restaurantId } });
  if (!profile) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  return prisma.foodItem.create({ data: { ...data, restaurantId } });
}

async function updateItem(adminUserId, restaurantId, itemId, data) {
  const profile = await prisma.restaurantAdminProfile.findFirst({ where: { userId: adminUserId, restaurantId } });
  if (!profile) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  return prisma.foodItem.update({ where: { id: itemId }, data });
}

async function deleteItem(adminUserId, restaurantId, itemId) {
  const profile = await prisma.restaurantAdminProfile.findFirst({ where: { userId: adminUserId, restaurantId } });
  if (!profile) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  await prisma.foodItem.update({ where: { id: itemId }, data: { isAvailable: false } });
  return { message: 'Item deactivated' };
}

async function setItemAvailability(adminUserId, restaurantId, itemId, isAvailable) {
  const profile = await prisma.restaurantAdminProfile.findFirst({ where: { userId: adminUserId, restaurantId } });
  if (!profile) throw new AppError(403, 'FORBIDDEN', 'Access denied');
  return prisma.foodItem.update({ where: { id: itemId }, data: { isAvailable } });
}

module.exports = { listRestaurants, getRestaurant, getMenu, updateRestaurant, createCategory, listCategories, updateCategory, deleteCategory, createItem, updateItem, deleteItem, setItemAvailability };
