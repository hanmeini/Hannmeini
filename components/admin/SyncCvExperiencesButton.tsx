"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, addDoc, updateDoc, doc } from "firebase/firestore";
import { FiRefreshCw } from "react-icons/fi";
import { db } from "@/lib/firebase";
import { cvExperiences } from "@/lib/cvData";
import type { Experience } from "@/types";

export default function SyncCvExperiencesButton() {
  const [syncing, setSyncing] = useState(false);
  const router = useRouter();

  const handleSync = async () => {
    setSyncing(true);
    try {
      const snapshot = await getDocs(collection(db, "experiences"));
      const existingDocs: Experience[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Experience, "id">),
      }));

      let created = 0;
      let updated = 0;

      for (const cvExp of cvExperiences) {
        const match = existingDocs.find((e) =>
          (e.title || "").toLowerCase().includes(cvExp.matchKey)
        );

        const payload = {
          title: cvExp.title,
          categories: cvExp.categories,
          description: cvExp.description,
          created_at: cvExp.created_at,
          type: "work" as const,
        };

        if (match) {
          await updateDoc(doc(db, "experiences", match.id), payload);
          updated++;
        } else {
          await addDoc(collection(db, "experiences"), payload);
          created++;
        }
      }

      alert(
        `Sync CV selesai! ${created} pengalaman baru ditambahkan, ${updated} diperbarui.`
      );
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("Error syncing CV experiences:", error);
      alert("Gagal sync CV ke Firestore: " + message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSync}
      disabled={syncing}
      className="inline-flex items-center justify-center gap-2 border border-gray-300 bg-white text-gray-800 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 disabled:opacity-60 transition-colors cursor-pointer"
    >
      <FiRefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
      <span>{syncing ? "Syncing..." : "Sync CV"}</span>
    </button>
  );
}
