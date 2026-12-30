"use client";

import { useState, useEffect, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiUpload } from "react-icons/fi";
import type { Technology } from "@/types";

const inputClass =
  "mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-500";
const labelClass = "block text-sm font-medium text-gray-700";

export default function NewProjectPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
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

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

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
      setMessage("Error: Please select an image file.");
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
    <div className="max-w-3xl space-y-5">
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back to Projects
      </Link>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
        Add New Project
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 bg-white border border-gray-200 p-5 sm:p-8 rounded-2xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="title" className={labelClass}>
              Project Title
            </label>
            <input
              id="title"
              type="text"
              placeholder="e.g., Arsa Marketplace"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="category" className={labelClass}>
              Category
            </label>
            <input
              id="category"
              type="text"
              placeholder="e.g., Web Application"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Description
          </label>
          <textarea
            id="description"
            placeholder="Jelaskan fitur utama, peran, dan dampak project..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
            rows={4}
            required
          />
        </div>

        <div>
          <span className={labelClass}>Project Image</span>
          <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-4">
            {previewUrl && (
              <div className="relative w-full sm:w-40 h-28 rounded-xl overflow-hidden border border-gray-200 bg-gray-100 flex-shrink-0">
                <Image
                  src={previewUrl}
                  alt="Preview"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            )}
            <label className="flex-1 flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-colors">
              <FiUpload className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                {imageFile ? imageFile.name : "Upload gambar project"}
              </span>
              <span className="text-xs text-gray-400">PNG, JPG, atau WebP</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="githubUrl" className={labelClass}>
              GitHub URL
            </label>
            <input
              id="githubUrl"
              type="url"
              placeholder="https://github.com/..."
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="liveUrl" className={labelClass}>
              Live URL / Demo
            </label>
            <input
              id="liveUrl"
              type="url"
              placeholder="https://..."
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="projectDate" className={labelClass}>
              Project Date
            </label>
            <input
              id="projectDate"
              type="date"
              value={projectDate}
              onChange={(e) => setProjectDate(e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <label className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 bg-gray-50 text-sm font-medium text-gray-700 cursor-pointer">
            <input
              id="isArchived"
              type="checkbox"
              checked={isArchived}
              onChange={(e) => setIsArchived(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
            />
            Archive (sembunyikan di web)
          </label>
        </div>

        <div>
          <span className={labelClass}>Technologies Used</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {technologies.map((tech) => {
              const checked = selectedTech.includes(tech.id);
              return (
                <label
                  key={tech.id}
                  className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border cursor-pointer transition-colors ${
                    checked
                      ? "bg-gray-900 text-white border-gray-900"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() => handleTechChange(tech.id)}
                  />
                  {tech.name}
                </label>
              );
            })}
          </div>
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
            disabled={loadingSubmit}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loadingSubmit ? "Uploading..." : "Add Project"}
          </button>
        </div>
      </form>
    </div>
  );
}
