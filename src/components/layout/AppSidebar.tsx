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
  ShieldCheck,
} from "lucide-react";
import { useAppSelector } from "@/app/hooks";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
const items = [
  { icon: Home, label: "Inicio", href: "/dashboard" },
  { icon: Pill, label: "Productos", href: "/dashboard/products" },
  { icon: Store, label: "Farmacias", href: "/dashboard/pharmacies" },
  { icon: ShoppingCart, label: "Carrito", href: "/dashboard/cart" },
  { icon: ShoppingBag, label: "Mis pedidos", href: "/dashboard/orders" },
  {
    icon: ClipboardList,
    label: "Gestión de pedidos",
    href: "/dashboard/pharmacy-orders",
  },
  { icon: Box, label: "Mis productos", href: "/dashboard/my_products" },
  { icon: ChartNoAxesCombined, label: "Informes", href: "/dashboard/reports" },
  { icon: Hospital, label: "Mi farmacia", href: "/dashboard/my-pharmacy" },
  { icon: User, label: "Mi cuenta", href: "/dashboard/account" },
  { icon: ShieldCheck, label: "Panel administrativo", href: "/admin" },
];
const buttonStyles =
  "relative h-14 gap-4 rounded-lg px-3.5 group-data-[collapsible=icon]:size-14! group-data-[collapsible=icon]:p-3.5!";
const labelStyles =
  "whitespace-nowrap text-base group-data-[collapsible=icon]:opacity-0";
export default function AppSidebar() {
  const session = useAppSelector((s) => s.auth.session);
  const role = session?.user.role;
  const { logout, isLoggingOut } = useLogout();
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const { setOpen, isMobile, setOpenMobile } = useSidebar();
  const closeMobile = () => {
    if (isMobile) setOpenMobile(false);
  };
  const visible = items.filter((item) => {
    switch (item.href) {
      case "/admin":
        return role === "ADMIN";
      case "/dashboard/cart":
        return !session || role === "CUSTOMER";
      case "/dashboard/orders":
        return role === "CUSTOMER";
      case "/dashboard/pharmacy-orders":
      case "/dashboard/my_products":
      case "/dashboard/reports":
      case "/dashboard/my-pharmacy":
        return role === "PHARMACIST";
      case "/dashboard/account":
        return Boolean(session) && role !== "ADMIN";
      default:
        return true;
    }
  });
  return (
    <Sidebar
      collapsible="icon"
      onMouseEnter={() => {
        if (!isMobile) setOpen(true);
      }}
      onMouseLeave={() => {
        if (!isMobile) setOpen(false);
      }}
      className="z-50 group-data-[state=expanded]:shadow-xl"
    >
      <SidebarHeader className="h-20 shrink-0 justify-center overflow-hidden border-b border-sidebar-border p-0">
        <Link
          to="/dashboard"
          onClick={closeMobile}
          aria-label="Ir al inicio de MediFind"
          className="flex h-full w-full items-center overflow-hidden px-4"
        >
          <MediFindLogo className="h-10 w-[200px] shrink-0 overflow-visible [&>text]:translate-x-[46px] group-data-[collapsible=icon]:[&>text]:translate-x-0 group-data-[collapsible=icon]:[&>text]:opacity-0" />
        </Link>
      </SidebarHeader>
      <SidebarContent className="overflow-x-hidden">
        <SidebarGroup className="p-2">
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {visible.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={
                      pathname === item.href ||
                      (item.href !== "/dashboard" &&
                        pathname.startsWith(`${item.href}/`))
                    }
                    aria-label={item.label}
                    className={cn(
                      buttonStyles,
                      "transition-colors duration-200",
                      "hover:bg-brand-soft! hover:text-brand-text!",
                      "active:bg-[#2b9ad5]/20! active:text-[#2b9ad5]!",
                      "data-[active=true]:bg-brand-soft!",
                      "data-[active=true]:text-brand-text!",
                      "data-[active=true]:font-semibold",
                      "focus-visible:ring-[#2b9ad5]/50",
                    )}
                  >
                    <NavLink
                      to={item.href}
                      end={item.href === "/dashboard"}
                      onClick={closeMobile}
                    >
                      <item.icon className="size-7! shrink-0 text-[#2b9ad5]" />
                      <span className={labelStyles}>{item.label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <SidebarSeparator className="mx-0 mb-1" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              disabled={isLoggingOut}
              aria-label={session ? "Cerrar sesión" : "Iniciar sesión"}
              className={cn(
                buttonStyles,
                session ? "text-destructive" : "text-brand-text",
              )}
              onClick={() => {
                closeMobile();
                if (session) void logout();
                else
                  navigate("/login", {
                    state: { from: pathname + search + hash },
                  });
              }}
            >
              {isLoggingOut ? (
                <LoaderCircle className="size-7! animate-spin" />
              ) : session ? (
                <LogOut className="size-7!" />
              ) : (
                <LogIn className="size-7!" />
              )}
              <span className={labelStyles}>
                {isLoggingOut
                  ? "Cerrando sesión…"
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
}
