import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/authServer";
import EditProjectForm from "@/components/admin/EditProjects";
import type { Project } from "@/types";

export const dynamic = "force-dynamic";

async function getProjectData(id: string): Promise<Project | null> {
  try {
    const docRef = doc(db, "projects", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...(docSnap.data() as Omit<Project, "id">), id: docSnap.id };
  } catch (error) {
    console.error("Error fetching project:", error);
    return null;
  }
}

export default async function EditProjectPage(props: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminSession();
  const params = await props.params;
  const project = await getProjectData(params.id);

  if (!project) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Project: {project.title}</h1>
      <EditProjectForm project={project} />
    </div>
  );
}
