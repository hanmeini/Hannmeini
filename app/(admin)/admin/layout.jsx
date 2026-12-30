import { requireAdminSession } from "@/lib/authServer";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }) {
  const session = await requireAdminSession();

  return <AdminShell initialUser={session}>{children}</AdminShell>;
}
