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
