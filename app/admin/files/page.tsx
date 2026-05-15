import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin-sidebar";
import { FilesManagement } from "@/components/files-management";

export default async function AdminFilesPage() {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar username={session.username} />
      <main className="flex-1 p-8">
        <FilesManagement />
      </main>
    </div>
  );
}
