import { Outlet } from "react-router-dom";
import { Suspense } from "react";
import Sidebar from "@/components/layout/AppSidebar";
import Header from "@/components/layout/AppHeader";
import { SidebarProvider } from "@/components/ui/sidebar";
import { PageLoader } from "@/components/common/PageLoader";
import { useAppSelector } from "@/app/hooks";
const DashboardLayout = () => {
  const { initialized } = useAppSelector((state) => state.auth);
  if (!initialized)
    return <PageLoader fullScreen label="Restaurando sesión..." />;
  return (
    <div className="flex min-h-dvh">
      <SidebarProvider
        defaultOpen={false}
        className="[&_[data-state=expanded]>[data-slot=sidebar-gap]]:w-(--sidebar-width)"
      >
        <Sidebar />
        <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
          <Header />
          <main className="min-w-0 flex-1 p-4">
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
};
export default DashboardLayout;
