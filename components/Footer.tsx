"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { FiGithub, FiInstagram, FiMail } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { cvProfile } from "@/lib/cvData";

export default function Footer() {
  const [senderEmail, setSenderEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleConnectSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!senderEmail.trim()) return;
    const subject = encodeURIComponent("Collaboration Inquiry via Portfolio");
    const body = encodeURIComponent(
      `Halo Raihan,\n\nSaya tertarik untuk berdiskusi mengenai proyek/kolaborasi. Anda bisa menghubungi saya kembali di ${senderEmail.trim()}.\n\nTerima kasih!`
    );
    window.location.href = `mailto:${cvProfile.email}?subject=${subject}&body=${body}`;
    setSent(true);
    setSenderEmail("");
  };

  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-6 pt-16">
        <div className="grid grid-cols-1 md:grid-cols-10 gap-12">
          <div className="md:col-span-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Who Am I?
            </h3>
            <p className="text-gray-600">
              I&apos;m{" "}
              <span className="font-semibold text-blue-600">
                {cvProfile.shortName}
              </span>
              , a Fullstack Developer &amp; Informatics Engineering student at
              UNNES. I love turning ideas into clean, scalable software.
            </p>
            <div className="flex space-x-5 mt-6">
              <a
                href={cvProfile.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="text-gray-500 hover:text-gray-900 transition-colors"
              >
                <FiGithub size={20} />
              </a>
              <a
                href={cvProfile.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-gray-500 hover:text-pink-500 transition-colors"
              >
                <FiInstagram size={20} />
              </a>
              <a
                href={`https://wa.me/${cvProfile.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="text-gray-500 hover:text-green-600 transition-colors"
              >
                <FaWhatsapp size={20} />
              </a>
              <a
                href={`mailto:${cvProfile.email}`}
                aria-label="Email"
                className="text-gray-500 hover:text-blue-600 transition-colors"
              >
                <FiMail size={20} />
              </a>
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Quick Links
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/#home"
                  className="text-gray-600 hover:text-blue-600 hover:underline"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-gray-600 hover:text-blue-600 hover:underline"
                >
                  About Me
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="text-gray-600 hover:text-blue-600 hover:underline"
                >
                  Project
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="text-gray-600 hover:text-blue-600 hover:underline"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Connect
            </h3>
            <p className="text-gray-600 mb-4">
              If you need me for business or collaboration, drop your email
              below.
            </p>
            <form onSubmit={handleConnectSubmit}>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => {
                    setSenderEmail(e.target.value);
                    if (sent) setSent(false);
                  }}
                  placeholder="Enter your email"
                  className="flex-grow w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-md hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Send
                </button>
              </div>
              {sent && (
                <p className="text-xs text-green-600 mt-2">
                  Membuka aplikasi email untuk menghubungi {cvProfile.email}.
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-10 text-center text-sm text-gray-500 py-5 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>
            © {new Date().getFullYear()} {cvProfile.fullName}. All rights
            reserved.
          </p>
          <a
            href={cvProfile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            {cvProfile.githubLabel}
          </a>
        </div>
      </div>
    </footer>
  );
}
