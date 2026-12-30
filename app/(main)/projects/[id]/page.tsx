import type { ComponentType } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  FiGithub,
  FiExternalLink,
  FiClipboard,
  FiLayers,
} from "react-icons/fi";
import type { Project } from "@/types";

async function getProject(id: string): Promise<Project | null> {
  try {
    const docRef = doc(db, "projects", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data() as Omit<Project, "id">;

    const techSnapshot = await getDocs(collection(db, "technologies"));
    const techMap: Record<string, string> = {};
    techSnapshot.forEach((techDoc) => {
      const name = techDoc.data().name as string | undefined;
      if (name) techMap[techDoc.id] = name;
    });

    const resolvedTechs = data.technology_ids
      ? data.technology_ids
          .map((techId) => techMap[techId])
          .filter((name): name is string => Boolean(name))
      : data.technologies || [];

    return {
      id: docSnap.id,
      ...data,
      technologies: resolvedTechs,
    };
  } catch (error) {
    console.error("Error fetching project:", error);
    return null;
  }
}

interface InfoBoxProps {
  icon: ComponentType<{ className?: string }>;
  title: string;
  value?: string;
  isLink?: boolean;
}

function InfoBox({ icon: Icon, title, value, isLink = false }: InfoBoxProps) {
  const displayValue = value ? String(value) : "";

  return (
    <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
      <div className="flex items-start gap-4">
        <Icon className="w-6 h-6 text-gray-500 mt-1 flex-shrink-0" />
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-500">{title}</h3>
          {!displayValue ? (
            <p className="text-lg font-medium text-gray-400">Not available</p>
          ) : isLink ? (
            <a
              href={displayValue}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-semibold text-blue-600 hover:underline break-all"
            >
              {displayValue.replace(/^https?:\/\//, "")}
            </a>
          ) : (
            <p className="text-lg font-semibold text-gray-800">
              {displayValue}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default async function ProjectDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const project = await getProject(params.id);

  if (!project) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-24 sm:py-32">
      <main>
        <div className="group grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="w-full h-80 lg:h-[450px] relative rounded-lg overflow-hidden bg-gray-100 transition-all duration-500 ease-in-out group-hover:shadow-xl group-hover:-translate-y-2">
            {project.image_url && (
              <Image
                src={project.image_url}
                alt={`Showcase image for ${project.title}`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover rounded-xl"
                priority
              />
            )}
          </div>

          <div className="flex flex-col justify-center">
            <h1 className="text-4xl md:text-5xl font-medium text-gray-900 inline-block">
              <span className="pb-2 font-asgard bg-gradient-to-r from-black to-black bg-no-repeat bg-bottom bg-[length:0%_3px] group-hover:bg-[length:100%_3px] transition-all duration-500">
                {project.title}
              </span>
            </h1>
            <p className="mt-6 text-lg text-gray-600 leading-relaxed">
              {project.description}
            </p>

            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-8 text-lg font-semibold text-blue-600 hover:text-blue-800 w-fit"
              >
                <span className="pb-1 bg-gradient-to-r from-blue-500 to-blue-500 bg-no-repeat bg-bottom bg-[length:0%_2px] group-hover:bg-[length:100%_2px] transition-all duration-500">
                  View Project
                </span>
                <FiExternalLink className="transition-transform duration-500 group-hover:translate-x-1" />
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-16 lg:mt-24">
          <InfoBox
            icon={FiClipboard}
            title="Type Project"
            value={project.category}
          />
          <InfoBox
            icon={FiGithub}
            title="Source"
            value={project.github_url}
            isLink={true}
          />
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <div className="flex items-start gap-4">
              <FiLayers className="w-6 h-6 text-gray-500 mt-1 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-gray-500">Stack</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  {project.technologies && project.technologies.length > 0 ? (
                    project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="bg-gray-200 text-gray-800 text-sm font-medium px-3 py-1 rounded-full"
                      >
                        {tech}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-400">Not specified</span>
                  )}
                </div>
              </div>
            </div>
          </div>
          <InfoBox
            icon={FiExternalLink}
            title="Link"
            value={project.live_url}
            isLink={true}
          />
        </div>
      </main>
    </div>
  );
}
