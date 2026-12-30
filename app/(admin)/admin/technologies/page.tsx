import Link from "next/link";
import { FiPlus } from "react-icons/fi";
import { requireAdminSession } from "@/lib/authServer";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import TechnologiesGrid from "@/components/admin/TechnologiesGrid";
import type { Technology } from "@/types";

export const dynamic = "force-dynamic";

export default async function TechnologiesPage() {
  await requireAdminSession();

  let technologies: Technology[] = [];
  try {
    const q = query(collection(db, "technologies"), orderBy("name"));
    const querySnapshot = await getDocs(q);
    technologies = querySnapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Technology, "id">),
      id: doc.id,
    }));
  } catch (error) {
    console.error("Error fetching technologies:", error);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Technologies
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Daftar tag teknologi yang dipakai di halaman project.
          </p>
        </div>
        <Link
          href="/admin/technologies/new"
          className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors w-full sm:w-auto"
        >
          <FiPlus className="w-4 h-4" />
          Add Technology
        </Link>
      </div>

      <TechnologiesGrid technologies={technologies} />
    </div>
  );
}
