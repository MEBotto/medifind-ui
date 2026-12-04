import MediFindLogo from "@/components/branding/MediFindLogo";

import ThemeToggle from "@/components/ui/theme-toggle";

import Cart from "@/features/cart/components/CartButton";

import UserMenu from "@/components/layout/UserMenu";

import { LocationButton } from "@/features/location/components/LocationButton";

import { NotificationButton } from "@/features/notifications/components/NotificationButton";

import { SidebarTrigger } from "@/components/ui/sidebar";

import { useSidebar } from "@/components/ui/sidebar-context";

import { useAppSelector } from "@/app/hooks";

const Header = () => {
  const { isMobile } = useSidebar();

  const session = useAppSelector((state) => state.auth.session);

  const showCart = !session || session.user.role === "CUSTOMER";

  return (
    <header
      className="
        sticky top-0 z-40

        flex h-20 shrink-0 items-center

        border-b border-sidebar-border

        bg-sidebar text-sidebar-foreground

        transition-colors duration-200
      "
    >
      <div
        className="
          flex w-full min-w-0 items-center

          justify-between gap-2

          px-2 sm:gap-3 sm:px-6
        "
      >
        {/* Mobile navigation */}

        {isMobile && (
          <div className="flex shrink-0 items-center gap-3">
            <SidebarTrigger
              className="
                size-10 cursor-pointer
                rounded-xl

                text-[#1679ae]

                hover:bg-sky-100
                hover:text-[#1679ae]

                dark:text-[#65c5f5]
                dark:hover:bg-sky-500/10

                [&_svg]:size-6!
              "
            />

            <MediFindLogo
              className="
                hidden h-9 w-auto

                min-[630px]:block
              "
            />
          </div>
        )}

        {/* Header actions */}

        <div
          className="
            ml-auto flex min-w-0

            items-center gap-1.5

            sm:gap-4
          "
        >
          {/* Location */}

          <LocationButton />

          {/* Theme */}

          <ThemeToggle />

          {/* Customer cart */}

          {showCart && <Cart />}

          {/* Authenticated notifications */}

          {session && <NotificationButton />}

          {/* Vertical separator */}

          <div
            aria-hidden="true"
            className="
              hidden h-8 w-px shrink-0

              bg-slate-200

              sm:block

              dark:bg-slate-700
            "
          />

          {/* Account */}

          <UserMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;
