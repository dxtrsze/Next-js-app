import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const url = process.env.DATABASE_URL || "file:./dev.db";

const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.user.createMany({
    data: [
      { name: "John Doe", email: "john@example.com", role: "ADMIN" },
      { name: "Jane Smith", email: "jane@example.com", role: "STAFF" },
      { name: "Bob Wilson", email: "bob@example.com", role: "STAFF" },
    ],
  });

  await prisma.inventory.createMany({
    data: [
      { name: "Laptop", description: "15-inch MacBook Pro", quantity: 10, price: 1999.99 },
      { name: "Mouse", description: "Wireless optical mouse", quantity: 50, price: 29.99 },
      { name: "Keyboard", description: "Mechanical keyboard", quantity: 25, price: 89.99 },
    ],
  });

  console.log("Seed data inserted");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
