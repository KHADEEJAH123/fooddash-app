'use strict';

const { BasePage } = require('./BasePage.cjs');

/**
 * AdminDashboardPage — Page Object Model for /admin
 */
class AdminDashboardPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByText('Admin Overview');
    this.usersCard = page.locator('p.text-gray-500').filter({ hasText: 'Users' }).first();
    this.restaurantsCard = page.getByText('Restaurants');
    this.usersLink = page.getByRole('link', { name: /user management/i });
    this.restaurantsLink = page.getByRole('link', { name: /restaurant management/i });
  }

  async goto() {
    await this.navigate('/admin');
  }

  /**
   * Click through to the Users Management page.
   */
  async navigateToUsers() {
    await this.page.goto('/admin/users');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click through to the Restaurant Management page.
   */
  async navigateToRestaurants() {
    await this.page.goto('/admin/restaurants');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check whether the stats cards are visible on the dashboard.
   * @returns {Promise<boolean>}
   */
  async hasStatsCards() {
    // Check the Admin Overview heading and that the page has stat-like numbers visible
    const headingVisible = await this.heading.isVisible();
    // Look for any numeric stat value on the dashboard
    const statsVisible = await this.page.locator('p.text-gray-500, .text-gray-500').first().isVisible();
    return headingVisible && statsVisible;
  }
}

module.exports = { AdminDashboardPage };
