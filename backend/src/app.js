const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const { errorHandler } = require('./middleware/errorHandler');
const healthRouter = require('./routes/health');
const authRouter = require('./routes/auth');
const customerRouter = require('./routes/customers');
const restaurantRouter = require('./routes/restaurants');
const cartRouter = require('./routes/cart');
const couponRouter = require('./routes/coupons');
const orderRouter = require('./routes/orders');
const riderRouter = require('./routes/rider');
const restaurantAdminOrderRouter = require('./routes/restaurantAdminOrders');
const adminRouter = require('./routes/admin');
const { authenticate } = require('./middleware/auth');
const { requireRole } = require('./middleware/rbac');

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 2000), standardHeaders: true, legacyHeaders: false }));
app.use(express.json());

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/customers', authenticate, requireRole('CUSTOMER'), customerRouter);
app.use('/api/restaurants', restaurantRouter);
app.use('/api/cart', authenticate, requireRole('CUSTOMER'), cartRouter);
app.use('/api/coupons', authenticate, requireRole('CUSTOMER'), couponRouter);
app.use('/api/orders', authenticate, orderRouter);
app.use('/api/rider', authenticate, requireRole('RIDER'), riderRouter);
app.use('/api/restaurant', authenticate, requireRole('RESTAURANT_ADMIN'), restaurantAdminOrderRouter);
app.use('/api/admin', authenticate, requireRole('SUPER_ADMIN'), adminRouter);

app.use(errorHandler);

module.exports = app;
