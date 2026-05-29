import type { Metadata } from "next";
import "./globals.css";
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
