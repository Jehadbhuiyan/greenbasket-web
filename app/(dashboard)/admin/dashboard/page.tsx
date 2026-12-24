
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    CircleDollarSign,
    Clock3,
    MoreHorizontal,
    Package,
    ShoppingCart,
    Store,
    TrendingUp,
    Users,
    Wallet,
    XCircle,
    Truck,
    RefreshCw,
} from "lucide-react";

import {
    getAdminDashboardStats,
    getAdminAnalytics,
    getAdminOrders,
} from "@/lib/api/admin.api";

import type {
    AdminAnalytics,
    AdminOrder,
} from "@/lib/types/admin.types";

// ============================================
// Helpers
// ============================================

const formatCurrency = (amount: number) =>
    `৳${Math.round(amount || 0).toLocaleString("en-BD")}`;

const formatNumber = (value: number) =>
    (value || 0).toLocaleString("en-BD");

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

const getOrderStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
        PENDING: "Pending",
        CONFIRMED: "Confirmed",
        PROCESSING: "Processing",
        SHIPPED: "Shipped",
        DELIVERED: "Delivered",
        CANCELLED: "Cancelled",
    };

    return labels[status] || status;
};

// ============================================
// Section Title
// ============================================

function SectionTitle({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="min-w-0">
            <h2 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                {title}
            </h2>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                {description}
            </p>
        </div>
    );
}

// ============================================
// Status Badge
// ============================================

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        DELIVERED:
            "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
        CONFIRMED:
            "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400",
        PROCESSING:
            "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
        SHIPPED:
            "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
        PENDING:
            "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
        CANCELLED:
            "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
    };

    return (
        <span
            className={`inline-flex whitespace-nowrap items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[status] ||
                "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                }`}
        >
            {getOrderStatusLabel(status)}
        </span>
    );
}

// ============================================
// Loading Skeleton
// ============================================

function DashboardLoading() {
    return (
        <div className="space-y-6 pb-8">
            <div className="h-44 animate-pulse rounded-2xl bg-emerald-100 dark:bg-emerald-950/40" />

            {/* Two cards on mobile */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                    <div
                        key={index}
                        className="h-32 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800 sm:h-36"
                    />
                ))}
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <div className="h-80 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800 xl:col-span-2" />
                <div className="h-80 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800" />
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className="h-72 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800" />
                <div className="h-72 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800" />
            </div>
        </div>
    );
}

// ============================================
// Empty State
// ============================================

function EmptyState({ message }: { message: string }) {
    return (
        <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 text-center dark:border-gray-700">
            <Package size={28} className="text-gray-300 dark:text-gray-600" />

            <p className="mt-2 px-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                {message}
            </p>
        </div>
    );
}

// ============================================
// Main Admin Dashboard
// ============================================

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<{
        totalCustomers: number;
        totalManagers: number;
        totalStores: number;
        totalProducts: number;
        totalOrders: number;
        totalSales: number;
        adminCommission: number;
        managerEarnings: number;
    } | null>(null);

    const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
    const [orders, setOrders] = useState<AdminOrder[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ========================================
    // Fetch Dashboard Data
    // ========================================

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                statsResponse,
                analyticsResponse,
                ordersResponse,
            ] = await Promise.all([
                getAdminDashboardStats(),
                getAdminAnalytics(),
                getAdminOrders({
                    page: 1,
                    limit: 5,
                    includeAllStatuses: true,
                }),
            ]);

            if (!statsResponse.success) {
                throw new Error("Failed to retrieve dashboard statistics.");
            }

            if (!analyticsResponse.success) {
                throw new Error("Failed to retrieve dashboard analytics.");
            }

            if (!ordersResponse.success) {
                throw new Error("Failed to retrieve recent orders.");
            }

            setStats(statsResponse.data);
            setAnalytics(analyticsResponse.data);
            setOrders(ordersResponse.data.orders || []);
        } catch (err) {
            console.error("Admin Dashboard Error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load dashboard data.",
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchDashboardData();
    }, []);

    // ========================================
    // Monthly Revenue Data
    // ========================================

    const revenueData = useMemo(() => {
        const months = [
            "Jan", "Feb", "Mar", "Apr",
            "May", "Jun", "Jul", "Aug",
            "Sep", "Oct", "Nov", "Dec",
        ];

        const currentYear = new Date().getFullYear();
        const monthlySales = analytics?.monthlySales || [];

        const yearData = monthlySales.filter(
            (item) => item.year === currentYear,
        );

        const maxSales = Math.max(
            ...yearData.map((item) => item.sales),
            0,
        );

        return months.map((month, index) => {
            const monthlyRecord = yearData.find(
                (item) => item.month === index + 1,
            );

            const sales = monthlyRecord?.sales || 0;
            const commission = sales * 0.05;

            return {
                month,
                sales,
                commission,
                salesPercent:
                    maxSales > 0 ? (sales / maxSales) * 100 : 0,
                commissionPercent:
                    maxSales > 0 ? (commission / maxSales) * 100 : 0,
            };
        });
    }, [analytics]);

    // ========================================
    // Order Statistics
    // ========================================

    const orderStatusItems = useMemo(() => {
        const orderStats = analytics?.orderStatistics;

        return [
            {
                label: "Delivered",
                value: orderStats?.DELIVERED || 0,
                color: "bg-emerald-500",
                icon: CheckCircle2,
            },
            {
                label: "Processing",
                value: orderStats?.PROCESSING || 0,
                color: "bg-blue-500",
                icon: Clock3,
            },
            {
                label: "Shipped",
                value: orderStats?.SHIPPED || 0,
                color: "bg-purple-500",
                icon: Truck,
            },
            {
                label: "Pending",
                value: orderStats?.PENDING || 0,
                color: "bg-amber-500",
                icon: Clock3,
            },
            {
                label: "Confirmed",
                value: orderStats?.CONFIRMED || 0,
                color: "bg-indigo-500",
                icon: CheckCircle2,
            },
            {
                label: "Cancelled",
                value: orderStats?.CANCELLED || 0,
                color: "bg-red-500",
                icon: XCircle,
            },
        ];
    }, [analytics]);

    const totalStatusOrders = orderStatusItems.reduce(
        (total, item) => total + item.value,
        0,
    );

    const donutColors: Record<string, string> = {
        Delivered: "#10b981",
        Processing: "#3b82f6",
        Shipped: "#a855f7",
        Pending: "#f59e0b",
        Confirmed: "#6366f1",
        Cancelled: "#ef4444",
    };

    let currentDegree = 0;

    const donutGradient = orderStatusItems
        .filter((item) => item.value > 0)
        .map((item) => {
            const start = currentDegree;

            const percentage =
                totalStatusOrders > 0
                    ? (item.value / totalStatusOrders) * 360
                    : 0;

            currentDegree += percentage;

            return `${donutColors[item.label]} ${start}deg ${currentDegree}deg`;
        })
        .join(", ");

    // ========================================
    // Statistics Cards
    // ========================================

    const statCards = [
        {
            title: "Total Customers",
            value: stats ? formatNumber(stats.totalCustomers) : "0",
            description: "Registered customers",
            icon: Users,
            iconBg: "bg-blue-50 dark:bg-blue-500/10",
            iconColor: "text-blue-600 dark:text-blue-400",
        },
        {
            title: "Store Managers",
            value: stats ? formatNumber(stats.totalManagers) : "0",
            description: "Registered managers",
            icon: Store,
            iconBg: "bg-purple-50 dark:bg-purple-500/10",
            iconColor: "text-purple-600 dark:text-purple-400",
        },
        {
            title: "Total Products",
            value: stats ? formatNumber(stats.totalProducts) : "0",
            description: "Marketplace products",
            icon: Package,
            iconBg: "bg-orange-50 dark:bg-orange-500/10",
            iconColor: "text-orange-600 dark:text-orange-400",
        },
        {
            title: "Total Orders",
            value: stats ? formatNumber(stats.totalOrders) : "0",
            description: "All marketplace orders",
            icon: ShoppingCart,
            iconBg: "bg-emerald-50 dark:bg-emerald-500/10",
            iconColor: "text-emerald-600 dark:text-emerald-400",
        },
        {
            title: "Total Sales",
            value: stats ? formatCurrency(stats.totalSales) : "৳0",
            description: "Paid product sales",
            icon: CircleDollarSign,
            iconBg: "bg-cyan-50 dark:bg-cyan-500/10",
            iconColor: "text-cyan-600 dark:text-cyan-400",
        },
        {
            title: "Admin Commission",
            value: stats ? formatCurrency(stats.adminCommission) : "৳0",
            description: "5% platform commission",
            icon: Wallet,
            iconBg: "bg-amber-50 dark:bg-amber-500/10",
            iconColor: "text-amber-600 dark:text-amber-400",
        },
    ];

    // ========================================
    // Loading
    // ========================================

    if (loading) {
        return <DashboardLoading />;
    }

    // ========================================
    // Error
    // ========================================

    if (error) {
        return (
            <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm dark:border-red-900/40 dark:bg-gray-900">
                <div className="flex size-14 items-center justify-center rounded-full bg-red-50 dark:bg-red-500/10">
                    <XCircle size={26} className="text-red-500" />
                </div>

                <h2 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
                    Unable to Load Dashboard
                </h2>

                <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={() => void fetchDashboardData()}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                    <RefreshCw size={15} />
                    Try Again
                </button>
            </div>
        );
    }

    // ========================================
    // Dashboard UI
    // ========================================

    return (
        <div className="space-y-6 pb-8">

            {/* Welcome Header */}

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-green-600 p-5 text-white shadow-lg shadow-emerald-100 dark:shadow-none sm:p-7">
                <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-emerald-50">
                            <span className="size-2 rounded-full bg-green-300" />
                            Admin Control Center
                        </div>

                        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                            Welcome to GreenBasket!
                        </h1>

                        <p className="mt-2 max-w-lg text-sm leading-6 text-emerald-100">
                            Monitor your marketplace, manage users, track
                            orders and overview your business performance.
                        </p>
                    </div>

                    <div className="flex w-fit shrink-0 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
                        <CalendarDays size={18} />

                        <div>
                            <p className="text-[10px] text-emerald-100">
                                Dashboard Overview
                            </p>

                            <p className="text-sm font-semibold">
                                {new Date().toLocaleDateString("en-US", {
                                    month: "long",
                                    year: "numeric",
                                })}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="absolute -right-12 -top-20 size-64 rounded-full border-[35px] border-white/5" />
                <div className="absolute -bottom-28 right-36 size-64 rounded-full bg-white/5" />
            </div>

            {/* Statistics */}

            <section>
                <div className="mb-4 flex items-center justify-between gap-3">
                    <SectionTitle
                        title="Marketplace Overview"
                        description="Your marketplace performance at a glance."
                    />

                    <span className="hidden shrink-0 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 sm:inline-flex">
                        All time statistics
                    </span>
                </div>

                {/* Mobile 2 columns / Desktop 3 columns */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                    {statCards.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="group min-w-0 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 sm:p-5"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="min-h-8 text-[11px] font-semibold leading-4 text-gray-500 dark:text-gray-400 sm:min-h-0 sm:text-sm">
                                            {stat.title}
                                        </p>

                                        <h3 className="mt-2 break-words text-lg font-extrabold tracking-tight text-gray-900 dark:text-white sm:mt-3 sm:text-2xl">
                                            {stat.value}
                                        </h3>
                                    </div>

                                    <div
                                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-11 ${stat.iconBg}`}
                                    >
                                        <Icon
                                            size={18}
                                            className={stat.iconColor}
                                        />
                                    </div>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:mt-4 sm:gap-2">
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 sm:text-xs">
                                        <ArrowUpRight size={13} />
                                        Live Data
                                    </span>

                                    <span className="hidden text-xs text-gray-400 sm:inline">
                                        {stat.description}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Revenue and Orders */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

                {/* Revenue Chart */}

                <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6 xl:col-span-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <SectionTitle
                            title="Revenue & Commission"
                            description="Monthly marketplace sales and admin earnings."
                        />

                        <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 dark:border-gray-700 dark:text-gray-300">
                            This Year
                            <ChevronDown size={14} />
                        </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-5">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Total Sales
                            </p>

                            <p className="mt-1 text-xl font-extrabold text-gray-900 dark:text-white">
                                {formatCurrency(
                                    analytics?.summary.totalSales || 0,
                                )}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Admin Commission (5%)
                            </p>

                            <p className="mt-1 text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(
                                    analytics?.summary.adminCommission || 0,
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="mt-7">
                        <div className="flex h-52 items-end justify-between gap-1 border-b border-gray-100 pb-2 dark:border-gray-800 sm:h-64 sm:gap-4">
                            {revenueData.map((item) => (
                                <div
                                    key={item.month}
                                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                                >
                                    <div className="flex h-full w-full items-end justify-center gap-0.5 sm:gap-1">
                                        <div
                                            className="w-full max-w-5 rounded-t-md bg-emerald-500 transition-all hover:bg-emerald-600 sm:max-w-7"
                                            style={{
                                                height: `${item.salesPercent}%`,
                                                minHeight:
                                                    item.sales > 0 ? "3px" : "0px",
                                            }}
                                            title={`Sales: ${formatCurrency(item.sales)}`}
                                        />

                                        <div
                                            className="hidden w-full max-w-5 rounded-t-md bg-emerald-200 transition-all dark:bg-emerald-900 sm:block sm:max-w-7"
                                            style={{
                                                height: `${item.commissionPercent}%`,
                                                minHeight:
                                                    item.commission > 0
                                                        ? "3px"
                                                        : "0px",
                                            }}
                                            title={`Commission: ${formatCurrency(item.commission)}`}
                                        />
                                    </div>

                                    <span className="text-[9px] font-medium text-gray-400 sm:text-[11px]">
                                        {item.month}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex justify-center gap-5">
                            <div className="flex items-center gap-2">
                                <span className="size-2.5 rounded-sm bg-emerald-500" />
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Sales
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="size-2.5 rounded-sm bg-emerald-200 dark:bg-emerald-900" />
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Commission
                                </span>
                            </div>
                        </div>

                        {revenueData.every((item) => item.sales === 0) && (
                            <p className="mt-3 text-center text-xs text-gray-400">
                                No monthly sales data available for this year.
                            </p>
                        )}
                    </div>
                </div>

                {/* Order Status */}

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                    <SectionTitle
                        title="Order Overview"
                        description="Current order status distribution."
                    />

                    <div className="mt-7 flex items-center justify-center">
                        <div
                            className="relative flex size-48 items-center justify-center rounded-full"
                            style={{
                                background:
                                    totalStatusOrders > 0
                                        ? `conic-gradient(${donutGradient})`
                                        : "#e5e7eb",
                            }}
                        >
                            <div className="flex size-32 flex-col items-center justify-center rounded-full bg-white dark:bg-gray-900">
                                <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                                    {formatNumber(
                                        analytics?.summary.totalOrders || 0,
                                    )}
                                </span>

                                <span className="text-xs text-gray-400">
                                    Total Orders
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-7 space-y-4">
                        {orderStatusItems.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`size-2.5 rounded-full ${item.color}`}
                                        />

                                        <Icon
                                            size={15}
                                            className="text-gray-400"
                                        />

                                        <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                                            {item.label}
                                        </span>
                                    </div>

                                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                                        {formatNumber(item.value)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Top Stores and Top Products */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                {/* Top Stores */}

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                    <SectionTitle
                        title="Top Performing Stores"
                        description="Stores ranked by total sales."
                    />

                    <div className="mt-6 space-y-5">
                        {(analytics?.topStores || []).map(
                            (store, index) => {
                                const maxSales = Math.max(
                                    ...(analytics?.topStores || []).map(
                                        (item) => item.sales,
                                    ),
                                    0,
                                );

                                const percentage =
                                    maxSales > 0
                                        ? (store.sales / maxSales) * 100
                                        : 0;

                                const colors = [
                                    "bg-emerald-500",
                                    "bg-blue-500",
                                    "bg-orange-500",
                                    "bg-purple-500",
                                    "bg-cyan-500",
                                ];

                                return (
                                    <div key={store._id}>
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-extrabold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                                    {index + 1}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-bold text-gray-800 dark:text-gray-200">
                                                        {store.name}
                                                    </p>

                                                    <p className="mt-0.5 truncate text-xs text-gray-400">
                                                        {store.manager || "Store Manager"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="shrink-0 text-right">
                                                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                                                    {formatCurrency(store.sales)}
                                                </p>

                                                <p className="text-[11px] text-gray-400">
                                                    {formatNumber(store.orders)} orders
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                            <div
                                                className={`h-full rounded-full ${colors[index % colors.length]}`}
                                                style={{
                                                    width: `${percentage}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            },
                        )}

                        {(!analytics?.topStores ||
                            analytics.topStores.length === 0) && (
                                <EmptyState message="No store sales data available yet." />
                            )}
                    </div>
                </div>

                {/* Top Products */}

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                    <SectionTitle
                        title="Top Selling Products"
                        description="Most popular products in the marketplace."
                    />

                    <div className="mt-6 space-y-5">
                        {(analytics?.topProducts || []).map(
                            (product, index) => (
                                <div
                                    key={product._id}
                                    className="flex items-center gap-3"
                                >
                                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
                                        {product.image ? (
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            <Package
                                                size={22}
                                                className="text-emerald-600 dark:text-emerald-400"
                                            />
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-bold text-gray-800 dark:text-gray-200">
                                            {product.name}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400">
                                            {product.unit} · {formatNumber(product.sold)} sold
                                        </p>
                                    </div>

                                    <div className="shrink-0 text-right">
                                        <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                                            {formatCurrency(product.revenue)}
                                        </p>

                                        <p className="text-[10px] text-gray-400">
                                            #{index + 1} Best Seller
                                        </p>
                                    </div>
                                </div>
                            ),
                        )}

                        {(!analytics?.topProducts ||
                            analytics.topProducts.length === 0) && (
                                <EmptyState message="No product sales data available yet." />
                            )}
                    </div>

                    <div className="mt-6 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
                        <div className="flex items-center gap-2">
                            <TrendingUp
                                size={18}
                                className="text-emerald-600 dark:text-emerald-400"
                            />

                            <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                                Product Performance
                            </p>
                        </div>

                        <p className="mt-1 text-xs leading-5 text-emerald-700 dark:text-emerald-400">
                            {analytics?.topProducts?.length
                                ? "Your best-selling products are ranked by actual marketplace sales."
                                : "Product performance will appear here when customers start purchasing products."}
                        </p>
                    </div>
                </div>
            </section>

            {/* Recent Orders */}

            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
                    <SectionTitle
                        title="Recent Orders"
                        description="Latest customer orders across all stores."
                    />

                    <Link
                        href="/admin/orders"
                        className="flex items-center gap-2 text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                    >
                        View All Orders
                        <ArrowRight size={15} />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left">
                        <thead>
                            <tr className="border-y border-gray-100 bg-gray-50/80 dark:border-gray-800 dark:bg-gray-800/50">
                                <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                    Order ID
                                </th>

                                <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                    Customer
                                </th>

                                <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                    Date
                                </th>

                                <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                    Amount
                                </th>

                                <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                    Status
                                </th>

                                <th className="px-6 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                            {orders.map((order) => (
                                <tr
                                    key={order._id}
                                    className="transition hover:bg-gray-50/70 dark:hover:bg-gray-800/40"
                                >
                                    <td className="px-6 py-4 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                        {order.orderNumber}
                                    </td>

                                    <td className="px-6 py-4">
                                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                                            {order.deliveryAddress.fullName}
                                        </p>

                                        <p className="mt-0.5 text-xs text-gray-400">
                                            {order.deliveryAddress.phone}
                                        </p>
                                    </td>

                                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">
                                        {formatDate(order.createdAt)}
                                    </td>

                                    <td className="px-6 py-4 text-sm font-bold text-gray-800 dark:text-gray-200">
                                        {formatCurrency(order.total)}
                                    </td>

                                    <td className="px-6 py-4">
                                        <StatusBadge status={order.status} />
                                    </td>

                                    <td className="px-6 py-4 text-right">
                                        <Link
                                            href={`/admin/orders/${order._id}`}
                                            aria-label={`View order ${order.orderNumber}`}
                                            className="inline-flex rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-white"
                                        >
                                            <MoreHorizontal size={18} />
                                        </Link>
                                    </td>
                                </tr>
                            ))}

                            {orders.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8">
                                        <EmptyState message="No recent orders found." />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-2 border-t border-gray-100 px-5 py-4 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <p className="text-xs text-gray-400">
                        Showing {orders.length} recent orders
                    </p>

                    <Link
                        href="/admin/orders"
                        className="text-left text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                    >
                        Explore all orders →
                    </Link>
                </div>
            </section>

            {/* Revenue Distribution */}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 dark:border-emerald-900/40 dark:bg-emerald-500/10">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            Store Managers Revenue
                        </p>

                        <h3 className="mt-2 break-words text-2xl font-extrabold text-emerald-900 dark:text-emerald-300">
                            {formatCurrency(stats?.managerEarnings || 0)}
                        </h3>

                        <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                            95% of product sales
                        </p>
                    </div>

                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-gray-800">
                        <Store className="text-emerald-600 dark:text-emerald-400" size={23} />
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-5 dark:border-amber-900/40 dark:bg-amber-500/10">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                            Platform Commission
                        </p>

                        <h3 className="mt-2 break-words text-2xl font-extrabold text-amber-900 dark:text-amber-300">
                            {formatCurrency(stats?.adminCommission || 0)}
                        </h3>

                        <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                            5% of product sales
                        </p>
                    </div>

                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-gray-800">
                        <Wallet className="text-amber-600 dark:text-amber-400" size={23} />
                    </div>
                </div>
            </section>

            <p className="text-center text-[11px] text-gray-400">
                GreenBasket Admin Panel · Live Dashboard Data
            </p>
        </div>
    );
}
