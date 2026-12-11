'use strict';

const { BasePage } = require('./BasePage.cjs');

/**
 * LoginPage — Page Object Model for /login
 */
class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.emailInput = page.getByPlaceholder('you@example.com');
    this.passwordInput = page.getByPlaceholder('••••••••');
    this.submitButton = page.getByRole('button', { name: /sign in/i });
    this.errorMessage = page.locator('text=/invalid/i');
    this.demoCredentialsBox = page.getByText('Demo credentials');
  }

  async goto() {
    await this.navigate('/login');
  }

  /**
   * Fill in credentials and click Sign In.
   * @param {string} email
   * @param {string} password
   */
  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  /**
   * Log in as a known demo role.
   * @param {'admin'|'customer'|'customer4'|'restaurant'|'rider'} role
   */
  async loginAs(role) {
    const credentials = {
      admin:      { email: 'admin@foodapp.com',         password: 'Admin@123'       },
      customer:   { email: 'customer1@test.com',        password: 'Customer@123'    },
      customer4:  { email: 'customer4@test.com',        password: 'Customer@123'    },
      restaurant: { email: 'owner@burgerpalace.com',    password: 'Restaurant@123'  },
      rider:      { email: 'carlos@rider.com',          password: 'Rider@123'       },
    };

    const creds = credentials[role];
    if (!creds) throw new Error(`Unknown role: ${role}`);
    await this.login(creds.email, creds.password);
  }

  /**
   * Wait for the redirect that follows a successful login.
   * @param {string} expectedPath - e.g. '/restaurants', '/admin'
   */
  async waitForRedirect(expectedPath) {
    await this.waitForUrl(expectedPath);
  }
}

module.exports = { LoginPage };
