// Only load .env file in local development
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: '../.env', override: true });
}

const path = require('path');
const { defineConfig } = require('@prisma/prisma7/config');

module.exports = defineConfig({
  schema: path.resolve(__dirname, '../prisma/schema.prisma'),
  migrations: {
    path: path.resolve(__dirname, '../prisma/migrations'),
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});