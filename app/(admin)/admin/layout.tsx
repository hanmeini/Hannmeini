import type { ReactNode } from "react";
import { requireAdminSession } from "@/lib/authServer";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireAdminSession();

  return <AdminShell initialUser={session}>{children}</AdminShell>;
}
