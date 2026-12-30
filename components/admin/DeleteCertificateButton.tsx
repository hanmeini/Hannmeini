"use client";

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

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this certificate?")) {
      try {
        await deleteDoc(doc(db, "certificates", certificateId.toString()));
        alert("Certificate deleted successfully.");
        router.refresh();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown error";
        alert("Error deleting certificate: " + message);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      aria-label="Delete certificate"
      className="text-red-500 hover:text-red-700 transition-colors p-2 rounded-full hover:bg-red-100 cursor-pointer"
    >
      <FiTrash2 />
    </button>
  );
}
