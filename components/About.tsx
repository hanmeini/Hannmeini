"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { FiGithub, FiInstagram, FiArrowRight } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import Link from "next/link";
import { cvProfile } from "@/lib/cvData";

function ShimmerBorderButton({
  children,
  primary = true,
}: {
  children: ReactNode;
  primary?: boolean;
}) {
  const primaryClasses = "bg-gray-900 text-white";
  const secondaryClasses = "bg-white text-gray-800 border border-gray-300";

  return (
    <Link
      href="/about"
      className={`
      relative inline-flex items-center justify-center
      text-sm md:text-md font-semibold py-3 px-8 rounded-lg
      w-max sm:w-auto
      overflow-hidden
      group
      transition-transform duration-200 ease-in-out active:scale-95
      ${primary ? primaryClasses : secondaryClasses}
    `}
    >
      <span className="absolute -inset-1 z-0 transition-opacity duration-300 opacity-0 group-hover:opacity-100">
        <span className="absolute inset-0 animate-border-spin rounded-xl bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
      </span>

      <span
        className={`absolute inset-[1.5px] z-10 rounded-[7px] ${
          primary ? "bg-gray-900" : "bg-white"
        } transition-colors duration-300 ${
          primary ? "group-hover:bg-gray-800" : "group-hover:bg-gray-50"
        }`}
      />

      <span className="relative z-20 flex items-center justify-center gap-2">
        {children}
      </span>
    </Link>
  );
}

export default function About() {
  return (
    <section id="about" className="py-20 lg:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold font-asgard text-gray-800">
            About
          </h2>
          <hr className="mt-4 text-gray-300 w-full" />
        </motion.div>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
          <motion.div
            className="md:col-span-2"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-base md:text-xl text-gray-600 leading-relaxed">
              I&apos;m <strong>{cvProfile.fullName}</strong>, an Informatics
              Engineering (Teknik Informatika) student at{" "}
              <strong>Universitas Negeri Semarang (UNNES)</strong> and a
              Fullstack Developer at{" "}
              <strong>CV. Synergy Mondo Technologies</strong>.
            </p>
            <p className="mt-4 text-base md:text-xl text-gray-600 leading-relaxed">
              An alumnus of SMKN 8 Semarang (PPLG) and former Frontend Developer
              Intern at PT. Cipta Anya Nugraha (Can Creative), I specialize in
              building enterprise web ERPs, modern React/Next.js/Nuxt.js apps,
              and AI-integrated digital products.
            </p>
            <div className="mt-8 flex items-center gap-6 flex-wrap">
              <ShimmerBorderButton primary={true}>
                <span>About Me</span>
                <FiArrowRight />
              </ShimmerBorderButton>
              <div className="flex items-center gap-6 text-gray-500">
                <Link
                  href={cvProfile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="text-gray-800 hover:text-blue-600 transition-colors"
                >
                  <FiGithub size={28} />
                </Link>
                <Link
                  href={cvProfile.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="text-gray-800 hover:text-pink-500 transition-colors"
                >
                  <FiInstagram size={28} />
                </Link>
                <a
                  href={`https://wa.me/${cvProfile.whatsapp}?text=Halo%20Raihan,%20saya%20melihat%20portofolio%20Anda%20dan%20tertarik%20untuk%20berdiskusi%20lebih%20lanjut.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="text-gray-800 hover:text-green-600 transition-colors"
                >
                  <FaWhatsapp size={28} />
                </a>
              </div>
            </div>
          </motion.div>
          <motion.div
            className="flex justify-center md:justify-end"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.7 }}
          >
            <div className="relative w-64 h-64 md:w-80 md:h-80">
              <Image
                src="/logos/poto1.jpg"
                alt={cvProfile.fullName}
                fill
                sizes="(max-width: 768px) 256px, 320px"
                className="rounded-full object-cover shadow-lg"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
