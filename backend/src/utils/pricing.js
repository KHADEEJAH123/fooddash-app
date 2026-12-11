const TAX_RATE = 0.10;
const DELIVERY_FEE = 2.99;
const FREE_DELIVERY_THRESHOLD = 30.00;
const MIN_ORDER_AMOUNT = 10.00;

function round2(n) {
  return Math.round(n * 100) / 100;
}

function calculateDiscount(coupon, subtotal) {
  if (!coupon) return 0;
  if (coupon.type === 'PERCENTAGE') {
    return round2(subtotal * (Number(coupon.value) / 100));
  }
  return round2(Math.min(Number(coupon.value), subtotal));
}

function calculateOrderTotals(subtotal, discountAmount = 0) {
  const taxableBase = subtotal - discountAmount;
  const taxAmount = round2(taxableBase * TAX_RATE);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0.00 : DELIVERY_FEE;
  const totalAmount = round2(subtotal - discountAmount + taxAmount + deliveryFee);
  return { taxAmount, deliveryFee, totalAmount };
}

module.exports = { calculateDiscount, calculateOrderTotals, TAX_RATE, DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, MIN_ORDER_AMOUNT, round2 };
