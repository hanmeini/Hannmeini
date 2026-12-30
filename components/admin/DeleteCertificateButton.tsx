"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { FiTrash2 } from "react-icons/fi";

export default function DeleteCertificateButton({
  certificateId,
}: {
  certificateId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this certificate?")) {
      setLoading(true);
      try {
        await deleteDoc(doc(db, "certificates", certificateId.toString()));
        router.refresh();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown error";
        alert("Error deleting certificate: " + message);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      aria-label="Delete certificate"
      className="min-h-[36px] min-w-[36px] p-2 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 transition-colors inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
    >
      <FiTrash2 className="w-4 h-4" />
    </button>
  );
}
