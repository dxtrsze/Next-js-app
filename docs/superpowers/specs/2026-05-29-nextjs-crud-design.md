# Next.js CRUD Application Design

## Overview

A simple CRUD application built with Next.js 15 for managing Users and Inventory. Uses App Router with Server Actions, Prisma + SQLite for persistence, and Tailwind CSS for styling. No authentication.

## Data Model

### User

| Field      | Type     | Constraints              |
|------------|----------|--------------------------|
| id         | Int      | PK, auto-increment       |
| name       | String   | Required                 |
| email      | String   | Required, unique         |
| role       | Enum     | ADMIN, STAFF             |
| createdAt  | DateTime | Auto-generated           |
| updatedAt  | DateTime | Auto-updated             |

### Inventory

| Field       | Type     | Constraints              |
|-------------|----------|--------------------------|
| id          | Int      | PK, auto-increment       |
| name        | String   | Required                 |
| description | String   | Optional                 |
| quantity    | Int      | Default 0                |
| price       | Float    | Required                 |
| createdAt   | DateTime | Auto-generated           |
| updatedAt   | DateTime | Auto-updated             |

## Pages & Routes

| Route        | Purpose                          |
|--------------|----------------------------------|
| `/`          | Redirects to `/users`            |
| `/users`     | User list with add/edit/delete   |
| `/inventory` | Inventory list with add/edit/delete |

## CRUD Flow

All CRUD operations use Server Actions (no REST API routes).

- **Add:** Click "Add" button → modal dialog → Server Action creates record → table refreshes
- **Edit:** Click "Edit" on row → modal pre-filled with current data → Server Action updates record → table refreshes
- **Delete:** Click "Delete" on row → confirmation dialog → Server Action deletes record → table refreshes

Same pattern applied to both Users and Inventory.

## UI Design

- **Desktop:** Sidebar navigation (left) + data table (right) with action buttons per row
- **Mobile:** Card layout for records + bottom tab navigation
- **Modals** for add/edit forms
- **Confirmation dialog** for delete actions

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Prisma ORM + SQLite
- Tailwind CSS
- Server Actions for mutations

## Project Structure

```
app/
  layout.tsx              # Root layout with sidebar/bottom nav
  page.tsx                # Redirect to /users
  users/
    page.tsx              # User list + CRUD
  inventory/
    page.tsx              # Inventory list + CRUD
  actions/
    users.ts              # Server Actions for user CRUD
    inventory.ts          # Server Actions for inventory CRUD
  components/
    user-modal.tsx        # Add/Edit user modal
    inventory-modal.tsx   # Add/Edit inventory modal
    delete-dialog.tsx     # Reusable delete confirmation dialog
    data-table.tsx        # Reusable table component
lib/
  prisma.ts               # Prisma client singleton
prisma/
  schema.prisma           # Database schema
  dev.db                  # SQLite database file
```

## Out of Scope

- Authentication / authorization
- Pagination / infinite scroll
- Search / filtering
- File uploads / images
- API routes (using Server Actions instead)
- Deployment configuration
