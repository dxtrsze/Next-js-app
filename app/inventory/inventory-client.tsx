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
