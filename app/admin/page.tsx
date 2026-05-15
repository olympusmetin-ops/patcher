import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardContent } from "@/components/dashboard-content";

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar username={session.username} />
      <main className="flex-1 p-8">
        <DashboardContent />
      </main>
    </div>
  );
}
