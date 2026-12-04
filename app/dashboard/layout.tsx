
"use client";

import "../globals.css";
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
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const token = getToken();

      if (!token) {
        router.replace("/login");
      } else {
        setAuthorized(true);
      }

      setChecking(false);
    };

    checkAuth();
  }, [router]);

  if (checking || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Checking authentication...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row bg-gray-100 min-h-screen">
      <aside className="fixed left-0 top-0 h-screen w-64 overflow-y-auto">
        <Sidebar />
      </aside>

      <main className="flex-1 md:ml-64 p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
