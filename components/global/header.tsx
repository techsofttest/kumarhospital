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
  image?: string;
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
  const [activeMegaCategory, setActiveMegaCategory] = useState<string>("");

  const selectedMegaCategory =
    menu.find((c) => c.label === activeMegaCategory) ?? menu[0] ?? null;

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

  useEffect(() => {
    if (!openDropdown) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openDropdown]);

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
              const isServicesMegaMenu =
                !hasSubItems &&
                navItem.label === "Services" &&
                navItem.href === "/services" &&
                menu.length > 0;
              const isOpen = openDropdown === navItem.label;

              if (isServicesMegaMenu) {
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
                        onClick={() => setOpenDropdown(null)}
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
                        aria-label="Toggle Services megamenu"
                        onClick={() =>
                          setOpenDropdown((prev) =>
                            prev === navItem.label ? null : navItem.label
                          )
                        }
                        className={`inline-flex items-center justify-center p-0.5 transition-colors cursor-pointer ${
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

                    {/* Full-Width Services Megamenu Panel */}
                    <div
                      className={`fixed inset-x-0 top-[64px] sm:top-[70px] lg:top-[74px] z-50 transition-all duration-200 before:content-[''] before:absolute before:-top-5 before:inset-x-0 before:h-5 ${
                        isOpen
                          ? "block opacity-100"
                          : "hidden group-hover:block group-hover:opacity-100"
                      }`}
                    >
                      <div className="border-t border-b border-gray-200 bg-white shadow-2xl text-[#061627]">
                        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 xl:px-20 py-6">
                          <div className="grid grid-cols-12 gap-8">
                            {/* Left Column: Sub-services (Categories) */}
                            <div className="col-span-4 border-r border-gray-100 pr-6 space-y-1.5">
                              <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                Service Categories
                              </p>
                              {menu.map((category) => {
                                const isActiveCat =
                                  selectedMegaCategory?.label === category.label;
                                return (
                                  <button
                                    key={category.label}
                                    type="button"
                                    onClick={() =>
                                      setActiveMegaCategory(category.label)
                                    }
                                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-all cursor-pointer ${
                                      isActiveCat
                                        ? "bg-[#F4F5F7] text-[#CD9E57] ring-1 ring-[#CD9E57]/30"
                                        : "text-[#061627] hover:bg-gray-50"
                                    }`}
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      {category.image && (
                                        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                          <Image
                                            src={category.image}
                                            alt={category.label}
                                            fill
                                            unoptimized
                                            sizes="32px"
                                            className="object-cover"
                                          />
                                        </div>
                                      )}
                                      <span className="truncate">
                                        {category.label}
                                      </span>
                                    </div>
                                    <ArrowUpRight
                                      size={15}
                                      className={`shrink-0 transition-colors ${
                                        isActiveCat
                                          ? "text-[#CD9E57]"
                                          : "text-gray-400"
                                      }`}
                                    />
                                  </button>
                                );
                              })}

                              <div className="pt-3 mt-3 border-t border-gray-100 px-3">
                                <Link
                                  href="/services"
                                  onClick={() => setOpenDropdown(null)}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#061627] hover:text-[#CD9E57] transition-colors"
                                >
                                  <span>View All Services</span>
                                  <ArrowUpRight size={14} />
                                </Link>
                              </div>
                            </div>

                            {/* Right Column: Sub-sub-services for Clicked Category */}
                            <div className="col-span-8">
                              {selectedMegaCategory && (
                                <div>
                                  <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-[#061627]">
                                      {selectedMegaCategory.label}
                                    </h3>
                                    <Link
                                      href={selectedMegaCategory.href}
                                      onClick={() => setOpenDropdown(null)}
                                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#CD9E57] hover:underline"
                                    >
                                      <span>Explore Category</span>
                                      <ArrowUpRight size={13} />
                                    </Link>
                                  </div>

                                  <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 max-h-[calc(100dvh-220px)] overflow-y-auto pr-1">
                                    {(selectedMegaCategory.items ?? []).map(
                                      (subItem) => (
                                        <li key={subItem.label}>
                                          <Link
                                            href={`/services${subItem.href}`}
                                            onClick={() => setOpenDropdown(null)}
                                            className="group/item flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] font-medium !text-[#061627] hover:bg-[#F4F5F7] hover:!text-[#CD9E57] transition-all"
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
                                      )
                                    )}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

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