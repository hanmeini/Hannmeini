"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiSearch, FiEdit2, FiCalendar } from "react-icons/fi";
import DeleteCertificateButton from "@/components/admin/DeleteCertificateButton";
import type { Certificate } from "@/types";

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

export default function CertificatesGrid({
  certificates,
}: {
  certificates: Certificate[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return certificates;
    return certificates.filter(
      (c) =>
        (c.title || "").toLowerCase().includes(q) ||
        (c.issuing_organization || "").toLowerCase().includes(q)
    );
  }, [certificates, query]);

  return (
    <div className="space-y-4">
      <div className="relative w-full sm:max-w-xs">
        <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari sertifikat atau penyelenggara..."
          className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center text-sm text-gray-500">
          Tidak ada sertifikat yang cocok.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((cert) => (
            <div
              key={cert.id}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden flex flex-col hover:border-gray-300 hover:shadow-sm transition-all"
            >
              <div className="relative w-full aspect-[16/10] bg-gray-100">
                {cert.image_url ? (
                  <Image
                    src={cert.image_url}
                    alt={cert.title || "Certificate image"}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                    No image
                  </div>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">
                  {cert.title}
                </h3>
                <p className="text-xs text-gray-500 mt-1 truncate">
                  {cert.issuing_organization || "No organization"}
                </p>
                <p className="text-[11px] text-gray-400 mt-2 inline-flex items-center gap-1.5">
                  <FiCalendar className="w-3 h-3" />
                  {formatDate(cert.issue_date)}
                </p>
                <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-gray-100 mt-4">
                  <Link
                    href={`/admin/certificates/edit/${cert.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-800 transition-colors"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <DeleteCertificateButton certificateId={cert.id} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
