"use client";

import { useEffect, useState } from "react";
import SingleProject from "@/components/AllSingleProject";
import ProjectListSkeleton from "@/components/SkeletonProjects";
import type { Project } from "@/types";

export default function AllProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        const { db } = await import("@/lib/firebase");
        const { collection, getDocs, query, orderBy } = await import(
          "firebase/firestore"
        );

        const q = query(
          collection(db, "projects"),
          orderBy("project_date", "desc")
        );
        const querySnapshot = await getDocs(q);

        const techSnapshot = await getDocs(collection(db, "technologies"));
        const techMap: Record<string, string> = {};
        techSnapshot.forEach((doc) => {
          const name = doc.data().name as string | undefined;
          if (name) techMap[doc.id] = name;
        });

        const projectsData: Project[] = querySnapshot.docs
          .map((doc) => {
            const data = doc.data() as Omit<Project, "id">;
            const resolvedTechs = data.technology_ids
              ? data.technology_ids
                  .map((id) => techMap[id])
                  .filter((name): name is string => Boolean(name))
              : data.technologies || [];
            return {
              ...data,
              technologies: resolvedTechs,
              id: doc.id,
            };
          })
          .filter((project) => project.is_archived !== true);

        setProjects(projectsData);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown error";
        console.error("Gagal memuat proyek:", message);
      }
      setLoading(false);
    };

    fetchProjects();
  }, []);

  return (
    <div className="bg-white">
      <main className="max-w-7xl mx-auto px-4 py-24 sm:py-32">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold font-asgard text-gray-900">
            Let&apos;s See My Project
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            These are some of the projects I&apos;ve made
          </p>
        </div>

        {loading ? (
          <ProjectListSkeleton count={3} />
        ) : (
          <div className="space-y-24">
            {projects.length === 0 ? (
              <div className="text-center text-red-500">
                Belum ada proyek ditemukan.
              </div>
            ) : (
              projects.map((project, index) => (
                <SingleProject
                  key={project.id}
                  project={project}
                  index={index}
                />
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
