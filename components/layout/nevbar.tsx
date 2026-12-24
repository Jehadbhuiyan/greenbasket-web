
"use client";

import Link from "next/link";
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
} from "lucide-react";

import { Button } from "@/components/ui/button";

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
    {
        name: "Overview",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "User Management",
        href: "/admin/users",
        icon: Users,
    },
    {
        name: "Store Management",
        href: "/admin/stores",
        icon: Store,
    },
    {
        name: "Order Management",
        href: "/admin/orders",
        icon: ClipboardList,
    },
    {
        name: "Sales & Analytics",
        href: "/admin/analytics",
        icon: ChartNoAxesCombined,
    },
    {
        name: "Commission & Revenue",
        href: "/admin/commission",
        icon: Wallet,
    },
    {
        name: "Coupon Management",
        href: "/admin/coupons",
        icon: TicketPercent,
    },
    {
        name: "Category Management",
        href: "/admin/categories",
        icon: Tags,
    },
    {
        name: "Website Settings",
        href: "/admin/settings",
        icon: Settings,
    },
];

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();

    const { resolvedTheme, setTheme } = useTheme();

    // Theme State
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

    // Theme Hydration
    useEffect(() => {
        setMounted(true);
    }, []);

    // Toggle Theme
    const toggleTheme = () => {
        if (!mounted) return;

        setTheme(isDark ? "light" : "dark");
    };

    // Theme Toggle Button
    const themeToggleButton = (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={
                !mounted
                    ? "Toggle theme"
                    : isDark
                        ? "Switch to light mode"
                        : "Switch to dark mode"
            }
            title={
                !mounted
                    ? "Toggle theme"
                    : isDark
                        ? "Switch to light mode"
                        : "Switch to dark mode"
            }
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-all hover:bg-accent hover:text-accent-foreground"
        >
            {!mounted ? (
                <Moon size={20} />
            ) : isDark ? (
                <Sun size={20} />
            ) : (
                <Moon size={20} />
            )}
        </button>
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

                console.log("========== GREENBASKET SESSION DEBUG ==========");
                console.log("CURRENT SESSION:", currentSession);
                console.log("CURRENT USER:", currentSession?.user);
                console.log("USER NAME:", currentSession?.user?.name);
                console.log("USER EMAIL:", currentSession?.user?.email);
                console.log("USER IMAGE:", currentSession?.user?.image);
                console.log("USER ROLE:", currentSession?.user?.role);
                console.log("================================================");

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
        <span
            className={`absolute flex items-center justify-center rounded-full bg-[#16834a] font-bold text-white ${isMobile
                ? "-right-0.5 -top-0.5 size-[17px] text-[9px]"
                : "-right-1 -top-1 size-[19px] text-[10px]"
                }`}
        >
            {cartCount > 99 ? "99+" : cartCount}
        </span>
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

            <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
            >
                <LogOut size={17} />
                {isLoggingOut ? "Logging out..." : "Logout"}
            </button>
        </>
    );

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 text-foreground backdrop-blur-xl">
            <div className="mx-auto flex h-[68px] max-w-[1440px] items-center px-4 sm:h-[72px] sm:px-6 lg:px-10">

                {/* Dynamic Website Logo */}
                <Link
                    href={logoHref}
                    className="group flex shrink-0 items-center gap-2.5"
                >
                    {websiteLogo ? (
                        <img
                            src={websiteLogo}
                            alt={websiteName}
                            className="size-10 shrink-0 rounded-xl object-contain"
                        />
                    ) : (
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#16834a] text-white shadow-lg shadow-green-900/15 transition-transform duration-300 group-hover:rotate-6">
                            <ShoppingBasket size={24} strokeWidth={2.2} />
                        </div>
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

                {/* Desktop Navigation */}
                {(!session || isCustomer) && (
                    <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex">
                        <Link
                            href="/shop"
                            className={`text-sm font-semibold transition-colors ${pathname.startsWith("/shop")
                                ? "text-[#16834a]"
                                : "text-muted-foreground hover:text-[#16834a]"
                                }`}
                        >
                            Shop
                        </Link>

                        {isCustomer && (
                            <Link
                                href="/dashboard"
                                className={`text-sm font-semibold transition-colors ${pathname.startsWith("/dashboard")
                                    ? "text-[#16834a]"
                                    : "text-muted-foreground hover:text-[#16834a]"
                                    }`}
                            >
                                Dashboard
                            </Link>
                        )}
                    </nav>
                )}

                {/* Desktop Actions */}
                <div className="ml-auto hidden items-center gap-3 lg:flex">

                    {/* Cart - Visible Before Login Too */}
                    {!isLoading && (!session || isCustomer) && (
                        <Link
                            href={session ? "/dashboard/cart" : "/login"}
                            className="relative flex size-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-all hover:border-[#16834a] hover:bg-accent"
                            aria-label={`Shopping cart, ${cartCount} items`}
                        >
                            <ShoppingCart size={20} />
                            {isCustomer && cartCount > 0 && cartBadge()}
                        </Link>
                    )}

                    {/* Desktop Theme Toggle */}
                    {themeToggleButton}

                    {!isLoading && session && (
                        <div ref={desktopProfileRef} className="relative">
                            <button
                                type="button"
                                onClick={toggleProfileMenu}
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

                                <ChevronDown
                                    size={15}
                                    className={`text-muted-foreground transition-transform ${profileMenuOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            {profileMenuOpen && (
                                <div className="absolute right-0 top-full z-[80] mt-3 w-56 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl">
                                    {profileDropdown}
                                </div>
                            )}
                        </div>
                    )}

                    {!isLoading && !session && (
                        <>
                            <Link href="/login">
                                <Button
                                    variant="ghost"
                                    className="h-10 rounded-full px-5 font-semibold text-foreground hover:bg-accent"
                                >
                                    Login
                                </Button>
                            </Link>

                            <Link href="/register">
                                <Button className="h-10 rounded-full bg-[#16834a] px-5 font-semibold text-white shadow-md hover:bg-[#116b3b]">
                                    Get Started
                                    <ArrowRight size={16} className="ml-1" />
                                </Button>
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Actions */}
                <div className="ml-auto flex items-center gap-2 lg:hidden">

                    {/* Cart - Visible Before Login Too */}
                    {!isLoading && (!session || isCustomer) && (
                        <Link
                            href={session ? "/dashboard/cart" : "/login"}
                            className="relative flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent"
                            aria-label={`Shopping cart, ${cartCount} items`}
                        >
                            <ShoppingCart size={21} />
                            {isCustomer && cartCount > 0 && cartBadge(true)}
                        </Link>
                    )}

                    {!isLoading && session && (
                        <div ref={mobileProfileRef} className="relative">
                            <button
                                type="button"
                                onClick={toggleProfileMenu}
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
                            </button>

                            {profileMenuOpen && (
                                <div className="absolute right-0 top-full z-[80] mt-3 w-52 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl">
                                    {profileDropdown}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Hamburger */}
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        aria-label="Toggle navigation menu"
                        aria-expanded={sidebarOpen}
                        className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-accent"
                    >
                        {sidebarOpen ? <X size={21} /> : <Menu size={22} />}
                    </button>
                </div>
            </div>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] lg:hidden"
                />
            )}

            {/* Mobile Sidebar */}
            <aside
                ref={sidebarRef}
                inert={!sidebarOpen}
                aria-hidden={!sidebarOpen}
                className={`fixed right-0 top-0 z-[70] flex h-dvh w-[290px] max-w-[85vw] flex-col border-l border-border bg-background text-foreground shadow-2xl transition-[transform,visibility] duration-300 ease-in-out lg:hidden ${sidebarOpen
                    ? "visible translate-x-0 pointer-events-auto"
                    : "invisible translate-x-full pointer-events-none"
                    }`}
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
                        {/* Mobile Sidebar Theme Toggle */}
                        {themeToggleButton}

                        <button
                            type="button"
                            onClick={() => setSidebarOpen(false)}
                            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-muted-foreground hover:bg-accent/80"
                            aria-label="Close sidebar"
                        >
                            <X size={19} />
                        </button>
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
                                {role === "CUSTOMER"
                                    ? "My Account"
                                    : "Dashboard Menu"}
                            </p>

                            {sidebarLinks.map((item) => {
                                const Icon = item.icon;

                                const isActive =
                                    pathname === item.href ||
                                    (item.href !== "/dashboard" &&
                                        item.href !== "/manager/dashboard" &&
                                        item.href !== "/admin/dashboard" &&
                                        pathname.startsWith(item.href + "/"));

                                return (
                                    <Link
                                        key={item.href}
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
                                );
                            })}

                            {/* Customer Only Account Links */}
                            {isCustomer && (
                                <>
                                    <div className="my-4 border-t border-border" />

                                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
                                        Account
                                    </p>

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

                                    <Link
                                        href="/"
                                        onClick={closeMenus}
                                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-[#16834a]"
                                    >
                                        <ShoppingBag size={19} />
                                        Back to Website
                                    </Link>
                                </>
                            )}
                        </>
                    ) : (
                        <>
                            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
                                Explore {websiteName}
                            </p>

                            <Link
                                href="/shop"
                                onClick={closeMenus}
                                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-[#16834a]"
                            >
                                <ShoppingBag size={19} />
                                Shop
                            </Link>

                            <div className="my-4 border-t border-border" />

                            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
                                Your Account
                            </p>

                            <Link
                                href="/login"
                                onClick={closeMenus}
                                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-[#16834a]"
                            >
                                <UserRound size={19} />
                                Login
                            </Link>

                            <Link
                                href="/register"
                                onClick={closeMenus}
                                className="flex items-center gap-3 rounded-xl bg-[#16834a] px-3 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#116b3b]"
                            >
                                <ArrowRight size={19} />
                                Register
                            </Link>
                        </>
                    )}
                </nav>

                {/* Sidebar Footer */}
                {session && (
                    <div className="border-t border-border p-4">
                        <button
                            type="button"
                            disabled={isLoggingOut}
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                        >
                            <LogOut size={19} />
                            {isLoggingOut ? "Logging out..." : "Logout"}
                        </button>
                    </div>
                )}
            </aside>
        </header>
    );
}
