import Link from "next/link";
import { FiPlus } from "react-icons/fi";
import { requireAdminSession } from "@/lib/authServer";
import ProjectsTable from "@/components/admin/ProjectsTable";
import type { Project } from "@/types";

export const dynamic = "force-dynamic";

export default async function ListProjectsPage() {
  await requireAdminSession();

  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, orderBy } = await import(
    "firebase/firestore"
  );

  let projects: Project[] = [];
  try {
    const q = query(
      collection(db, "projects"),
      orderBy("project_date", "desc")
    );
    const querySnapshot = await getDocs(q);
    projects = querySnapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Project, "id">),
      id: doc.id,
    }));
  } catch (error) {
    console.error("Firebase error details:", error);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Projects
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Tambah, edit, arsipkan, atau hapus karya portofolio.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors w-full sm:w-auto"
        >
          <FiPlus className="w-4 h-4" />
          Add Project
        </Link>
      </div>

      <ProjectsTable projects={projects} />
    </div>
  );
}
