"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiCode,
  FiClock,
  FiAward,
  FiBookOpen,
  FiChevronLeft,
  FiChevronRight,
  FiDownloadCloud,
  FiMapPin,
  FiBriefcase,
} from "react-icons/fi";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import CertificateSkeleton from "@/components/CertificateSkeleton";
import ExperienceSkeleton from "@/components/ExperiencesSkeleton";
import {
  cvProfile,
  educationList,
  skillsGroups,
  mergeExperiences,
  splitExperiences,
  normalizeCertificateTitle,
} from "@/lib/cvData";
import type { Certificate, Experience } from "@/types";

const galleryPhotos = [
  {
    src: "/logos/poto1.jpg",
    alt: "Ahmad Raihan portrait",
    className: "col-span-2 row-span-2",
  },
  {
    src: "/logos/poto7.jpg",
    alt: "Selaras project showcase",
    className: "col-span-2 row-span-1",
  },
  {
    src: "/logos/poto3.jpg",
    alt: "Workspace setup",
    className: "col-span-1 row-span-1",
  },
  {
    src: "/logos/poto4.jpg",
    alt: "Competition moment",
    className: "col-span-1 row-span-1",
  },
  {
    src: "/logos/han1st-place.jpg",
    alt: "BINUS 1st place winner",
    className: "col-span-1 row-span-1",
  },
  {
    src: "/logos/poto6.jpg",
    alt: "Development activity",
    className: "col-span-1 row-span-1",
  },
  {
    src: "/logos/poto2.jpg",
    alt: "Team moment",
    className: "col-span-2 row-span-1",
  },
];

function ExperienceCard({
  exp,
  variant,
}: {
  exp: Experience;
  variant: "work" | "competition" | "academic";
}) {
  const badgeClasses =
    variant === "work"
      ? "bg-blue-50 text-blue-700 border-blue-200"
      : variant === "competition"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-gray-100 text-gray-700 border-gray-200";

  const borderHover =
    variant === "work"
      ? "hover:border-blue-300"
      : variant === "competition"
      ? "hover:border-amber-300"
      : "hover:border-gray-300";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className={`rounded-2xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm ${borderHover} transition-colors`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h3 className="text-xl md:text-2xl font-bold text-gray-900">
            {exp.title}
          </h3>
          {exp.categories && (
            <span
              className={`mt-2 inline-block text-xs md:text-sm font-medium px-3 py-1 rounded-full border ${badgeClasses}`}
            >
              {exp.categories}
            </span>
          )}
        </div>
      </div>
      {exp.description && (
        <div className="mt-5 text-gray-700 text-base md:text-lg leading-relaxed whitespace-pre-line">
          {exp.description}
        </div>
      )}
    </motion.div>
  );
}

export default function AboutPage() {
  const [selectedCert, setSelectedCert] = useState(0);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>(() =>
    mergeExperiences([])
  );
  const [loadingCerts, setLoadingCerts] = useState(true);
  const [loadingExp, setLoadingExp] = useState(true);

  useEffect(() => {
    const fetchCertificates = async () => {
      setLoadingCerts(true);
      try {
        const q = query(
          collection(db, "certificates"),
          orderBy("issue_date", "desc")
        );
        const querySnapshot = await getDocs(q);
        const data: Certificate[] = querySnapshot.docs.map((doc) => {
          const raw = doc.data() as Omit<Certificate, "id">;
          return {
            ...raw,
            title: normalizeCertificateTitle(raw.title),
            id: doc.id,
          };
        });
        setCertificates(data);
      } catch (error) {
        console.error("Could not fetch certificates:", error);
        setCertificates([]);
      }
      setLoadingCerts(false);
    };

    fetchCertificates();
  }, []);

  useEffect(() => {
    const fetchExperiences = async () => {
      setLoadingExp(true);
      try {
        const q = query(
          collection(db, "experiences"),
          orderBy("created_at", "desc")
        );
        const querySnapshot = await getDocs(q);
        const data: Experience[] = querySnapshot.docs.map((doc) => ({
          ...(doc.data() as Omit<Experience, "id">),
          id: doc.id,
        }));
        setExperiences(mergeExperiences(data));
      } catch (error) {
        console.error("Could not fetch experiences:", error);
        setExperiences(mergeExperiences([]));
      }
      setLoadingExp(false);
    };

    fetchExperiences();
  }, []);

  const { workExperiences, competitionExperiences, academicExperiences } =
    useMemo(() => splitExperiences(experiences), [experiences]);

  const handleNext = () => {
    if (certificates.length === 0) return;
    setSelectedCert((prev) => (prev + 1) % certificates.length);
  };

  const handlePrev = () => {
    if (certificates.length === 0) return;
    setSelectedCert(
      (prev) => (prev - 1 + certificates.length) % certificates.length
    );
  };

  return (
    <section
      id="about"
      className="py-20 lg:py-24 bg-white px-4 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-row justify-between items-center gap-4">
            <h2 className="text-3xl md:text-4xl font-bold font-asgard text-gray-800">
              About
            </h2>
            <div className="flex items-center gap-3">
              <a
                href={cvProfile.cvPath}
                download={cvProfile.cvDownloadName}
                className="inline-flex items-center gap-2 border border-gray-300 hover:bg-gray-50 py-3 px-5 rounded-xl text-gray-800 font-medium text-sm transition-colors"
              >
                <FiDownloadCloud className="w-4 h-4" />
                <span className="hidden sm:inline">Download CV</span>
              </a>
              <Link
                href="/"
                className="bg-[#1E1E1E] hover:bg-gray-800 py-3 px-7 rounded-xl text-white font-medium text-sm transition-colors"
              >
                Home
              </Link>
            </div>
          </div>
          <hr className="mt-4 mb-20 text-gray-300 w-full" />
        </motion.div>

        <div className="grid grid-cols-4 grid-rows-3 gap-4 h-[300px] md:h-[700px] max-w-4xl mx-auto">
          {galleryPhotos.map((photo, index) => (
            <motion.div
              key={photo.src}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className={`relative rounded-lg overflow-hidden ${photo.className}`}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover hover:scale-105 transition-transform duration-300"
              />
            </motion.div>
          ))}
        </div>

        <div className="max-w-4xl mx-auto text-center my-20">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8 }}
            className="text-lg md:text-2xl text-gray-600 leading-relaxed"
          >
            I&apos;m <strong>{cvProfile.fullName}</strong>, an Informatics
            Engineering (Teknik Informatika) student at{" "}
            <strong>Universitas Negeri Semarang (UNNES)</strong> and a
            Fullstack Developer at{" "}
            <strong>CV. Synergy Mondo Technologies</strong>. I focus on building
            enterprise web systems, responsive interfaces, and AI-powered
            digital solutions with clean architecture and real-world impact.
          </motion.p>
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-gray-500">
            <FiMapPin className="w-4 h-4" />
            <span>{cvProfile.location}</span>
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="my-20 max-w-2xl mx-auto flex flex-row"
        >
          <div className="flex-1 p-2 md:p-6 text-center">
            <FiCode className="mx-auto w-8 h-8 mb-2 text-gray-800" />
            <p className="text-md md:text-2xl font-bold">12+</p>
            <p className="text-sm text-gray-500">Projects</p>
          </div>
          <div className="flex-1 p-2 md:p-6 text-center">
            <FiAward className="mx-auto w-8 h-8 mb-2 text-gray-800" />
            <p className="text-md md:text-2xl font-bold">5+</p>
            <p className="text-sm text-gray-500">Awards</p>
          </div>
          <div className="flex-1 p-2 md:p-6 text-center">
            <FiClock className="mx-auto w-8 h-8 mb-2 text-gray-800" />
            <p className="text-md md:text-2xl font-bold">3+</p>
            <p className="text-sm text-gray-500">Years</p>
          </div>
          <div className="flex-1 p-2 md:p-6 text-center">
            <FiBookOpen className="mx-auto w-8 h-8 mb-2 text-gray-800" />
            <p className="text-md md:text-2xl font-bold">15+</p>
            <p className="text-sm text-gray-500">Skills &amp; Tools</p>
          </div>
        </motion.div>

        {/* EDUCATION SECTION */}
        <section className="my-24 max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-bold font-asgard text-gray-800">
            Education
          </h2>
          <hr className="mt-4 text-gray-300 w-full mb-12" />
          <div className="space-y-8">
            {educationList.map((edu) => (
              <motion.div
                key={edu.institution}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b border-gray-200 pb-6"
              >
                <div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900">
                    {edu.institution}
                  </h3>
                  <p className="text-base md:text-lg text-gray-600 mt-1">
                    {edu.degree}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">{edu.location}</p>
                </div>
                <span className="text-sm font-semibold text-gray-700 bg-gray-100 px-4 py-1.5 rounded-full w-fit">
                  {edu.period}
                </span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* WORK EXPERIENCE SECTION */}
        <section className="my-24 max-w-6xl">
          <div className="flex items-center gap-3">
            <FiBriefcase className="w-7 h-7 text-blue-600 flex-shrink-0" />
            <h2 className="text-3xl md:text-4xl font-bold font-asgard text-gray-800">
              Work Experience
            </h2>
          </div>
          <p className="text-gray-500 mt-2">
            Pengalaman kerja profesional dan magang industri.
          </p>
          <hr className="mt-4 text-gray-300 w-full mb-10" />
          {loadingExp && workExperiences.length === 0 ? (
            <ExperienceSkeleton count={2} />
          ) : workExperiences.length > 0 ? (
            <div className="space-y-6">
              {workExperiences.map((exp) => (
                <ExperienceCard key={exp.id} exp={exp} variant="work" />
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No work experiences found.
            </div>
          )}
        </section>

        {/* SKILLS SECTION */}
        <section className="my-24 max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-bold font-asgard text-gray-800">
            Skills
          </h2>
          <hr className="mt-4 text-gray-300 w-full mb-12" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {skillsGroups.map((group) => (
              <div
                key={group.category}
                className="bg-gray-50 border border-gray-200 rounded-2xl p-6"
              >
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="bg-white border border-gray-200 text-gray-700 text-sm font-medium px-3 py-1.5 rounded-full"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CERTIFICATES SECTION */}
        <section className="mb-24">
          <h2 className="text-3xl md:text-4xl font-bold font-asgard text-gray-800">
            Certificates &amp; Awards
          </h2>
          <hr className="mt-4 mb-20 md:mb-auto text-gray-300 w-full" />

          {loadingCerts ? (
            <CertificateSkeleton />
          ) : certificates.length > 0 ? (
            <>
              <div className="hidden lg:grid grid-cols-2 gap-12 min-h-[500px]">
                <div className="relative h-full flex justify-center items-center">
                  {certificates.map((cert, index) => (
                    <motion.div
                      key={cert.id}
                      initial={{ opacity: 0, y: 100 }}
                      animate={{
                        x: selectedCert === index ? -150 : 0,
                        scale: selectedCert === index ? 1.1 : 0.9,
                        zIndex:
                          certificates.length - Math.abs(selectedCert - index),
                        opacity: selectedCert === index ? 1 : 0.5,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 100,
                        damping: 20,
                      }}
                      className="absolute w-80 h-56 md:w-96 md:h-64 flex items-center shadow-2xl rounded-lg cursor-pointer bg-gray-100"
                      onClick={() => setSelectedCert(index)}
                    >
                      {cert.image_url && (
                        <Image
                          src={cert.image_url}
                          alt={cert.title || "Certificate Image"}
                          fill
                          sizes="384px"
                          className="object-cover rounded-lg"
                        />
                      )}
                    </motion.div>
                  ))}
                </div>
                <div className="relative flex flex-col justify-center h-full">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedCert}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                      className="w-full"
                    >
                      <h3 className="text-2xl font-bold text-gray-900">
                        {certificates[selectedCert].title}
                      </h3>
                      <p className="mt-4 text-lg text-gray-600 leading-relaxed">
                        {certificates[selectedCert].description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                  <div className="mt-6 flex gap-4">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous certificate"
                      className="bg-gray-100 hover:bg-gray-200 p-3 rounded-full border shadow-sm transition-colors cursor-pointer"
                    >
                      <FiChevronLeft />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next certificate"
                      className="bg-gray-100 hover:bg-gray-200 p-3 rounded-full border shadow-sm transition-colors cursor-pointer"
                    >
                      <FiChevronRight />
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:hidden flex flex-col items-center space-y-8">
                <div className="relative w-full max-w-sm h-56 sm:h-64 shadow-2xl rounded-lg bg-gray-100 overflow-hidden cursor-grab">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedCert}
                      className="relative w-full h-full"
                      initial={{ opacity: 0, x: 100 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ duration: 0.4 }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      onDragEnd={(_e, info) => {
                        if (info.offset.x < -50) handleNext();
                        else if (info.offset.x > 50) handlePrev();
                      }}
                    >
                      {certificates[selectedCert].image_url && (
                        <Image
                          src={certificates[selectedCert].image_url}
                          alt={
                            certificates[selectedCert].title ||
                            "Certificate Image"
                          }
                          fill
                          sizes="(max-width: 640px) 100vw, 384px"
                          className="object-cover rounded-lg"
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="text-center px-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    {certificates[selectedCert].title}
                  </h3>
                  <p className="mt-2 text-gray-600">
                    {certificates[selectedCert].description}
                  </p>
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous certificate"
                    className="bg-gray-100 hover:bg-gray-200 p-3 rounded-full border shadow-sm transition-colors cursor-pointer"
                  >
                    <FiChevronLeft />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next certificate"
                    className="bg-gray-100 hover:bg-gray-200 p-3 rounded-full border shadow-sm transition-colors cursor-pointer"
                  >
                    <FiChevronRight />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center text-gray-500 min-h-[300px] flex items-center justify-center">
              No certificates found.
            </div>
          )}
        </section>

        {/* COMPETITIONS & ACHIEVEMENTS EXPERIENCE SECTION */}
        <section className="my-24 max-w-6xl">
          <div className="flex items-center gap-3">
            <FiAward className="w-7 h-7 text-amber-600 flex-shrink-0" />
            <h2 className="text-3xl md:text-4xl font-bold font-asgard text-gray-800">
              Competitions &amp; Achievements
            </h2>
          </div>
          <p className="text-gray-500 mt-2">
            Pengalaman lomba, hackathon, dan pencapaian kompetisi teknologi.
          </p>
          <hr className="mt-4 text-gray-300 w-full mb-10" />
          {loadingExp ? (
            <ExperienceSkeleton count={3} />
          ) : competitionExperiences.length > 0 ? (
            <div className="space-y-6">
              {competitionExperiences.map((exp) => (
                <ExperienceCard key={exp.id} exp={exp} variant="competition" />
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No competition experiences found.
            </div>
          )}
        </section>

        {/* ACADEMIC PROJECTS SECTION (only shown if entries exist) */}
        {academicExperiences.length > 0 && (
          <section className="my-24 max-w-6xl">
            <div className="flex items-center gap-3">
              <FiCode className="w-7 h-7 text-gray-700 flex-shrink-0" />
              <h2 className="text-3xl md:text-4xl font-bold font-asgard text-gray-800">
                Academic Projects
              </h2>
            </div>
            <p className="text-gray-500 mt-2">
              Proyek kolaboratif dan tugas akhir berbasis pembelajaran.
            </p>
            <hr className="mt-4 text-gray-300 w-full mb-10" />
            <div className="space-y-6">
              {academicExperiences.map((exp) => (
                <ExperienceCard key={exp.id} exp={exp} variant="academic" />
              ))}
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
