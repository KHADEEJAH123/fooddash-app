const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const customerService = require('../services/customerService');
const { sendSuccess } = require('../utils/response');

const updateProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().min(7).max(20).optional(),
});

const addressSchema = z.object({
  label: z.string().min(1),
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  zipCode: z.string().min(1),
  isDefault: z.boolean().optional(),
});

router.get('/profile', async (req, res, next) => {
  try { sendSuccess(res, await customerService.getProfile(req.user.id)); } catch (e) { next(e); }
});

router.put('/profile', validate(updateProfileSchema), async (req, res, next) => {
  try { sendSuccess(res, await customerService.updateProfile(req.user.id, req.body)); } catch (e) { next(e); }
});

router.get('/addresses', async (req, res, next) => {
  try { sendSuccess(res, await customerService.getAddresses(req.user.id)); } catch (e) { next(e); }
});

router.post('/addresses', validate(addressSchema), async (req, res, next) => {
  try { sendSuccess(res, await customerService.createAddress(req.user.id, req.body), 201); } catch (e) { next(e); }
});

router.put('/addresses/:id', validate(addressSchema.partial()), async (req, res, next) => {
  try { sendSuccess(res, await customerService.updateAddress(req.user.id, Number(req.params.id), req.body)); } catch (e) { next(e); }
});

router.delete('/addresses/:id', async (req, res, next) => {
  try { sendSuccess(res, await customerService.deleteAddress(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});

module.exports = router;
