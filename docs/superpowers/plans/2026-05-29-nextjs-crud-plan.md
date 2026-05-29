# Next.js CRUD Application Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js 15 CRUD app with User and Inventory management using Server Actions, Prisma + SQLite, and Tailwind CSS.

**Architecture:** App Router with React Server Components. Server Actions handle all mutations. Prisma ORM with SQLite for persistence. Tailwind CSS for styling with responsive sidebar (desktop) and bottom tabs (mobile).

**Tech Stack:** Next.js 15, TypeScript, Prisma, SQLite, Tailwind CSS

---

## File Structure

| Action | File | Responsibility |
|--------|------|----------------|
| Create | `prisma/schema.prisma` | Database schema (User, Inventory models) |
| Create | `lib/prisma.ts` | Prisma client singleton |
| Create | `app/layout.tsx` | Root layout with sidebar + mobile nav |
| Create | `app/page.tsx` | Redirect `/` to `/users` |
| Create | `app/actions/users.ts` | Server Actions: createUser, updateUser, deleteUser |
| Create | `app/actions/inventory.ts` | Server Actions: createItem, updateItem, deleteItem |
| Create | `app/components/delete-dialog.tsx` | Reusable delete confirmation dialog |
| Create | `app/components/user-modal.tsx` | Add/Edit user modal form |
| Create | `app/components/inventory-modal.tsx` | Add/Edit inventory modal form |
| Create | `app/users/page.tsx` | User list page with CRUD |
| Create | `app/components/inventory-modal.tsx` | Add/Edit inventory modal |
| Create | `app/inventory/page.tsx` | Inventory list page with CRUD |
| Create | `prisma/seed.ts` | Seed script with sample data |

---

### Task 1: Project Scaffolding

**Files:**
- Create: project root (via `create-next-app`)

- [ ] **Step 1: Scaffold Next.js project**

Run from the parent directory:

```bash
cd /Users/dextercuasze/Desktop && npx create-next-app@latest Next-js-app --typescript --tailwind --eslint --app --src=no --import-alias="@/*" --use-npm
```

Answer prompts:
- Would you like to customize the default import alias? → No

Expected: Project created with `package.json`, `app/layout.tsx`, `tailwind.config.ts`, etc.

- [ ] **Step 2: Install Prisma**

```bash
cd /Users/dextercuasze/Desktop/Next-js-app && npm install prisma --save-dev && npm install @prisma/client
```

Expected: `prisma` and `@prisma/client` in `package.json`

- [ ] **Step 3: Initialize Prisma with SQLite**

```bash
npx prisma init --datasource-provider sqlite
```

Expected: `prisma/schema.prisma` created with `datasource db { provider = "sqlite" }`

- [ ] **Step 4: Commit scaffolding**

```bash
git add -A && git commit -m "chore: scaffold Next.js project with Prisma"
```

---

### Task 2: Database Schema

**Files:**
- Modify: `prisma/schema.prisma`

- [ ] **Step 1: Replace schema.prisma with full data model**

Replace the contents of `prisma/schema.prisma` with:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  role      String   @default("STAFF")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Inventory {
  id          Int      @id @default(autoincrement())
  name        String
  description String?
  quantity    Int      @default(0)
  price       Float
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

- [ ] **Step 2: Run initial migration**

```bash
npx prisma migrate dev --name init
```

Expected: Migration created, `prisma/dev.db` file created, `Prisma Client generated`.

- [ ] **Step 3: Verify database**

```bash
npx prisma studio &
```

Open `https://localhost:5555` — should show empty User and Inventory tables.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: add User and Inventory Prisma schema"
```

---

### Task 3: Prisma Client Singleton

**Files:**
- Create: `lib/prisma.ts`

- [ ] **Step 1: Create Prisma client singleton**

Create `lib/prisma.ts`:

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

- [ ] **Step 2: Commit**

```bash
git add lib/prisma.ts && git commit -m "feat: add Prisma client singleton"
```

---

### Task 4: Root Layout with Navigation

**Files:**
- Modify: `app/layout.tsx`
- Create: `app/page.tsx`

- [ ] **Step 1: Replace app/layout.tsx with sidebar navigation**

Replace the contents of `app/layout.tsx` with:

```tsx
import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Nav from "./components/nav";

export const metadata: Metadata = {
  title: "CRUD App",
  description: "User and Inventory management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <Nav />
        <main className="lg:ml-64 min-h-screen pb-20 lg:pb-0">
          <div className="p-6">{children}</div>
        </main>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Create navigation component**

Create `app/components/nav.tsx`:

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/users", label: "Users" },
  { href: "/inventory", label: "Inventory" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col bg-slate-800 text-white">
        <div className="p-6 text-xl font-bold">CRUD App</div>
        <nav className="flex-1 px-4 space-y-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-4 py-2 rounded-md ${
                pathname === link.href
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-700"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom tabs */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 flex z-50">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex-1 text-center py-3 text-sm font-medium ${
              pathname === link.href
                ? "text-blue-600 border-t-2 border-blue-600"
                : "text-gray-500"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
```

- [ ] **Step 3: Replace app/page.tsx with redirect**

Replace the contents of `app/page.tsx` with:

```tsx
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/users");
}
```

- [ ] **Step 4: Verify the app runs**

```bash
npm run dev
```

Open `http://localhost:3000` — should redirect to `/users` and show an empty page with the sidebar/bottom nav.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add root layout with responsive navigation"
```

---

### Task 5: Delete Confirmation Dialog

**Files:**
- Create: `app/components/delete-dialog.tsx`

- [ ] **Step 1: Create reusable delete dialog**

Create `app/components/delete-dialog.tsx`:

```tsx
"use client";

import { useState } from "react";

interface DeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName: string;
}

export default function DeleteDialog({
  open,
  onClose,
  onConfirm,
  itemName,
}: DeleteDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 w-full max-w-sm mx-4">
        <h3 className="text-lg font-semibold mb-2">Confirm Delete</h3>
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete &quot;{itemName}&quot;? This action
          cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/components/delete-dialog.tsx && git commit -m "feat: add reusable delete confirmation dialog"
```

---

### Task 6: User CRUD — Server Actions

**Files:**
- Create: `app/actions/users.ts`

- [ ] **Step 1: Create user server actions**

Create `app/actions/users.ts`:

```typescript
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const role = formData.get("role") as string;

  await prisma.user.create({
    data: { name, email, role },
  });

  revalidatePath("/users");
}

export async function updateUser(id: number, formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const role = formData.get("role") as string;

  await prisma.user.update({
    where: { id },
    data: { name, email, role },
  });

  revalidatePath("/users");
}

export async function deleteUser(id: number) {
  await prisma.user.delete({ where: { id } });
  revalidatePath("/users");
}
```

- [ ] **Step 2: Commit**

```bash
git add app/actions/users.ts && git commit -m "feat: add user CRUD server actions"
```

---

### Task 7: User Modal

**Files:**
- Create: `app/components/user-modal.tsx`

- [ ] **Step 1: Create user add/edit modal**

Create `app/components/user-modal.tsx`:

```tsx
"use client";

import { useRef } from "react";
import { createUser, updateUser } from "@/app/actions/users";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface UserModalProps {
  open: boolean;
  onClose: () => void;
  user?: User | null;
}

export default function UserModal({ open, onClose, user }: UserModalProps) {
  const formRef = useRef<HTMLFormElement>(null);

  if (!open) return null;

  const isEdit = !!user;
  const action = isEdit
    ? (formData: FormData) => updateUser(user.id, formData).then(onClose)
    : (formData: FormData) => createUser(formData).then(() => formRef.current?.reset()).then(onClose);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h3 className="text-lg font-semibold mb-4">
          {isEdit ? "Edit User" : "Add User"}
        </h3>
        <form ref={formRef} action={action} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              name="name"
              type="text"
              required
              defaultValue={user?.name ?? ""}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              defaultValue={user?.email ?? ""}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              name="role"
              defaultValue={user?.role ?? "STAFF"}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {isEdit ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/components/user-modal.tsx && git commit -m "feat: add user modal for create and edit"
```

---

### Task 8: Users Page

**Files:**
- Create: `app/users/page.tsx`

- [ ] **Step 1: Create users page with table and mobile cards**

Create `app/users/page.tsx`:

```tsx
import { prisma } from "@/lib/prisma";
import UsersClient from "./users-client";

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <UsersClient users={users} />;
}
```

- [ ] **Step 2: Create the client component with CRUD UI**

Create `app/users/users-client.tsx`:

```tsx
"use client";

import { useState } from "react";
import UserModal from "@/app/components/user-modal";
import DeleteDialog from "@/app/components/delete-dialog";
import { deleteUser } from "@/app/actions/users";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function UsersClient({ users }: { users: User[] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <button
          onClick={() => {
            setEditUser(null);
            setModalOpen(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
        >
          + Add User
        </button>
      </div>

      {users.length === 0 ? (
        <p className="text-gray-500">No users yet. Add your first user!</p>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Name
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Email
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Role
                  </th>
                  <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{user.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {user.email}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                          user.role === "ADMIN"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditUser(user);
                          setModalOpen(true);
                        }}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(user)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {users.map((user) => (
              <div
                key={user.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="font-semibold">{user.name}</div>
                <div className="text-sm text-gray-500">{user.email}</div>
                <div className="mt-1">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      user.role === "ADMIN"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
                <div className="mt-3 flex gap-4">
                  <button
                    onClick={() => {
                      setEditUser(user);
                      setModalOpen(true);
                    }}
                    className="text-blue-600 text-sm hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(user)}
                    className="text-red-600 text-sm hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <UserModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        user={editUser}
      />
      <DeleteDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteUser(deleteTarget.id);
        }}
        itemName={deleteTarget?.name ?? ""}
      />
    </>
  );
}
```

- [ ] **Step 3: Verify users page**

```bash
npm run dev
```

Open `http://localhost:3000/users` — should show empty state with "Add User" button. Test add, edit, and delete.

- [ ] **Step 4: Commit**

```bash
git add app/users/ && git commit -m "feat: add users page with full CRUD"
```

---

### Task 9: Inventory CRUD — Server Actions

**Files:**
- Create: `app/actions/inventory.ts`

- [ ] **Step 1: Create inventory server actions**

Create `app/actions/inventory.ts`:

```typescript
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
```

- [ ] **Step 2: Commit**

```bash
git add app/actions/inventory.ts && git commit -m "feat: add inventory CRUD server actions"
```

---

### Task 10: Inventory Modal

**Files:**
- Create: `app/components/inventory-modal.tsx`

- [ ] **Step 1: Create inventory add/edit modal**

Create `app/components/inventory-modal.tsx`:

```tsx
"use client";

import { useRef } from "react";
import { createItem, updateItem } from "@/app/actions/inventory";

interface InventoryItem {
  id: number;
  name: string;
  description: string | null;
  quantity: number;
  price: number;
}

interface InventoryModalProps {
  open: boolean;
  onClose: () => void;
  item?: InventoryItem | null;
}

export default function InventoryModal({
  open,
  onClose,
  item,
}: InventoryModalProps) {
  const formRef = useRef<HTMLFormElement>(null);

  if (!open) return null;

  const isEdit = !!item;
  const action = isEdit
    ? (formData: FormData) => updateItem(item.id, formData).then(onClose)
    : (formData: FormData) =>
        createItem(formData)
          .then(() => formRef.current?.reset())
          .then(onClose);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h3 className="text-lg font-semibold mb-4">
          {isEdit ? "Edit Item" : "Add Item"}
        </h3>
        <form ref={formRef} action={action} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              name="name"
              type="text"
              required
              defaultValue={item?.name ?? ""}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              rows={2}
              defaultValue={item?.description ?? ""}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity
              </label>
              <input
                name="quantity"
                type="number"
                min="0"
                required
                defaultValue={item?.quantity ?? 0}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price
              </label>
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={item?.price ?? ""}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {isEdit ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/components/inventory-modal.tsx && git commit -m "feat: add inventory modal for create and edit"
```

---

### Task 11: Inventory Page

**Files:**
- Create: `app/inventory/page.tsx`
- Create: `app/inventory/inventory-client.tsx`

- [ ] **Step 1: Create inventory page**

Create `app/inventory/page.tsx`:

```tsx
import { prisma } from "@/lib/prisma";
import InventoryClient from "./inventory-client";

export default async function InventoryPage() {
  const items = await prisma.inventory.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <InventoryClient items={items} />;
}
```

- [ ] **Step 2: Create the client component with CRUD UI**

Create `app/inventory/inventory-client.tsx`:

```tsx
"use client";

import { useState } from "react";
import InventoryModal from "@/app/components/inventory-modal";
import DeleteDialog from "@/app/components/delete-dialog";
import { deleteItem } from "@/app/actions/inventory";

interface InventoryItem {
  id: number;
  name: string;
  description: string | null;
  quantity: number;
  price: number;
}

export default function InventoryClient({
  items,
}: {
  items: InventoryItem[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <button
          onClick={() => {
            setEditItem(null);
            setModalOpen(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
        >
          + Add Item
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-gray-500">
          No inventory items yet. Add your first item!
        </p>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Name
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Qty
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Price
                  </th>
                  <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium">{item.name}</div>
                      {item.description && (
                        <div className="text-gray-500 text-xs mt-0.5">
                          {item.description}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">{item.quantity}</td>
                    <td className="px-4 py-3 text-sm">
                      ${item.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditItem(item);
                          setModalOpen(true);
                        }}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(item)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="font-semibold">{item.name}</div>
                {item.description && (
                  <div className="text-sm text-gray-500 mt-0.5">
                    {item.description}
                  </div>
                )}
                <div className="flex gap-4 mt-2 text-sm text-gray-600">
                  <span>Qty: {item.quantity}</span>
                  <span>Price: ${item.price.toFixed(2)}</span>
                </div>
                <div className="mt-3 flex gap-4">
                  <button
                    onClick={() => {
                      setEditItem(item);
                      setModalOpen(true);
                    }}
                    className="text-blue-600 text-sm hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(item)}
                    className="text-red-600 text-sm hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <InventoryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        item={editItem}
      />
      <DeleteDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteItem(deleteTarget.id);
        }}
        itemName={deleteTarget?.name ?? ""}
      />
    </>
  );
}
```

- [ ] **Step 3: Verify inventory page**

```bash
npm run dev
```

Open `http://localhost:3000/inventory` — should show empty state with "Add Item" button. Test add, edit, and delete.

- [ ] **Step 4: Commit**

```bash
git add app/inventory/ && git commit -m "feat: add inventory page with full CRUD"
```

---

### Task 12: Seed Data and Final Verification

**Files:**
- Create: `prisma/seed.ts`
- Modify: `package.json`

- [ ] **Step 1: Create seed script**

Create `prisma/seed.ts`:

```typescript
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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
```

- [ ] **Step 2: Add seed config to package.json**

Add a `prisma` section to `package.json`:

```json
{
  "prisma": {
    "seed": "npx tsx prisma/seed.ts"
  }
}
```

Install tsx if not present:

```bash
npm install -D tsx
```

- [ ] **Step 3: Run seed**

```bash
npx prisma db seed
```

Expected: "Seed data inserted"

- [ ] **Step 4: Full end-to-end verification**

```bash
npm run dev
```

Open `http://localhost:3000` and verify:
1. Redirects to `/users`
2. Users page shows 3 users in table (desktop) / cards (mobile)
3. Click "Add User" → modal opens → fill form → submit → user appears in list
4. Click "Edit" on a user → modal pre-filled → edit → submit → list updates
5. Click "Delete" on a user → confirmation → confirm → user removed from list
6. Navigate to Inventory — verify same CRUD flows work for inventory items
7. Resize browser to mobile width — verify card layout and bottom tabs

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add seed data for users and inventory"
```
