import Link from "next/link";
import { FiDownload, FiShield, FiExternalLink, FiDatabase } from "react-icons/fi";
import { requireAdminSession } from "@/lib/authServer";
import { ADMIN_EMAIL } from "@/lib/authConstants";
import { cvProfile } from "@/lib/cvData";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await requireAdminSession();

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Settings</h1>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <FiShield className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">
            Admin Access Control
          </h2>
        </div>
        <dl className="space-y-3 text-sm">
          <div className="flex flex-col sm:flex-row sm:justify-between border-b border-gray-100 pb-3">
            <dt className="text-gray-500">Signed in account</dt>
            <dd className="font-medium text-gray-900">{session.email}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:justify-between border-b border-gray-100 pb-3">
            <dt className="text-gray-500">Authorized Google email</dt>
            <dd className="font-medium text-gray-900">{ADMIN_EMAIL}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:justify-between">
            <dt className="text-gray-500">Authentication method</dt>
            <dd className="font-medium text-green-700">
              Google OAuth (Verified Server Session Cookie)
            </dd>
          </div>
        </dl>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <FiDownload className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">
            Active CV File
          </h2>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          CV saat ini tersimpan di <code>public/CV_Ahmad_Raihan.pdf</code> dan
          diunduh dari tombol <strong>My CV</strong> di halaman utama.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href={cvProfile.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            <FiExternalLink className="w-4 h-4" />
            Preview CV
          </a>
          <a
            href={cvProfile.cvPath}
            download={cvProfile.cvDownloadName}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <FiDownload className="w-4 h-4" />
            Download CV
          </a>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-3">
          <FiDatabase className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-semibold text-gray-900">
            Legacy Migration Utilities
          </h2>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Tools migrasi lama (tetap terlindungi oleh login admin).
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/migrate"
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Supabase → Firebase
          </Link>
          <Link
            href="/admin/migrate-images"
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Migrate Images to Cloudinary
          </Link>
        </div>
      </div>
    </div>
  );
}
