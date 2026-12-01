import MediFindLogo from "@/components/branding/MediFindLogo";
import ThemeToggle from "@/components/ui/theme-toggle";
import Cart from "@/features/cart/components/CartButton";
import UserMenu from "@/components/layout/UserMenu";

import { LocationButton } from "@/features/location/components/LocationButton";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar-context";

import { useAppSelector } from "@/app/hooks";
import { selectCartQuantity } from "@/features/cart/cartSlice";

const Header = () => {
  const { isMobile } = useSidebar();

  const cartItemsCount = useAppSelector(selectCartQuantity);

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
          justify-between gap-3 px-3 sm:px-6
        "
      >
        {/* Mobile navigation */}
        {isMobile && (
          <div className="flex shrink-0 items-center gap-3">
            <SidebarTrigger
              className="
                size-10 rounded-xl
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
        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          <LocationButton />

          <ThemeToggle />

          <Cart cartItemsCount={cartItemsCount} />

          {/* Vertical separator */}
          <div
            aria-hidden="true"
            className="
              h-8 w-px
              bg-slate-200 dark:bg-slate-700
            "
          />

          <UserMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;
