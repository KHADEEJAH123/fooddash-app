const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { validateCoupon } = require('../services/couponService');
const { sendSuccess } = require('../utils/response');

router.post('/validate', validate(z.object({ code: z.string(), subtotal: z.number().positive() })), async (req, res, next) => {
  try { sendSuccess(res, await validateCoupon(req.body)); } catch (e) { next(e); }
});

module.exports = router;
