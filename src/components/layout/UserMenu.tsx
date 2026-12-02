import {
  ChevronDown,
  LogIn,
  LogOut,
  ShoppingBag,
  UserRound,
  LoaderCircle,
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

const roleLabels: Record<string, string> = {
  ADMIN: "Administrador",
  PHARMACIST: "Farmacéutico",
  CUSTOMER: "Cliente",
};

const menuItemStyles = `
  cursor-pointer rounded-lg px-3 py-2.5
  text-slate-700 dark:text-slate-200
  focus:bg-sky-50 focus:text-[#1679ae]
  dark:focus:bg-sky-500/10
  dark:focus:text-[#65c5f5]
`;

const UserMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const session = useAppSelector((state) => state.auth.session);
  const { logout, isLoggingOut } = useLogout();
  const { profile } = useMyProfile();
  const avatarSrc = usePrivateImage(profile?.avatarUrl);

  if (!session) {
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
        className="
          h-11 gap-2 rounded-xl px-3 sm:px-4 cursor-pointer
          bg-[#1679ae] text-white
          hover:bg-[#12658f]
          dark:bg-[#1679ae]
          dark:hover:bg-[#12658f]
          shadow-sm transition-colors
        "
      >
        <LogIn className="size-4" />

        <span className="hidden sm:inline">Iniciar sesión</span>

        <span className="sm:hidden">Ingresar</span>
      </Button>
    );
  }

  const { user } = session;

  const initials = user.username.trim().slice(0, 2).toUpperCase() || "U";

  const roleLabel = roleLabels[user.role ?? ""] ?? "Usuario";

  const userAvatar = (
    <Avatar className="size-10 border border-sky-200 dark:border-sky-800">
      {avatarSrc && <AvatarImage key={avatarSrc} src={avatarSrc} alt={"Avatar de " + user.username} />}
      <AvatarFallback
        className="
          bg-sky-100 text-[#1679ae]
          text-sm font-semibold
          dark:bg-sky-950 dark:text-[#65c5f5]
        "
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Abrir menú de usuario"
          className="
            flex items-center gap-3
            rounded-xl p-1.5 sm:pr-3
            cursor-pointer outline-none
            transition-colors
            hover:bg-slate-100
            dark:hover:bg-slate-800
            data-[state=open]:bg-slate-100
            dark:data-[state=open]:bg-slate-800
            focus-visible:ring-2
            focus-visible:ring-sky-500/50
          "
        >
          {userAvatar}

          <div className="hidden min-w-0 text-left md:block">
            <p
              className="
                max-w-32 truncate text-sm font-semibold
                text-slate-800 dark:text-slate-100
              "
            >
              {user.username}
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {roleLabel}
            </p>
          </div>

          <ChevronDown
            className="
              hidden size-4 text-slate-400 sm:block
            "
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={12}
        className="
          z-60 w-64 rounded-2xl p-2
          border-slate-200 bg-white shadow-xl
          dark:border-slate-700 dark:bg-slate-900
        "
      >
        <DropdownMenuLabel className="p-3">
          <div className="flex items-center gap-3">
            {userAvatar}

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-900 dark:text-white">
                {user.username}
              </p>

              <p className="truncate text-xs font-normal text-slate-500 dark:text-slate-400">
                {user.email}
              </p>

              <p className="mt-1 text-xs text-[#1679ae] dark:text-[#65c5f5]">
                {roleLabel}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="bg-slate-200 dark:bg-slate-700" />

        <DropdownMenuItem
          className={menuItemStyles}
          onSelect={() => navigate("/dashboard/account")}
        >
          <UserRound className="size-4" />
          Mi cuenta
        </DropdownMenuItem>

        <DropdownMenuItem
          className={menuItemStyles}
          onSelect={() => navigate("/dashboard/orders")}
        >
          <ShoppingBag className="size-4" />
          Mis pedidos
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-slate-200 dark:bg-slate-700" />

        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onSelect={(event) => {
            event.preventDefault();
            void logout();
          }}
          className="cursor-pointer rounded-lg px-3 py-2.5"
        >
          {isLoggingOut ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <LogOut className="size-4" />
          )}

          {isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;
