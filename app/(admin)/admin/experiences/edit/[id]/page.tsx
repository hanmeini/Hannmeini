import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/authServer";
import EditExperienceForm from "@/components/admin/EditExperience";
import type { Experience } from "@/types";

export const dynamic = "force-dynamic";

async function getExperience(id: string): Promise<Experience | null> {
  try {
    const docRef = doc(db, "experiences", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...(docSnap.data() as Omit<Experience, "id">), id: docSnap.id };
  } catch (error) {
    console.error("Error fetching experience:", error);
    return null;
  }
}

export default async function EditExperiencePage(props: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminSession();
  const params = await props.params;
  const experience = await getExperience(params.id);

  if (!experience) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Experience</h1>
      <EditExperienceForm experience={experience} />
    </div>
  );
}
