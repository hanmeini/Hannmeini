import Link from "next/link";
import { FiPlus } from "react-icons/fi";
import { requireAdminSession } from "@/lib/authServer";
import CertificatesGrid from "@/components/admin/CertificatesGrid";
import type { Certificate } from "@/types";

export const dynamic = "force-dynamic";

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Certificates
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Kelola sertifikat, lisensi, dan bukti prestasi.
          </p>
        </div>
        <Link
          href="/admin/certificates/new"
          className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors w-full sm:w-auto"
        >
          <FiPlus className="w-4 h-4" />
          Add Certificate
        </Link>
      </div>

      <CertificatesGrid certificates={certificates} />
    </div>
  );
}
