import express from "express";
import cors from "cors";
import { prisma } from "./db.js";
import auth from "./routes/auth.js";
import accounts from "./routes/accounts.js";
import transactions from "./routes/transactions.js";
import budgets from "./routes/budgets.js";
import insights from "./routes/insights.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", auth);
app.use("/api/accounts", accounts);
app.use("/api/transactions", transactions);
app.use("/api/budgets", budgets);
app.use("/api/insights", insights);

const port = parseInt(process.env.PORT || "4300", 10);
app.listen(port, "0.0.0.0", () => console.log(`Ledgerly API on :${port}`));

process.on("SIGTERM", () => prisma.$disconnect().then(() => process.exit(0)));
