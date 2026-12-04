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
  Store,
  Pill,
  ShoppingBag,
  LogOut,
  LogIn,
  ShoppingCart,
  Box,
  LoaderCircle,
  ClipboardList,
  ChartNoAxesCombined,
  Hospital,
} from "lucide-react";

import { useAppSelector } from "@/app/hooks";
import { useLogout } from "@/features/auth/hooks/useLogout";

import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";

import { cn } from "@/lib/utils";

const sidebarItems = [
  {
    icon: Home,
    label: "Inicio",
    href: "/dashboard",
  },
  {
    icon: Pill,
    label: "Productos",
    href: "/dashboard/products",
  },
  {
    icon: Store,
    label: "Farmacias",
    href: "/dashboard/pharmacies",
  },
  {
    icon: ShoppingCart,
    label: "Carrito",
    href: "/dashboard/cart",
  },
  {
    icon: ShoppingBag,
    label: "Mis pedidos",
    href: "/dashboard/orders",
  },
  {
    icon: ClipboardList,
    label: "Gestión de pedidos",
    href: "/dashboard/pharmacy-orders",
  },
  {
    icon: Box,
    label: "Mis productos",
    href: "/dashboard/my_products",
  },
  {
    icon: ChartNoAxesCombined,
    label: "Informes",
    href: "/dashboard/reports",
  },
  {
    icon: Hospital,
    label: "Mi farmacia",
    href: "/dashboard/my-pharmacy",
  },
  {
    icon: User,
    label: "Mi cuenta",
    href: "/dashboard/account",
  },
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

  const { logout, isLoggingOut } = useLogout();

  const session = useAppSelector((state) => state.auth.session);

  const staff = ["ADMIN", "PHARMACIST"].includes(session?.user.role ?? "");

  const { pathname, search, hash } = useLocation();

  const { setOpen, isMobile, setOpenMobile } = useSidebar();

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

  const handleLogout = async () => {
    handleNavigation();
    await logout();
  };

  const handleLogin = () => {
    handleNavigation();

    navigate("/login", {
      state: {
        from: pathname + search + hash,
      },
    });
  };

  const isRouteActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href || pathname === `${href}/`;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const visibleItems = sidebarItems.filter((item) => {
    const role = session?.user.role;

    switch (item.href) {
      case "/dashboard/cart":
        return !session || role === "CUSTOMER";

      case "/dashboard/orders":
        return role === "CUSTOMER";

      case "/dashboard/pharmacy-orders":
      case "/dashboard/my-pharmacy":
        return role === "PHARMACIST";

      case "/dashboard/my_products":
      case "/dashboard/reports":
        return staff;

      case "/dashboard/account":
        return Boolean(session);

      default:
        return true;
    }
  });

  return (
    <Sidebar
      collapsible="icon"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="z-50 group-data-[state=expanded]:shadow-xl"
    >
      {/* Logo */}
      <SidebarHeader
        className="
          h-20 shrink-0 justify-center
          overflow-hidden p-0
          border-b border-sidebar-border
        "
      >
        <Link
          to="/dashboard"
          onClick={handleNavigation}
          aria-label="Ir al inicio de MediFind"
          title="Ir al inicio"
          className="
            flex h-full w-full items-center
            px-4 overflow-hidden cursor-pointer

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-inset
            focus-visible:ring-[#2b9ad5]/50
          "
        >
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
        </Link>
      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent className="overflow-x-hidden">
        <SidebarGroup className="p-2">
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {visibleItems.map((item) => {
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

      {/* Authentication */}
      <SidebarFooter className="p-2">
        <SidebarSeparator className="mx-0 mb-1" />

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              disabled={isLoggingOut}
              onClick={session ? handleLogout : handleLogin}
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
              {isLoggingOut ? (
                <LoaderCircle className="size-7! shrink-0 animate-spin text-destructive" />
              ) : session ? (
                <LogOut className="size-7! shrink-0 text-destructive" />
              ) : (
                <LogIn className="size-7! shrink-0 text-[#2b9ad5]" />
              )}

              <span className={menuLabelStyles}>
                {isLoggingOut
                  ? "Cerrando sesión..."
                  : session
                    ? "Cerrar sesión"
                    : "Iniciar sesión"}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
