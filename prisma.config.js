import "dotenv/config";
import { defineConfig } from "prisma/config";

const host = process.env.DB_HOST;
const port = process.env.DB_PORT || "3306";
const user = encodeURIComponent(process.env.DB_USER || "");
const password = encodeURIComponent(process.env.DB_PASSWORD || "");
const database = process.env.DB_NAME;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.js",
  },
  datasource: {
    url: `mysql://${user}:${password}@${host}:${port}/${database}`,
  },
});