const nodemailer = require('nodemailer');

let cachedTransporter = null;
let cachedConfigKey = null;

function parseSender(rawFrom, fallbackEmail) {
  const value = (rawFrom || '').trim();
  const match = value.match(/^(.+?)\s*<([^>]+)>$/);
  if (match) {
    return { name: match[1].replace(/^["']|["']$/g, '').trim() || 'fooddash', email: match[2].trim() };
  }
  if (value.includes('@')) {
    return { name: 'fooddash', email: value };
  }
  return { name: 'fooddash', email: fallbackEmail || 'no-reply@fooddash.app' };
}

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

function getBrevoApiKey() {
  return process.env.BREVO_API_KEY?.trim() || '';
}

function isSmtpConfigured() {
  if (getBrevoApiKey()) return true;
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

async function verifyBrevoConnection(apiKey) {
  try {
    const res = await fetch('https://api.brevo.com/v3/account', {
      headers: { 'api-key': apiKey, Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const text = await res.text();
      return { configured: true, verified: false, provider: 'brevo', error: `Brevo HTTP ${res.status}: ${text}` };
    }
    const data = await res.json();
    return { configured: true, verified: true, provider: 'brevo', accountEmail: data.email };
  } catch (err) {
    return { configured: true, verified: false, provider: 'brevo', error: err.message };
  }
}

async function verifySmtpConnection() {
  const brevoKey = getBrevoApiKey();
  if (brevoKey) {
    return verifyBrevoConnection(brevoKey);
  }
  if (!isSmtpConfigured()) {
    return { configured: false, verified: false, message: 'SMTP environment variables not configured' };
  }
  try {
    const transporter = getTransporter();
    await transporter.verify();
    return { configured: true, verified: true, provider: 'smtp', host: getSmtpConfig().host, port: getSmtpConfig().port };
  } catch (err) {
    return { configured: true, verified: false, provider: 'smtp', error: err.message };
  }
}

async function sendViaBrevo({ apiKey, from, user, to, subject, text, html }) {
  const sender = parseSender(from, user);
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      ...(html ? { htmlContent: html } : {}),
      ...(text ? { textContent: text } : {}),
    }),
    signal: AbortSignal.timeout(8000),
  });
  const bodyText = await res.text();
  let data = {};
  try { data = JSON.parse(bodyText); } catch { data = { raw: bodyText }; }
  if (!res.ok) {
    throw new Error(data.message || `Brevo API error (${res.status})`);
  }
  return { sent: true, provider: 'brevo', messageId: data.messageId };
}

async function sendMail({ to, subject, text, html, throwOnError = false }) {
  if (!to) return { skipped: true, reason: 'Missing recipient' };
  const brevoKey = getBrevoApiKey();
  const cfg = getSmtpConfig();

  if (brevoKey) {
    try {
      return await sendViaBrevo({ apiKey: brevoKey, from: cfg.from, user: cfg.user, to, subject, text, html });
    } catch (err) {
      if (process.env.NODE_ENV !== 'test') {
        console.error('[Brevo] Failed to send email:', err.message);
      }
      if (throwOnError) throw err;
      return { sent: false, provider: 'brevo', error: err.message };
    }
  }

  const transporter = getTransporter();
  if (!transporter) {
    return { skipped: true, reason: 'SMTP not configured' };
  }

  try {
    const info = await transporter.sendMail({ from: cfg.from, to, subject, text, html });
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
