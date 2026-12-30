"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { FiTrash2 } from "react-icons/fi";

export default function DeleteTechnologyButton({ techId }: { techId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this technology?")) return;

    setLoading(true);
    try {
      await deleteDoc(doc(db, "technologies", techId));
      router.refresh();
    } catch (error) {
      console.error("Error deleting technology:", error);
      alert("Failed to delete technology.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      aria-label="Delete technology"
      className="min-h-[36px] min-w-[36px] p-2 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 transition-colors inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
    >
      <FiTrash2 className="w-3.5 h-3.5" />
    </button>
  );
}
