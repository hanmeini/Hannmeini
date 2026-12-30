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

const navLinks = [
  { href: "/admin", label: "Dashboard", icon: FiGrid },
  { href: "/admin/projects", label: "Projects", icon: FiFileText },
  { href: "/admin/certificates", label: "Certificates", icon: FiAward },
  { href: "/admin/experiences", label: "Experiences", icon: FiBriefcase },
  { href: "/admin/technologies", label: "Technologies", icon: FiCpu },
  { href: "/admin/settings", label: "Settings", icon: FiSettings },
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
          className="fixed inset-0 z-30 bg-black/50 sm:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 w-64 h-screen bg-gray-800 border-r border-gray-700 text-white flex flex-col transition-transform duration-200 ${
          isOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-5 h-20 border-b border-gray-700">
          <h1 className="text-xl font-bold">Admin Panel</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin navigation"
            className="sm:hidden p-1.5 rounded-lg text-gray-400 hover:bg-gray-700 hover:text-white"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-grow px-4 py-6 overflow-y-auto">
          <ul>
            {navLinks.map((link) => {
              const isActive =
                pathname.startsWith(link.href) &&
                (link.href !== "/admin" || pathname === "/admin");
              return (
                <li key={link.label} className="mb-2">
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className={`flex items-center p-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-blue-500 text-white"
                        : "text-gray-300 hover:bg-gray-700 hover:text-white"
                    }`}
                  >
                    <link.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 pt-6 border-t border-gray-700">
            <Link
              href="/"
              target="_blank"
              className="flex items-center p-3 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
            >
              <FiExternalLink className="w-5 h-5 mr-3 flex-shrink-0" />
              <span>View Website</span>
            </Link>
          </div>
        </nav>

        <div className="px-4 py-5 border-t border-gray-700">
          {user && (
            <div className="mb-4 p-2.5 rounded-lg bg-gray-700/80 flex items-center gap-3">
              {user.picture && (
                <Image
                  src={user.picture}
                  alt={user.name || "Admin avatar"}
                  width={36}
                  height={36}
                  className="rounded-full flex-shrink-0"
                  unoptimized
                />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user.name || "Admin"}
                </p>
                <p className="text-[11px] text-gray-300 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center w-full p-3 rounded-lg text-gray-300 hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
          >
            <FiLogOut className="w-5 h-5 mr-3" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
