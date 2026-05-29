import { prisma } from "@/lib/prisma";
import InventoryClient from "./inventory-client";

export default async function InventoryPage() {
  const items = await prisma.inventory.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <InventoryClient items={items} />;
}
