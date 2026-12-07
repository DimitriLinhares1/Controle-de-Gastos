import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(req, res) {
  const { name, email, password } = req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "name é obrigatório" });
  }
  if (typeof email !== "string" || !EMAIL_RE.test(email)) {
    return res.status(400).json({ message: "email inválido" });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ message: "password deve ter no mínimo 6 caracteres" });
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ message: "E-mail já cadastrado" });

  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name: name.trim(), email, password: hash },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  return res.status(201).json(user);
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const invalid = () => res.status(401).json({ message: "Credenciais inválidas" });

  if (typeof email !== "string" || typeof password !== "string") return invalid();

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return invalid();

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return invalid();

  const token = jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });

  return res.status(200).json({ token });
}