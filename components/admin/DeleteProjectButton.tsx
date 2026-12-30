"use client";

import { db } from "@/lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { FiTrash2 } from "react-icons/fi";

export default function DeleteProjectButton({
  projectId,
}: {
  projectId: string;
}) {
  const router = useRouter();

  const handleDelete = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete this project? This action cannot be undone."
      )
    ) {
      try {
        await deleteDoc(doc(db, "projects", projectId.toString()));
        alert("Project deleted successfully.");
        router.refresh();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown error";
        alert("Error deleting project: " + message);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      aria-label="Delete project"
      className="text-red-500 hover:underline cursor-pointer"
    >
      <FiTrash2 />
    </button>
  );
}
