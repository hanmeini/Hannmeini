import Link from "next/link";
import Image from "next/image";
import { requireAdminSession } from "@/lib/authServer";
import DeleteCertificateButton from "@/components/admin/DeleteCertificateButton";
import type { Certificate } from "@/types";

export const dynamic = "force-dynamic";

function formatDate(value?: string): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
}

export default async function ListCertificatesPage() {
  await requireAdminSession();

  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, orderBy } = await import(
    "firebase/firestore"
  );

  let certificates: Certificate[] = [];
  try {
    const q = query(
      collection(db, "certificates"),
      orderBy("issue_date", "desc")
    );
    const querySnapshot = await getDocs(q);
    certificates = querySnapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Certificate, "id">),
      id: doc.id,
    }));
  } catch (error) {
    console.error("Firebase error:", error);
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold">Manage Certificates</h1>
        <Link
          href="/admin/certificates/new"
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
        >
          + Add New Certificate
        </Link>
      </div>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr className="border-b">
              <th className="p-4 font-semibold">Image</th>
              <th className="p-4 font-semibold">Title</th>
              <th className="p-4 font-semibold">Organization</th>
              <th className="p-4 font-semibold">Date</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {certificates.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500">
                  No certificates found.
                </td>
              </tr>
            ) : (
              certificates.map((cert) => (
                <tr key={cert.id} className="border-b hover:bg-gray-50">
                  <td className="p-4">
                    {cert.image_url ? (
                      <Image
                        src={cert.image_url}
                        alt={cert.title || "Certificate image"}
                        width={100}
                        height={70}
                        className="rounded object-cover"
                      />
                    ) : (
                      <div className="w-24 h-16 rounded bg-gray-200 flex items-center justify-center text-xs text-gray-500">
                        No image
                      </div>
                    )}
                  </td>
                  <td className="p-4 font-medium text-gray-800">
                    {cert.title}
                  </td>
                  <td className="p-4 text-gray-600">
                    {cert.issuing_organization || "-"}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatDate(cert.issue_date)}
                  </td>
                  <td className="p-4 flex items-center gap-4">
                    <Link
                      href={`/admin/certificates/edit/${cert.id}`}
                      className="text-blue-500 hover:underline"
                    >
                      Edit
                    </Link>
                    <DeleteCertificateButton certificateId={cert.id} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
