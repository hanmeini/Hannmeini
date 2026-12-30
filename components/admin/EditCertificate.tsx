"use client";

import { useState, useEffect, type FormEvent } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiUpload } from "react-icons/fi";
import type { Certificate } from "@/types";

const inputClass =
  "mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-500";
const labelClass = "block text-sm font-medium text-gray-700";

export default function EditCertificateForm({
  certificate,
}: {
  certificate: Certificate;
}) {
  const [title, setTitle] = useState(certificate.title || "");
  const [description, setDescription] = useState(certificate.description || "");
  const [issuingOrganization, setIssuingOrganization] = useState(
    certificate.issuing_organization || ""
  );
  const [issueDate, setIssueDate] = useState(certificate.issue_date || "");
  const [credentialUrl, setCredentialUrl] = useState(
    certificate.credential_url || ""
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(
    certificate.image_url || ""
  );

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(certificate.image_url || "");
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile, certificate.image_url]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      let imageUrl = certificate.image_url || "";

      if (imageFile) {
        const { uploadToCloudinary } = await import("@/lib/cloudinary");
        imageUrl = await uploadToCloudinary(imageFile);
      }

      const certRef = doc(db, "certificates", certificate.id.toString());
      await updateDoc(certRef, {
        title,
        description,
        issuing_organization: issuingOrganization,
        issue_date: issueDate,
        credential_url: credentialUrl,
        image_url: imageUrl,
      });

      setMessage("Certificate updated successfully!");
      router.push("/admin/certificates");
      router.refresh();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      setMessage("Error updating certificate: " + errMsg);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <Link
        href="/admin/certificates"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back to Certificates
      </Link>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 bg-white border border-gray-200 p-5 sm:p-8 rounded-2xl"
      >
        <div>
          <label htmlFor="title" className={labelClass}>
            Certificate Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
            rows={4}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="organization" className={labelClass}>
              Issuing Organization
            </label>
            <input
              id="organization"
              type="text"
              value={issuingOrganization}
              onChange={(e) => setIssuingOrganization(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="issueDate" className={labelClass}>
              Issue Date
            </label>
            <input
              id="issueDate"
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="credentialUrl" className={labelClass}>
            Credential URL (Optional)
          </label>
          <input
            id="credentialUrl"
            type="url"
            placeholder="https://..."
            value={credentialUrl}
            onChange={(e) => setCredentialUrl(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <span className={labelClass}>Certificate Image</span>
          <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-4">
            {previewUrl && (
              <div className="relative w-full sm:w-44 h-28 rounded-xl overflow-hidden border border-gray-200 bg-gray-100 flex-shrink-0">
                <Image
                  src={previewUrl}
                  alt="Certificate preview"
                  fill
                  className="object-cover"
                  unoptimized={previewUrl.startsWith("blob:")}
                />
              </div>
            )}
            <label className="flex-1 flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-colors">
              <FiUpload className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                {imageFile ? imageFile.name : "Pilih gambar baru (opsional)"}
              </span>
              <span className="text-xs text-gray-400">
                Kosongkan jika tidak ingin mengganti gambar
              </span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              />
            </label>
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
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
