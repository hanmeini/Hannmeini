"use client";

import { useState, useEffect, type FormEvent } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc, collection, getDocs } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Project, Technology } from "@/types";

export default function EditProjectForm({ project }: { project: Project }) {
  const [title, setTitle] = useState(project.title || "");
  const [description, setDescription] = useState(project.description || "");
  const [category, setCategory] = useState(project.category || "");
  const [githubUrl, setGithubUrl] = useState(project.github_url || "");
  const [liveUrl, setLiveUrl] = useState(project.live_url || "");
  const [projectDate, setProjectDate] = useState(project.project_date || "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImageUrl] = useState(project.image_url || "");
  const [isArchived, setIsArchived] = useState(Boolean(project.is_archived));

  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchAndSetTechnologies = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "technologies"));
        const allTech: Technology[] = querySnapshot.docs.map((d) => ({
          ...(d.data() as Omit<Technology, "id">),
          id: d.id,
        }));
        setTechnologies(allTech);

        if (project.technology_ids) {
          setSelectedTech(project.technology_ids);
        } else if (Array.isArray(project.technologies)) {
          const selectedIds = allTech
            .filter((tech) =>
              project.technologies?.some(
                (t) => t === tech.name
              )
            )
            .map((tech) => tech.id);
          setSelectedTech(selectedIds);
        }
      } catch (e) {
        console.error("Error fetching techs:", e);
      }
    };
    fetchAndSetTechnologies();
  }, [project]);

  const handleTechChange = (techId: string) => {
    setSelectedTech((prev) =>
      prev.includes(techId)
        ? prev.filter((id) => id !== techId)
        : [...prev, techId]
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      let imageUrl = currentImageUrl;

      if (imageFile) {
        const { uploadToCloudinary } = await import("@/lib/cloudinary");
        imageUrl = await uploadToCloudinary(imageFile);
      }

      const projectRef = doc(db, "projects", String(project.id));

      await updateDoc(projectRef, {
        title,
        description,
        category,
        github_url: githubUrl,
        live_url: liveUrl,
        project_date: projectDate,
        image_url: imageUrl,
        technology_ids: selectedTech,
        is_archived: isArchived,
      });

      setMessage("Project updated successfully!");
      router.push("/admin/projects");
      router.refresh();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      setMessage("Error updating project: " + errMsg);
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
        <div className="flex items-center gap-4">
          {currentImageUrl && (
            <Image
              src={currentImageUrl}
              alt="Current project image"
              width={100}
              height={56}
              className="rounded-md object-cover border"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Leave empty if you don&apos;t want to change the image.
        </p>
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
          disabled={loading}
          className="bg-blue-600 text-white px-8 py-3 rounded-md disabled:bg-gray-400 hover:bg-blue-700 transition-colors cursor-pointer"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/projects")}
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
