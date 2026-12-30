"use client";

import { useState, type FormEvent } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { classifyExperience } from "@/lib/cvData";
import type { Experience, ExperienceType } from "@/types";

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
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-white p-8 rounded-lg shadow-md"
    >
      <div>
        <label
          htmlFor="type"
          className="block text-sm font-medium text-gray-700"
        >
          Experience Type
        </label>
        <select
          id="type"
          value={type}
          onChange={(e) => setType(e.target.value as ExperienceType)}
          className="mt-1 w-full p-3 border rounded-md bg-white"
        >
          <option value="work">Work Experience (Kerja / Magang)</option>
          <option value="competition">
            Competition &amp; Achievement (Lomba / Prestasi)
          </option>
          <option value="academic">Academic Project (PJBL / Kuliah)</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700"
        >
          Role / Title
        </label>
        <input
          id="title"
          type="text"
          placeholder="e.g., Fullstack Developer – CV. Synergy Mondo Technologies"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full p-3 border rounded-md"
          required
        />
      </div>

      <div>
        <label
          htmlFor="categories"
          className="block text-sm font-medium text-gray-700"
        >
          Company / Organization / Period
        </label>
        <input
          id="categories"
          type="text"
          placeholder="e.g., Work Experience · Jun 2026 – Present"
          value={categories}
          onChange={(e) => setCategories(e.target.value)}
          className="mt-1 w-full p-3 border rounded-md"
          required
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700"
        >
          Description
        </label>
        <textarea
          id="description"
          placeholder="Describe your roles and achievements..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 w-full p-3 border rounded-md"
          rows={6}
        />
      </div>

      <div className="flex items-center gap-4 pt-4 border-t">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-8 py-3 rounded-md disabled:bg-gray-400 hover:bg-blue-700 transition-colors cursor-pointer"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="bg-gray-200 text-gray-800 px-8 py-3 rounded-md hover:bg-gray-300 transition-colors cursor-pointer"
        >
          Cancel
        </button>
        {message && (
          <p
            className={`text-sm ${
              message.startsWith("Error") ? "text-red-600" : "text-green-600"
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
