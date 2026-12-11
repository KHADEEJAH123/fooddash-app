const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { requireRole } = require('../middleware/rbac');
const orderService = require('../services/orderService');
const { sendSuccess } = require('../utils/response');

const createOrderSchema = z.object({
  deliveryAddressId: z.number(),
  paymentMethod: z.enum(['CASH', 'CARD']),
  couponCode: z.string().optional(),
  notes: z.string().optional(),
});

router.post('/', requireRole('CUSTOMER'), validate(createOrderSchema), async (req, res, next) => {
  try { sendSuccess(res, await orderService.createOrder(req.user.id, req.body), 201); } catch (e) { next(e); }
});

router.get('/', requireRole('CUSTOMER'), async (req, res, next) => {
  try { sendSuccess(res, await orderService.listOrders(req.user.id, { page: Number(req.query.page) || 1 })); } catch (e) { next(e); }
});

router.get('/:id', requireRole('CUSTOMER'), async (req, res, next) => {
  try { sendSuccess(res, await orderService.getOrder(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

router.post('/:id/cancel', requireRole('CUSTOMER'), async (req, res, next) => {
  try { sendSuccess(res, await orderService.cancelOrder(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

router.post('/:id/review', requireRole('CUSTOMER'), validate(z.object({ rating: z.number().int().min(1).max(5), comment: z.string().optional() })), async (req, res, next) => {
  try { sendSuccess(res, await orderService.createReview(req.user.id, Number(req.params.id), req.body), 201); } catch (e) { next(e); }
});

module.exports = router;
