
"use client";

import "../globals.css";
import type { Metadata } from "next";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "../login/sidebar";
import { getToken } from "../utils/authstorage ";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = getToken();

    if (!token) {
      router.replace("/login");
    } else {
      setAuthorized(true);
    }
  }, [router]);

  if (!authorized) return null;

  return (
    <html lang="en">
      <body className="flex flex-col md:flex-row bg-gray-100 min-h-screen">
        <aside className="fixed left-0 top-0 h-screen w-64 overflow-y-auto">
          <Sidebar />
        </aside>

        <main className="flex-1 ml-64 p-3">
          {children}
        </main>
      </body>
    </html>
  );
}
