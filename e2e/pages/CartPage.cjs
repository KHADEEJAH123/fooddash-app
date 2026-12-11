'use strict';

const { BasePage } = require('./BasePage.cjs');

/**
 * CartPage — Page Object Model for /cart
 */
class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.couponInput = page.getByPlaceholder(/coupon|promo/i);
    this.applyCouponButton = page.getByRole('button', { name: /apply/i });
    this.checkoutButton = page.getByRole('link', { name: /checkout|proceed/i });
    this.emptyMessage = page.getByText(/your cart is empty|no items/i);
    this.discountRow = page.locator('text=/discount/i');
    this.subtotalText = page.locator('text=/subtotal/i');
  }

  async goto() {
    await this.navigate('/cart');
  }

  /**
   * Type a coupon code and click Apply.
   * @param {string} code
   */
  async applyCoupon(code) {
    await this.couponInput.fill(code);
    await this.applyCouponButton.click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Check if the cart is empty.
   * @returns {Promise<boolean>}
   */
  async isEmpty() {
    return this.emptyMessage.isVisible();
  }

  /**
   * Get the displayed subtotal text.
   * @returns {Promise<string>}
   */
  async getSubtotalText() {
    return this.subtotalText.textContent();
  }
}

module.exports = { CartPage };
