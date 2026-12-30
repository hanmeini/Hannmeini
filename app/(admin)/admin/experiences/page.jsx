import Link from "next/link";
import { requireAdminSession } from "@/lib/authServer";
import DeleteExperienceButton from "@/components/admin/DeleteExperiencesButton";
import SyncCvExperiencesButton from "@/components/admin/SyncCvExperiencesButton";

export const dynamic = "force-dynamic";

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
}

export default async function ListExperiencesPage() {
  await requireAdminSession();

  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, orderBy } = await import(
    "firebase/firestore"
  );

  let experiences = [];
  try {
    const q = query(
      collection(db, "experiences"),
      orderBy("created_at", "desc")
    );
    const querySnapshot = await getDocs(q);
    experiences = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));
  } catch (error) {
    console.error("Firebase error details:", error);
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold">Manage Experiences</h1>
        <div className="flex flex-wrap items-center gap-3">
          <SyncCvExperiencesButton />
          <Link
            href="/admin/experiences/new"
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            + Add New Experience
          </Link>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr className="border-b">
              <th className="p-4 font-semibold">Role / Title</th>
              <th className="p-4 font-semibold">Company / Category</th>
              <th className="p-4 font-semibold">Date Added</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {experiences.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-gray-500">
                  No experiences found. Click &quot;Sync CV Experiences&quot; to
                  import from your CV.
                </td>
              </tr>
            ) : (
              experiences.map((exp) => (
                <tr key={exp.id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-800">
                    {exp.title}
                  </td>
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
