"use client";

import { useEffect, useState } from "react";
// import { supabase } from '@/lib/supabaseClient';
import SingleProject from "@/components/AllSingleProject";
import ProjectListSkeleton from "@/components/SkeletonProjects";

export default function AllProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        // Dynamic import to avoid SSR issues if any, though likely fine with standard import
        // using the lib/firebase we created
        const { db } = await import("@/lib/firebase");
        const { collection, getDocs, query, orderBy } = await import(
          "firebase/firestore"
        );

        const q = query(
          collection(db, "projects"),
          orderBy("project_date", "desc")
        );
        const querySnapshot = await getDocs(q);

        // Fetch all technologies to map technology_ids to names
        const techSnapshot = await getDocs(collection(db, "technologies"));
        const techMap = {};
        techSnapshot.forEach((doc) => {
          techMap[doc.id] = doc.data().name;
        });

        const projectsData = querySnapshot.docs
          .map((doc) => {
            const data = doc.data();
            const resolvedTechs = data.technology_ids
              ? data.technology_ids.map((id) => techMap[id]).filter(Boolean)
              : (data.technologies || []);
            return {
              ...data,
              technologies: resolvedTechs,
              id: doc.id,
            };
          })
          .filter((project) => project.is_archived !== true);

        setProjects(projectsData);
      } catch (error) {
        console.error("Gagal memuat proyek:", error.message);
      }
      setLoading(false);
    };

    fetchProjects();
  }, []);

  return (
    <div className="bg-white">
      <main className="max-w-7xl mx-auto px-4 py-24 sm:py-32">
        {/* Header */}
        <div className="text-center mb-16">
          <h1
            className="text-4xl md:text-5xl font-bold text-gray-900"
            style={{ fontFamily: "asgard" }}
          >
            Let's See My Project
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            These are some of the projects I've made
          </p>
        </div>

        {/* Daftar Proyek */}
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
