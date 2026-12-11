'use strict';

const { BasePage } = require('./BasePage.cjs');

/**
 * RestaurantDashboardPage — Page Object Model for /restaurant
 */
class RestaurantDashboardPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByText('Incoming Orders');
    this.acceptButtons = page.getByRole('button', { name: /accept/i });
    this.rejectButtons = page.getByRole('button', { name: /reject/i });
    this.ordersLink = page.getByRole('link', { name: /All orders/i });
    this.menuLink = page.getByRole('link', { name: /Menu/i });
  }

  async goto() {
    await this.navigate('/restaurant');
  }

  /**
   * Accept the first visible pending order.
   */
  async acceptFirstOrder() {
    await this.acceptButtons.first().click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Reject the first visible pending order.
   */
  async rejectFirstOrder() {
    await this.rejectButtons.first().click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Navigate to the restaurant orders page.
   */
  async gotoOrders() {
    await this.page.goto('/restaurant/orders');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to the menu manager page.
   */
  async gotoMenu() {
    await this.page.goto('/restaurant/menu');
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = { RestaurantDashboardPage };
