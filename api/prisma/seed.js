import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CATEGORIES = ["Software", "Rent", "Groceries", "Transport", "Entertainment", "Utilities", "Health", "Travel", "Dining"];
const MERCHANTS = {
  Software: ["Vercel", "Figma", "Linear", "GitHub"],
  Rent: ["WeWork Downtown"],
  Groceries: ["Whole Foods", "Trader Joe's"],
  Transport: ["Uber", "Lyft"],
  Entertainment: ["Spotify", "Netflix"],
  Utilities: ["Comcast", "PG&E"],
  Health: ["CVS Pharmacy"],
  Travel: ["United Airlines", "Marriott"],
  Dining: ["Blue Bottle Coffee", "Chipotle"],
};

// Deterministic RNG so re-running the seed produces the same demo ledger.
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 10);
  await prisma.user.upsert({
    where: { email: "demo@ledgerly.app" },
    update: {},
    create: { name: "Wassim Jebali", email: "demo@ledgerly.app", password: passwordHash },
  });

  let checking = await prisma.account.findFirst({ where: { name: "Operating Checking" } });
  if (!checking) {
    checking = await prisma.account.create({ data: { name: "Operating Checking", type: "checking", balance: 48210.32, last4: "4821" } });
    await prisma.account.create({ data: { name: "Reserve Savings", type: "savings", balance: 122500, last4: "9013" } });
    await prisma.account.create({ data: { name: "Corporate Card", type: "credit", balance: -6420.55, last4: "2277" } });
  }

  const txnCount = await prisma.transaction.count();
  if (txnCount === 0) {
    const rng = mulberry32(7);
    const today = new Date();
    const rows = [];
    for (let d = 0; d < 60; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() - d);
      if (rng() > 0.6) continue;
      const category = CATEGORIES[Math.floor(rng() * CATEGORIES.length)];
      const merchant = MERCHANTS[category][Math.floor(rng() * MERCHANTS[category].length)];
      const base = category === "Rent" ? 3200 : category === "Software" ? 15 + rng() * 180 : 8 + rng() * 140;
      rows.push({ date, merchant, category, amount: -Math.round(base * 100) / 100, accountId: checking.id });
    }
    await prisma.transaction.createMany({ data: rows });
  }

  const budgetCount = await prisma.budget.count();
  if (budgetCount === 0) {
    await prisma.budget.createMany({
      data: [
        { category: "Software", limit: 900 },
        { category: "Rent", limit: 3200 },
        { category: "Groceries", limit: 500 },
        { category: "Transport", limit: 250 },
      ],
    });
  }

  console.log("Seed complete: demo@ledgerly.app");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
