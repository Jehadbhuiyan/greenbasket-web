
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
    BarChart3,
    ShoppingBag,
    Store,
    Wallet,
    Package,
    Users,
    TrendingUp,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

import { getAdminAnalytics } from "@/lib/api/admin.api";

import type {
    AdminAnalytics,
    AdminOrderStatistics,
} from "@/lib/types/admin.types";

// ============================================
// Constants & Helpers
// ============================================

const MONTHS = [
    "Jan", "Feb", "Mar", "Apr",
    "May", "Jun", "Jul", "Aug",
    "Sep", "Oct", "Nov", "Dec",
];

const formatPrice = (amount: number) =>
    `৳${amount.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })}`;

const formatNumber = (number: number) =>
    number.toLocaleString("en-BD");

const ORDER_STATUS_CONFIG = [
    { key: "DELIVERED", label: "Delivered", color: "bg-green-500" },
    { key: "PROCESSING", label: "Processing", color: "bg-blue-500" },
    { key: "CONFIRMED", label: "Confirmed", color: "bg-indigo-500" },
    { key: "PENDING", label: "Pending", color: "bg-orange-400" },
    { key: "SHIPPED", label: "Shipped", color: "bg-purple-500" },
    { key: "CANCELLED", label: "Cancelled", color: "bg-red-500" },
] as const;

// ============================================
// Main Component
// ============================================

export default function AdminAnalyticsPage() {
    const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAnalytics = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminAnalytics();

            if (!response.success) {
                throw new Error(
                    response.message || "Failed to load analytics.",
                );
            }

            setAnalytics(response.data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while loading analytics.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchAnalytics();
    }, [fetchAnalytics]);

    const selectedYear = useMemo(() => {
        if (!analytics?.monthlySales.length) {
            return new Date().getFullYear();
        }

        return Math.max(
            ...analytics.monthlySales.map((item) => item.year),
        );
    }, [analytics]);

    const monthlySales = useMemo(() => {
        return MONTHS.map((month, index) => {
            const matchingData = analytics?.monthlySales.find(
                (item) =>
                    item.year === selectedYear &&
                    item.month === index + 1,
            );

            return {
                month,
                sales: matchingData?.sales ?? 0,
            };
        });
    }, [analytics, selectedYear]);

    const maxMonthlySales = Math.max(
        ...monthlySales.map((item) => item.sales),
        0,
    );

    const highestMonthIndex = monthlySales.findIndex(
        (item) => item.sales === maxMonthlySales,
    );

    const orderStatistics: AdminOrderStatistics = analytics
        ? analytics.orderStatistics
        : {
            PENDING: 0,
            CONFIRMED: 0,
            PROCESSING: 0,
            SHIPPED: 0,
            DELIVERED: 0,
            CANCELLED: 0,
        };

    const totalStatusOrders = Object.values(orderStatistics).reduce(
        (total, count) => total + count,
        0,
    );

    const totalSales = analytics?.summary.totalSales ?? 0;
    const adminCommission = analytics?.summary.adminCommission ?? 0;
    const managerEarnings = analytics?.summary.managerEarnings ?? 0;

    const managerPercentage =
        totalSales > 0
            ? (managerEarnings / totalSales) * 100
            : 0;

    const adminPercentage =
        totalSales > 0
            ? (adminCommission / totalSales) * 100
            : 0;

    // ============================================
    // Loading State
    // ============================================

    if (loading && !analytics) {
        return (
            <div className="space-y-6 pb-10">
                <PageHeaderSkeleton />

                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 sm:h-36"
                        />
                    ))}
                </div>

                <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
                    <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
                </div>
            </div>
        );
    }

    // ============================================
    // Error State
    // ============================================

    if (error && !analytics) {
        return (
            <div className="flex min-h-[55vh] items-center justify-center p-4">
                <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-7 text-center shadow-sm dark:border-red-900/40 dark:bg-zinc-900">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                        <AlertCircle size={28} />
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                        Failed to Load Analytics
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-zinc-400">
                        {error}
                    </p>

                    <button
                        onClick={fetchAnalytics}
                        disabled={loading}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!analytics) return null;

    return (
        <div className="space-y-6 pb-10 sm:space-y-7">

            {/* ============================================
                Header
            ============================================ */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-green-600 dark:text-green-400">
                        Admin / Analytics
                    </p>

                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                        Sales & Analytics
                    </h1>

                    <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                        Monitor marketplace sales, revenue and performance.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <div className="inline-flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 px-3 py-2.5 text-xs font-semibold text-green-700 dark:border-green-900/40 dark:bg-green-950/30 dark:text-green-400 sm:px-4 sm:text-sm">
                        <BarChart3 size={17} />
                        Marketplace Overview
                    </div>

                    <button
                        onClick={fetchAnalytics}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Background Error */}

            {error && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400">
                    <span>{error}</span>

                    <button
                        onClick={fetchAnalytics}
                        className="shrink-0 font-semibold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* ============================================
                Main Stats
            ============================================ */}

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-4">
                <StatCard
                    title="Total Sales"
                    value={formatPrice(totalSales)}
                    subtitle="Paid product sales after discounts"
                    icon={<ShoppingBag size={20} />}
                    color="green"
                />

                <StatCard
                    title="Admin Commission"
                    value={formatPrice(adminCommission)}
                    subtitle="5% marketplace commission"
                    icon={<Wallet size={20} />}
                    color="blue"
                />

                <StatCard
                    title="Manager Earnings"
                    value={formatPrice(managerEarnings)}
                    subtitle="95% manager share"
                    icon={<Store size={20} />}
                    color="purple"
                />

                <StatCard
                    title="Total Orders"
                    value={formatNumber(analytics.summary.totalOrders)}
                    subtitle="All marketplace orders"
                    icon={<Package size={20} />}
                    color="orange"
                />
            </div>

            {/* ============================================
                Revenue Distribution
            ============================================ */}

            <SectionCard>
                <SectionHeading
                    title="Revenue Distribution"
                    description="How paid product sales are distributed."
                />

                <div className="mt-6 grid grid-cols-1 items-center gap-8 md:grid-cols-2">

                    {/* Donut Chart */}

                    <div className="flex justify-center">
                        <div
                            className="relative flex h-48 w-48 items-center justify-center rounded-full sm:h-56 sm:w-56"
                            style={{
                                background:
                                    `conic-gradient(#16834A 0% ${managerPercentage}%, #3B82F6 ${managerPercentage}% 100%)`,
                            }}
                        >
                            <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white dark:bg-zinc-900 sm:h-40 sm:w-40">
                                <span className="text-xs text-slate-500 dark:text-zinc-400">
                                    Total Sales
                                </span>

                                <span className="mt-1 max-w-full break-all px-2 text-center text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                                    {formatPrice(totalSales)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Revenue Details */}

                    <div className="space-y-5">
                        <RevenueRow
                            color="bg-green-600"
                            label="Manager Earnings"
                            percentage={`${managerPercentage.toFixed(1)}%`}
                            amount={formatPrice(managerEarnings)}
                        />

                        <RevenueRow
                            color="bg-blue-500"
                            label="Admin Commission"
                            percentage={`${adminPercentage.toFixed(1)}%`}
                            amount={formatPrice(adminCommission)}
                        />

                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/60">
                            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                                Commission Calculation
                            </p>

                            <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                Net Product Sales × 5% = Admin Commission
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-zinc-400">
                                Delivery charges are excluded from commission.
                            </p>
                        </div>
                    </div>
                </div>
            </SectionCard>

            {/* ============================================
                Monthly Sales Chart
            ============================================ */}

            <SectionCard>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <SectionHeading
                        title="Monthly Sales Overview"
                        description={`Paid sales performance during ${selectedYear}.`}
                    />

                    <span className="w-fit rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                        January - December {selectedYear}
                    </span>
                </div>

                <div className="mt-8 flex h-56 items-end gap-1.5 sm:h-64 sm:gap-4">
                    {monthlySales.map((item) => {
                        const height =
                            maxMonthlySales > 0
                                ? (item.sales / maxMonthlySales) * 100
                                : 0;

                        return (
                            <div
                                key={item.month}
                                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                            >
                                <div className="flex w-full flex-1 items-end">
                                    <div
                                        title={`${item.month}: ${formatPrice(item.sales)}`}
                                        className={`w-full rounded-t-md transition-all duration-500 hover:opacity-80 sm:rounded-t-lg ${item.sales > 0
                                                ? "bg-green-600"
                                                : "bg-slate-100 dark:bg-zinc-800"
                                            }`}
                                        style={{
                                            height: `${height}%`,
                                            minHeight:
                                                item.sales > 0 ? "4px" : "0px",
                                        }}
                                    />
                                </div>

                                <span className="text-[9px] font-medium text-slate-500 dark:text-zinc-400 sm:text-xs">
                                    {item.month}
                                </span>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center dark:border-zinc-800">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                        <span className="h-2.5 w-2.5 rounded-sm bg-green-600" />
                        Paid Product Sales
                    </div>

                    <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                        Highest Month:{" "}
                        <span className="font-bold text-slate-800 dark:text-zinc-200">
                            {maxMonthlySales > 0
                                ? MONTHS[highestMonthIndex]
                                : "No sales"}
                        </span>
                    </p>
                </div>
            </SectionCard>

            {/* ============================================
                Order Overview
            ============================================ */}

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                {/* Order Statistics */}

                <SectionCard>
                    <SectionHeading
                        title="Order Statistics"
                        description="Marketplace order status overview."
                    />

                    <div className="mt-6 space-y-5">
                        {ORDER_STATUS_CONFIG.map((status) => (
                            <ProgressRow
                                key={status.key}
                                label={status.label}
                                value={orderStatistics[status.key]}
                                total={totalStatusOrders}
                                color={status.color}
                            />
                        ))}
                    </div>

                    <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/60">
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                            Total Orders by Status
                        </p>

                        <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                            {formatNumber(totalStatusOrders)}
                        </p>
                    </div>
                </SectionCard>

                {/* Marketplace Summary */}

                <SectionCard>
                    <SectionHeading
                        title="Marketplace Summary"
                        description="Current marketplace activity."
                    />

                    <div className="mt-5 space-y-4">
                        <SummaryRow
                            icon={<Users size={19} />}
                            label="Total Customers"
                            value={formatNumber(
                                analytics.marketplace.totalCustomers,
                            )}
                        />

                        <SummaryRow
                            icon={<Store size={19} />}
                            label="Total Stores"
                            value={formatNumber(
                                analytics.marketplace.totalStores,
                            )}
                        />

                        <SummaryRow
                            icon={<Package size={19} />}
                            label="Total Products"
                            value={formatNumber(
                                analytics.marketplace.totalProducts,
                            )}
                        />

                        <SummaryRow
                            icon={<ShoppingBag size={19} />}
                            label="Average Order Value"
                            value={formatPrice(
                                analytics.marketplace.averageOrderValue,
                            )}
                        />
                    </div>
                </SectionCard>
            </div>

            {/* ============================================
                Top Stores
            ============================================ */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="border-b border-slate-100 px-4 py-5 sm:px-5 dark:border-zinc-800">
                    <SectionHeading
                        title="Top Performing Stores"
                        description="Stores ranked by paid product sales."
                    />
                </div>

                {analytics.topStores.length === 0 ? (
                    <EmptyState message="No paid store sales available yet." />
                ) : (
                    <>
                        {/* Mobile Cards */}

                        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:hidden">
                            {analytics.topStores.map((store, index) => (
                                <div
                                    key={store._id}
                                    className="rounded-xl border border-slate-100 p-4 dark:border-zinc-800 dark:bg-zinc-800/30"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-sm font-bold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                                            {index + 1}
                                        </span>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                                {store.name}
                                            </p>
                                            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-zinc-400">
                                                {store.manager}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 dark:border-zinc-800">
                                        <div>
                                            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                                                Orders
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-slate-800 dark:text-zinc-200">
                                                {formatNumber(store.orders)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                                                Total Sales
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-slate-800 dark:text-zinc-200">
                                                {formatPrice(store.sales)}
                                            </p>
                                        </div>

                                        <div className="col-span-2 rounded-lg bg-green-50 p-3 dark:bg-green-950/30">
                                            <p className="text-[11px] text-green-700 dark:text-green-400">
                                                Manager Share
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-green-800 dark:text-green-300">
                                                {formatPrice(store.managerEarnings)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop Table */}

                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full min-w-[700px] text-left">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-zinc-800/70 dark:text-zinc-400">
                                    <tr>
                                        <th className="px-5 py-4">Store</th>
                                        <th className="px-5 py-4">Manager</th>
                                        <th className="px-5 py-4">Orders</th>
                                        <th className="px-5 py-4">Total Sales</th>
                                        <th className="px-5 py-4">Manager Share</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                                    {analytics.topStores.map((store, index) => (
                                        <tr
                                            key={store._id}
                                            className="transition hover:bg-slate-50 dark:hover:bg-zinc-800/40"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-xs font-bold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                                                        {index + 1}
                                                    </span>

                                                    <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                                        {store.name}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600 dark:text-zinc-400">
                                                {store.manager}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600 dark:text-zinc-400">
                                                {formatNumber(store.orders)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-bold text-slate-800 dark:text-zinc-200">
                                                {formatPrice(store.sales)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-green-700 dark:text-green-400">
                                                {formatPrice(store.managerEarnings)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>

            {/* ============================================
                Top Products
            ============================================ */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="border-b border-slate-100 px-4 py-5 sm:px-5 dark:border-zinc-800">
                    <SectionHeading
                        title="Top Selling Products"
                        description="Most popular products across all stores."
                    />
                </div>

                {analytics.topProducts.length === 0 ? (
                    <EmptyState message="No paid product sales available yet." />
                ) : (
                    <>
                        {/* Mobile Cards */}

                        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:hidden">
                            {analytics.topProducts.map((product) => (
                                <div
                                    key={product._id}
                                    className="flex gap-3 rounded-xl border border-slate-100 p-3 dark:border-zinc-800 dark:bg-zinc-800/30"
                                >
                                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-zinc-800">
                                        {product.image ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-slate-400 dark:text-zinc-500">
                                                <Package size={22} />
                                            </div>
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="line-clamp-2 text-sm font-bold text-slate-900 dark:text-white">
                                            {product.name}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                                            Unit: {product.unit}
                                        </p>

                                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                                            <span className="text-xs text-slate-500 dark:text-zinc-400">
                                                Sold: <strong className="text-slate-800 dark:text-zinc-200">{formatNumber(product.sold)}</strong>
                                            </span>

                                            <span className="text-xs font-bold text-green-700 dark:text-green-400">
                                                {formatPrice(product.revenue)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop Table */}

                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full min-w-[650px] text-left">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-zinc-800/70 dark:text-zinc-400">
                                    <tr>
                                        <th className="px-5 py-4">Product</th>
                                        <th className="px-5 py-4">Unit</th>
                                        <th className="px-5 py-4">Units Sold</th>
                                        <th className="px-5 py-4">Item Revenue</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                                    {analytics.topProducts.map((product) => (
                                        <tr
                                            key={product._id}
                                            className="transition hover:bg-slate-50 dark:hover:bg-zinc-800/40"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-zinc-800">
                                                        {product.image ? (
                                                            // eslint-disable-next-line @next/next/no-img-element
                                                            <img
                                                                src={product.image}
                                                                alt={product.name}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full items-center justify-center text-slate-400 dark:text-zinc-500">
                                                                <Package size={20} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                                        {product.name}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-500 dark:text-zinc-400">
                                                {product.unit}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600 dark:text-zinc-400">
                                                {formatNumber(product.sold)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-bold text-slate-800 dark:text-zinc-200">
                                                {formatPrice(product.revenue)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>

            {/* ============================================
                Calculation Note
            ============================================ */}

            <div className="flex gap-3 rounded-xl border border-green-100 bg-green-50 p-4 dark:border-green-900/40 dark:bg-green-950/20">
                <div className="mt-0.5 shrink-0 text-green-700 dark:text-green-400">
                    <AlertCircle size={17} />
                </div>

                <p className="text-xs leading-6 text-green-800 dark:text-green-300">
                    Analytics are calculated from database records. Total sales
                    include paid orders only. Admin commission is 5% and manager
                    earnings are 95% of net product sales. Product item revenue
                    is calculated separately from store-level discounts.
                </p>
            </div>
        </div>
    );
}

// ============================================
// Page Header Skeleton
// ============================================

function PageHeaderSkeleton() {
    return (
        <div className="animate-pulse">
            <div className="h-3 w-32 rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="mt-3 h-8 w-56 rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="mt-3 h-4 w-72 max-w-full rounded bg-slate-200 dark:bg-zinc-800" />
        </div>
    );
}

// ============================================
// Section Card
// ============================================

function SectionCard({ children }: { children: React.ReactNode }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
            {children}
        </section>
    );
}

// ============================================
// Section Heading
// ============================================

function SectionHeading({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                {title}
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-zinc-400 sm:text-sm">
                {description}
            </p>
        </div>
    );
}

// ============================================
// Stat Card
// ============================================

function StatCard({
    title,
    value,
    subtitle,
    icon,
    color,
}: {
    title: string;
    value: string;
    subtitle: string;
    icon: React.ReactNode;
    color: "green" | "blue" | "purple" | "orange";
}) {
    const styles = {
        green: "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400",
        blue: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",
        purple: "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400",
        orange: "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400",
    };

    return (
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-xs font-semibold leading-5 text-slate-500 dark:text-zinc-400 sm:text-sm">
                    {title}
                </p>

                <div className={`shrink-0 rounded-lg p-2 sm:rounded-xl sm:p-3 ${styles[color]}`}>
                    {icon}
                </div>
            </div>

            <p className="mt-3 break-words text-xl font-bold tracking-tight text-slate-900 sm:mt-4 sm:text-2xl dark:text-white">
                {value}
            </p>

            <p className="mt-2 text-[10px] leading-4 text-slate-400 sm:mt-3 sm:text-xs dark:text-zinc-500">
                {subtitle}
            </p>
        </div>
    );
}

// ============================================
// Revenue Row
// ============================================

function RevenueRow({
    color,
    label,
    percentage,
    amount,
}: {
    color: string;
    label: string;
    percentage: string;
    amount: string;
}) {
    return (
        <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
                <span className={`h-3 w-3 shrink-0 rounded-full ${color}`} />

                <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                        {label}
                    </p>

                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                        {percentage} of product sales
                    </p>
                </div>
            </div>

            <p className="shrink-0 text-right text-sm font-bold text-slate-900 dark:text-white">
                {amount}
            </p>
        </div>
    );
}

// ============================================
// Progress Row
// ============================================

function ProgressRow({
    label,
    value,
    total,
    color,
}: {
    label: string;
    value: number;
    total: number;
    color: string;
}) {
    const percentage =
        total > 0 ? (value / total) * 100 : 0;

    return (
        <div>
            <div className="mb-2 flex justify-between gap-2 text-sm">
                <span className="font-medium text-slate-700 dark:text-zinc-300">
                    {label}
                </span>

                <span className="shrink-0 text-slate-500 dark:text-zinc-400">
                    {formatNumber(value)} ({percentage.toFixed(1)}%)
                </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${color}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

// ============================================
// Summary Row
// ============================================

function SummaryRow({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 dark:border-zinc-800">
            <div className="flex min-w-0 items-center gap-3">
                <span className="shrink-0 rounded-lg bg-green-50 p-2 text-green-700 dark:bg-green-950/40 dark:text-green-400">
                    {icon}
                </span>

                <span className="text-sm text-slate-600 dark:text-zinc-400">
                    {label}
                </span>
            </div>

            <span className="shrink-0 text-right text-sm font-bold text-slate-900 dark:text-white">
                {value}
            </span>
        </div>
    );
}

// ============================================
// Empty State
// ============================================

function EmptyState({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500">
                <TrendingUp size={22} />
            </div>

            <p className="mt-3 text-sm font-medium text-slate-600 dark:text-zinc-400">
                {message}
            </p>
        </div>
    );
}
