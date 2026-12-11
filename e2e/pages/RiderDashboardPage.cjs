'use strict';

const { BasePage } = require('./BasePage.cjs');

/**
 * RiderDashboardPage — Page Object Model for /rider
 */
class RiderDashboardPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByText('Rider Dashboard');
    this.availabilityToggle = page.getByRole('button', { name: /online|offline/i });
  }

  async goto() {
    await this.navigate('/rider');
  }

  /**
   * Returns true if the rider is currently shown as Online.
   * @returns {Promise<boolean>}
   */
  async isOnline() {
    const text = await this.availabilityToggle.textContent();
    return /online/i.test(text);
  }

  /**
   * Click the availability toggle button.
   */
  async toggleAvailability() {
    await this.availabilityToggle.click();
    await this.page.waitForTimeout(800); // allow API round-trip
  }

  /**
   * Get the text content of the availability toggle.
   * @returns {Promise<string>}
   */
  async getAvailabilityText() {
    return this.availabilityToggle.textContent();
  }
}

module.exports = { RiderDashboardPage };
