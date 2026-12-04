// Prisma CLI の設定ファイル（prisma generate / db push / studio などが読む）
// Prisma 7 から .env は自動で読まれないため、dotenv で読み込む
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
