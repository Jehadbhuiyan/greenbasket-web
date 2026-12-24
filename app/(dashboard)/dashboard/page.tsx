
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    ShoppingBag,
    ShoppingCart,
    Package,
    CheckCircle2,
    Clock,
    Truck,
    Sparkles,
    ShoppingBasket,
    Leaf,
    ChevronRight,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

import { getCurrentSession } from "@/lib/api/auth.api";
import { getMyOrders } from "@/lib/api/order.api";
import { getMyCart } from "@/lib/api/cart.api";

import type { StoreOrder } from "@/lib/types/order.types";

const formatPrice = (price: number) =>
    `৳ ${price.toLocaleString("en-IN")}`;

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

const getStatusInfo = (status: string) => {
    switch (status) {
        case "DELIVERED":
            return {
                label: "Delivered",
                color: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
                icon: CheckCircle2,
            };

        case "PROCESSING":
            return {
                label: "Processing",
                color: "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
                icon: Clock,
            };

        case "SHIPPED":
            return {
                label: "Shipped",
                color: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
                icon: Truck,
            };

        case "CANCELLED":
            return {
                label: "Cancelled",
                color: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
                icon: AlertCircle,
            };

        default:
            return {
                label: "Pending",
                color: "bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400",
                icon: Clock,
            };
    }
};

const quickActions = [
    {
        title: "Explore Products",
        description: "Discover fresh groceries",
        href: "/shop",
        icon: ShoppingBag,
        color: "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    },
    {
        title: "My Shopping Cart",
        description: "Manage your cart items",
        href: "/dashboard/cart",
        icon: ShoppingCart,
        color: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
        title: "Track Orders",
        description: "Check your order status",
        href: "/dashboard/orders",
        icon: Truck,
        color: "bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
    },
    {
        title: "AI Shopping Assistant",
        description: "Get smart grocery suggestions",
        href: "/dashboard/assistant",
        icon: Sparkles,
        color: "bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
    },
];

interface DashboardData {
    customerName: string;
    totalOrders: number;
    activeOrders: number;
    completedOrders: number;
    cartItems: number;
    recentOrders: StoreOrder[];
}

const initialData: DashboardData = {
    customerName: "Customer",
    totalOrders: 0,
    activeOrders: 0,
    completedOrders: 0,
    cartItems: 0,
    recentOrders: [],
};

export default function CustomerDashboardPage() {
    const [dashboardData, setDashboardData] =
        useState<DashboardData>(initialData);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [sessionResponse, ordersResponse, cartResponse] =
                await Promise.all([
                    getCurrentSession(),
                    getMyOrders(1, 3),
                    getMyCart(),
                ]);

            const orderStats = ordersResponse.data.stats;

            const activeOrders = Math.max(
                0,
                orderStats.total -
                orderStats.delivered -
                orderStats.cancelled,
            );

            const cartItems =
                cartResponse.data.cart?.items?.reduce(
                    (total, item) => total + item.quantity,
                    0,
                ) ?? 0;

            setDashboardData({
                customerName:
                    sessionResponse?.user?.name || "Customer",

                totalOrders: orderStats.total,
                activeOrders,
                completedOrders: orderStats.delivered,
                cartItems,

                recentOrders:
                    ordersResponse.data.storeOrders || [],
            });
        } catch (error) {
            console.error("Dashboard loading error:", error);

            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to load dashboard data.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const stats = [
        {
            title: "Total Orders",
            value: dashboardData.totalOrders,
            description: "All your orders",
            icon: Package,
            color: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
        },
        {
            title: "Active Orders",
            value: dashboardData.activeOrders,
            description: "Currently processing",
            icon: Truck,
            color: "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
        },
        {
            title: "Completed",
            value: dashboardData.completedOrders,
            description: "Successfully delivered",
            icon: CheckCircle2,
            color: "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
        },
        {
            title: "Cart Items",
            value: dashboardData.cartItems,
            description: "Items in your cart",
            icon: ShoppingCart,
            color: "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
        },
    ];

    return (
        <div className="space-y-7 pb-8">
            {/* Welcome Section */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#126c3b] via-[#16834a] to-[#22a45e] p-6 text-white shadow-lg shadow-green-900/10 sm:p-8 lg:p-10">
                <div className="absolute -right-12 -top-16 size-64 rounded-full bg-white/5" />
                <div className="absolute -bottom-24 right-32 size-64 rounded-full bg-white/5" />

                <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">
                    <div className="max-w-xl">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-50 backdrop-blur-sm">
                            <Leaf size={14} />
                            Your Fresh Grocery Dashboard
                        </div>

                        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                            Welcome back,{" "}
                            {loading
                                ? "Customer"
                                : dashboardData.customerName}
                            ! 👋
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-green-50/90 sm:text-base">
                            Your daily essentials are just a few clicks
                            away. Explore fresh products and manage all
                            your grocery activities from one place.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link
                                href="/shop"
                                className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#16834a] shadow-md transition-all hover:-translate-y-0.5 hover:bg-green-50"
                            >
                                Shop Now
                                <ArrowRight size={17} />
                            </Link>

                            <Link
                                href="/dashboard/orders"
                                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                            >
                                My Orders
                            </Link>
                        </div>
                    </div>

                    <div className="hidden shrink-0 md:flex">
                        <div className="flex size-36 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-inner lg:size-44">
                            <ShoppingBasket
                                size={90}
                                strokeWidth={1.2}
                                className="text-white/90"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Loading State */}
            {loading && (
                <section className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="animate-pulse rounded-2xl border border-[#e8eee9] bg-white p-4 dark:border-border dark:bg-card sm:p-5"
                        >
                            <div className="size-10 rounded-xl bg-gray-100 dark:bg-muted sm:size-12 sm:rounded-2xl" />
                            <div className="mt-5 h-3 w-20 rounded bg-gray-100 dark:bg-muted sm:w-24" />
                            <div className="mt-3 h-7 w-14 rounded bg-gray-100 dark:bg-muted sm:h-8 sm:w-16" />
                            <div className="mt-3 h-3 w-24 rounded bg-gray-100 dark:bg-muted sm:w-32" />
                        </div>
                    ))}
                </section>
            )}

            {/* Error State */}
            {!loading && error && (
                <section className="rounded-2xl border border-red-100 bg-red-50 p-5 dark:border-red-500/20 dark:bg-red-500/10">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <AlertCircle
                                size={22}
                                className="shrink-0 text-red-600 dark:text-red-400"
                            />

                            <div>
                                <h3 className="font-bold text-red-700 dark:text-red-400">
                                    Failed to load dashboard
                                </h3>

                                <p className="mt-1 text-sm text-red-600 dark:text-red-300">
                                    {error}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={loadDashboard}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white transition-colors hover:bg-red-700"
                        >
                            <RefreshCw size={15} />
                            Try Again
                        </button>
                    </div>
                </section>
            )}

            {/* Dashboard Content */}
            {!loading && !error && (
                <>
                    {/* Statistics */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-[#183b28] dark:text-foreground sm:text-xl">
                                Your Overview
                            </h2>

                            <p className="mt-1 text-xs text-[#829187] dark:text-muted-foreground sm:text-sm">
                                A quick look at your grocery activities
                            </p>
                        </div>

                        {/* Mobile: 2 Cards | Desktop: 4 Cards */}
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                            {stats.map((stat) => {
                                const Icon = stat.icon;

                                return (
                                    <div
                                        key={stat.title}
                                        className="group min-w-0 rounded-2xl border border-[#e8eee9] bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-border dark:bg-card sm:p-5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div
                                                className={`flex size-10 items-center justify-center rounded-xl sm:size-12 sm:rounded-2xl ${stat.color}`}
                                            >
                                                <Icon size={21} />
                                            </div>

                                            <span className="hidden text-xs font-medium text-[#a0aaa3] dark:text-muted-foreground sm:block">
                                                Overview
                                            </span>
                                        </div>

                                        <div className="mt-4 sm:mt-5">
                                            <p className="text-xs font-medium text-[#829187] dark:text-muted-foreground sm:text-sm">
                                                {stat.title}
                                            </p>

                                            <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-[#183b28] dark:text-foreground sm:text-3xl">
                                                {stat.value.toLocaleString(
                                                    "en-IN",
                                                )}
                                            </h3>

                                            <p className="mt-1 text-[10px] text-[#9aa79e] dark:text-muted-foreground sm:text-xs">
                                                {stat.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Recent Orders */}
                    <section className="overflow-hidden rounded-2xl border border-[#e8eee9] bg-white shadow-sm dark:border-border dark:bg-card">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ed] px-5 py-5 dark:border-border sm:px-6">
                            <div>
                                <h2 className="text-lg font-bold text-[#183b28] dark:text-foreground">
                                    Recent Orders
                                </h2>

                                <p className="mt-1 text-xs text-[#829187] dark:text-muted-foreground">
                                    Your latest grocery purchases
                                </p>
                            </div>

                            <Link
                                href="/dashboard/orders"
                                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#16834a] transition-colors hover:text-[#116b3b] dark:text-emerald-400 dark:hover:text-emerald-300"
                            >
                                View All
                                <ArrowRight size={16} />
                            </Link>
                        </div>

                        {dashboardData.recentOrders.length === 0 ? (
                            <div className="px-5 py-12 text-center">
                                <ShoppingBag
                                    size={35}
                                    className="mx-auto text-[#a0aaa3] dark:text-muted-foreground"
                                />

                                <h3 className="mt-4 font-bold text-[#244b34] dark:text-foreground">
                                    No orders yet
                                </h3>

                                <p className="mt-2 text-sm text-[#829187] dark:text-muted-foreground">
                                    Your recent orders will appear here.
                                </p>

                                <Link
                                    href="/shop"
                                    className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#16834a] px-5 text-sm font-bold text-white hover:bg-[#116b3b]"
                                >
                                    Start Shopping
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                        ) : (
                            <>
                                {/* Desktop Table */}
                                <div className="hidden overflow-x-auto sm:block">
                                    <table className="w-full min-w-[650px] text-left">
                                        <thead className="bg-[#f8faf8] dark:bg-muted/50">
                                            <tr className="text-xs font-semibold uppercase tracking-wider text-[#829187] dark:text-muted-foreground">
                                                <th className="px-6 py-4">Order ID</th>
                                                <th className="px-6 py-4">Date</th>
                                                <th className="px-6 py-4">Items</th>
                                                <th className="px-6 py-4">Amount</th>
                                                <th className="px-6 py-4">Status</th>
                                                <th className="px-6 py-4 text-right">Action</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-[#edf1ed] dark:divide-border">
                                            {dashboardData.recentOrders.map(
                                                (order) => {
                                                    const status =
                                                        getStatusInfo(order.status);

                                                    const StatusIcon = status.icon;

                                                    const itemCount =
                                                        order.items.reduce(
                                                            (total, item) =>
                                                                total + item.quantity,
                                                            0,
                                                        );

                                                    return (
                                                        <tr
                                                            key={order._id}
                                                            className="transition-colors hover:bg-[#fbfdfb] dark:hover:bg-muted/40"
                                                        >
                                                            <td className="px-6 py-4 text-sm font-bold text-[#244b34] dark:text-foreground">
                                                                {order.orderNumber}
                                                            </td>

                                                            <td className="px-6 py-4 text-sm text-[#829187] dark:text-muted-foreground">
                                                                {formatDate(order.orderCreatedAt)}
                                                            </td>

                                                            <td className="px-6 py-4 text-sm text-[#526158] dark:text-muted-foreground">
                                                                {itemCount} Items
                                                            </td>

                                                            <td className="px-6 py-4 text-sm font-bold text-[#183b28] dark:text-foreground">
                                                                {formatPrice(order.total)}
                                                            </td>

                                                            <td className="px-6 py-4">
                                                                <span
                                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${status.color}`}
                                                                >
                                                                    <StatusIcon size={13} />
                                                                    {status.label}
                                                                </span>
                                                            </td>

                                                            <td className="px-6 py-4 text-right">
                                                                <Link
                                                                    href="/dashboard/orders"
                                                                    className="inline-flex size-9 items-center justify-center rounded-lg text-[#829187] transition-colors hover:bg-[#e9f7ef] hover:text-[#16834a] dark:text-muted-foreground dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                                                                    aria-label={`View ${order.orderNumber}`}
                                                                >
                                                                    <ChevronRight size={19} />
                                                                </Link>
                                                            </td>
                                                        </tr>
                                                    );
                                                },
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile Orders */}
                                <div className="divide-y divide-[#edf1ed] dark:divide-border sm:hidden">
                                    {dashboardData.recentOrders.map(
                                        (order) => {
                                            const status =
                                                getStatusInfo(order.status);

                                            const StatusIcon = status.icon;

                                            const itemCount =
                                                order.items.reduce(
                                                    (total, item) =>
                                                        total + item.quantity,
                                                    0,
                                                );

                                            return (
                                                <div
                                                    key={order._id}
                                                    className="space-y-3 p-4"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-sm font-bold text-[#244b34] dark:text-foreground">
                                                            {order.orderNumber}
                                                        </p>

                                                        <span
                                                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${status.color}`}
                                                        >
                                                            <StatusIcon size={12} />
                                                            {status.label}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center justify-between text-xs text-[#829187] dark:text-muted-foreground">
                                                        <span>
                                                            {formatDate(order.orderCreatedAt)}
                                                        </span>

                                                        <span>{itemCount} Items</span>
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        <p className="text-base font-extrabold text-[#183b28] dark:text-foreground">
                                                            {formatPrice(order.total)}
                                                        </p>

                                                        <Link
                                                            href="/dashboard/orders"
                                                            className="inline-flex items-center gap-1 text-xs font-bold text-[#16834a] dark:text-emerald-400"
                                                        >
                                                            View Details
                                                            <ArrowRight size={14} />
                                                        </Link>
                                                    </div>
                                                </div>
                                            );
                                        },
                                    )}
                                </div>
                            </>
                        )}
                    </section>
                </>
            )}

            {/* Quick Actions */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-[#183b28] dark:text-foreground sm:text-xl">
                        Quick Actions
                    </h2>

                    <p className="mt-1 text-xs text-[#829187] dark:text-muted-foreground sm:text-sm">
                        Everything you need, just one click away
                    </p>
                </div>

                {/* Mobile: 2 Cards | Desktop: 4 Cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                    {quickActions.map((action) => {
                        const Icon = action.icon;

                        return (
                            <Link
                                key={action.title}
                                href={action.href}
                                className="group flex min-w-0 items-center gap-2 rounded-2xl border border-[#e8eee9] bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#b9dfc5] hover:shadow-md dark:border-border dark:bg-card dark:hover:border-emerald-500/30 sm:gap-4 sm:p-5"
                            >
                                <div
                                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12 sm:rounded-2xl ${action.color}`}
                                >
                                    <Icon size={20} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h3 className="line-clamp-2 text-xs font-bold text-[#244b34] transition-colors group-hover:text-[#16834a] dark:text-foreground dark:group-hover:text-emerald-400 sm:text-sm">
                                        {action.title}
                                    </h3>

                                    <p className="mt-1 hidden line-clamp-2 text-xs leading-5 text-[#829187] dark:text-muted-foreground sm:block">
                                        {action.description}
                                    </p>
                                </div>

                                <ChevronRight
                                    size={16}
                                    className="hidden shrink-0 text-[#a0aaa3] transition-all group-hover:translate-x-1 group-hover:text-[#16834a] dark:text-muted-foreground dark:group-hover:text-emerald-400 sm:block"
                                />
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Bottom Banner */}
            <section className="flex flex-col gap-4 rounded-2xl border border-[#dceee1] bg-[#f0f8f2] p-5 dark:border-emerald-500/20 dark:bg-emerald-500/10 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#16834a] shadow-sm dark:bg-card dark:text-emerald-400">
                        <Sparkles size={22} />
                    </div>

                    <div>
                        <h3 className="font-bold text-[#183b28] dark:text-foreground">
                            Need help choosing groceries?
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-[#829187] dark:text-muted-foreground sm:text-sm">
                            Let our AI assistant help you discover the
                            right products for your needs.
                        </p>
                    </div>
                </div>

                <Link
                    href="/dashboard/assistant"
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#16834a] px-4 text-sm font-bold text-white transition-colors hover:bg-[#116b3b]"
                >
                    Ask AI Assistant
                    <ArrowRight size={16} />
                </Link>
            </section>
        </div>
    );
}
