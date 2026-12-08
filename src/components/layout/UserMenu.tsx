import {
  ChevronDown,
  LogIn,
  LogOut,
  ShoppingBag,
  UserRound,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppSelector } from "@/app/hooks";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useMyProfile } from "@/features/users/hooks/useMyProfile";
import { usePrivateImage } from "@/features/media/usePrivateImage";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { getRoleLabel } from "@/features/users/utils/getRoleLabel";
import { cn } from "@/lib/utils";

const menuItemStyles = cn(
  "cursor-pointer rounded-lg px-3 py-2.5",
  "transition-colors duration-200",
  "text-foreground",
  "hover:bg-brand-soft! hover:text-brand-text!",
  "focus:bg-brand-soft! focus:text-brand-text!",
  "data-[highlighted]:bg-brand-soft!",
  "data-[highlighted]:text-brand-text!",
  "active:bg-brand/20! active:text-brand-text!",
  "[&_svg]:text-current!",
);

const destructiveItemStyles = cn(
  "cursor-pointer rounded-lg px-3 py-2.5",
  "transition-colors duration-200",
  "text-destructive!",
  "hover:bg-destructive/10!",
  "focus:bg-destructive/10!",
  "data-[highlighted]:bg-destructive/10!",
  "data-[highlighted]:text-destructive!",
  "active:bg-destructive/20!",
  "[&_svg]:text-destructive!",
);

export default function UserMenu() {
  const navigate = useNavigate();
  const location = useLocation();

  const session = useAppSelector((s) => s.auth.session);
  const { logout, isLoggingOut } = useLogout();
  const { profile } = useMyProfile();
  const avatarSrc = usePrivateImage(profile?.avatarUrl);

  if (!session)
    return (
      <Button
        type="button"
        onClick={() =>
          navigate("/login", {
            state: {
              from: location.pathname + location.search + location.hash,
            },
          })
        }
        className="gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand/90!"
      >
        <LogIn className="size-4" />
        Iniciar sesión
      </Button>
    );

  const user = profile ?? session.user;
  const admin = session.user.role === "ADMIN";

  const avatar = (
    <Avatar className="size-10 border border-sky-200 dark:border-sky-800">
      {avatarSrc && (
        <AvatarImage
          key={avatarSrc}
          src={avatarSrc}
          alt={`Avatar de ${user.username}`}
        />
      )}

      <AvatarFallback className="bg-brand-soft text-brand-text">
        {user.username.trim().slice(0, 2).toUpperCase() || "U"}
      </AvatarFallback>
    </Avatar>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Abrir menú de usuario"
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-xl p-1.5",
            "select-none outline-none transition-colors duration-200",
            "hover:bg-brand-soft",
            "active:bg-brand/20",
            "data-[state=open]:bg-brand-soft",
            "focus-visible:ring-2 focus-visible:ring-brand/40",
          )}
        >
          {avatar}

          <div className="hidden min-w-0 text-left md:block">
            <p className="max-w-32 truncate text-sm font-semibold">
              {user.username}
            </p>

            <p className="text-xs text-muted-foreground">
              {getRoleLabel(user.role)}
            </p>
          </div>

          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={12}
        className="z-60 w-64 rounded-2xl p-2"
      >
        <DropdownMenuLabel className="p-3">
          <div className="flex items-center gap-3">
            {avatar}

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{user.username}</p>

              <p className="truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </p>

              <p className="text-xs text-brand-text">
                {getRoleLabel(user.role)}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className={menuItemStyles}
          onSelect={() =>
            navigate(admin ? "/admin/account" : "/dashboard/account")
          }
        >
          <UserRound className="size-4" />
          Mi cuenta
        </DropdownMenuItem>

        {admin && (
          <DropdownMenuItem
            className={menuItemStyles}
            onSelect={() => navigate("/admin")}
          >
            <ShieldCheck className="size-4" />
            Panel administrativo
          </DropdownMenuItem>
        )}

        {session.user.role === "CUSTOMER" && (
          <DropdownMenuItem
            className={menuItemStyles}
            onSelect={() => navigate("/dashboard/orders")}
          >
            <ShoppingBag className="size-4" />
            Mis pedidos
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          className={destructiveItemStyles}
          disabled={isLoggingOut}
          onSelect={(e) => {
            e.preventDefault();
            void logout();
          }}
        >
          {isLoggingOut ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <LogOut className="size-4" />
          )}

          {isLoggingOut ? "Cerrando sesión…" : "Cerrar sesión"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
