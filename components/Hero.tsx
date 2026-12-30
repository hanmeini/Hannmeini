"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { FiArrowRight, FiDownloadCloud } from "react-icons/fi";
import Link from "next/link";
import Image from "next/image";
import { cvProfile } from "@/lib/cvData";

function ShimmerBorderSpan({
  children,
  primary = true,
}: {
  children: ReactNode;
  primary?: boolean;
}) {
  const primaryClasses = "bg-gray-900 text-white";
  const secondaryClasses = "bg-white text-gray-800 border border-gray-300";

  return (
    <span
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
    </span>
  );
}

export default function Hero() {
  return (
    <section
      id="home"
      className="min-h-screen w-full flex flex-col justify-center items-center text-center px-4 pt-24 pb-12"
    >
      <Image
        src="/logos/image.png"
        width={40}
        height={40}
        alt="Hanmeini logo"
        className="my-4"
        priority
      />
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 border border-gray-400 rounded-full flex flex-row font-medium items-center justify-center gap-2 px-4 py-2 text-xs text-gray-800"
      >
        <div className="w-[6px] h-[6px] bg-green-500 animate-pulse rounded-full" />
        Available for work
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="text-3xl md:text-4xl lg:text-6xl font-bold font-asgard text-gray-900 leading-tight"
      >
        Hey there, <br />
        I am Ahmad Raihan, <br />
        a Fullstack Developer &amp; Informatics Student.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
        className="mt-6 text-base md:text-lg font-manrope max-w-3xl text-gray-700"
      >
        Building enterprise web apps and AI-powered digital solutions with clean
        architecture, modern stacks, and thoughtful UX. Currently studying
        Informatics Engineering at UNNES and developing ERP systems at CV.
        Synergy Mondo Technologies.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.6 }}
        className="flex flex-row flex-wrap justify-center items-center gap-4 mt-10"
      >
        <Link href="#contact">
          <ShimmerBorderSpan primary={true}>
            <span>Let&apos;s Work Together</span>
            <FiArrowRight />
          </ShimmerBorderSpan>
        </Link>

        <a href={cvProfile.cvPath} download={cvProfile.cvDownloadName}>
          <ShimmerBorderSpan primary={false}>
            <span>My CV</span>
            <FiDownloadCloud />
          </ShimmerBorderSpan>
        </a>
      </motion.div>
    </section>
  );
}
