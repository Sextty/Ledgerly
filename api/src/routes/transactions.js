import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

// GET /api/transactions?q=&category=&sort=date|amount&dir=asc|desc&page=1&perPage=20
router.get("/", async (req, res) => {
  const { q, category, sort = "date", dir = "desc", page = "1", perPage = "20" } = req.query;

  const where = {
    ...(q ? { merchant: { contains: String(q), mode: "insensitive" } } : {}),
    ...(category && category !== "all" ? { category: String(category) } : {}),
  };
  const orderBy = { [sort === "amount" ? "amount" : "date"]: dir === "asc" ? "asc" : "desc" };
  const take = Math.min(parseInt(perPage, 10) || 20, 100);
  const skip = (Math.max(parseInt(page, 10) || 1, 1) - 1) * take;

  const [items, total] = await Promise.all([
    prisma.transaction.findMany({ where, orderBy, take, skip }),
    prisma.transaction.count({ where }),
  ]);

  res.json({ items, total, page: Number(page), perPage: take });
});

export default router;
