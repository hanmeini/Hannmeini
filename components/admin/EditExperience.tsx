"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import { classifyExperience } from "@/lib/cvData";
import type { Experience, ExperienceType } from "@/types";

const inputClass =
  "mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-500";
const labelClass = "block text-sm font-medium text-gray-700";

export default function EditExperienceForm({
  experience,
}: {
  experience: Experience;
}) {
  const [title, setTitle] = useState(experience.title || "");
  const [categories, setCategories] = useState(experience.categories || "");
  const [type, setType] = useState<ExperienceType>(() =>
    classifyExperience(experience)
  );
  const [description, setDescription] = useState(experience.description || "");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const expRef = doc(db, "experiences", experience.id.toString());
      await updateDoc(expRef, {
        title,
        categories,
        type,
        description,
      });

      setMessage("Experience updated successfully!");
      router.push("/admin/experiences");
      router.refresh();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      setMessage("Error updating experience: " + errMsg);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <Link
        href="/admin/experiences"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back to Experiences
      </Link>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 bg-white border border-gray-200 p-5 sm:p-8 rounded-2xl"
      >
        <div>
          <label htmlFor="type" className={labelClass}>
            Experience Type
          </label>
          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value as ExperienceType)}
            className={inputClass}
          >
            <option value="work">Work Experience (Kerja / Magang)</option>
            <option value="competition">
              Competition &amp; Achievement (Lomba / Prestasi)
            </option>
            <option value="academic">Academic Project (PJBL / Kuliah)</option>
          </select>
        </div>

        <div>
          <label htmlFor="title" className={labelClass}>
            Role / Title
          </label>
          <input
            id="title"
            type="text"
            placeholder="e.g., Fullstack Developer – CV. Synergy Mondo Technologies"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="categories" className={labelClass}>
            Company / Organization / Period
          </label>
          <input
            id="categories"
            type="text"
            placeholder="e.g., Work Experience · Jun 2026 – Present"
            value={categories}
            onChange={(e) => setCategories(e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Description
          </label>
          <textarea
            id="description"
            placeholder="Tulis poin kontribusi dan pencapaian (pisahkan dengan Enter)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
            rows={6}
          />
        </div>

        {message && (
          <p
            className={`text-sm px-4 py-2.5 rounded-xl ${
              message.startsWith("Error")
                ? "bg-red-50 text-red-700 border border-red-200"
                : "bg-green-50 text-green-700 border border-green-200"
            }`}
          >
            {message}
          </p>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
