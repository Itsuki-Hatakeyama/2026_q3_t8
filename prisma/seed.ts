import "dotenv/config";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const characters = [
    { id: 1, name: "猫", tier: "G", basePoint: 1000, isNpcAvailable: false },
    { id: 2, name: "竜", tier: "S", basePoint: 800, isNpcAvailable: true },
    { id: 3, name: "トラ", tier: "A", basePoint: 650, isNpcAvailable: true },
    {
      id: 4,
      name: "いのしし",
      tier: "B",
      basePoint: 500,
      isNpcAvailable: true,
    },
    { id: 5, name: "うま", tier: "B", basePoint: 500, isNpcAvailable: true },
    { id: 6, name: "うし", tier: "B", basePoint: 500, isNpcAvailable: true },
    { id: 7, name: "とり", tier: "C", basePoint: 350, isNpcAvailable: true },
    { id: 8, name: "いぬ", tier: "C", basePoint: 350, isNpcAvailable: true },
    { id: 9, name: "さる", tier: "C", basePoint: 350, isNpcAvailable: true },
    { id: 10, name: "へび", tier: "C", basePoint: 350, isNpcAvailable: true },
    { id: 11, name: "ねずみ", tier: "D", basePoint: 200, isNpcAvailable: true },
    { id: 12, name: "うさぎ", tier: "D", basePoint: 200, isNpcAvailable: true },
    { id: 13, name: "ひつじ", tier: "D", basePoint: 200, isNpcAvailable: true },
  ];

  for (const char of characters) {
    await prisma.character.upsert({
      where: { id: char.id },
      update: char,
      create: char,
    });
  }

  console.log("キャラマスタ13件の投入が完了しました。");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
