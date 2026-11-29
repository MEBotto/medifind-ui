import { Outlet, Navigate } from "react-router-dom";
import Sidebar from "@/components/layout/AppSidebar";
import Header from "@/components/layout/AppHeader";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useAppSelector } from "@/app/hooks";
import { Suspense, useState } from "react";

const Layout = () => {
  const { session, initialized } = useAppSelector((state) => state.auth);

  const isAuth = !!session;

  const [cartItemsCount, setCartItemsCount] = useState(0);

  const handleAddToCart = () => {
    setCartItemsCount((prev) => prev + 1);
  };

  if (!initialized) {
    return null;
  }

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen">
      <SidebarProvider defaultOpen={false}>
        <Sidebar />

        <div className="flex min-w-0 flex-col min-h-[99vh] flex-1">
          <Header cartItemsCount={cartItemsCount} />

          <section className="p-4">
            <Suspense fallback={null}>
              <Outlet
                context={{
                  handleAddToCart,
                }}
              />
            </Suspense>
          </section>
        </div>
      </SidebarProvider>
    </div>
  );
};

export default Layout;
