import { prisma } from "../lib/prisma.js";

const parseId = (value) => (/^\d+$/.test(String(value)) ? Number(value) : null);

function validDate(str) {
  if (typeof str !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const d = new Date(`${str}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === str ? d : null;
}

async function validateExpense(body) {
  const { description, amount, date, categoryId } = body ?? {};

  if (typeof description !== "string" || !description.trim() || description.length > 100) {
    return { error: "description é obrigatória e deve ter até 100 caracteres" };
  }
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return { error: "amount deve ser um número maior que zero" };
  }
  const parsedDate = validDate(date);
  if (!parsedDate) return { error: "date deve ser uma data válida no formato AAAA-MM-DD" };

  if (!Number.isInteger(categoryId)) return { error: "categoryId deve ser um inteiro" };
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) return { error: "categoryId não corresponde a uma categoria existente" };

  return { data: { description: description.trim(), amount, date: parsedDate, categoryId } };
}

export async function list(req, res) {
  const where = { userId: req.user.id };

  if (req.query.categoryId !== undefined) {
    const categoryId = parseId(req.query.categoryId);
    if (categoryId === null) return res.status(400).json({ message: "categoryId inválido" });
    where.categoryId = categoryId;
  }

  const expenses = await prisma.expense.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
  });
  return res.status(200).json(expenses);
}

export async function show(req, res) {
  const id = parseId(req.params.id);
  const expense =
    id === null
      ? null
      : await prisma.expense.findFirst({
          where: { id, userId: req.user.id },
          include: { category: true },
        });

  if (!expense) return res.status(404).json({ message: "Despesa não encontrada" });
  return res.status(200).json(expense);
}

export async function create(req, res) {
  const { data, error } = await validateExpense(req.body);
  if (error) return res.status(400).json({ message: error });

  const expense = await prisma.expense.create({
    data: { ...data, userId: req.user.id },
    include: { category: true },
  });
  return res.status(201).json(expense);
}

export async function update(req, res) {
  const id = parseId(req.params.id);
  const current = id === null ? null : await prisma.expense.findFirst({ where: { id, userId: req.user.id } });
  if (!current) return res.status(404).json({ message: "Despesa não encontrada" });

  const { data, error } = await validateExpense(req.body);
  if (error) return res.status(400).json({ message: error });

  const expense = await prisma.expense.update({ where: { id }, data, include: { category: true } });
  return res.status(200).json(expense);
}

export async function remove(req, res) {
  const id = parseId(req.params.id);
  const current = id === null ? null : await prisma.expense.findFirst({ where: { id, userId: req.user.id } });
  if (!current) return res.status(404).json({ message: "Despesa não encontrada" });

  await prisma.expense.delete({ where: { id } });
  return res.status(204).send();
}