"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "./Providers";
import { canOpen } from "@/lib/roles";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import PageLoader from "./PageLoader";

/** Login gate + layout. /login renders bare; everything else needs a user with access. */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const isLogin = path === "/login";

  useEffect(() => {
    if (!ready) return;
    if (!user && !isLogin) router.replace("/login");
    if (user && isLogin) router.replace("/");
  }, [ready, user, isLogin, router]);

  if (isLogin) return <>{children}</>;
  if (!ready || !user) return <PageLoader full label="Starting HRMS" />;

  return (
    <>
      <Topbar />
      <div className="flex">
        <Sidebar />
        <main key={path} className="flex-1 min-w-0 p-4 md:p-6 fade-in">
          {canOpen(user.role, path) ? children : (
            <div className="card p-10 text-center max-w-lg mx-auto mt-10">
              <div className="icon-3d rose w-16 h-16 mx-auto mb-4"><ShieldAlert size={30} /></div>
              <h2 className="text-xl font-semibold">Access denied</h2>
              <p className="text-muted text-sm mt-2">Your role does not have permission to open this page.</p>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
