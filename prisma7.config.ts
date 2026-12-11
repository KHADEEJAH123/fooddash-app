// Prisma ORM v7 configuration file
// See: https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
