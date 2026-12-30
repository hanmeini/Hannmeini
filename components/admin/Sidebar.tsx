"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  FiGrid,
  FiFileText,
  FiAward,
  FiBriefcase,
  FiSettings,
  FiLogOut,
  FiCpu,
  FiExternalLink,
  FiX,
} from "react-icons/fi";
import type { AdminSession } from "@/types";

export const adminNavLinks = [
  { href: "/admin", label: "Dashboard", shortLabel: "Home", icon: FiGrid },
  {
    href: "/admin/projects",
    label: "Projects",
    shortLabel: "Projects",
    icon: FiFileText,
  },
  {
    href: "/admin/certificates",
    label: "Certificates",
    shortLabel: "Certs",
    icon: FiAward,
  },
  {
    href: "/admin/experiences",
    label: "Experiences",
    shortLabel: "Exp",
    icon: FiBriefcase,
  },
  {
    href: "/admin/technologies",
    label: "Technologies",
    shortLabel: "Tech",
    icon: FiCpu,
  },
  {
    href: "/admin/settings",
    label: "Settings",
    shortLabel: "Settings",
    icon: FiSettings,
  },
];

export default function Sidebar({
  user,
  handleLogout,
  isOpen = false,
  onClose = () => {},
}: {
  user: AdminSession | null;
  handleLogout: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 w-64 h-dvh bg-white border-r border-gray-200 text-gray-800 flex flex-col transition-transform duration-200 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100">
          <Link
            href="/admin"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <Image
              src="/logos/image.png"
              alt="Hanmeini logo"
              width={32}
              height={32}
              className="rounded-lg"
            />
            <div className="leading-tight">
              <span className="font-bold text-gray-900 block text-sm">
                Hanmeini
              </span>
              <span className="text-[11px] text-gray-500 font-medium">
                Admin Studio
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin navigation"
            className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-grow px-3 py-4 overflow-y-auto">
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Content
          </p>
          <ul className="space-y-1">
            {adminNavLinks.map((link) => {
              const isActive =
                pathname.startsWith(link.href) &&
                (link.href !== "/admin" || pathname === "/admin");
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-gray-900 text-white shadow-sm"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    <link.icon className="w-4 h-4 flex-shrink-0" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <FiExternalLink className="w-4 h-4 flex-shrink-0" />
              <span>View Website</span>
            </Link>
          </div>
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-gray-100 bg-gray-50/70">
          {user && (
            <div className="mb-2 p-2 rounded-xl flex items-center gap-2.5">
              {user.picture ? (
                <Image
                  src={user.picture}
                  alt={user.name || "Admin avatar"}
                  width={36}
                  height={36}
                  className="rounded-full flex-shrink-0 ring-1 ring-gray-200"
                  unoptimized
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {(user.name || user.email || "A")[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-900 truncate">
                  {user.name || "Admin"}
                </p>
                <p className="text-[11px] text-gray-500 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <FiLogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
