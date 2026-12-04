/**
 * DB クライアント（Prisma）
 * サーバー側のコード（API・サーバーコンポーネント）からだけ import すること
 *
 * SQLite への接続には libsql を使う（インストール時のビルドが不要で、
 * 本番では Turso などのホスト型 SQLite に URL を変えるだけで移行できる）
 */
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@/generated/prisma/client";

function createPrismaClient() {
  const adapter = new PrismaLibSql({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  });
  return new PrismaClient({ adapter });
}

// 開発中のホットリロードで接続が増え続けないよう、1つを使い回す
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
