"use client";

import { useState, type FormEvent } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Certificate } from "@/types";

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
  const [currentImageUrl] = useState(certificate.image_url || "");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      let imageUrl = currentImageUrl;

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
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-white p-8 rounded-lg shadow-md"
    >
      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700"
        >
          Certificate Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full p-3 border rounded-md"
          required
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700"
        >
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 w-full p-3 border rounded-md"
          rows={4}
        />
      </div>

      <div>
        <label
          htmlFor="organization"
          className="block text-sm font-medium text-gray-700"
        >
          Issuing Organization
        </label>
        <input
          id="organization"
          type="text"
          value={issuingOrganization}
          onChange={(e) => setIssuingOrganization(e.target.value)}
          className="mt-1 w-full p-3 border rounded-md"
        />
      </div>

      <div>
        <label
          htmlFor="issueDate"
          className="block text-sm font-medium text-gray-700"
        >
          Issue Date
        </label>
        <input
          id="issueDate"
          type="date"
          value={issueDate}
          onChange={(e) => setIssueDate(e.target.value)}
          className="mt-1 w-full p-3 border rounded-md"
          required
        />
      </div>

      <div>
        <label
          htmlFor="credentialUrl"
          className="block text-sm font-medium text-gray-700"
        >
          Credential URL (Optional)
        </label>
        <input
          id="credentialUrl"
          type="url"
          value={credentialUrl}
          onChange={(e) => setCredentialUrl(e.target.value)}
          className="mt-1 w-full p-3 border rounded-md"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Change Certificate Image
        </label>
        <div className="flex items-center gap-4 mt-2">
          {currentImageUrl && (
            <Image
              src={currentImageUrl}
              alt="Current certificate image"
              width={120}
              height={84}
              className="rounded-md object-cover border"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Leave empty if you don&apos;t want to change the image.
        </p>
      </div>

      <div className="flex items-center gap-4 pt-4 border-t">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-8 py-3 rounded-md disabled:bg-gray-400 hover:bg-blue-700 transition-colors cursor-pointer"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="bg-gray-200 text-gray-800 px-8 py-3 rounded-md hover:bg-gray-300 transition-colors cursor-pointer"
        >
          Cancel
        </button>
        {message && (
          <p
            className={`text-sm ${
              message.startsWith("Error") ? "text-red-600" : "text-green-600"
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
