"use client";
import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { FiArchive } from "react-icons/fi";

export default function ArchiveProjectButton({ projectId, isArchived }) {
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
        alert(`Project successfully ${isArchived ? "unarchived" : "archived"}.`);
        router.refresh();
      } catch (error) {
        alert(`Error: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <button
      onClick={handleToggleArchive}
      disabled={loading}
      className={`p-2 rounded-full transition-colors flex items-center justify-center ${
        isArchived
          ? "text-green-600 hover:bg-green-100 hover:text-green-800"
          : "text-amber-600 hover:bg-amber-100 hover:text-amber-800"
      }`}
      title={isArchived ? "Unarchive Project" : "Archive Project"}
    >
      <FiArchive className="w-5 h-5" />
    </button>
  );
}
