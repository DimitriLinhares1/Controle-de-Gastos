import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma.js";

const CATEGORIES = ["Alimentação", "Transporte", "Moradia", "Lazer", "Saúde", "Educação"];

async function main() {
  for (const name of CATEGORIES) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }

  const password = await bcrypt.hash("123456", 10);
  const user = await prisma.user.upsert({
    where: { email: "teste@email.com" },
    update: { password },
    create: { name: "Usuário Teste", email: "teste@email.com", password },
  });

  const cat = Object.fromEntries((await prisma.category.findMany()).map((c) => [c.name, c.id]));

  await prisma.expense.deleteMany({ where: { userId: user.id } });
  await prisma.expense.createMany({
    data: [
      { description: "Almoço no restaurante", amount: 42.5, date: new Date("2026-11-20T00:00:00.000Z"), userId: user.id, categoryId: cat["Alimentação"] },
      { description: "Passagem de ônibus", amount: 5.5, date: new Date("2026-11-22T00:00:00.000Z"), userId: user.id, categoryId: cat["Transporte"] },
      { description: "Aluguel", amount: 1200, date: new Date("2026-11-05T00:00:00.000Z"), userId: user.id, categoryId: cat["Moradia"] },
      { description: "Cinema", amount: 38, date: new Date("2026-11-25T00:00:00.000Z"), userId: user.id, categoryId: cat["Lazer"] },
    ],
  });
  console.log("Seed concluído.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());