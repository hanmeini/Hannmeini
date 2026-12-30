import type { ComponentType } from "react";
import Link from "next/link";
import { requireAdminSession } from "@/lib/authServer";
import { FiFileText, FiAward, FiBriefcase, FiPlus } from "react-icons/fi";

export const dynamic = "force-dynamic";

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow">
      <div className="flex items-center">
        <div className={`p-3 rounded-full mr-4 ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <p className="text-4xl font-bold text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}

function ActionButton({
  title,
  href,
  icon: Icon,
  color,
}: {
  title: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-center p-6 rounded-lg shadow text-white font-bold text-lg hover:opacity-90 transition-opacity ${color}`}
    >
      <Icon className="w-6 h-6 mr-3" />
      {title}
    </Link>
  );
}

export default async function AdminDashboard() {
  await requireAdminSession();

  const { db } = await import("@/lib/firebase");
  const { collection, getCountFromServer } = await import("firebase/firestore");

  let projectCount = 0;
  let certCount = 0;
  let expCount = 0;

  try {
    const [projectSnap, certSnap, expSnap] = await Promise.all([
      getCountFromServer(collection(db, "projects")),
      getCountFromServer(collection(db, "certificates")),
      getCountFromServer(collection(db, "experiences")),
    ]);

    projectCount = projectSnap.data().count;
    certCount = certSnap.data().count;
    expCount = expSnap.data().count;
  } catch (error) {
    console.error("Error fetching stats from Firestore:", error);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <StatCard
          title="Total Projects"
          value={projectCount}
          icon={FiFileText}
          color="bg-blue-500"
        />
        <StatCard
          title="Total Certificates"
          value={certCount}
          icon={FiAward}
          color="bg-green-500"
        />
        <StatCard
          title="Total Experiences"
          value={expCount}
          icon={FiBriefcase}
          color="bg-yellow-500"
        />
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ActionButton
          title="Add New Project"
          href="/admin/projects/new"
          icon={FiPlus}
          color="bg-blue-600"
        />
        <ActionButton
          title="Add New Certificate"
          href="/admin/certificates/new"
          icon={FiPlus}
          color="bg-green-600"
        />
        <ActionButton
          title="Add New Experience"
          href="/admin/experiences/new"
          icon={FiPlus}
          color="bg-yellow-600"
        />
      </div>
    </div>
  );
}
