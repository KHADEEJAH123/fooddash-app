require('dotenv').config({ path: './.env', override: true });

const { defineConfig } = require('./backend/node_modules/@prisma/prisma7/config');

module.exports = defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
