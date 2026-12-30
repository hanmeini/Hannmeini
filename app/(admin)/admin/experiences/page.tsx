import Link from "next/link";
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

      <ExperiencesTable experiences={experiences} />
    </div>
  );
}
