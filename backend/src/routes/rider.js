const express = require('express');
const router = express.Router();
const riderService = require('../services/riderService');
const { sendSuccess } = require('../utils/response');

router.get('/profile', async (req, res, next) => {
  try { sendSuccess(res, await riderService.getRiderProfile(req.user.id)); } catch (e) { next(e); }
});

router.patch('/profile/availability', async (req, res, next) => {
  try { sendSuccess(res, await riderService.setAvailability(req.user.id, Boolean(req.body.isAvailable))); } catch (e) { next(e); }
});

router.get('/assignments', async (req, res, next) => {
  try { sendSuccess(res, await riderService.listAssignments(req.user.id, { status: req.query.status })); } catch (e) { next(e); }
});

router.post('/assignments/:id/accept', async (req, res, next) => {
  try { sendSuccess(res, await riderService.acceptAssignment(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

router.post('/assignments/:id/reject', async (req, res, next) => {
  try { sendSuccess(res, await riderService.rejectAssignment(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

router.post('/assignments/:id/pickup', async (req, res, next) => {
  try { sendSuccess(res, await riderService.confirmPickup(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

router.post('/assignments/:id/delivered', async (req, res, next) => {
  try { sendSuccess(res, await riderService.confirmDelivered(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

module.exports = router;
