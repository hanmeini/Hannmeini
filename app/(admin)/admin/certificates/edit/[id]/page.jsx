import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import EditCertificateForm from '@/components/admin/EditCertificate';
import { notFound } from 'next/navigation';

async function getCertificate(id) {
  try {
    const docRef = doc(db, 'certificates', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      notFound();
    }
    return { ...docSnap.data(), id: docSnap.id };
  } catch (error) {
    console.error("Error fetching certificate:", error);
    notFound();
  }
}

export default async function EditCertificatePage(props) {
  const params = await props.params;
  const certificate = await getCertificate(params.id);
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Certificate</h1>
      <EditCertificateForm certificate={certificate} />
    </div>
  );
}
