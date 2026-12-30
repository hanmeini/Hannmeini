"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/types";

const BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iOSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTYiIGhlaWdodD0iOSIgZmlsbD0iI2U1ZTdlYiIvPjwvc3ZnPg==";

export default function ProjectCard({ project }: { project: Project }) {
  const imageSrc = project.imageUrl || project.image_url;

  return (
    <Link href={`/projects/${project.id}`}>
      <div
        className={`block rounded-xl overflow-hidden relative bg-gray-100 ${
          project.bgColor || ""
        }`}
      >
        <div className="relative group w-full h-64 md:h-[550px] overflow-hidden">
          {imageSrc && (
            <Image
              src={imageSrc}
              alt={`Mockup of ${project.title}`}
              blurDataURL={BLUR_DATA_URL}
              placeholder="blur"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
            />
          )}

          <div className="absolute bottom-0 left-0 w-full h-2/3 bg-gradient-to-t from-black/70 to-transparent z-10" />

          <div className="absolute bottom-4 p-4 md:p-5 left-4 right-4 z-20">
            <h3 className="text-xl md:text-5xl font-medium font-asgard text-white">
              {project.title}
            </h3>
            <p className="text-sm md:text-2xl font-medium text-gray-300">
              {project.category}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
