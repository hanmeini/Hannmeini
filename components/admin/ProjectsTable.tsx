"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiSearch, FiEdit2 } from "react-icons/fi";
import DeleteProjectButton from "@/components/admin/DeleteProjectButton";
import ArchiveProjectButton from "@/components/admin/ArchiveProjectButton";
import type { Project } from "@/types";

type StatusFilter = "all" | "active" | "archived";

function formatDate(value?: string): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export default function ProjectsTable({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const counts = useMemo(
    () => ({
      all: projects.length,
      active: projects.filter((p) => !p.is_archived).length,
      archived: projects.filter((p) => Boolean(p.is_archived)).length,
    }),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (status === "active" && p.is_archived) return false;
      if (status === "archived" && !p.is_archived) return false;
      if (!q) return true;
      return (
        (p.title || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q)
      );
    });
  }, [projects, query, status]);

  const tabs: { key: StatusFilter; label: string }[] = [
    { key: "all", label: `All (${counts.all})` },
    { key: "active", label: `Active (${counts.active})` },
    { key: "archived", label: `Archived (${counts.archived})` },
  ];

  return (
    <div className="space-y-4">
      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="relative w-full sm:max-w-xs">
          <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari project atau kategori..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatus(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                status === tab.key
                  ? "bg-gray-900 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center text-sm text-gray-500">
          Tidak ada project yang cocok.
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((project) => (
              <div
                key={project.id}
                className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3"
              >
                <div className="flex gap-3">
                  {project.image_url ? (
                    <Image
                      src={project.image_url}
                      alt={project.title || "Project image"}
                      width={88}
                      height={60}
                      className="w-22 h-15 rounded-xl object-cover flex-shrink-0 bg-gray-100"
                    />
                  ) : (
                    <div className="w-22 h-15 rounded-xl bg-gray-100 flex items-center justify-center text-[11px] text-gray-400 flex-shrink-0">
                      No image
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-gray-900 text-sm truncate">
                        {project.title}
                      </h3>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${
                          project.is_archived
                            ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                            : "bg-green-50 text-green-700 border border-green-200"
                        }`}
                      >
                        {project.is_archived ? "Archived" : "Active"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {project.category || "Uncategorized"}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-1">
                      {formatDate(project.project_date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
                  <Link
                    href={`/admin/projects/edit/${project.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-medium text-gray-800 transition-colors"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <ArchiveProjectButton
                    projectId={project.id}
                    isArchived={Boolean(project.is_archived)}
                  />
                  <DeleteProjectButton projectId={project.id} />
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50/80 border-b border-gray-200">
                <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="p-4">Project</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((project) => (
                  <tr key={project.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {project.image_url ? (
                          <Image
                            src={project.image_url}
                            alt={project.title || "Project image"}
                            width={72}
                            height={44}
                            className="w-18 h-11 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-18 h-11 rounded-lg bg-gray-100 flex items-center justify-center text-[11px] text-gray-400 flex-shrink-0">
                            No img
                          </div>
                        )}
                        <span className="font-semibold text-gray-900 text-sm">
                          {project.title}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {project.category || "-"}
                    </td>
                    <td className="p-4 text-sm text-gray-500 whitespace-nowrap">
                      {formatDate(project.project_date)}
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          project.is_archived
                            ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                            : "bg-green-50 text-green-700 border border-green-200"
                        }`}
                      >
                        {project.is_archived ? "Archived" : "Active"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/projects/edit/${project.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-800 transition-colors"
                        >
                          <FiEdit2 className="w-3.5 h-3.5" />
                          Edit
                        </Link>
                        <ArchiveProjectButton
                          projectId={project.id}
                          isArchived={Boolean(project.is_archived)}
                        />
                        <DeleteProjectButton projectId={project.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
