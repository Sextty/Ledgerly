import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

function monthKey(d) {
  return d.toISOString().slice(0, 7);
}

// Computes real insights from the transaction table — nothing hardcoded.
router.get("/", async (_req, res) => {
  const txns = await prisma.transaction.findMany();
  const now = new Date();
  const thisMonth = monthKey(now);
  const lastMonthDate = new Date(now);
  lastMonthDate.setMonth(now.getMonth() - 1);
  const lastMonth = monthKey(lastMonthDate);

  const spendByCategory = (month) => {
    const map = {};
    for (const t of txns) {
      const amt = Number(t.amount);
      if (amt >= 0 || monthKey(t.date) !== month) continue;
      map[t.category] = (map[t.category] || 0) - amt;
    }
    return map;
  };

  const cur = spendByCategory(thisMonth);
  const prev = spendByCategory(lastMonth);
  const deltas = Object.entries(cur)
    .map(([category, amount]) => {
      const prior = prev[category] || 0;
      const pct = prior > 0 ? Math.round(((amount - prior) / prior) * 100) : 100;
      return { category, amount, pct };
    })
    .sort((a, b) => b.pct - a.pct);

  const biggest = [...txns].filter((t) => Number(t.amount) < 0).sort((a, b) => Number(a.amount) - Number(b.amount))[0] || null;

  res.json({
    topCategoryChange: deltas[0] || null,
    biggestTransaction: biggest,
  });
});

export default router;
