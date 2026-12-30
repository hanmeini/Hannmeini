"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { onIdTokenChanged, signOut } from "firebase/auth";
import { FiMenu } from "react-icons/fi";
import { auth } from "@/lib/firebase";
import { isAllowedAdminEmail } from "@/lib/authConstants";
import Sidebar from "@/components/admin/Sidebar";
import type { AdminSession } from "@/types";

export default function AdminShell({
  initialUser,
  children,
}: {
  initialUser: AdminSession;
  children: ReactNode;
}) {
  const [user, setUser] = useState<AdminSession>(initialUser);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    let unsubscribe: () => void = () => {};

    const setupAuthListener = async () => {
      try {
        await auth.authStateReady();
      } catch {
        // Proceed with listener even if authStateReady rejects
      }

      if (!active) return;

      unsubscribe = onIdTokenChanged(auth, async (currentUser) => {
        if (!active) return;

        if (
          !currentUser ||
          !currentUser.emailVerified ||
          !isAllowedAdminEmail(currentUser.email)
        ) {
          await fetch("/api/auth/session", { method: "DELETE" }).catch(
            () => {}
          );
          if (currentUser) {
            await signOut(auth).catch(() => {});
          }
          router.replace("/login");
          return;
        }

        setUser({
          uid: currentUser.uid,
          email: currentUser.email ?? "",
          name: currentUser.displayName || initialUser?.name || "Admin",
          picture: currentUser.photoURL || initialUser?.picture || null,
        });

        try {
          const idToken = await currentUser.getIdToken();
          await fetch("/api/auth/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
          });
        } catch {
          // Keep current session cookie until next refresh cycle
        }
      });
    };

    setupAuthListener();

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router, initialUser?.name, initialUser?.picture]);

  const handleLogout = async () => {
    await fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
    await signOut(auth).catch(() => {});
    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        user={user}
        handleLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <header className="sm:hidden sticky top-0 z-30 flex items-center justify-between bg-gray-800 text-white px-4 h-16 border-b border-gray-700">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open admin navigation"
          className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <FiMenu className="w-6 h-6" />
        </button>
        <span className="font-bold text-lg">Admin Panel</span>
        <div className="w-10" />
      </header>

      <main className="sm:ml-64">
        <div className="p-4 md:p-8">{children}</div>
      </main>
    </div>
  );
}
