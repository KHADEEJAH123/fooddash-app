const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const cartService = require('../services/cartService');
const { sendSuccess } = require('../utils/response');

router.get('/', async (req, res, next) => {
  try { sendSuccess(res, await cartService.getCart(req.user.id)); } catch (e) { next(e); }
});

router.post('/', validate(z.object({ foodItemId: z.number(), quantity: z.number().int().min(1) })), async (req, res, next) => {
  try { sendSuccess(res, await cartService.addItem(req.user.id, req.body)); } catch (e) { next(e); }
});

router.put('/items/:id', validate(z.object({ quantity: z.number().int().min(1) })), async (req, res, next) => {
  try { sendSuccess(res, await cartService.updateItem(req.user.id, Number(req.params.id), req.body.quantity)); } catch (e) { next(e); }
});

router.delete('/items/:id', async (req, res, next) => {
  try { sendSuccess(res, await cartService.removeItem(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

router.delete('/', async (req, res, next) => {
  try { sendSuccess(res, await cartService.clearCart(req.user.id)); } catch (e) { next(e); }
});

module.exports = router;
