"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";

export default function NewTechnologyPage() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addDoc(collection(db, "technologies"), {
        name,
        created_at: new Date().toISOString(),
      });
      router.push("/admin/technologies");
      router.refresh();
    } catch (error) {
      console.error("Error adding technology:", error);
      alert("Failed to add technology");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg space-y-5">
      <Link
        href="/admin/technologies"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back to Technologies
      </Link>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
        Add New Technology
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 p-5 sm:p-8 rounded-2xl space-y-5"
      >
        <div>
          <label
            htmlFor="tech-name"
            className="block text-sm font-medium text-gray-700"
          >
            Technology Name
          </label>
          <input
            id="tech-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-500"
            placeholder="e.g. TypeScript"
            required
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold text-white bg-gray-900 rounded-xl hover:bg-gray-800 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Saving..." : "Save Technology"}
          </button>
        </div>
      </form>
    </div>
  );
}
