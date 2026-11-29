import MediFindLogo from "@/components/branding/MediFindLogo";
import ThemeToggle from "@/components/ui/theme-toggle";
import SearchBar from "@/components/common/SearchBar";
import Filter from "@/components/common/FilterButton";
import Cart from "@/features/cart/components/CartButton";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar-context";

type HeaderProps = {
  cartItemsCount: number;
};

const Header = ({ cartItemsCount }: HeaderProps) => {
  const { isMobile } = useSidebar();

  return (
    <header className="flex items-center bg-card/80 backdrop-blur-sm border-b border-border h-20 shrink-0">
      <div className="flex items-center justify-between w-full min-w-0 gap-4 px-4">
        {/* Mobile navigation */}
        {isMobile && (
          <div className="flex items-center gap-3 shrink-0">
            <SidebarTrigger
              className="
                                text-[#2b9ad5]
                                [&_svg]:size-7!
                                hover:bg-accent
                            "
            />

            <MediFindLogo className="h-12 w-auto hidden min-[630px]:block" />
          </div>
        )}

        {/* Search and actions */}
        <div className="flex items-center justify-end gap-4 min-w-0 flex-1">
          <SearchBar />

          <div className="flex items-center gap-3 shrink-0">
            <Filter />
            <ThemeToggle />
            <Cart cartItemsCount={cartItemsCount} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
