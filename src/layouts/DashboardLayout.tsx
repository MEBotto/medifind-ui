import { Outlet } from "react-router-dom";
import { Suspense, useState } from "react";

import Sidebar from "@/components/layout/AppSidebar";
import Header from "@/components/layout/AppHeader";

import { SidebarProvider } from "@/components/ui/sidebar";
import { PageLoader } from "@/components/common/PageLoader";

import { useAppSelector } from "@/app/hooks";

const DashboardLayout = () => {
  const { initialized } = useAppSelector((state) => state.auth);

  // Temporary compatibility with legacy cart components.
  const [, setCartItemsCount] = useState(0);

  const handleAddToCart = () => {
    setCartItemsCount((prev) => prev + 1);
  };

  if (!initialized) {
    return <PageLoader fullScreen label="Restaurando sesión..." />;
  }

  return (
    <div className="flex min-h-dvh">
      <SidebarProvider defaultOpen={false}>
        <Sidebar />

        <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
          <Header />

          <main className="min-w-0 flex-1 p-4">
            <Suspense fallback={<PageLoader />}>
              <Outlet
                context={{
                  handleAddToCart,
                }}
              />
            </Suspense>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
};

export default DashboardLayout;
