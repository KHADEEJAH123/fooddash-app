const prisma = require('../config/database');
const { AppError } = require('../utils/errors');
const { calculateDiscount } = require('../utils/pricing');

async function validateCoupon({ code, subtotal }) {
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) throw new AppError(422, 'COUPON_INVALID', 'Invalid coupon code');
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new AppError(422, 'COUPON_EXPIRED', 'Coupon has expired');
  if (Number(coupon.minOrderAmount) > subtotal) {
    throw new AppError(422, 'COUPON_MIN_NOT_MET', `Minimum order amount is $${coupon.minOrderAmount}`, { minOrderAmount: coupon.minOrderAmount });
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    throw new AppError(422, 'COUPON_INVALID', 'Coupon usage limit reached');
  }
  const discountAmount = calculateDiscount(coupon, subtotal);
  return { coupon, discountAmount };
}

module.exports = { validateCoupon };
