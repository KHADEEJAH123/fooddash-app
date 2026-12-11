const express = require('express');
const router = express.Router();
const prisma = require('../config/database');

router.get('/', async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString(), database: 'connected' } });
  } catch (err) {
    res.status(503).json({ success: false, data: { status: 'error', timestamp: new Date().toISOString(), database: 'disconnected' } });
  }
});

module.exports = router;
