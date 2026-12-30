import Link from "next/link";
import Image from "next/image";
import { requireAdminSession } from "@/lib/authServer";
import DeleteProjectButton from "@/components/admin/DeleteProjectButton";
import ArchiveProjectButton from "@/components/admin/ArchiveProjectButton";
import type { Project } from "@/types";

export const dynamic = "force-dynamic";

function formatDate(value?: string): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
}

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
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold">Manage Projects</h1>
        <Link
          href="/admin/projects/new"
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
        >
          + Add New Project
        </Link>
      </div>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr className="border-b">
              <th className="p-4 font-semibold">Image</th>
              <th className="p-4 font-semibold">Title</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Date</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500">
                  No projects found.
                </td>
              </tr>
            ) : (
              projects.map((project) => (
                <tr key={project.id} className="border-b hover:bg-gray-50">
                  <td className="p-4">
                    {project.image_url ? (
                      <Image
                        src={project.image_url}
                        alt={project.title || "Project image"}
                        width={80}
                        height={45}
                        className="rounded object-cover"
                      />
                    ) : (
                      <div className="w-20 h-11 rounded bg-gray-200 flex items-center justify-center text-xs text-gray-500">
                        No image
                      </div>
                    )}
                  </td>
                  <td className="p-4 font-medium text-gray-800">
                    {project.title}
                  </td>
                  <td className="p-4 text-gray-600">{project.category}</td>
                  <td className="p-4 text-gray-600">
                    {formatDate(project.project_date)}
                  </td>
                  <td className="p-4">
                    {project.is_archived ? (
                      <span className="bg-yellow-100 text-yellow-800 text-xs px-2.5 py-1.5 rounded-full font-semibold">
                        Archived
                      </span>
                    ) : (
                      <span className="bg-green-100 text-green-800 text-xs px-2.5 py-1.5 rounded-full font-semibold">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="p-4 flex items-center gap-4">
                    <Link
                      href={`/admin/projects/edit/${project.id}`}
                      className="text-blue-500 hover:underline"
                    >
                      Edit
                    </Link>
                    <ArchiveProjectButton
                      projectId={project.id}
                      isArchived={Boolean(project.is_archived)}
                    />
                    <DeleteProjectButton projectId={project.id} />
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
