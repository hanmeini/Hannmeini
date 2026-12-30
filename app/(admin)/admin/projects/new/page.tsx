"use client";

import { useState, useEffect, type FormEvent } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import type { Technology } from "@/types";

export default function NewProjectPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [githubUrl, setGithubUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [projectDate, setProjectDate] = useState("");
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [isArchived, setIsArchived] = useState(false);

  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchTechnologies = async () => {
      try {
        const snapshot = await getDocs(collection(db, "technologies"));
        const techs: Technology[] = snapshot.docs.map((doc) => ({
          ...(doc.data() as Omit<Technology, "id">),
          id: doc.id,
        }));
        setTechnologies(techs);
      } catch (error) {
        console.error("Fetch tech error:", error);
      }
    };

    fetchTechnologies();
  }, []);

  const handleTechChange = (techId: string) => {
    setSelectedTech((prev) =>
      prev.includes(techId)
        ? prev.filter((id) => id !== techId)
        : [...prev, techId]
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!imageFile) {
      setMessage("Please select an image file.");
      return;
    }

    setLoadingSubmit(true);
    setMessage("");

    try {
      const { uploadToCloudinary } = await import("@/lib/cloudinary");
      const publicUrl = await uploadToCloudinary(imageFile);

      if (!publicUrl) {
        throw new Error("Could not retrieve public URL from Cloudinary");
      }

      await addDoc(collection(db, "projects"), {
        title,
        description,
        category,
        image_url: publicUrl,
        github_url: githubUrl,
        live_url: liveUrl,
        project_date: projectDate,
        technology_ids: selectedTech,
        is_archived: isArchived,
        created_at: new Date().toISOString(),
      });

      setMessage("Project added successfully!");
      router.push("/admin/projects");
      router.refresh();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      setMessage(`Error: ${errMsg}`);
      console.error("Submission Error:", error);
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <h1 className="text-3xl font-bold mb-6">Add New Project</h1>
      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-white p-8 rounded-lg shadow-md"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input
            type="text"
            placeholder="Project Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 border rounded-md"
            required
          />
          <input
            type="text"
            placeholder="Category (e.g., Web Application)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full p-3 border rounded-md"
          />
        </div>

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3 border rounded-md"
          rows={4}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Project Image
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input
            type="url"
            placeholder="GitHub URL"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            className="w-full p-3 border rounded-md"
          />
          <input
            type="url"
            placeholder="Live URL / Demo"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            className="w-full p-3 border rounded-md"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Project Date
          </label>
          <input
            type="date"
            value={projectDate}
            onChange={(e) => setProjectDate(e.target.value)}
            className="w-full p-3 border rounded-md"
            required
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            id="isArchived"
            type="checkbox"
            checked={isArchived}
            onChange={(e) => setIsArchived(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label
            htmlFor="isArchived"
            className="text-sm font-medium text-gray-700 cursor-pointer"
          >
            Archive this project (do not show in UI)
          </label>
        </div>

        <div className="border p-4 rounded-md">
          <h3 className="font-semibold mb-2">Technologies Used</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {technologies.map((tech) => (
              <label
                key={tech.id}
                className="flex items-center gap-2 text-sm cursor-pointer"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  checked={selectedTech.includes(tech.id)}
                  onChange={() => handleTechChange(tech.id)}
                />
                {tech.name}
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={loadingSubmit}
            className="bg-green-600 text-white px-8 py-3 rounded-md disabled:bg-gray-400 hover:bg-green-700 transition-colors cursor-pointer"
          >
            {loadingSubmit ? "Submitting..." : "Add Project"}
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
