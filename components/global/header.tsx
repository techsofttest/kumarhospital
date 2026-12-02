"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NavigationDrawer } from "@/components/global/navigation-drawer";
import { HamburgerButton } from "@/components/global/hamburger-button";
import { useLayoutData } from "@/context/LayoutContext";

type MenuItem = {
  label: string;
  href: string;
};

type MenuCategory = {
  label: string;
  href: string;
  items?: MenuItem[];
};

export function Header() {
  const { layoutData } = useLayoutData();
  const menu: MenuCategory[] = layoutData?.menu ?? [];

  const navLinks: MenuCategory[] = [
    ...menu,
    { label: "Our Doctors", href: "/doctors" },
    { label: "Services", href: "/services" },
    { label: "Facilities", href: "/facilities" },
  ];

  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const isDetailPage =
    (pathname?.startsWith("/services/") &&
      pathname.split("/").filter(Boolean).length === 2) ||
    (pathname?.startsWith("/treatments/") &&
      pathname.split("/").filter(Boolean).length === 2);

  // Header should render with solid white background if scrolled OR on detail pages
  const isWhiteBg = isScrolled || isDetailPage;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setIsDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          isWhiteBg
            ? "bg-white text-[#061627] backdrop-blur-md border-b border-gray-200/80 shadow-xs"
            : "bg-gradient-to-b from-black/80 via-black/40 to-transparent text-white"
        }`}
      >
        <div className="relative mx-auto flex h-[64px] sm:h-[70px] lg:h-[74px] w-full max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-10 xl:px-20">
          {/* Left: Overlapping Vertical Logo with White Banner Shape */}
          <div className="relative z-30 shrink-0 self-start">
            <Link
              href="/"
              aria-label="Kumar Hospital Home"
              className={`group absolute top-0 left-0 flex flex-col items-center justify-start transition-all duration-300 hover:scale-[1.02] w-[96px] sm:w-[124px] lg:w-[144px] ${
                isScrolled
                  ? "h-[84px] sm:h-[108px] lg:h-[132px]"
                  : "h-[94px] sm:h-[118px] lg:h-[142px]"
              }`}
            >
              {/* White background shape with chevron/ribbon bottom */}
              <div className="absolute inset-0 bg-white [clip-path:polygon(0_0,100%_0,100%_calc(100%-10px),50%_100%,0_calc(100%-10px))] sm:[clip-path:polygon(0_0,100%_0,100%_calc(100%-14px),50%_100%,0_calc(100%-14px))]" />

              {/* Bottom V-edge border line only */}
              <svg
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[11px] sm:h-[15px] w-full"
                viewBox="0 0 100 15"
                preserveAspectRatio="none"
              >
                <polyline
                  points="0,1 50,14 100,1"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {/* Inner logo container scales smoothly inside the ribbon and clears bottom notch */}
              <div className="relative z-10 flex h-full w-full items-center justify-center px-2 pt-1.5 pb-3.5 sm:px-2.5 sm:pt-2 sm:pb-5">
                <div className="relative h-full w-full">
                  <Image
                    src="/logo/logo.png"
                    alt="Kumar Hospital"
                    fill
                    priority
                    sizes="(max-width: 640px) 96px, (max-width: 1024px) 124px, 144px"
                    className="object-contain object-center"
                  />
                </div>
              </div>
            </Link>

            {/* Spacer to reserve room for logo width */}
            <div className="w-[96px] sm:w-[124px] lg:w-[144px]" />
          </div>

          {/* Center: Desktop Navigation with Dropdowns (single-line on lg+) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center justify-center gap-3 xl:gap-6 min-w-0 flex-1"
          >
            {navLinks.map((navItem) => {
              const hasSubItems = Boolean(
                navItem.items && navItem.items.length > 0
              );
              const isOpen = openDropdown === navItem.label;

              if (hasSubItems) {
                return (
                  <div
                    key={navItem.label}
                    className="relative group py-2 shrink-0"
                    onMouseEnter={() => setOpenDropdown(navItem.label)}
                    onMouseLeave={() =>
                      setOpenDropdown((prev) =>
                        prev === navItem.label ? null : prev
                      )
                    }
                  >
                    <div className="flex items-center gap-1">
                      <Link
                        href={navItem.href}
                        className={`text-[12.5px] xl:text-[13.5px] font-medium whitespace-nowrap transition-colors ${
                          isWhiteBg
                            ? "text-[#4B5563] hover:text-[#061627]"
                            : "text-white/85 hover:text-white"
                        }`}
                      >
                        {navItem.label}
                      </Link>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-label={`Toggle ${navItem.label} menu`}
                        onClick={() =>
                          setOpenDropdown((prev) =>
                            prev === navItem.label ? null : navItem.label
                          )
                        }
                        className={`inline-flex items-center justify-center p-0.5 transition-colors ${
                          isWhiteBg
                            ? "text-[#4B5563] hover:text-[#061627]"
                            : "text-white/85 hover:text-white"
                        }`}
                      >
                        <Plus
                          size={14}
                          strokeWidth={3}
                          className={`transition-transform duration-300 ${
                            isOpen ? "rotate-45" : "group-hover:rotate-45"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Dropdown Menu */}
                    <div
                      className={`absolute top-full left-0 pt-3 z-50 transition-all duration-200 ${
                        isOpen
                          ? "block opacity-100"
                          : "hidden group-hover:block group-hover:opacity-100"
                      }`}
                    >
                      <div className="w-[270px] xl:w-[300px] max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-100px)] overflow-y-auto overscroll-contain rounded-[20px] border border-gray-100 bg-white p-3 shadow-xl text-[#061627] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                        <ul className="space-y-1">
                          {navItem.items!.map((subItem) => (
                            <li key={subItem.label}>
                              <Link
                                href={`/services${subItem.href}`}
                                onClick={() => setOpenDropdown(null)}
                                className="group/item flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium !text-[#061627] hover:bg-[#F4F5F7] hover:!text-[#CD9E57] transition-all"
                              >
                                <span className="!text-[#061627] group-hover/item:!text-[#CD9E57]">
                                  {subItem.label}
                                </span>

                                <ArrowUpRight
                                  size={13}
                                  className="text-gray-400 opacity-0 transition-all group-hover/item:opacity-100 group-hover/item:text-[#CD9E57] shrink-0"
                                />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={navItem.label}
                  href={navItem.href}
                  className={`flex items-center text-[12.5px] xl:text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isWhiteBg
                      ? "text-[#4B5563] hover:text-[#061627]"
                      : "text-white/85 hover:text-white"
                  }`}
                >
                  <span>{navItem.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Book Appointment Button + Animated Hamburger Button */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Button
              href="/book-appointment"
              variant={isWhiteBg ? "primary" : "white"}
              size="small"
              className="whitespace-nowrap px-3 sm:px-4 text-xs sm:text-sm transition-all duration-300"
            >
              <span className="hidden md:inline">Book an Appointment</span>
              <span className="md:hidden">Book</span>
            </Button>

            <HamburgerButton
              isOpen={isDrawerOpen}
              isScrolled={isWhiteBg}
              onClick={() => setIsDrawerOpen((prev) => !prev)}
            />
          </div>
        </div>
      </header>

      {/* Navigation Drawer Component */}
      <NavigationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </>
  );
}