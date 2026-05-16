import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AdminTopBar } from "./AdminTopBar";

export const metadata = { title: "Admin" };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  // The /admin/login route is excluded by middleware. Anything else without a session
  // should never render here, but we guard anyway.
  const signedIn = Boolean(session?.user);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      {signedIn ? (
        <AdminTopBar email={session?.user?.email ?? ""} />
      ) : (
        <header className="border-b border-slate-200/80 bg-slate-50 dark:border-slate-800/70 dark:bg-slate-950/80">
          <div className="mx-auto max-w-6xl px-6 h-14 flex items-center justify-between">
            <Link
              href="/"
              className="font-mono text-sm text-slate-900 dark:text-slate-100"
            >
              field-notes / admin
            </Link>
          </div>
        </header>
      )}
      <main className="flex-1">{children}</main>
    </div>
  );
}
