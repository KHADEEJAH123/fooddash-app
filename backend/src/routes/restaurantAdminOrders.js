const express = require('express');
const router = express.Router();
const restaurantOrderService = require('../services/restaurantOrderService');
const { sendSuccess } = require('../utils/response');

router.get('/orders', async (req, res, next) => {
  try { sendSuccess(res, await restaurantOrderService.listOrders(req.user.id, { status: req.query.status, page: Number(req.query.page) || 1 })); } catch (e) { next(e); }
});

router.post('/orders/:id/accept', async (req, res, next) => {
  try { sendSuccess(res, await restaurantOrderService.acceptOrder(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

router.post('/orders/:id/reject', async (req, res, next) => {
  try { sendSuccess(res, await restaurantOrderService.rejectOrder(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

router.post('/orders/:id/status', async (req, res, next) => {
  try { sendSuccess(res, await restaurantOrderService.updateStatus(req.user.id, Number(req.params.id), req.body.status)); } catch (e) { next(e); }
});

module.exports = router;
