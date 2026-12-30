"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { FiSearch, FiEdit2 } from "react-icons/fi";
import { classifyExperience } from "@/lib/cvData";
import DeleteExperienceButton from "@/components/admin/DeleteExperiencesButton";
import type { Experience, ExperienceType } from "@/types";

type FilterOption = "all" | ExperienceType;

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

function TypeBadge({ type }: { type: ExperienceType }) {
  const styles: Record<ExperienceType, string> = {
    work: "bg-blue-50 text-blue-700 border border-blue-200",
    competition: "bg-amber-50 text-amber-800 border border-amber-200",
    academic: "bg-gray-100 text-gray-700 border border-gray-200",
  };
  const labels: Record<ExperienceType, string> = {
    work: "Work",
    competition: "Lomba",
    academic: "Academic",
  };
  return (
    <span
      className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${styles[type]}`}
    >
      {labels[type]}
    </span>
  );
}

export default function ExperiencesTable({
  experiences,
}: {
  experiences: Experience[];
}) {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [query, setQuery] = useState("");

  const classified = useMemo(
    () =>
      experiences.map((exp) => ({
        ...exp,
        resolvedType: classifyExperience(exp),
      })),
    [experiences]
  );

  const counts = useMemo(
    () => ({
      all: classified.length,
      work: classified.filter((e) => e.resolvedType === "work").length,
      competition: classified.filter((e) => e.resolvedType === "competition")
        .length,
      academic: classified.filter((e) => e.resolvedType === "academic").length,
    }),
    [classified]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return classified.filter((e) => {
      if (filter !== "all" && e.resolvedType !== filter) return false;
      if (!q) return true;
      return (
        (e.title || "").toLowerCase().includes(q) ||
        (e.categories || "").toLowerCase().includes(q)
      );
    });
  }, [classified, filter, query]);

  const tabs: { key: FilterOption; label: string }[] = [
    { key: "all", label: `All (${counts.all})` },
    { key: "work", label: `Work (${counts.work})` },
    { key: "competition", label: `Lomba (${counts.competition})` },
    { key: "academic", label: `Academic (${counts.academic})` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="relative w-full sm:max-w-xs">
          <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari pengalaman..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                filter === tab.key
                  ? "bg-gray-900 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center text-sm text-gray-500">
          Tidak ada pengalaman di kategori ini.
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {visible.map((exp) => (
              <div
                key={exp.id}
                className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <TypeBadge type={exp.resolvedType} />
                  <span className="text-[11px] text-gray-400">
                    {formatDate(exp.created_at)}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">
                    {exp.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {exp.categories || "-"}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
                  <Link
                    href={`/admin/experiences/edit/${exp.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-medium text-gray-800 transition-colors"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <DeleteExperienceButton experienceId={exp.id} />
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50/80 border-b border-gray-200">
                <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="p-4">Type</th>
                  <th className="p-4">Role / Title</th>
                  <th className="p-4">Company / Category</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map((exp) => (
                  <tr
                    key={exp.id}
                    className="hover:bg-gray-50/70 transition-colors"
                  >
                    <td className="p-4">
                      <TypeBadge type={exp.resolvedType} />
                    </td>
                    <td className="p-4 font-semibold text-gray-900 text-sm">
                      {exp.title}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {exp.categories || "-"}
                    </td>
                    <td className="p-4 text-sm text-gray-500 whitespace-nowrap">
                      {formatDate(exp.created_at)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/experiences/edit/${exp.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-800 transition-colors"
                        >
                          <FiEdit2 className="w-3.5 h-3.5" />
                          Edit
                        </Link>
                        <DeleteExperienceButton experienceId={exp.id} />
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
