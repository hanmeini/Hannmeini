"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { FiSearch, FiEdit2 } from "react-icons/fi";
import DeleteTechnologyButton from "@/components/admin/DeleteTechnologyButton";
import type { Technology } from "@/types";

export default function TechnologiesGrid({
  technologies,
}: {
  technologies: Technology[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return technologies;
    return technologies.filter((t) => (t.name || "").toLowerCase().includes(q));
  }, [technologies, query]);

  return (
    <div className="space-y-4">
      <div className="relative w-full sm:max-w-xs">
        <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari teknologi..."
          className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center text-sm text-gray-500">
          Tidak ada teknologi yang cocok.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((tech) => (
            <div
              key={tech.id}
              className="flex items-center justify-between gap-3 bg-white p-4 border border-gray-200 rounded-2xl hover:border-gray-300 hover:shadow-sm transition-all"
            >
              <span className="font-semibold text-gray-900 text-sm truncate">
                {tech.name}
              </span>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <Link
                  href={`/admin/technologies/edit/${tech.id}`}
                  className="inline-flex items-center justify-center p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
                  aria-label={`Edit ${tech.name}`}
                >
                  <FiEdit2 className="w-3.5 h-3.5" />
                </Link>
                <DeleteTechnologyButton techId={tech.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
