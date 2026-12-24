
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    Package,
    ShoppingBag,
    AlertTriangle,
    Wallet,
    Clock3,
    ArrowUpRight,
    Store,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Plus,
    BarChart3,
    Truck,
    Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import StatCard from "@/components/dashboard/shared/stat-card";

import { getMyProducts, type Product } from "@/lib/api/product.api";
import { getManagerOrders } from "@/lib/api/order.api";
import { getManagerSalesAnalytics } from "@/lib/api/manager.api";

import type { StoreOrder } from "@/lib/types/order.types";
import type { ManagerSalesAnalytics } from "@/lib/types/manager.types";

// ============================================
// Types
// ============================================

interface DashboardData {
    products: Product[];
    totalProducts: number;
    totalOrders: number;
    pendingOrders: number;
    processingOrders: number;
    shippedOrders: number;
    deliveredOrders: number;
    recentOrders: StoreOrder[];
}

// ============================================
// Helpers
// ============================================

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        maximumFractionDigits: 0,
    }).format(amount);

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

const getStatusStyle = (status: string) => {
    switch (status) {
        case "PENDING":
            return "bg-amber-50 text-amber-700 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20";
        case "CONFIRMED":
            return "bg-indigo-50 text-indigo-700 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:ring-indigo-500/20";
        case "PROCESSING":
            return "bg-blue-50 text-blue-700 ring-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20";
        case "SHIPPED":
            return "bg-purple-50 text-purple-700 ring-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:ring-purple-500/20";
        case "DELIVERED":
            return "bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20";
        case "CANCELLED":
            return "bg-red-50 text-red-700 ring-red-100 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20";
        default:
            return "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-muted dark:text-muted-foreground dark:ring-border";
    }
};

// ============================================
// Dashboard Page
// ============================================

export default function ManagerDashboardPage() {
    const [dashboard, setDashboard] = useState<DashboardData | null>(null);

    const [salesAnalytics, setSalesAnalytics] =
        useState<ManagerSalesAnalytics | null>(null);

    const [loading, setLoading] = useState(true);
    const [analyticsLoading, setAnalyticsLoading] = useState(true);

    const [error, setError] = useState("");
    const [analyticsError, setAnalyticsError] = useState("");

    // ========================================
    // Fetch Dashboard Data
    // ========================================

    const fetchDashboard = useCallback(async () => {
        setLoading(true);
        setAnalyticsLoading(true);

        setError("");
        setAnalyticsError("");

        try {
            const [productResult, orderResult, analyticsResult] =
                await Promise.allSettled([
                    getMyProducts(),
                    getManagerOrders(1, 5),
                    getManagerSalesAnalytics(),
                ]);

            if (productResult.status === "rejected") {
                throw productResult.reason;
            }

            if (orderResult.status === "rejected") {
                throw orderResult.reason;
            }

            const productResponse = productResult.value;
            const orderResponse = orderResult.value;

            const orderStats = orderResponse.data.stats;

            setDashboard({
                products: productResponse.data.products,
                totalProducts: productResponse.data.total,
                totalOrders: orderStats.total,
                pendingOrders: orderStats.pending,
                processingOrders: orderStats.processing,
                shippedOrders: orderStats.shipped,
                deliveredOrders: orderStats.delivered,
                recentOrders: orderResponse.data.storeOrders,
            });

            if (analyticsResult.status === "fulfilled") {
                setSalesAnalytics(analyticsResult.value.data);
                setAnalyticsError("");
            } else {
                setSalesAnalytics(null);

                setAnalyticsError(
                    analyticsResult.reason instanceof Error
                        ? analyticsResult.reason.message
                        : "Failed to load sales analytics.",
                );
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load dashboard data.",
            );
        } finally {
            setLoading(false);
            setAnalyticsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    // ========================================
    // Product Statistics
    // ========================================

    const products = dashboard?.products ?? [];

    const activeProducts = products.filter(
        (product) => product.status === "ACTIVE",
    ).length;

    const lowStockProducts = products.filter(
        (product) => product.stock > 0 && product.stock <= 10,
    ).length;

    const outOfStockProducts = products.filter(
        (product) => product.stock === 0,
    ).length;

    // ========================================
    // Monthly Sales Chart Data
    // ========================================

    const currentYear = new Date().getFullYear();

    const monthlySalesData = Array.from(
        { length: 12 },
        (_, index) => {
            const month = index + 1;

            const existingData = salesAnalytics?.monthlySales.find(
                (item) =>
                    item.year === currentYear &&
                    item.month === month,
            );

            return {
                month: new Date(currentYear, index).toLocaleDateString(
                    "en-US",
                    {
                        month: "short",
                    },
                ),
                sales: existingData?.sales ?? 0,
                orders: existingData?.orders ?? 0,
            };
        },
    );

    const maxMonthlySales = Math.max(
        ...monthlySalesData.map((item) => item.sales),
        0,
    );

    // ========================================
    // Render
    // ========================================

    return (
        <div className="min-h-screen space-y-7 bg-[#f8faf9] pb-8 text-gray-900 transition-colors dark:bg-background dark:text-foreground">

            {/* Welcome Header */}

            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-green-500 p-6 text-white shadow-xl shadow-emerald-900/10 sm:p-8">
                <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border-[35px] border-white/10" />

                <div className="pointer-events-none absolute -bottom-28 right-36 size-64 rounded-full bg-white/10 blur-3xl" />

                <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
                    <div className="max-w-xl">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-50 backdrop-blur">
                            <Sparkles size={14} />
                            Store Manager Workspace
                        </div>

                        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                            Welcome to Your Store!
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-emerald-50 sm:text-base">
                            Manage your products, monitor orders and track
                            your store performance from one place.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link
                                href="/manager/products/add"
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-50"
                            >
                                <Plus size={17} />
                                Add New Product
                            </Link>

                            <Link
                                href="/manager/orders"
                                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                            >
                                <ShoppingBag size={17} />
                                Manage Orders
                            </Link>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 self-start rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md lg:self-center">
                        <div className="flex size-12 items-center justify-center rounded-xl bg-white/15">
                            <Store size={25} />
                        </div>

                        <div>
                            <p className="text-xs text-emerald-100">
                                Workspace
                            </p>

                            <p className="mt-1 font-bold">
                                My Store
                            </p>

                            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-100">
                                <span className="size-2 rounded-full bg-green-300" />
                                Manager Dashboard
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Dashboard Error */}

            {error && (
                <div className="flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50 p-5 dark:border-red-500/20 dark:bg-red-500/10 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <AlertTriangle
                            size={20}
                            className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
                        />

                        <div>
                            <p className="font-semibold text-red-700 dark:text-red-400">
                                Unable to load dashboard
                            </p>

                            <p className="mt-1 text-sm text-red-600 dark:text-red-300">
                                {error}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={fetchDashboard}
                        className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Store Overview */}

            <section>
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-foreground">
                            Store Overview
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
                            Monitor your store statistics and business activity.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchDashboard}
                        disabled={loading || analyticsLoading}
                        className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-emerald-200 hover:text-emerald-600 disabled:opacity-50 dark:border-border dark:bg-card dark:text-muted-foreground dark:hover:border-emerald-500/40 dark:hover:text-emerald-400 sm:self-auto"
                    >
                        <RefreshCw
                            size={15}
                            className={
                                loading || analyticsLoading
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        Refresh Data
                    </button>
                </div>


                <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                    <StatCard
                        title="Total Products"
                        value={
                            loading
                                ? "..."
                                : String(dashboard?.totalProducts ?? 0)
                        }
                        description={`${activeProducts} active products`}
                        icon={Package}
                        iconColor="text-emerald-600 dark:text-emerald-400"
                        iconBg="bg-emerald-50 dark:bg-emerald-500/10"
                    />

                    <StatCard
                        title="Total Orders"
                        value={
                            loading
                                ? "..."
                                : String(dashboard?.totalOrders ?? 0)
                        }
                        description={`${dashboard?.pendingOrders ?? 0} pending orders`}
                        icon={ShoppingBag}
                        iconColor="text-blue-600 dark:text-blue-400"
                        iconBg="bg-blue-50 dark:bg-blue-500/10"
                    />

                    <StatCard
                        title="Low Stock Products"
                        value={
                            loading
                                ? "..."
                                : String(lowStockProducts)
                        }
                        description={`${outOfStockProducts} out of stock`}
                        icon={AlertTriangle}
                        iconColor="text-amber-600 dark:text-amber-400"
                        iconBg="bg-amber-50 dark:bg-amber-500/10"
                    />

                    <StatCard
                        title="Total Revenue"
                        value={
                            analyticsLoading
                                ? "..."
                                : formatCurrency(
                                    salesAnalytics?.summary.totalSales ?? 0,
                                )
                        }
                        description={
                            analyticsLoading
                                ? "Loading sales data..."
                                : `${salesAnalytics?.summary.totalOrders ?? 0} paid store orders`
                        }
                        icon={Wallet}
                        iconColor="text-purple-600 dark:text-purple-400"
                        iconBg="bg-purple-50 dark:bg-purple-500/10"
                    />
                </div>


            </section>

            {/* Additional Statistics */}

            <section className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <MiniStat
                    title="Available Products"
                    value={loading ? "..." : activeProducts}
                    icon={CheckCircle2}
                    color="text-emerald-600 dark:text-emerald-400"
                    bg="bg-emerald-50 dark:bg-emerald-500/10"
                />

                <MiniStat
                    title="Out of Stock"
                    value={loading ? "..." : outOfStockProducts}
                    icon={XCircle}
                    color="text-red-600 dark:text-red-400"
                    bg="bg-red-50 dark:bg-red-500/10"
                />

                <MiniStat
                    title="Processing Orders"
                    value={
                        loading
                            ? "..."
                            : dashboard?.processingOrders ?? 0
                    }
                    icon={Clock3}
                    color="text-blue-600 dark:text-blue-400"
                    bg="bg-blue-50 dark:bg-blue-500/10"
                />

                <MiniStat
                    title="Delivered Orders"
                    value={
                        loading
                            ? "..."
                            : dashboard?.deliveredOrders ?? 0
                    }
                    icon={CheckCircle2}
                    color="text-purple-600 dark:text-purple-400"
                    bg="bg-purple-50 dark:bg-purple-500/10"
                />
            </section>

            {/* Main Dashboard Content */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

                {/* Sales Overview */}

                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-border dark:bg-card xl:col-span-2">
                    <div className="flex items-center justify-between border-b border-gray-100 p-5 dark:border-border sm:p-6">
                        <div>
                            <h3 className="text-base font-extrabold text-gray-900 dark:text-foreground">
                                Sales Overview
                            </h3>

                            <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                Track your store&apos;s sales performance.
                            </p>
                        </div>

                        <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                            <BarChart3 size={22} />
                        </div>
                    </div>

                    <div className="p-5 sm:p-6">
                        {analyticsLoading ? (
                            <div className="flex min-h-[250px] animate-pulse items-end gap-3 rounded-xl bg-gray-50 p-5 dark:bg-muted/50">
                                {Array.from({ length: 12 }).map((_, index) => (
                                    <div
                                        key={index}
                                        className="flex-1 rounded-t-lg bg-emerald-100 dark:bg-emerald-500/20"
                                        style={{
                                            height: `${25 + (index % 5) * 12}%`,
                                        }}
                                    />
                                ))}
                            </div>
                        ) : analyticsError ? (
                            <div className="flex min-h-[230px] flex-col items-center justify-center rounded-2xl bg-red-50 px-5 text-center dark:bg-red-500/10">
                                <AlertTriangle
                                    className="text-red-500 dark:text-red-400"
                                    size={30}
                                />

                                <p className="mt-3 font-bold text-red-700 dark:text-red-400">
                                    Unable to load sales analytics
                                </p>

                                <p className="mt-2 text-sm text-red-500 dark:text-red-300">
                                    {analyticsError}
                                </p>

                                <button
                                    onClick={fetchDashboard}
                                    className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* Analytics Summary */}

                                <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
                                        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                            Average Order Value
                                        </p>

                                        <p className="mt-2 text-xl font-extrabold text-emerald-800 dark:text-emerald-300">
                                            {formatCurrency(
                                                salesAnalytics?.summary.averageOrderValue ?? 0,
                                            )}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-500/10">
                                        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                                            Products Sold
                                        </p>

                                        <p className="mt-2 text-xl font-extrabold text-blue-800 dark:text-blue-300">
                                            {salesAnalytics?.summary.totalProductsSold ?? 0}
                                        </p>
                                    </div>
                                </div>

                                {/* Chart Heading */}

                                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <p className="text-sm font-bold text-gray-800 dark:text-foreground">
                                            Monthly Revenue
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                            {currentYear} sales performance
                                        </p>
                                    </div>

                                    <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                        BDT
                                    </span>
                                </div>

                                {/* Monthly Sales Chart */}

                                {maxMonthlySales === 0 ? (
                                    <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 text-center dark:border-border">
                                        <BarChart3
                                            size={32}
                                            className="text-gray-300 dark:text-muted-foreground"
                                        />

                                        <p className="mt-3 text-sm font-bold text-gray-600 dark:text-foreground">
                                            No sales data available
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                            Paid orders will appear here.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <div className="flex h-[220px] min-w-[540px] items-end gap-3 border-b border-gray-100 px-2 pb-2 dark:border-border">
                                            {monthlySalesData.map((item) => {
                                                const height =
                                                    item.sales > 0
                                                        ? Math.max(
                                                            (item.sales / maxMonthlySales) * 100,
                                                            5,
                                                        )
                                                        : 0;

                                                return (
                                                    <div
                                                        key={item.month}
                                                        className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                                                    >
                                                        <div className="relative flex w-full flex-1 items-end justify-center">
                                                            {item.sales > 0 && (
                                                                <div
                                                                    title={`${item.month}: ${formatCurrency(item.sales)} | ${item.orders} orders`}
                                                                    className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-300 group-hover:from-emerald-700 group-hover:to-emerald-500"
                                                                    style={{
                                                                        height: `${height}%`,
                                                                    }}
                                                                />
                                                            )}
                                                        </div>

                                                        <span className="text-[11px] font-semibold text-gray-400 dark:text-muted-foreground">
                                                            {item.month}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Chart Footer */}

                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <span className="size-2.5 rounded-full bg-emerald-500" />

                                        <span className="text-xs text-gray-500 dark:text-muted-foreground">
                                            Monthly Sales
                                        </span>
                                    </div>

                                    <p className="text-xs font-semibold text-gray-500 dark:text-muted-foreground">
                                        Total Discount:{" "}
                                        {formatCurrency(
                                            salesAnalytics?.summary.totalDiscount ?? 0,
                                        )}
                                    </p>
                                </div>

                                <Link
                                    href="/manager/sales"
                                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                                >
                                    View Sales Analytics
                                    <ArrowUpRight size={16} />
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Recent Orders */}

                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-border dark:bg-card">
                    <div className="flex items-center justify-between border-b border-gray-100 p-5 dark:border-border">
                        <div>
                            <h3 className="font-extrabold text-gray-900 dark:text-foreground">
                                Recent Orders
                            </h3>

                            <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                Your latest customer orders
                            </p>
                        </div>

                        <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                            <ShoppingBag size={20} />
                        </div>
                    </div>

                    <div className="space-y-4 p-5">
                        {loading ? (
                            Array.from({ length: 3 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="animate-pulse space-y-2"
                                >
                                    <div className="h-4 w-2/3 rounded bg-gray-100 dark:bg-muted" />
                                    <div className="h-3 w-1/2 rounded bg-gray-100 dark:bg-muted" />
                                </div>
                            ))
                        ) : dashboard?.recentOrders.length ? (
                            dashboard.recentOrders.map((order) => (
                                <div
                                    key={order._id}
                                    className="border-b border-gray-100 pb-4 last:border-0 last:pb-0 dark:border-border"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-gray-800 dark:text-foreground">
                                                #{order.orderNumber}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                                {formatDate(
                                                    order.orderCreatedAt || order.createdAt,
                                                )}
                                            </p>
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${getStatusStyle(order.status)}`}
                                        >
                                            {order.status}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between">
                                        <span className="text-xs text-gray-500 dark:text-muted-foreground">
                                            {order.items.length} items
                                        </span>

                                        <span className="text-sm font-extrabold text-gray-900 dark:text-foreground">
                                            {formatCurrency(order.total)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex min-h-[190px] flex-col items-center justify-center text-center">
                                <div className="flex size-14 items-center justify-center rounded-2xl bg-gray-50 dark:bg-muted">
                                    <ShoppingBag
                                        size={25}
                                        className="text-gray-300 dark:text-muted-foreground"
                                    />
                                </div>

                                <p className="mt-3 text-sm font-bold text-gray-600 dark:text-foreground">
                                    No orders yet
                                </p>

                                <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                    New orders will appear here.
                                </p>
                            </div>
                        )}

                        <Link
                            href="/manager/orders"
                            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20"
                        >
                            View All Orders
                            <ArrowUpRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Order Progress */}

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-border dark:bg-card sm:p-6">
                <div className="mb-5">
                    <h3 className="font-extrabold text-gray-900 dark:text-foreground">
                        Order Progress
                    </h3>

                    <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                        Overview of your current order statuses.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                    <OrderProgress
                        title="Pending"
                        value={
                            loading
                                ? "..."
                                : dashboard?.pendingOrders ?? 0
                        }
                        icon={Clock3}
                        color="text-amber-600 dark:text-amber-400"
                        bg="bg-amber-50 dark:bg-amber-500/10"
                    />

                    <OrderProgress
                        title="Processing"
                        value={
                            loading
                                ? "..."
                                : dashboard?.processingOrders ?? 0
                        }
                        icon={RefreshCw}
                        color="text-blue-600 dark:text-blue-400"
                        bg="bg-blue-50 dark:bg-blue-500/10"
                    />

                    <OrderProgress
                        title="Shipped"
                        value={
                            loading
                                ? "..."
                                : dashboard?.shippedOrders ?? 0
                        }
                        icon={Truck}
                        color="text-purple-600 dark:text-purple-400"
                        bg="bg-purple-50 dark:bg-purple-500/10"
                    />
                </div>
            </section>

            {/* Quick Actions */}

            <section>
                <div className="mb-5">
                    <h2 className="text-xl font-extrabold text-gray-900 dark:text-foreground">
                        Quick Actions
                    </h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
                        Quickly access your most used store tools.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <QuickAction
                        title="Add New Product"
                        description="Add a new grocery product to your store."
                        href="/manager/products/add"
                        icon={Package}
                    />

                    <QuickAction
                        title="Manage Products"
                        description="Update products, stock and pricing."
                        href="/manager/products"
                        icon={ShoppingBag}
                    />

                    <QuickAction
                        title="Manage Orders"
                        description="View and process customer orders."
                        href="/manager/orders"
                        icon={Clock3}
                    />
                </div>
            </section>
        </div>
    );
}

// ============================================
// Mini Statistics
// ============================================

function MiniStat({
    title,
    value,
    icon: Icon,
    color,
    bg,
}: {
    title: string;
    value: number | string;
    icon: LucideIcon;
    color: string;
    bg: string;
}) {
    return (
        <div className="group flex min-w-0 items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:border-emerald-100 hover:shadow-md dark:border-border dark:bg-card dark:hover:border-emerald-500/30 sm:gap-4 sm:p-5">
            <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12 ${bg} ${color}`}>
                <Icon size={20} className="sm:hidden" />
                <Icon size={22} className="hidden sm:block" />
            </div>

            <div className="min-w-0">
                <p className="text-[11px] font-semibold leading-4 text-gray-500 dark:text-muted-foreground sm:text-xs">
                    {title}
                </p>

                <p className="mt-1 text-xl font-extrabold tracking-tight text-gray-900 dark:text-foreground sm:text-2xl">
                    {value}
                </p>
            </div>
        </div>
    );
}

// ============================================
// Order Progress
// ============================================

function OrderProgress({
    title,
    value,
    icon: Icon,
    color,
    bg,
}: {
    title: string;
    value: number | string;
    icon: LucideIcon;
    color: string;
    bg: string;
}) {
    return (
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-gray-100 bg-gray-50/70 p-3 dark:border-border dark:bg-muted/40 sm:gap-4 sm:p-4">
            <div className={`flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-11 ${bg} ${color}`}>
                <Icon size={19} />
            </div>

            <div className="min-w-0">
                <p className="text-[11px] font-medium leading-4 text-gray-500 dark:text-muted-foreground sm:text-xs">
                    {title} Orders
                </p>

                <p className="mt-1 text-lg font-extrabold text-gray-900 dark:text-foreground sm:text-xl">
                    {value}
                </p>
            </div>
        </div>
    );
}

// ============================================
// Quick Actions
// ============================================

function QuickAction({
    title,
    description,
    href,
    icon: Icon,
}: {
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
}) {
    return (
        <Link
            href={href}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-100/50 dark:border-border dark:bg-card dark:hover:border-emerald-500/30 dark:hover:shadow-emerald-950/20"
        >
            <div className="flex min-w-0 items-center gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition duration-300 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/10 dark:text-emerald-400 dark:group-hover:bg-emerald-600 dark:group-hover:text-white">
                    <Icon size={22} />
                </div>

                <div className="min-w-0">
                    <h4 className="font-bold text-gray-900 dark:text-foreground">
                        {title}
                    </h4>

                    <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>

            <ArrowUpRight
                size={19}
                className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-emerald-600 dark:text-muted-foreground dark:group-hover:text-emerald-400"
            />
        </Link>
    );
}
