"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createItem(formData: FormData) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const quantity = parseInt(formData.get("quantity") as string, 10);
  const price = parseFloat(formData.get("price") as string);

  await prisma.inventory.create({
    data: { name, description: description || null, quantity, price },
  });

  revalidatePath("/inventory");
}

export async function updateItem(id: number, formData: FormData) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const quantity = parseInt(formData.get("quantity") as string, 10);
  const price = parseFloat(formData.get("price") as string);

  await prisma.inventory.update({
    where: { id },
    data: { name, description: description || null, quantity, price },
  });

  revalidatePath("/inventory");
}

export async function deleteItem(id: number) {
  await prisma.inventory.delete({ where: { id } });
  revalidatePath("/inventory");
}
