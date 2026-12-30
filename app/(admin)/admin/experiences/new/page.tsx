"use client";

import { useState, type FormEvent } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import type { ExperienceType } from "@/types";

export default function NewExperiencePage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState<ExperienceType>("work");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await addDoc(collection(db, "experiences"), {
        title,
        categories: category,
        type,
        description,
        created_at: new Date().toISOString(),
      });

      setMessage("Experience added successfully!");
      router.push("/admin/experiences");
      router.refresh();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      setMessage("Error adding experience: " + errMsg);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Add New Experience</h1>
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
            Title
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
            htmlFor="category"
            className="block text-sm font-medium text-gray-700"
          >
            Company / Organization / Period
          </label>
          <input
            id="category"
            type="text"
            placeholder="e.g., Work Experience · Jun 2026 – Present"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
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
            placeholder="Describe the experience..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full p-3 border rounded-md"
            rows={5}
          />
        </div>

        <div className="flex items-center gap-4 pt-4 border-t">
          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 text-white px-8 py-3 rounded-md disabled:bg-gray-400 hover:bg-green-700 transition-colors cursor-pointer"
          >
            {loading ? "Saving..." : "Add Experience"}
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
    </div>
  );
}
