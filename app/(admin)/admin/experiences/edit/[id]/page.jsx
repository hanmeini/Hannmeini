import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import EditExperienceForm from '@/components/admin/EditExperience'; // Komponen form yang akan kita buat
import { notFound } from 'next/navigation';

// Fungsi ini mengambil data awal untuk satu pengalaman berdasarkan ID dari URL
async function getExperience(id) {
  try {
    const docRef = doc(db, 'experiences', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      notFound();
    }
    return { ...docSnap.data(), id: docSnap.id };
  } catch (error) {
    console.error("Error fetching experience:", error);
    notFound();
  }
}

// Ini adalah Server Component yang mengambil data awal
export default async function EditExperiencePage(props) {
  const params = await props.params;
  const experience = await getExperience(params.id);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Experience</h1>
      {/* Kita passing data awal pengalaman ke komponen form */}
      <EditExperienceForm experience={experience} />
    </div>
  );
}