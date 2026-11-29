import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";

import MediFindLogo from "@/components/branding/MediFindLogo";
import { useSidebar } from "@/components/ui/sidebar-context";

import {
  Home,
  User,
  Heart,
  ShoppingBag,
  FileText,
  LogOut,
  LogIn,
  ShoppingCart,
  Box,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { clearSession } from "@/features/auth/authSlice";
import { baseApi } from "@/services/baseApi";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const sidebarItems = [
  { icon: Home, label: "Inicio", href: "/dashboard" },
  { icon: User, label: "Cuenta", href: "/dashboard/account" },
  { icon: Heart, label: "Farmacias", href: "/dashboard/pharmacies" },
  { icon: ShoppingBag, label: "Mis Pedidos", href: "/dashboard/orders" },
  { icon: ShoppingCart, label: "Carrito", href: "/dashboard/cart" },
  { icon: Box, label: "Mis Productos", href: "/dashboard/my_products" },
  { icon: FileText, label: "Informe", href: "/dashboard/reports" },
];

const menuButtonStyles = cn(
  "relative h-14 gap-4 px-3.5 rounded-lg",
  "transition-colors duration-200",
  "group-data-[collapsible=icon]:size-14!",
  "group-data-[collapsible=icon]:p-3.5!",
);

const menuLabelStyles = cn(
  "whitespace-nowrap text-base",
  "transition-opacity duration-150",
  "group-data-[collapsible=icon]:opacity-0",
);

const AppSidebar = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.auth.session);
  const staff = ["ADMIN", "PHARMACIST"].includes(session?.user.role ?? "");
  const { pathname } = useLocation();

  const { setOpen, isMobile, setOpenMobile } = useSidebar();

  const handleLogout = async () => {
    try {
      const run = async () => {
        const response = await fetch(
          (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "") +
            "/auth/logout",
          {
            method: "POST",
            credentials: "include",
            signal: AbortSignal.timeout(15000),
          },
        );

        if (!response.ok) {
          throw new Error("Logout failed");
        }

        dispatch(clearSession());
      };

      if (navigator.locks) {
        await navigator.locks.request("medifind-auth", run);
      } else {
        await run();
      }
    } catch {
      toast.error("No se pudo cerrar la sesión. Intentá nuevamente.");
      return;
    }

    dispatch(baseApi.util.resetApiState());
    navigate("/dashboard", { replace: true });
  };

  const handleMouseEnter = () => {
    if (!isMobile) setOpen(true);
  };

  const handleMouseLeave = () => {
    if (!isMobile) setOpen(false);
  };

  const handleNavigation = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const isRouteActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href || pathname === `${href}/`;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <Sidebar
      collapsible="icon"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="z-50 group-data-[state=expanded]:shadow-xl"
    >
      {/* Logo */}
      <SidebarHeader className="h-20 shrink-0 justify-center overflow-hidden p-0">
        <div className="flex h-full items-center px-4 overflow-hidden">
          <MediFindLogo
            className="
              h-10
              w-[200px]
              shrink-0
              overflow-visible

              [&>text]:translate-x-[46px]
              [&>text]:transition-all
              [&>text]:duration-250
              [&>text]:ease-in-out

              group-data-[collapsible=icon]:[&>text]:translate-x-0
              group-data-[collapsible=icon]:[&>text]:opacity-0
            "
          />
        </div>
      </SidebarHeader>

      <SidebarSeparator className="mx-0" />

      {/* Navigation */}
      <SidebarContent className="overflow-x-hidden">
        <SidebarGroup className="p-2">
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {sidebarItems
                .filter((item) =>
                  item.href.endsWith("/my_products") ||
                  item.href.endsWith("/reports")
                    ? staff
                    : item.href.endsWith("/account") ||
                        item.href.endsWith("/orders")
                      ? !!session
                      : true,
                )
                .map((item) => {
                  const isActive = isRouteActive(item.href);

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        aria-label={item.label}
                        className={cn(
                          menuButtonStyles,

                          // Default
                          "text-sidebar-foreground",

                          // Hover
                          "hover:bg-[#2b9ad5]/10!",
                          "hover:text-[#2b9ad5]!",

                          // Click
                          "active:bg-[#2b9ad5]/20!",
                          "active:text-[#2b9ad5]!",

                          // Selected route
                          "data-[active=true]:bg-[#2b9ad5]/15!",
                          "data-[active=true]:text-[#1679ae]!",
                          "data-[active=true]:font-semibold",

                          // Selected route hover
                          "data-[active=true]:hover:bg-[#2b9ad5]/20!",

                          // Dark mode
                          "dark:data-[active=true]:text-[#65c5f5]!",

                          // Active indicator
                          "before:absolute",
                          "before:left-0",
                          "before:top-1/2",
                          "before:-translate-y-1/2",
                          "before:h-8",
                          "before:w-1",
                          "before:rounded-r-full",
                          "before:bg-[#2b9ad5]",
                          "before:transition-opacity",
                          "before:duration-200",
                          "before:opacity-0",
                          "data-[active=true]:before:opacity-100",
                        )}
                      >
                        <NavLink
                          to={item.href}
                          end={item.href === "/dashboard"}
                          onClick={handleNavigation}
                        >
                          <item.icon className="size-7! shrink-0 text-[#2b9ad5]" />

                          <span className={menuLabelStyles}>{item.label}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Logout */}
      <SidebarFooter className="p-2">
        <SidebarSeparator className="mx-0 mb-1" />

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={
                session
                  ? handleLogout
                  : () => {
                      handleNavigation();
                      navigate("/login", { state: { from: pathname } });
                    }
              }
              aria-label={session ? "Cerrar sesión" : "Iniciar sesión"}
              className={cn(
                menuButtonStyles,

                session
                  ? [
                      "text-destructive",
                      "hover:bg-destructive/10!",
                      "hover:text-destructive!",
                      "active:bg-destructive/20!",
                      "active:text-destructive!",
                    ]
                  : [
                      "text-[#2b9ad5]",
                      "hover:bg-[#2b9ad5]/10!",
                      "hover:text-[#2b9ad5]!",
                      "active:bg-[#2b9ad5]/20!",
                      "active:text-[#2b9ad5]!",
                    ],
              )}
            >
              {session ? (
                <LogOut className="size-7! shrink-0 text-destructive" />
              ) : (
                <LogIn className="size-7! shrink-0 text-[#2b9ad5]" />
              )}

              <span className={menuLabelStyles}>
                {session ? "Cerrar sesión" : "Iniciar sesión"}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
