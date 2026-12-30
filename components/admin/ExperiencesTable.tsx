"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { classifyExperience } from "@/lib/cvData";
import DeleteExperienceButton from "@/components/admin/DeleteExperiencesButton";
import type { Experience, ExperienceType } from "@/types";

type FilterOption = "all" | ExperienceType;

function formatDate(value?: string): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
}

function TypeBadge({ type }: { type: ExperienceType }) {
  const styles: Record<ExperienceType, string> = {
    work: "bg-blue-100 text-blue-800",
    competition: "bg-amber-100 text-amber-800",
    academic: "bg-gray-100 text-gray-700",
  };
  const labels: Record<ExperienceType, string> = {
    work: "Work",
    competition: "Competition",
    academic: "Academic",
  };
  return (
    <span
      className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${styles[type]}`}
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

  const visible =
    filter === "all"
      ? classified
      : classified.filter((e) => e.resolvedType === filter);

  const tabs: { key: FilterOption; label: string }[] = [
    { key: "all", label: `All (${counts.all})` },
    { key: "work", label: `Work (${counts.work})` },
    { key: "competition", label: `Competition (${counts.competition})` },
    { key: "academic", label: `Academic (${counts.academic})` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              filter === tab.key
                ? "bg-gray-900 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr className="border-b">
              <th className="p-4 font-semibold">Type</th>
              <th className="p-4 font-semibold">Role / Title</th>
              <th className="p-4 font-semibold">Company / Category</th>
              <th className="p-4 font-semibold">Date Added</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500">
                  No experiences found in this category.
                </td>
              </tr>
            ) : (
              visible.map((exp) => (
                <tr key={exp.id} className="border-b hover:bg-gray-50">
                  <td className="p-4">
                    <TypeBadge type={exp.resolvedType} />
                  </td>
                  <td className="p-4 font-medium text-gray-800">{exp.title}</td>
                  <td className="p-4 text-gray-600">{exp.categories || "-"}</td>
                  <td className="p-4 text-gray-600">
                    {formatDate(exp.created_at)}
                  </td>
                  <td className="p-4 flex items-center gap-4">
                    <Link
                      href={`/admin/experiences/edit/${exp.id}`}
                      className="text-blue-500 hover:underline"
                    >
                      Edit
                    </Link>
                    <DeleteExperienceButton experienceId={exp.id} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
