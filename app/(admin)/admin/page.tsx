import type { ComponentType } from "react";
import Link from "next/link";
import {
  FiFileText,
  FiAward,
  FiBriefcase,
  FiCpu,
  FiPlus,
  FiArrowRight,
  FiExternalLink,
  FiDownload,
} from "react-icons/fi";
import { requireAdminSession } from "@/lib/authServer";
import { classifyExperience, cvProfile } from "@/lib/cvData";
import type { Experience, Project } from "@/types";

export const dynamic = "force-dynamic";

function StatCard({
  title,
  value,
  subtext,
  href,
  icon: Icon,
  accent,
}: {
  title: string;
  value: number;
  subtext: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  accent: string;
}) {
  return (
    <Link
      href={href}
      className="group bg-white border border-gray-200 rounded-2xl p-5 hover:border-gray-300 hover:shadow-sm transition-all flex flex-col justify-between"
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`p-2.5 rounded-xl ${accent}`}>
          <Icon className="w-5 h-5" />
        </div>
        <FiArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-700 group-hover:translate-x-0.5 transition-all" />
      </div>
      <div className="mt-4">
        <p className="text-3xl font-bold text-gray-900 tabular-nums">{value}</p>
        <p className="text-sm font-semibold text-gray-700 mt-0.5">{title}</p>
        <p className="text-xs text-gray-500 mt-1">{subtext}</p>
      </div>
    </Link>
  );
}

function QuickAction({
  title,
  subtitle,
  href,
  icon: Icon,
}: {
  title: string;
  subtitle: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3.5 bg-white border border-gray-200 rounded-2xl p-4 hover:border-gray-900 hover:bg-gray-900 hover:text-white transition-all"
    >
      <div className="p-2.5 rounded-xl bg-gray-100 text-gray-800 group-hover:bg-white/15 group-hover:text-white transition-colors flex-shrink-0">
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold truncate">{title}</p>
        <p className="text-xs text-gray-500 group-hover:text-gray-300 truncate">
          {subtitle}
        </p>
      </div>
    </Link>
  );
}

export default async function AdminDashboard() {
  const session = await requireAdminSession();

  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, orderBy } = await import(
    "firebase/firestore"
  );

  let projects: Project[] = [];
  let experiences: Experience[] = [];
  let certCount = 0;
  let techCount = 0;

  try {
    const [projectSnap, certSnap, expSnap, techSnap] = await Promise.all([
      getDocs(query(collection(db, "projects"), orderBy("project_date", "desc"))),
      getDocs(collection(db, "certificates")),
      getDocs(query(collection(db, "experiences"), orderBy("created_at", "desc"))),
      getDocs(collection(db, "technologies")),
    ]);

    projects = projectSnap.docs.map((d) => ({
      ...(d.data() as Omit<Project, "id">),
      id: d.id,
    }));
    experiences = expSnap.docs.map((d) => ({
      ...(d.data() as Omit<Experience, "id">),
      id: d.id,
    }));
    certCount = certSnap.size;
    techCount = techSnap.size;
  } catch (error) {
    console.error("Error fetching stats from Firestore:", error);
  }

  const activeProjects = projects.filter((p) => !p.is_archived).length;
  const archivedProjects = projects.length - activeProjects;
  const workCount = experiences.filter((e) => classifyExperience(e) === "work").length;
  const compCount = experiences.filter(
    (e) => classifyExperience(e) === "competition"
  ).length;

  const firstName = (session.name || cvProfile.shortName).split(" ")[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Halo, {firstName}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola project, sertifikat, pengalaman, dan teknologi portofolio
            Anda.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={cvProfile.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <FiDownload className="w-4 h-4" />
            <span>Preview CV</span>
          </a>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 text-sm font-medium text-white hover:bg-gray-800 transition-colors"
          >
            <FiExternalLink className="w-4 h-4" />
            <span>Live Site</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatCard
          title="Projects"
          value={projects.length}
          subtext={`${activeProjects} active · ${archivedProjects} archived`}
          href="/admin/projects"
          icon={FiFileText}
          accent="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Certificates"
          value={certCount}
          subtext="Awards & licenses"
          href="/admin/certificates"
          icon={FiAward}
          accent="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Experiences"
          value={experiences.length}
          subtext={`${workCount} work · ${compCount} lomba`}
          href="/admin/experiences"
          icon={FiBriefcase}
          accent="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Technologies"
          value={techCount}
          subtext="Project stack tags"
          href="/admin/technologies"
          icon={FiCpu}
          accent="bg-purple-50 text-purple-600"
        />
      </div>

      {/* Quick Actions */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-3">
          Quick Add
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <QuickAction
            title="New Project"
            subtitle="Tambah karya terbaru"
            href="/admin/projects/new"
            icon={FiPlus}
          />
          <QuickAction
            title="New Certificate"
            subtitle="Upload sertifikat / juara"
            href="/admin/certificates/new"
            icon={FiPlus}
          />
          <QuickAction
            title="New Experience"
            subtitle="Kerja, lomba, atau PJBL"
            href="/admin/experiences/new"
            icon={FiPlus}
          />
          <QuickAction
            title="New Technology"
            subtitle="Tag stack baru"
            href="/admin/technologies/new"
            icon={FiPlus}
          />
        </div>
      </section>

      {/* Recent Activity Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Recent Projects</h2>
            <Link
              href="/admin/projects"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Manage all
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">Belum ada project.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {projects.slice(0, 5).map((p) => (
                <li key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {p.title}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {p.category || "Uncategorized"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        p.is_archived
                          ? "bg-yellow-50 text-yellow-700"
                          : "bg-green-50 text-green-700"
                      }`}
                    >
                      {p.is_archived ? "Archived" : "Active"}
                    </span>
                    <Link
                      href={`/admin/projects/edit/${p.id}`}
                      className="text-xs font-medium text-gray-600 hover:text-gray-900 px-2 py-1 rounded-lg hover:bg-gray-100"
                    >
                      Edit
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Recent Experiences</h2>
            <Link
              href="/admin/experiences"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Manage all
            </Link>
          </div>
          {experiences.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">Belum ada experience.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {experiences.slice(0, 5).map((exp) => {
                const expType = classifyExperience(exp);
                const badgeClass =
                  expType === "work"
                    ? "bg-blue-50 text-blue-700"
                    : expType === "competition"
                    ? "bg-amber-50 text-amber-800"
                    : "bg-gray-100 text-gray-700";
                const label =
                  expType === "work"
                    ? "Work"
                    : expType === "competition"
                    ? "Lomba"
                    : "Academic";
                return (
                  <li
                    key={exp.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {exp.title}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {exp.categories || "-"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${badgeClass}`}
                      >
                        {label}
                      </span>
                      <Link
                        href={`/admin/experiences/edit/${exp.id}`}
                        className="text-xs font-medium text-gray-600 hover:text-gray-900 px-2 py-1 rounded-lg hover:bg-gray-100"
                      >
                        Edit
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
