
"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";

import {
    ShoppingBasket,
    ShoppingCart,
    Menu,
    X,
    UserRound,
    LayoutDashboard,
    LogOut,
    ChevronDown,
    Package,
    ShoppingBag,
    ClipboardList,
    Users,
    Store,
    Tags,
    Bot,
    ArrowRight,
    Boxes,
    ChartNoAxesCombined,
    Wallet,
    TicketPercent,
    Sun,
    Moon,
    Settings,
    ImagePlus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import OfferPopup from "@/components/offer/offer-popup";

import {
    getCurrentSession,
    logoutUser,
    type CurrentSession,
} from "@/lib/api/auth.api";

import { getMyCart } from "@/lib/api/cart.api";
import { getGlobalSettings } from "@/lib/api/settings.api";

import { toast } from "sonner";

type UserRole = "CUSTOMER" | "STORE_MANAGER" | "ADMIN";

const customerLinks = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "My Cart", href: "/dashboard/cart", icon: ShoppingCart },
    { name: "My Orders", href: "/dashboard/orders", icon: Package },
    { name: "AI Assistant", href: "/dashboard/assistant", icon: Bot },
];

const managerLinks = [
    { name: "Overview", href: "/manager/dashboard", icon: LayoutDashboard },
    { name: "Add Product", href: "/manager/products/add", icon: Package },
    { name: "Manage Products", href: "/manager/products", icon: ShoppingBag },
    { name: "Inventory", href: "/manager/inventory", icon: Boxes },
    { name: "Orders", href: "/manager/orders", icon: ClipboardList },
    { name: "Coupons", href: "/manager/coupons", icon: TicketPercent },
    {
        name: "Sales & Analytics",
        href: "/manager/sales",
        icon: ChartNoAxesCombined,
    },
];

const adminLinks = [
    { name: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "User Management", href: "/admin/users", icon: Users },
    { name: "Store Management", href: "/admin/stores", icon: Store },
    { name: "Order Management", href: "/admin/orders", icon: ClipboardList },
    { name: "Sales & Analytics", href: "/admin/analytics", icon: ChartNoAxesCombined },
    { name: "Commission & Revenue", href: "/admin/commission", icon: Wallet },
    { name: "Coupon Management", href: "/admin/coupons", icon: TicketPercent },
    { name: "Offer Management", href: "/admin/offers", icon: ImagePlus },
    { name: "Category Management", href: "/admin/categories", icon: Tags },
    { name: "Website Settings", href: "/admin/settings", icon: Settings },
];

const dropdownVariants = {
    hidden: {
        opacity: 0,
        y: -8,
        scale: 0.96,
    },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.2,
            ease: "easeOut" as const,
        },
    },
    exit: {
        opacity: 0,
        y: -8,
        scale: 0.96,
        transition: {
            duration: 0.15,
        },
    },
};

const sidebarVariants = {
    hidden: {
        x: "100%",
    },
    visible: {
        x: 0,
        transition: {
            type: "spring" as const,
            stiffness: 300,
            damping: 30,
        },
    },
    exit: {
        x: "100%",
        transition: {
            duration: 0.25,
            ease: "easeInOut" as const,
        },
    },
};

const itemVariants = {
    hidden: {
        opacity: 0,
        x: 15,
    },
    visible: {
        opacity: 1,
        x: 0,
    },
};

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();

    const { resolvedTheme, setTheme } = useTheme();

    const [mounted, setMounted] = useState(false);
    const isDark = mounted && resolvedTheme === "dark";

    const [session, setSession] = useState<CurrentSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const [cartCount, setCartCount] = useState(0);

    const [websiteName, setWebsiteName] = useState("GreenBasket");
    const [websiteTagline, setWebsiteTagline] = useState("FRESHNESS EVERY DAY");
    const [websiteLogo, setWebsiteLogo] = useState("");

    const desktopProfileRef = useRef<HTMLDivElement>(null);
    const mobileProfileRef = useRef<HTMLDivElement>(null);
    const sidebarRef = useRef<HTMLElement>(null);

    const role = session?.user.role as UserRole | undefined;

    const isCustomer = role === "CUSTOMER";
    const isManager = role === "STORE_MANAGER";
    const isAdmin = role === "ADMIN";

    const logoHref = isAdmin
        ? "/admin/dashboard"
        : isManager
            ? "/manager/dashboard"
            : "/";

    const profileHref =
        role === "ADMIN"
            ? "/admin/profile"
            : role === "STORE_MANAGER"
                ? "/manager/profile"
                : "/dashboard/profile";

    const sidebarLinks = useMemo(() => {
        if (role === "ADMIN") return adminLinks;
        if (role === "STORE_MANAGER") return managerLinks;
        if (role === "CUSTOMER") return customerLinks;
        return [];
    }, [role]);

    useEffect(() => {
        setMounted(true);
    }, []);

    const toggleTheme = () => {
        if (!mounted) return;
        setTheme(isDark ? "light" : "dark");
    };

    const themeToggleButton = (
        <motion.button
            type="button"
            onClick={toggleTheme}
            whileHover={{ scale: 1.08, rotate: 8 }}
            whileTap={{ scale: 0.9 }}
            aria-label={
                !mounted
                    ? "Toggle theme"
                    : isDark
                        ? "Switch to light mode"
                        : "Switch to dark mode"
            }
            title="Toggle theme"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-accent"
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={!mounted ? "loading" : isDark ? "sun" : "moon"}
                    initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                >
                    {!mounted ? (
                        <Moon size={20} />
                    ) : isDark ? (
                        <Sun size={20} />
                    ) : (
                        <Moon size={20} />
                    )}
                </motion.span>
            </AnimatePresence>
        </motion.button>
    );

    // Load Global Website Settings
    useEffect(() => {
        let isMounted = true;

        const fetchSettings = async () => {
            try {
                const response = await getGlobalSettings();
                const general = response.data.settings.general;

                if (isMounted) {
                    setWebsiteName(general.websiteName || "GreenBasket");
                    setWebsiteTagline(general.tagline || "FRESHNESS EVERY DAY");
                    setWebsiteLogo(general.logoUrl || "");
                }
            } catch (error) {
                console.error("Failed to load website settings:", error);
            }
        };

        fetchSettings();

        return () => {
            isMounted = false;
        };
    }, []);

    // Load Current Session
    useEffect(() => {
        let isMounted = true;

        const checkSession = async () => {
            try {
                const currentSession = await getCurrentSession();

                if (isMounted) {
                    setSession(currentSession);
                }
            } catch (error) {
                console.error("Failed to load current session:", error);

                if (isMounted) {
                    setSession(null);
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        checkSession();

        const handleAuthChanged = () => {
            checkSession();
        };

        window.addEventListener("auth-changed", handleAuthChanged);

        return () => {
            isMounted = false;
            window.removeEventListener("auth-changed", handleAuthChanged);
        };
    }, []);

    // Load Cart Count
    useEffect(() => {
        if (isLoading) return;

        if (!isCustomer) {
            setCartCount(0);
            return;
        }

        let isMounted = true;

        const fetchCartCount = async () => {
            try {
                const response = await getMyCart();

                if (isMounted) {
                    const items = response.data?.cart?.items || [];
                    setCartCount(items.length);
                }
            } catch (error) {
                console.error("Failed to load cart count:", error);

                if (isMounted) {
                    setCartCount(0);
                }
            }
        };

        fetchCartCount();

        const handleCartUpdated = () => {
            fetchCartCount();
        };

        window.addEventListener("cart-updated", handleCartUpdated);

        return () => {
            isMounted = false;
            window.removeEventListener("cart-updated", handleCartUpdated);
        };
    }, [isCustomer, isLoading, session]);

    // Close Menus When Clicking Outside
    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            const target = event.target as Node;

            const clickedInsideDesktop =
                desktopProfileRef.current?.contains(target) ?? false;

            const clickedInsideMobile =
                mobileProfileRef.current?.contains(target) ?? false;

            const clickedInsideSidebar =
                sidebarRef.current?.contains(target) ?? false;

            if (!clickedInsideDesktop && !clickedInsideMobile) {
                setProfileMenuOpen(false);
            }

            if (!clickedInsideSidebar && sidebarOpen) {
                setSidebarOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [sidebarOpen]);

    // Close Menus After Route Change
    useEffect(() => {
        setProfileMenuOpen(false);
        setSidebarOpen(false);
    }, [pathname]);

    const closeMenus = () => {
        setProfileMenuOpen(false);
        setSidebarOpen(false);
    };

    const toggleProfileMenu = () => {
        setProfileMenuOpen((previous) => !previous);
        setSidebarOpen(false);
    };

    const toggleSidebar = () => {
        setSidebarOpen((previous) => !previous);
        setProfileMenuOpen(false);
    };

    // Logout
    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);

            await logoutUser();

            setSession(null);
            setCartCount(0);
            closeMenus();

            window.dispatchEvent(new Event("auth-changed"));

            toast.success("Logged out successfully!");

            router.replace("/");
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Logout failed. Please try again.",
            );
        } finally {
            setIsLoggingOut(false);
        }
    };

    // Cart Badge
    const cartBadge = (isMobile = false) => (
        <motion.span
            key={cartCount}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 20 }}
            className={`absolute flex items-center justify-center rounded-full bg-[#16834a] font-bold text-white ${isMobile
                    ? "-right-0.5 -top-0.5 size-[17px] text-[9px]"
                    : "-right-1 -top-1 size-[19px] text-[10px]"
                }`}
        >
            {cartCount > 99 ? "99+" : cartCount}
        </motion.span>
    );

    // Profile Dropdown
    const profileDropdown = (
        <>
            <div className="border-b border-border px-3 py-3">
                <p className="truncate text-sm font-bold text-foreground">
                    {session?.user.name}
                </p>

                <p className="truncate text-xs text-muted-foreground">
                    {session?.user.email}
                </p>
            </div>

            <motion.button
                type="button"
                disabled={isLoggingOut}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
            >
                <LogOut size={17} />
                {isLoggingOut ? "Logging out..." : "Logout"}
            </motion.button>
        </>
    );

    return (
        <>
            <motion.header
                initial={{ opacity: 0, y: -18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="sticky top-0 z-50 w-full border-b border-border bg-background/95 text-foreground backdrop-blur-xl"
            >
                <div className="mx-auto flex h-[68px] max-w-[1440px] items-center px-4 sm:h-[72px] sm:px-6 lg:px-10">

                    {/* Dynamic Website Logo */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Link
                            href={logoHref}
                            className="group flex shrink-0 items-center gap-2.5"
                        >
                            {websiteLogo ? (
                                <motion.img
                                    whileHover={{ rotate: 5, scale: 1.08 }}
                                    src={websiteLogo}
                                    alt={websiteName}
                                    className="size-10 shrink-0 rounded-xl object-contain"
                                />
                            ) : (
                                <motion.div
                                    whileHover={{ rotate: 10, scale: 1.08 }}
                                    className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#16834a] text-white shadow-lg shadow-green-900/15"
                                >
                                    <ShoppingBasket size={24} strokeWidth={2.2} />
                                </motion.div>
                            )}

                            <div className="flex min-w-0 flex-col leading-none">
                                <span className="max-w-[180px] truncate text-[20px] font-extrabold tracking-[-0.8px] sm:text-[22px]">
                                    {websiteName
                                        .trim()
                                        .replace(/([a-z])([A-Z])/g, "$1 $2")
                                        .split(/\s+/)
                                        .filter(Boolean)
                                        .map((word, index) => (
                                            <span
                                                key={`${word}-${index}`}
                                                className={
                                                    index === 0
                                                        ? "text-foreground"
                                                        : "bg-gradient-to-r from-[#16a34a] via-[#22a65a] to-[#0d9488] bg-clip-text text-transparent"
                                                }
                                            >
                                                {index > 0 && " "}
                                                {word}
                                            </span>
                                        ))}
                                </span>

                                <span className="mt-1 max-w-[200px] truncate text-[9px] font-medium tracking-[1.8px] text-muted-foreground sm:text-[10px]">
                                    {websiteTagline}
                                </span>
                            </div>
                        </Link>
                    </motion.div>

                    {/* Desktop Navigation */}
                    {(!session || isCustomer) && (
                        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex">
                            <motion.div whileHover={{ y: -2 }}>
                                <Link
                                    href="/shop"
                                    className={`text-sm font-semibold transition-colors ${pathname.startsWith("/shop")
                                            ? "text-[#16834a]"
                                            : "text-muted-foreground hover:text-[#16834a]"
                                        }`}
                                >
                                    Shop
                                </Link>
                            </motion.div>

                            {isCustomer && (
                                <motion.div whileHover={{ y: -2 }}>
                                    <Link
                                        href="/dashboard"
                                        className={`text-sm font-semibold transition-colors ${pathname.startsWith("/dashboard")
                                                ? "text-[#16834a]"
                                                : "text-muted-foreground hover:text-[#16834a]"
                                            }`}
                                    >
                                        Dashboard
                                    </Link>
                                </motion.div>
                            )}
                        </nav>
                    )}

                    {/* Desktop Actions */}
                    <div className="ml-auto hidden items-center gap-3 lg:flex">
                        {!isLoading && (!session || isCustomer) && (
                            <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.9 }}>
                                <Link
                                    href={session ? "/dashboard/cart" : "/login"}
                                    className="relative flex size-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-[#16834a] hover:bg-accent"
                                    aria-label={`Shopping cart, ${cartCount} items`}
                                >
                                    <ShoppingCart size={20} />
                                    {isCustomer && cartCount > 0 && cartBadge()}
                                </Link>
                            </motion.div>
                        )}

                        {themeToggleButton}

                        {!isLoading && session && (
                            <div ref={desktopProfileRef} className="relative">
                                <motion.button
                                    type="button"
                                    onClick={toggleProfileMenu}
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    aria-expanded={profileMenuOpen}
                                    aria-label="Open profile menu"
                                    className="flex items-center gap-2 rounded-full border border-border py-1.5 pl-2 pr-3 transition-colors hover:bg-accent"
                                >
                                    {session.user.image ? (
                                        <img
                                            src={session.user.image}
                                            alt={session.user.name}
                                            className="size-9 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex size-9 items-center justify-center rounded-full bg-accent text-[#16834a]">
                                            <UserRound size={19} />
                                        </div>
                                    )}

                                    <span className="max-w-[110px] truncate text-sm font-semibold text-foreground">
                                        {session.user.name}
                                    </span>

                                    <motion.span
                                        animate={{ rotate: profileMenuOpen ? 180 : 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <ChevronDown size={15} className="text-muted-foreground" />
                                    </motion.span>
                                </motion.button>

                                <AnimatePresence>
                                    {profileMenuOpen && (
                                        <motion.div
                                            variants={dropdownVariants}
                                            initial="hidden"
                                            animate="visible"
                                            exit="exit"
                                            className="absolute right-0 top-full z-[80] mt-3 w-56 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl"
                                        >
                                            {profileDropdown}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        {!isLoading && !session && (
                            <>
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Link href="/login">
                                        <Button
                                            variant="ghost"
                                            className="h-10 rounded-full px-5 font-semibold text-foreground hover:bg-accent"
                                        >
                                            Login
                                        </Button>
                                    </Link>
                                </motion.div>

                                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                                    <Link href="/register">
                                        <Button className="h-10 rounded-full bg-[#16834a] px-5 font-semibold text-white shadow-md hover:bg-[#116b3b]">
                                            Get Started
                                            <motion.span
                                                className="ml-1 inline-flex"
                                                whileHover={{ x: 4 }}
                                            >
                                                <ArrowRight size={16} />
                                            </motion.span>
                                        </Button>
                                    </Link>
                                </motion.div>
                            </>
                        )}
                    </div>

                    {/* Mobile Actions */}
                    <div className="ml-auto flex items-center gap-2 lg:hidden">
                        {!isLoading && (!session || isCustomer) && (
                            <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }}>
                                <Link
                                    href={session ? "/dashboard/cart" : "/login"}
                                    className="relative flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent"
                                    aria-label={`Shopping cart, ${cartCount} items`}
                                >
                                    <ShoppingCart size={21} />
                                    {isCustomer && cartCount > 0 && cartBadge(true)}
                                </Link>
                            </motion.div>
                        )}

                        {!isLoading && session && (
                            <div ref={mobileProfileRef} className="relative">
                                <motion.button
                                    type="button"
                                    onClick={toggleProfileMenu}
                                    whileHover={{ scale: 1.08 }}
                                    whileTap={{ scale: 0.92 }}
                                    aria-label="Profile menu"
                                    aria-expanded={profileMenuOpen}
                                    className="flex size-10 items-center justify-center overflow-hidden rounded-full border border-border bg-accent text-[#16834a]"
                                >
                                    {session.user.image ? (
                                        <img
                                            src={session.user.image}
                                            alt={session.user.name}
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <UserRound size={21} />
                                    )}
                                </motion.button>

                                <AnimatePresence>
                                    {profileMenuOpen && (
                                        <motion.div
                                            variants={dropdownVariants}
                                            initial="hidden"
                                            animate="visible"
                                            exit="exit"
                                            className="absolute right-0 top-full z-[80] mt-3 w-52 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl"
                                        >
                                            {profileDropdown}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        <motion.button
                            type="button"
                            onClick={toggleSidebar}
                            whileTap={{ scale: 0.85 }}
                            aria-label="Toggle navigation menu"
                            aria-expanded={sidebarOpen}
                            className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-accent"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                    key={sidebarOpen ? "close" : "menu"}
                                    initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                                    exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {sidebarOpen ? <X size={21} /> : <Menu size={22} />}
                                </motion.span>
                            </AnimatePresence>
                        </motion.button>
                    </div>
                </div>

                {/* Mobile Sidebar Overlay */}
                <AnimatePresence>
                    {sidebarOpen && (
                        <motion.button
                            type="button"
                            aria-label="Close sidebar"
                            onClick={() => setSidebarOpen(false)}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] lg:hidden"
                        />
                    )}
                </AnimatePresence>

                {/* Mobile Sidebar */}
                <AnimatePresence>
                    {sidebarOpen && (
                        <motion.aside
                            ref={sidebarRef}
                            variants={sidebarVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="fixed right-0 top-0 z-[70] flex h-dvh w-[290px] max-w-[85vw] flex-col border-l border-border bg-background text-foreground shadow-2xl lg:hidden"
                        >
                            {/* Sidebar Header */}
                            <div className="flex items-center justify-between border-b border-border px-5 py-5">
                                <div className="min-w-0">
                                    <p className="truncate text-lg font-extrabold text-foreground">
                                        {session
                                            ? isManager
                                                ? "Manager Panel"
                                                : isAdmin
                                                    ? "Admin Panel"
                                                    : "My Account"
                                            : `Welcome to ${websiteName}`}
                                    </p>

                                    <p className="mt-1 truncate text-xs text-muted-foreground">
                                        {session
                                            ? "Manage your account"
                                            : websiteTagline}
                                    </p>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                    {themeToggleButton}

                                    <motion.button
                                        type="button"
                                        whileHover={{ rotate: 90 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setSidebarOpen(false)}
                                        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-muted-foreground hover:bg-accent/80"
                                        aria-label="Close sidebar"
                                    >
                                        <X size={19} />
                                    </motion.button>
                                </div>
                            </div>

                            {/* User Information */}
                            {session && (
                                <div className="mx-4 mt-5 flex items-center gap-3 rounded-2xl bg-accent p-3">
                                    {session.user.image ? (
                                        <img
                                            src={session.user.image}
                                            alt={session.user.name}
                                            className="size-11 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex size-11 items-center justify-center rounded-full bg-background text-[#16834a]">
                                            <UserRound size={21} />
                                        </div>
                                    )}

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-foreground">
                                            {session.user.name}
                                        </p>

                                        <p className="truncate text-xs text-muted-foreground">
                                            {session.user.email}
                                        </p>

                                        <p className="mt-1 truncate text-[10px] font-semibold uppercase tracking-wide text-[#16834a]">
                                            {role?.replace("_", " ") || "CUSTOMER"}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Navigation */}
                            <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain px-4 py-5">
                                {session ? (
                                    <>
                                        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
                                            {role === "CUSTOMER" ? "My Account" : "Dashboard Menu"}
                                        </p>

                                        {sidebarLinks.map((item, index) => {
                                            const Icon = item.icon;

                                            const isActive =
                                                pathname === item.href ||
                                                (item.href !== "/dashboard" &&
                                                    item.href !== "/manager/dashboard" &&
                                                    item.href !== "/admin/dashboard" &&
                                                    pathname.startsWith(item.href + "/"));

                                            return (
                                                <motion.div
                                                    key={item.href}
                                                    variants={itemVariants}
                                                    initial="hidden"
                                                    animate="visible"
                                                    transition={{
                                                        duration: 0.25,
                                                        delay: index * 0.045,
                                                    }}
                                                >
                                                    <Link
                                                        href={item.href}
                                                        onClick={closeMenus}
                                                        className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${isActive
                                                                ? "bg-accent text-[#16834a]"
                                                                : "text-muted-foreground hover:bg-accent hover:text-[#16834a]"
                                                            }`}
                                                    >
                                                        <Icon size={19} />
                                                        {item.name}
                                                    </Link>
                                                </motion.div>
                                            );
                                        })}

                                        {/* Customer Only Account Links */}
                                        {isCustomer && (
                                            <>
                                                <div className="my-4 border-t border-border" />

                                                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
                                                    Account
                                                </p>

                                                <motion.div variants={itemVariants} initial="hidden" animate="visible">
                                                    <Link
                                                        href={profileHref}
                                                        onClick={closeMenus}
                                                        className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${pathname === profileHref ||
                                                                pathname.startsWith(profileHref + "/")
                                                                ? "bg-accent text-[#16834a]"
                                                                : "text-muted-foreground hover:bg-accent hover:text-[#16834a]"
                                                            }`}
                                                    >
                                                        <UserRound size={19} />
                                                        My Profile
                                                    </Link>
                                                </motion.div>

                                                <motion.div variants={itemVariants} initial="hidden" animate="visible">
                                                    <Link
                                                        href="/"
                                                        onClick={closeMenus}
                                                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-[#16834a]"
                                                    >
                                                        <ShoppingBag size={19} />
                                                        Back to Website
                                                    </Link>
                                                </motion.div>
                                            </>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
                                            Explore {websiteName}
                                        </p>

                                        <motion.div variants={itemVariants} initial="hidden" animate="visible">
                                            <Link
                                                href="/shop"
                                                onClick={closeMenus}
                                                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-[#16834a]"
                                            >
                                                <ShoppingBag size={19} />
                                                Shop
                                            </Link>
                                        </motion.div>

                                        <div className="my-4 border-t border-border" />

                                        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
                                            Your Account
                                        </p>

                                        <motion.div variants={itemVariants} initial="hidden" animate="visible">
                                            <Link
                                                href="/login"
                                                onClick={closeMenus}
                                                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-[#16834a]"
                                            >
                                                <UserRound size={19} />
                                                Login
                                            </Link>
                                        </motion.div>

                                        <motion.div variants={itemVariants} initial="hidden" animate="visible">
                                            <Link
                                                href="/register"
                                                onClick={closeMenus}
                                                className="flex items-center gap-3 rounded-xl bg-[#16834a] px-3 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#116b3b]"
                                            >
                                                <ArrowRight size={19} />
                                                Register
                                            </Link>
                                        </motion.div>
                                    </>
                                )}
                            </nav>

                            {/* Sidebar Footer */}
                            {session && (
                                <div className="border-t border-border p-4">
                                    <motion.button
                                        type="button"
                                        disabled={isLoggingOut}
                                        whileHover={{ x: 4 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                                    >
                                        <LogOut size={19} />
                                        {isLoggingOut ? "Logging out..." : "Logout"}
                                    </motion.button>
                                </div>
                            )}
                        </motion.aside>
                    )}
                </AnimatePresence>
            </motion.header>

            {/* Customer Offer Popup */}
            {!isLoading && <OfferPopup isCustomer={isCustomer} />}
        </>
    );
}
