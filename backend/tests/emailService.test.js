const nodemailer = require('nodemailer');
const emailService = require('../src/services/emailService');

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

describe('emailService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;
    delete process.env.SMTP_SECURE;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.EMAIL_FROM;
    delete process.env.BREVO_API_KEY;
    global.fetch = jest.fn();
    emailService.resetTransporter();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('skips sending when SMTP env vars are not set', async () => {
    expect(emailService.isSmtpConfigured()).toBe(false);
    const res = await emailService.sendWelcomeEmail({ email: 'user@example.com', firstName: 'Ali' });
    expect(res).toEqual({ skipped: true, reason: 'SMTP not configured' });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it('verifies SMTP connection when configured', async () => {
    const verify = jest.fn().mockResolvedValue(true);
    nodemailer.createTransport.mockReturnValue({ verify, sendMail: jest.fn() });

    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'mailer@example.com';
    process.env.SMTP_PASS = 'secret';

    const status = await emailService.verifySmtpConnection();
    expect(status).toEqual({
      configured: true,
      verified: true,
      provider: 'smtp',
      host: 'smtp.example.com',
      port: 587,
    });
    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: 'smtp.example.com',
      port: 587,
      secure: false,
      auth: { user: 'mailer@example.com', pass: 'secret' },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
  });

  it('verifies and sends email via Brevo HTTPS API when BREVO_API_KEY is set', async () => {
    process.env.BREVO_API_KEY = 'xkeysib-test-key';
    process.env.EMAIL_FROM = 'fooddash <ayeshaaahraf012@gmail.com>';

    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ email: 'ayeshaaahraf012@gmail.com' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => JSON.stringify({ messageId: '<brevo-123>' }),
      });

    expect(emailService.isSmtpConfigured()).toBe(true);
    const status = await emailService.verifySmtpConnection();
    expect(status).toEqual({
      configured: true,
      verified: true,
      provider: 'brevo',
      accountEmail: 'ayeshaaahraf012@gmail.com',
    });

    const res = await emailService.sendWelcomeEmail({ email: 'cust@example.com', firstName: 'Sara' });
    expect(res).toEqual({ sent: true, provider: 'brevo', messageId: '<brevo-123>' });
    expect(global.fetch).toHaveBeenLastCalledWith(
      'https://api.brevo.com/v3/smtp/email',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'api-key': 'xkeysib-test-key' }),
      })
    );
  });

  it('sends order confirmation and status update emails when configured', async () => {
    const sendMail = jest.fn().mockResolvedValue({ messageId: 'msg-123' });
    nodemailer.createTransport.mockReturnValue({ verify: jest.fn(), sendMail });

    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '465';
    process.env.SMTP_USER = 'mailer@example.com';
    process.env.SMTP_PASS = 'secret';
    process.env.EMAIL_FROM = 'FoodDash <no-reply@fooddash.app>';

    const conf = await emailService.sendOrderConfirmationEmail(
      { email: 'cust@example.com', firstName: 'Sara' },
      { id: 42, totalAmount: 25.5, paymentMethod: 'CARD', status: 'PENDING', items: [{ name: 'Burger', quantity: 2, price: 10 }] }
    );
    expect(conf).toEqual({ sent: true, messageId: 'msg-123' });
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
      from: 'FoodDash <no-reply@fooddash.app>',
      to: 'cust@example.com',
      subject: 'FoodDash Order #42 Confirmed',
    }));

    const upd = await emailService.sendOrderStatusEmail(
      { email: 'cust@example.com', firstName: 'Sara' },
      { id: 42 },
      'DELIVERED'
    );
    expect(upd).toEqual({ sent: true, messageId: 'msg-123' });
    expect(sendMail).toHaveBeenLastCalledWith(expect.objectContaining({
      subject: 'FoodDash Order #42 Update: DELIVERED',
    }));
  });
});
