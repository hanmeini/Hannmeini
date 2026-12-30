"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { FiArchive } from "react-icons/fi";

export default function ArchiveProjectButton({
  projectId,
  isArchived,
}: {
  projectId: string;
  isArchived: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleToggleArchive = async () => {
    const actionText = isArchived ? "unarchive" : "archive";
    if (window.confirm(`Are you sure you want to ${actionText} this project?`)) {
      setLoading(true);
      try {
        await updateDoc(doc(db, "projects", projectId.toString()), {
          is_archived: !isArchived,
        });
        router.refresh();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown error";
        alert(`Error: ${message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggleArchive}
      disabled={loading}
      className={`min-h-[36px] min-w-[36px] p-2 rounded-lg transition-colors inline-flex items-center justify-center cursor-pointer disabled:opacity-50 ${
        isArchived
          ? "text-green-700 bg-green-50 hover:bg-green-100"
          : "text-amber-700 bg-amber-50 hover:bg-amber-100"
      }`}
      title={isArchived ? "Unarchive Project" : "Archive Project"}
      aria-label={isArchived ? "Unarchive Project" : "Archive Project"}
    >
      <FiArchive className="w-4 h-4" />
    </button>
  );
}
