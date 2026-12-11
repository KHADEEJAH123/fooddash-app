'use strict';

const { BasePage } = require('./BasePage.cjs');

/**
 * RestaurantListPage — Page Object Model for /restaurants (home / browse page)
 */
class RestaurantListPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByText('Order Food Online');
    this.searchInput = page.getByPlaceholder(/search/i);
    this.restaurantCards = page.locator('a[href^="/restaurants/"]');
  }

  async goto() {
    await this.navigate('/restaurants');
  }

  /**
   * Type a search term into the search box and wait for results.
   * @param {string} term
   */
  async search(term) {
    await this.searchInput.fill(term);
    await this.page.waitForTimeout(600); // debounce
  }

  /**
   * Click a cuisine filter button by label.
   * @param {string} cuisine - e.g. 'Japanese', 'Italian', 'All'
   */
  async filterByCuisine(cuisine) {
    await this.page.getByRole('button', { name: cuisine }).click();
    // Wait for the network request to complete and re-render
    await this.page.waitForTimeout(1500);
  }

  /**
   * Return the current count of visible restaurant cards.
   * @returns {Promise<number>}
   */
  async getRestaurantCount() {
    return this.restaurantCards.count();
  }

  /**
   * Click the first restaurant card whose name contains the given text.
   * @param {string} name
   */
  async openRestaurant(name) {
    await this.page.locator('a[href^="/restaurants/"]', { hasText: name }).first().click();
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = { RestaurantListPage };
