import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (_req, res) => {
  res.json(await prisma.budget.findMany());
});

router.patch("/:category", async (req, res) => {
  const { limit } = req.body;
  if (typeof limit !== "number" || limit < 0) return res.status(400).json({ error: "limit must be a positive number" });
  const budget = await prisma.budget.update({ where: { category: req.params.category }, data: { limit } });
  res.json(budget);
});

export default router;
