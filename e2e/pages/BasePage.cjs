'use strict';

/**
 * BasePage — shared helpers for all Page Object Models.
 * All POM classes extend this base.
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigate to a path relative to the configured baseURL.
   * @param {string} path - e.g. '/login', '/restaurants'
   */
  async navigate(path) {
    await this.page.goto(path);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for a toast / alert / status message containing the given text.
   * Returns the locator of the first matching element.
   * @param {string} text - partial text to match (case-insensitive)
   * @param {number} [timeout=5000]
   */
  async waitForToast(text, timeout = 5000) {
    const locator = this.page.locator(`text=${text}`).first();
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  }

  /**
   * Wait for the page URL to contain the given path fragment.
   * @param {string} fragment
   * @param {number} [timeout=10000]
   */
  async waitForUrl(fragment, timeout = 10000) {
    await this.page.waitForURL(`**${fragment}**`, { timeout });
  }

  /**
   * Get the current page URL.
   */
  get url() {
    return this.page.url();
  }
}

module.exports = { BasePage };
