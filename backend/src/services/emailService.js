const nodemailer = require('nodemailer');

let cachedTransporter = null;
let cachedConfigKey = null;

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE.toLowerCase() === 'true'
    : port === 465;
  const from = process.env.EMAIL_FROM?.trim() || (user ? `FoodDash <${user}>` : 'FoodDash <no-reply@fooddash.app>');

  return { host, port, secure, user, pass, from };
}

function isSmtpConfigured() {
  const { host, user, pass } = getSmtpConfig();
  return Boolean(host && user && pass);
}

function getTransporter() {
  const cfg = getSmtpConfig();
  if (!cfg.host || !cfg.user || !cfg.pass) {
    return null;
  }

  const key = `${cfg.host}:${cfg.port}:${cfg.secure}:${cfg.user}`;
  if (!cachedTransporter || cachedConfigKey !== key) {
    cachedTransporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: { user: cfg.user, pass: cfg.pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
    cachedConfigKey = key;
  }
  return cachedTransporter;
}

function resetTransporter() {
  cachedTransporter = null;
  cachedConfigKey = null;
}

async function verifySmtpConnection() {
  if (!isSmtpConfigured()) {
    return { configured: false, verified: false, message: 'SMTP environment variables not configured' };
  }
  try {
    const transporter = getTransporter();
    await transporter.verify();
    return { configured: true, verified: true, host: getSmtpConfig().host, port: getSmtpConfig().port };
  } catch (err) {
    return { configured: true, verified: false, error: err.message };
  }
}

async function sendMail({ to, subject, text, html, throwOnError = false }) {
  if (!to) return { skipped: true, reason: 'Missing recipient' };
  const transporter = getTransporter();
  if (!transporter) {
    return { skipped: true, reason: 'SMTP not configured' };
  }

  const { from } = getSmtpConfig();
  try {
    const info = await transporter.sendMail({ from, to, subject, text, html });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('[SMTP] Failed to send email:', err.message);
    }
    if (throwOnError) throw err;
    return { sent: false, error: err.message };
  }
}

async function sendWelcomeEmail(user) {
  if (!user?.email) return { skipped: true };
  const name = user.firstName || 'there';
  return sendMail({
    to: user.email,
    subject: 'Welcome to FoodDash!',
    text: `Hi ${name},\n\nWelcome to FoodDash! Your account has been created successfully.\n\nHappy ordering,\nThe FoodDash Team`,
    html: `<p>Hi ${name},</p><p>Welcome to <strong>FoodDash</strong>! Your account has been created successfully.</p><p>Happy ordering,<br/>The FoodDash Team</p>`,
  });
}

async function sendOrderConfirmationEmail(user, order) {
  if (!user?.email || !order) return { skipped: true };
  const total = Number(order.totalAmount).toFixed(2);
  const itemLines = (order.items || [])
    .map((item) => `- ${item.name} x${item.quantity} ($${Number(item.price).toFixed(2)})`)
    .join('\n');

  return sendMail({
    to: user.email,
    subject: `FoodDash Order #${order.id} Confirmed`,
    text: `Hi ${user.firstName || 'Customer'},\n\nThank you for your order #${order.id}!\n\nItems:\n${itemLines}\n\nTotal: $${total}\nPayment Method: ${order.paymentMethod}\nStatus: ${order.status}`,
    html: `<p>Hi ${user.firstName || 'Customer'},</p><p>Thank you for your order <strong>#${order.id}</strong>!</p><p><strong>Total:</strong> $${total}<br/><strong>Payment:</strong> ${order.paymentMethod}<br/><strong>Status:</strong> ${order.status}</p>`,
  });
}

async function sendOrderStatusEmail(user, order, newStatus) {
  if (!user?.email || !order) return { skipped: true };
  return sendMail({
    to: user.email,
    subject: `FoodDash Order #${order.id} Update: ${newStatus}`,
    text: `Hi ${user.firstName || 'Customer'},\n\nYour order #${order.id} status is now: ${newStatus}.`,
    html: `<p>Hi ${user.firstName || 'Customer'},</p><p>Your order <strong>#${order.id}</strong> status is now: <strong>${newStatus}</strong>.</p>`,
  });
}

async function notifyCustomerOrderStatus(prisma, customerId, order, newStatus) {
  if (!isSmtpConfigured() || !customerId || !order) return { skipped: true };
  try {
    const customer = await prisma.user.findUnique({
      where: { id: customerId },
      select: { email: true, firstName: true },
    });
    if (!customer) return { skipped: true, reason: 'Customer not found' };
    return newStatus === 'PLACED'
      ? sendOrderConfirmationEmail(customer, order)
      : sendOrderStatusEmail(customer, order, newStatus);
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('[SMTP] Notification lookup failed:', err.message);
    }
    return { sent: false, error: err.message };
  }
}

module.exports = {
  getSmtpConfig,
  isSmtpConfigured,
  getTransporter,
  resetTransporter,
  verifySmtpConnection,
  sendMail,
  sendWelcomeEmail,
  sendOrderConfirmationEmail,
  sendOrderStatusEmail,
  notifyCustomerOrderStatus,
};
