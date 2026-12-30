import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/authServer";
import EditCertificateForm from "@/components/admin/EditCertificate";

export const dynamic = "force-dynamic";

async function getCertificate(id) {
  try {
    const docRef = doc(db, "certificates", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...docSnap.data(), id: docSnap.id };
  } catch (error) {
    console.error("Error fetching certificate:", error);
    return null;
  }
}

export default async function EditCertificatePage(props) {
  await requireAdminSession();
  const params = await props.params;
  const certificate = await getCertificate(params.id);

  if (!certificate) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Certificate</h1>
      <EditCertificateForm certificate={certificate} />
    </div>
  );
}
