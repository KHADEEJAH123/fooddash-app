const express = require('express');
const router = express.Router();
const adminService = require('../services/adminService');
const emailService = require('../services/emailService');
const { sendSuccess } = require('../utils/response');

router.get('/users', async (req, res, next) => {
  try { sendSuccess(res, await adminService.listUsers(req.query)); } catch (e) { next(e); }
});

router.patch('/users/:id', async (req, res, next) => {
  try { sendSuccess(res, await adminService.toggleUserActive(Number(req.params.id), req.body.isActive)); } catch (e) { next(e); }
});

router.get('/restaurants', async (req, res, next) => {
  try { sendSuccess(res, await adminService.listRestaurants(req.query)); } catch (e) { next(e); }
});

router.patch('/restaurants/:id/approve', async (req, res, next) => {
  try { sendSuccess(res, await adminService.approveRestaurant(Number(req.params.id))); } catch (e) { next(e); }
});

router.patch('/restaurants/:id/suspend', async (req, res, next) => {
  try { sendSuccess(res, await adminService.suspendRestaurant(Number(req.params.id))); } catch (e) { next(e); }
});

router.get('/settings', async (req, res, next) => {
  try { sendSuccess(res, await adminService.getSettings()); } catch (e) { next(e); }
});

router.put('/settings/:key', async (req, res, next) => {
  try { sendSuccess(res, await adminService.updateSetting(req.params.key, req.body.value)); } catch (e) { next(e); }
});

router.get('/coupons', async (req, res, next) => {
  try { sendSuccess(res, await adminService.listCoupons(req.query)); } catch (e) { next(e); }
});

router.post('/coupons', async (req, res, next) => {
  try { sendSuccess(res, await adminService.createCoupon(req.body), 201); } catch (e) { next(e); }
});

router.put('/coupons/:id', async (req, res, next) => {
  try { sendSuccess(res, await adminService.updateCoupon(Number(req.params.id), req.body)); } catch (e) { next(e); }
});

router.patch('/coupons/:id/deactivate', async (req, res, next) => {
  try { sendSuccess(res, await adminService.deactivateCoupon(Number(req.params.id))); } catch (e) { next(e); }
});

router.get('/orders', async (req, res, next) => {
  try { sendSuccess(res, await adminService.listAllOrders(req.query)); } catch (e) { next(e); }
});

router.get('/reports/sales', async (req, res, next) => {
  try { sendSuccess(res, await adminService.getSalesReport(req.query)); } catch (e) { next(e); }
});

router.get('/reports/popular-items', async (req, res, next) => {
  try { sendSuccess(res, await adminService.getPopularItems()); } catch (e) { next(e); }
});

router.get('/smtp/status', async (req, res, next) => {
  try { sendSuccess(res, await emailService.verifySmtpConnection()); } catch (e) { next(e); }
});

router.post('/smtp/test', async (req, res, next) => {
  try {
    const to = req.body?.to || req.user.email;
    const result = await emailService.sendMail({
      to,
      subject: 'FoodDash SMTP Test Email',
      text: 'This is a test email from FoodDash confirming SMTP is configured.',
      html: '<p>This is a test email from <strong>FoodDash</strong> confirming SMTP is configured.</p>',
      throwOnError: true,
    });
    sendSuccess(res, result);
  } catch (e) { next(e); }
});

module.exports = router;
