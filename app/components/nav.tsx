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
