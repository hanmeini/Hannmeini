"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";
import { FiLayout, FiServer, FiSmartphone } from "react-icons/fi";

type ServiceColor = "blue" | "red" | "purple";

interface ServiceItem {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  color: ServiceColor;
}

const services: ServiceItem[] = [
  {
    icon: FiLayout,
    title: "Front End Web",
    description:
      "I build responsive, accessible, and SEO-friendly web interfaces matching UI/UX specifications using React.js, Next.js, Nuxt.js, and Tailwind CSS with smooth micro-interactions.",
    color: "blue",
  },
  {
    icon: FiServer,
    title: "Backend & ERP Dev",
    description:
      "I develop reliable backend architectures, REST APIs, and enterprise ERP systems using PHP (Native & Laravel), Node.js, MySQL, Supabase, and Firebase with clean schemas and solid security.",
    color: "red",
  },
  {
    icon: FiSmartphone,
    title: "Mobile & AI Apps",
    description:
      "I build cross-platform mobile apps with React Native and integrate practical AI/Computer Vision workflows such as Gemini API and real-time object validation.",
    color: "purple",
  },
];

const colorClasses: Record<ServiceColor, { bg: string; text: string }> = {
  blue: {
    bg: "bg-gradient-to-br from-blue-100 to-cyan-200",
    text: "text-blue-600",
  },
  red: {
    bg: "bg-gradient-to-br from-red-100 to-orange-200",
    text: "text-red-600",
  },
  purple: {
    bg: "bg-gradient-to-br from-purple-100 to-violet-200",
    text: "text-purple-600",
  },
};

function ServiceCard({
  icon: Icon,
  title,
  description,
  color,
  index,
}: ServiceItem & { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="bg-gray-100 p-8 border border-gray-200 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 ease-in-out"
    >
      <div className="relative inline-flex items-center justify-center w-16 h-16 mb-6">
        <div
          className={`absolute inset-0 rounded-full filter blur-md opacity-70 ${colorClasses[color].bg}`}
        />
        <Icon className={`relative z-10 w-8 h-8 ${colorClasses[color].text}`} />
      </div>

      <h3 className="text-xl font-bold text-gray-800 mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </motion.div>
  );
}

export default function Services() {
  return (
    <section id="services" className="py-10 lg:py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-left mx-auto mb-16">
          <h2 className="text-xl md:text-3xl font-bold font-asgard">
            What I Can Do
          </h2>
          <hr className="mt-4 text-gray-300 w-full" />
          <p className="mt-4 text-lg text-gray-600 max-w-3xl">
            I build full-stack web, ERP, and mobile applications focused on
            maintainable architecture, fast performance, and intuitive user
            experiences.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <ServiceCard key={service.title} {...service} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
