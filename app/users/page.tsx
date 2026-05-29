import { prisma } from "@/lib/prisma";
import UsersClient from "./users-client";

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <UsersClient users={users} />;
}
