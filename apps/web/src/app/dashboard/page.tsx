import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { LogoutButton } from "@/components/logout-button";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-10">
      <header className="flex items-center justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CCNA Academy</h1>
          <p className="mt-1 text-sm text-slate-500">
            Signed in as{" "}
            <span className="font-medium text-slate-700">
              {user.displayName ?? user.email}
            </span>
          </p>
        </div>
        <LogoutButton />
      </header>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          You&apos;re signed in.
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Authentication is wired up (Milestone 3). The dashboard, exam engine,
          and study tools land in the milestones ahead.
        </p>
      </section>
    </main>
  );
}
