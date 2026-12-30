import Link from "next/link";
import { FiPlus } from "react-icons/fi";
import { requireAdminSession } from "@/lib/authServer";
import SyncCvExperiencesButton from "@/components/admin/SyncCvExperiencesButton";
import ExperiencesTable from "@/components/admin/ExperiencesTable";
import type { Experience } from "@/types";

export const dynamic = "force-dynamic";

export default async function ListExperiencesPage() {
  await requireAdminSession();

  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, orderBy } = await import(
    "firebase/firestore"
  );

  let experiences: Experience[] = [];
  try {
    const q = query(
      collection(db, "experiences"),
      orderBy("created_at", "desc")
    );
    const querySnapshot = await getDocs(q);
    experiences = querySnapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Experience, "id">),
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
            Experiences
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Atur pengalaman kerja, lomba/prestasi, dan proyek akademik.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <SyncCvExperiencesButton />
          <Link
            href="/admin/experiences/new"
            className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors"
          >
            <FiPlus className="w-4 h-4" />
            Add Experience
          </Link>
        </div>
      </div>

      <ExperiencesTable experiences={experiences} />
    </div>
  );
}
