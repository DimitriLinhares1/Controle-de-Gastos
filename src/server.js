import "dotenv/config";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET não definido no .env");
  process.exit(1);
}

const app = express();
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/categories", categoryRoutes);
app.use("/expenses", expenseRoutes);

app.use((req, res) => res.status(404).json({ message: "Rota não encontrada" }));

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON inválido" });
  }
  console.error(err);
  res.status(500).json({ message: "Erro interno do servidor" });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API rodando em http://localhost:${port}`));