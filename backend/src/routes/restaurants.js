const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const restaurantService = require('../services/restaurantService');
const { sendSuccess } = require('../utils/response');

// Public routes
router.get('/', async (req, res, next) => {
  try {
    const { search, cuisineType, page, pageSize } = req.query;
    sendSuccess(res, await restaurantService.listRestaurants({ search, cuisineType, page: Number(page) || 1, pageSize: Number(pageSize) || 20 }));
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.getRestaurant(Number(req.params.id))); } catch (e) { next(e); }
});

router.get('/:id/menu', async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.getMenu(Number(req.params.id))); } catch (e) { next(e); }
});

// Restaurant admin routes
const categorySchema = z.object({ name: z.string().min(1), description: z.string().optional(), sortOrder: z.number().optional() });
const itemSchema = z.object({
  name: z.string().min(1), description: z.string().optional(),
  price: z.number().positive(), categoryId: z.number(),
  imageUrl: z.string().optional(), stockQuantity: z.number().optional(),
});

router.put('/:id', authenticate, requireRole('RESTAURANT_ADMIN'), async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.updateRestaurant(req.user.id, Number(req.params.id), req.body)); } catch (e) { next(e); }
});

router.get('/:id/categories', authenticate, requireRole('RESTAURANT_ADMIN'), async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.listCategories(Number(req.params.id))); } catch (e) { next(e); }
});

router.post('/:id/categories', authenticate, requireRole('RESTAURANT_ADMIN'), validate(categorySchema), async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.createCategory(req.user.id, Number(req.params.id), req.body), 201); } catch (e) { next(e); }
});

router.put('/:id/categories/:catId', authenticate, requireRole('RESTAURANT_ADMIN'), async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.updateCategory(req.user.id, Number(req.params.id), Number(req.params.catId), req.body)); } catch (e) { next(e); }
});

router.delete('/:id/categories/:catId', authenticate, requireRole('RESTAURANT_ADMIN'), async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.deleteCategory(req.user.id, Number(req.params.id), Number(req.params.catId))); } catch (e) { next(e); }
});

router.post('/:id/items', authenticate, requireRole('RESTAURANT_ADMIN'), validate(itemSchema), async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.createItem(req.user.id, Number(req.params.id), req.body), 201); } catch (e) { next(e); }
});

router.put('/:id/items/:itemId', authenticate, requireRole('RESTAURANT_ADMIN'), async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.updateItem(req.user.id, Number(req.params.id), Number(req.params.itemId), req.body)); } catch (e) { next(e); }
});

router.delete('/:id/items/:itemId', authenticate, requireRole('RESTAURANT_ADMIN'), async (req, res, next) => {
  try { sendSuccess(res, await restaurantService.deleteItem(req.user.id, Number(req.params.id), Number(req.params.itemId))); } catch (e) { next(e); }
});

router.patch('/:id/items/:itemId/availability', authenticate, requireRole('RESTAURANT_ADMIN'), async (req, res, next) => {
  try {
    const { isAvailable } = req.body;
    sendSuccess(res, await restaurantService.setItemAvailability(req.user.id, Number(req.params.id), Number(req.params.itemId), Boolean(isAvailable)));
  } catch (e) { next(e); }
});

module.exports = router;
