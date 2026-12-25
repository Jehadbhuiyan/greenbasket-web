
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Boxes,
    ClipboardList,
    ChartNoAxesCombined,
    Users,
    Store,
    Tags,
    Wallet,
    UserRound,
    Settings,
    LogOut,
    Leaf,
    ChevronLeft,
    ChevronRight,
    TicketPercent,
    ImagePlus,
} from "lucide-react";
import { useState } from "react";

type MenuItem = {
    label: string;
    href: string;
    icon: React.ElementType;
};

export default function DashboardSidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    const isAdmin = pathname.startsWith("/admin");
    const isManager = pathname.startsWith("/manager");

    const role = isAdmin
        ? "ADMIN"
        : isManager
            ? "STORE MANAGER"
            : "CUSTOMER";

    const menus: MenuItem[] = isAdmin
        ? [
            {
                label: "Overview",
                href: "/admin/dashboard",
                icon: LayoutDashboard,
            },
            {
                label: "User Management",
                href: "/admin/users",
                icon: Users,
            },
            {
                label: "Store Management",
                href: "/admin/stores",
                icon: Store,
            },
            {
                label: "Order Management",
                href: "/admin/orders",
                icon: ClipboardList,
            },
            {
                label: "Sales & Analytics",
                href: "/admin/analytics",
                icon: ChartNoAxesCombined,
            },
            {
                label: "Commission & Revenue",
                href: "/admin/commission",
                icon: Wallet,
            },
            {
                label: "Coupon Management",
                href: "/admin/coupons",
                icon: TicketPercent,
            },
            {
                label: "Category Management",
                href: "/admin/categories",
                icon: Tags,
            },
            {
                label: "Offer Management",
                href: "/admin/offers",
                icon: ImagePlus,
            },
            {
                label: "Website Settings",
                href: "/admin/settings",
                icon: Settings,
            },
        ]
        : isManager
            ? [
                { label: "Overview", href: "/manager/dashboard", icon: LayoutDashboard },
                { label: "Add Product", href: "/manager/products/add", icon: Package },
                { label: "Manage Products", href: "/manager/products", icon: ShoppingBag },
                { label: "Inventory", href: "/manager/inventory", icon: Boxes },
                { label: "Orders", href: "/manager/orders", icon: ClipboardList },
                { label: "Coupons", href: "/manager/coupons", icon: TicketPercent },
                { label: "Sales & Analytics", href: "/manager/sales", icon: ChartNoAxesCombined },
            ]
            : [
                { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
                { label: "My Cart", href: "/dashboard/cart", icon: ShoppingBag },
                { label: "My Orders", href: "/dashboard/orders", icon: ClipboardList },
                { label: "AI Assistant", href: "/dashboard/assistant", icon: Leaf },
            ];

    const isActive = (href: string) => {
        if (pathname === href) return true;

        if (
            href === "/manager/products" ||
            href === "/manager/coupons"
        ) {
            return pathname.startsWith(`${href}/`);
        }

        if (
            href === "/admin/coupons" ||
            href === "/admin/users" ||
            href === "/admin/stores" ||
            href === "/admin/orders" ||
            href === "/admin/categories"
        ) {
            return pathname.startsWith(`${href}/`);
        }

        return false;
    };


    return (
        <aside
            className={`relative flex h-screen shrink-0 flex-col border-r border-emerald-100 bg-white transition-all duration-300 dark:border-gray-800 dark:bg-gray-950 ${collapsed ? "w-[82px]" : "w-[270px]"
                }`}
        >
            {/* Logo */}

            <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-emerald-100 px-5 dark:border-gray-800">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-200 dark:shadow-none">
                    <Leaf size={23} />
                </div>

                {!collapsed && (
                    <div>
                        <h2 className="text-xl font-extrabold tracking-tight text-emerald-950 dark:text-white">
                            Green<span className="text-emerald-600 dark:text-emerald-400">Basket</span>
                        </h2>

                        <p className="text-[10px] font-medium tracking-[2px] text-gray-400 dark:text-gray-500">
                            SMART GROCERY
                        </p>
                    </div>
                )}
            </div>

            {/* Role */}

            {!collapsed && (
                <div className="mx-4 mt-6 rounded-xl bg-emerald-50 px-4 py-3 dark:bg-emerald-500/10">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                        Workspace
                    </p>

                    <p className="mt-1 text-sm font-bold text-emerald-950 dark:text-emerald-300">
                        {role}
                    </p>
                </div>
            )}

            {/* Navigation */}

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6 [scrollbar-width:thin] [scrollbar-color:#9ca3af_transparent]">
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-gray-400 dark:text-gray-500">
                    {!collapsed ? "Main Menu" : "MENU"}
                </p>

                {menus.map((item) => {
                    const active = isActive(item.href);
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            title={collapsed ? item.label : undefined}
                            className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 ${active
                                ? "bg-emerald-600 text-white shadow-md shadow-emerald-200/70 dark:bg-emerald-600 dark:text-white dark:shadow-none"
                                : "text-gray-500 hover:bg-emerald-50 hover:text-emerald-700 dark:text-gray-400 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                                } ${collapsed ? "justify-center" : ""
                                }`}
                        >
                            <Icon
                                size={19}
                                className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                            />

                            {!collapsed && (
                                <span>{item.label}</span>
                            )}
                        </Link>
                    );
                })}

                {/* Account */}

            </nav>

            {/* Collapse Button */}

            <button
                type="button"
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-[90px] z-20 flex size-7 items-center justify-center rounded-full border border-emerald-100 bg-white text-emerald-700 shadow-sm transition hover:bg-emerald-50 dark:border-gray-700 dark:bg-gray-900 dark:text-emerald-400 dark:hover:bg-gray-800"
                aria-label={
                    collapsed
                        ? "Expand sidebar"
                        : "Collapse sidebar"
                }
            >
                {collapsed ? (
                    <ChevronRight size={16} />
                ) : (
                    <ChevronLeft size={16} />
                )}
            </button>

            {/* Footer */}

            {!collapsed && (
                <div className="shrink-0 border-t border-emerald-100 p-4 dark:border-gray-800">
                    <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-900">
                        <div className="flex items-center gap-2">
                            <Settings
                                size={15}
                                className="text-gray-400 dark:text-gray-500"
                            />

                            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                GreenBasket Dashboard
                            </span>
                        </div>

                        <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500">
                            Manage your grocery business.
                        </p>
                    </div>
                </div>
            )}
        </aside>
    );
}
