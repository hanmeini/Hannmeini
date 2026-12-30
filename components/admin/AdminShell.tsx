"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { onIdTokenChanged, signOut } from "firebase/auth";
import { FiMenu, FiExternalLink } from "react-icons/fi";
import { auth } from "@/lib/firebase";
import { isAllowedAdminEmail } from "@/lib/authConstants";
import Sidebar, { adminNavLinks } from "@/components/admin/Sidebar";
import type { AdminSession } from "@/types";

function getPageTitle(pathname: string): string {
  if (pathname === "/admin") return "Dashboard";
  if (pathname.startsWith("/admin/projects")) return "Projects";
  if (pathname.startsWith("/admin/certificates")) return "Certificates";
  if (pathname.startsWith("/admin/experiences")) return "Experiences";
  if (pathname.startsWith("/admin/technologies")) return "Technologies";
  if (pathname.startsWith("/admin/settings")) return "Settings";
  return "Admin";
}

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
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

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

  const mobileTabs = adminNavLinks.slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        user={user}
        handleLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Sticky Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-white/95 backdrop-blur-md text-gray-900 px-4 h-14 border-b border-gray-200">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin navigation"
            className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <FiMenu className="w-5 h-5" />
          </button>
          <Image
            src="/logos/image.png"
            alt="Hanmeini"
            width={24}
            height={24}
            className="rounded-md flex-shrink-0"
          />
          <span className="font-bold text-base truncate">{pageTitle}</span>
        </div>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View Website"
          className="p-2 -mr-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <FiExternalLink className="w-4 h-4" />
        </Link>
      </header>

      <main className="lg:ml-64 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">{children}</div>
      </main>

      {/* Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Mobile admin navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-1 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {mobileTabs.map((tab) => {
            const isActive =
              pathname.startsWith(tab.href) &&
              (tab.href !== "/admin" || pathname === "/admin");
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                  isActive
                    ? "text-gray-900 bg-gray-100"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                <tab.icon className="w-4 h-4 mb-0.5" />
                <span>{tab.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
