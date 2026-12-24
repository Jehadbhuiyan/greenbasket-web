
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowUpRight,
    Download,
    TrendingUp,
    Wallet,
    ShoppingBag,
    ChartNoAxesCombined,
    Package,
    RefreshCw,
    AlertTriangle,
    CalendarDays,
} from "lucide-react";
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { getManagerSalesAnalytics } from "@/lib/api/manager.api";
import { getManagerOrders } from "@/lib/api/order.api";

import type { ManagerSalesAnalytics } from "@/lib/types/manager.types";
import type { StoreOrder } from "@/lib/types/order.types";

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
        case "DELIVERED":
            return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";

        case "PROCESSING":
            return "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400";

        case "CONFIRMED":
            return "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400";

        case "SHIPPED":
            return "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400";

        case "PENDING":
            return "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400";

        case "CANCELLED":
            return "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400";

        default:
            return "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300";
    }
};

// ============================================
// Page
// ============================================

export default function ManagerSalesPage() {
    const [analytics, setAnalytics] =
        useState<ManagerSalesAnalytics | null>(null);

    const [transactions, setTransactions] =
        useState<StoreOrder[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ========================================
    // Fetch Analytics
    // ========================================

    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [analyticsResponse, ordersResponse] =
                await Promise.all([
                    getManagerSalesAnalytics(),
                    getManagerOrders(1, 5),
                ]);

            setAnalytics(analyticsResponse.data);
            setTransactions(ordersResponse.data.storeOrders);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load sales analytics.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    // ========================================
    // Monthly Sales
    // ========================================

    const currentYear = new Date().getFullYear();

    const monthlySales = useMemo(() => {
        return Array.from({ length: 12 }, (_, index) => {
            const month = index + 1;

            const existingData = analytics?.monthlySales.find(
                (item) =>
                    item.year === currentYear &&
                    item.month === month,
            );

            return {
                month: new Date(
                    currentYear,
                    index,
                ).toLocaleDateString("en-US", {
                    month: "short",
                }),

                revenue: existingData?.sales ?? 0,
                orders: existingData?.orders ?? 0,
            };
        });
    }, [analytics, currentYear]);

    // ========================================
    // Order Statistics
    // ========================================

    const orderStatistics = analytics?.orderStatistics;

    const totalStatusOrders = orderStatistics
        ? Object.values(orderStatistics).reduce(
            (total, count) => total + count,
            0,
        )
        : 0;

    const getPercentage = (count: number) => {
        if (!totalStatusOrders) return 0;

        return Math.round(
            (count / totalStatusOrders) * 100,
        );
    };

    // ========================================
    // Export Report
    // ========================================

    const handleExport = () => {
        window.print();
    };

    // ========================================
    // Loading State
    // ========================================

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="animate-pulse">
                    <div className="h-8 w-64 rounded-lg bg-gray-200 dark:bg-gray-700" />
                    <div className="mt-3 h-4 w-80 max-w-full rounded bg-gray-100 dark:bg-gray-800" />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-36 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800"
                        />
                    ))}
                </div>

                <div className="h-[350px] animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800" />

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    <div className="h-80 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800" />
                    <div className="h-80 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800" />
                </div>
            </div>
        );
    }

    // ========================================
    // Error State
    // ========================================

    if (error) {
        return (
            <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50 p-6 text-center dark:border-red-500/20 dark:bg-red-500/5">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400">
                    <AlertTriangle size={30} />
                </div>

                <h2 className="mt-5 text-xl font-extrabold text-gray-900 dark:text-white">
                    Unable to Load Analytics
                </h2>

                <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
                    {error}
                </p>

                <button
                    onClick={fetchAnalytics}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                >
                    <RefreshCw size={16} />
                    Try Again
                </button>
            </div>
        );
    }

    const summary = analytics?.summary;

    // ========================================
    // Render
    // ========================================

    return (
        <div className="space-y-6 pb-8 sm:space-y-8">

            {/* Header */}

            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        Business Performance
                    </p>

                    <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                        Sales & Analytics
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Track your store revenue, sales and business growth.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 sm:px-4">
                        <CalendarDays
                            size={16}
                            className="text-emerald-600 dark:text-emerald-400"
                        />
                        {currentYear}
                    </div>

                    <button
                        type="button"
                        onClick={fetchAnalytics}
                        className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-gray-700 transition hover:border-emerald-300 hover:text-emerald-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-emerald-500 dark:hover:text-emerald-400 sm:px-4"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={handleExport}
                        className="flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:px-4"
                    >
                        <Download size={16} />
                        Export Report
                    </button>
                </div>
            </section>

            {/* Summary Cards */}

            <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <SummaryCard
                    title="Total Revenue"
                    value={formatCurrency(summary?.totalSales ?? 0)}
                    description="Total paid order revenue"
                    icon={Wallet}
                    color="emerald"
                />

                <SummaryCard
                    title="Total Sales"
                    value={String(summary?.totalOrders ?? 0)}
                    description="Paid store orders"
                    icon={ShoppingBag}
                    color="blue"
                />

                <SummaryCard
                    title="Average Order Value"
                    value={formatCurrency(
                        summary?.averageOrderValue ?? 0,
                    )}
                    description="Average revenue per order"
                    icon={ChartNoAxesCombined}
                    color="purple"
                />

                <SummaryCard
                    title="Products Sold"
                    value={(
                        summary?.totalProductsSold ?? 0
                    ).toLocaleString("en-BD")}
                    description="Total items sold"
                    icon={Package}
                    color="orange"
                />
            </section>

            {/* Revenue Chart */}

            <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Revenue Overview
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Monthly revenue and sales performance
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                        <span className="size-2.5 rounded-full bg-emerald-500" />
                        Revenue
                    </div>
                </div>

                <div className="mt-6 h-[250px] w-full sm:mt-8 sm:h-[280px]">
                    {monthlySales.every(
                        (item) => item.revenue === 0,
                    ) ? (
                        <div className="flex h-full flex-col items-center justify-center text-center">
                            <ChartNoAxesCombined
                                size={36}
                                className="text-gray-300 dark:text-gray-600"
                            />

                            <p className="mt-3 text-sm font-bold text-gray-600 dark:text-gray-300">
                                No revenue data available
                            </p>

                            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                                Paid orders will appear here.
                            </p>
                        </div>
                    ) : (
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <AreaChart
                                data={monthlySales}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: -15,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="revenueGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#16a34a"
                                            stopOpacity={0.2}
                                        />

                                        <stop
                                            offset="95%"
                                            stopColor="#16a34a"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    strokeDasharray="4 4"
                                    vertical={false}
                                    stroke="var(--chart-grid, #f0f0f0)"
                                />

                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "var(--chart-text, #9ca3af)",
                                        fontSize: 12,
                                    }}
                                    dy={10}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "var(--chart-text, #9ca3af)",
                                        fontSize: 11,
                                    }}
                                    tickFormatter={(value) =>
                                        `${value / 1000}k`
                                    }
                                />

                                <Tooltip
                                    formatter={(value) => [
                                        formatCurrency(Number(value)),
                                        "Revenue",
                                    ]}
                                    contentStyle={{
                                        borderRadius: "12px",
                                        border: "1px solid var(--tooltip-border, #e5e7eb)",
                                        backgroundColor: "var(--tooltip-bg, #ffffff)",
                                        color: "var(--tooltip-text, #111827)",
                                        fontSize: "12px",
                                    }}
                                    labelStyle={{
                                        color: "var(--tooltip-text, #111827)",
                                        fontWeight: 700,
                                    }}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#16a34a"
                                    strokeWidth={3}
                                    fill="url(#revenueGradient)"
                                    activeDot={{
                                        r: 5,
                                        fill: "#16a34a",
                                    }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </section>

            {/* Top Products & Performance */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                {/* Top Products */}

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-gray-900 dark:text-white">
                                Top Selling Products
                            </h2>

                            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                                Your best performing products
                            </p>
                        </div>

                        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                            <TrendingUp size={20} />
                        </div>
                    </div>

                    <div className="mt-6 space-y-5">
                        {analytics?.topProducts.length ? (
                            analytics.topProducts.map(
                                (product, index) => {
                                    const maxSold = Math.max(
                                        ...analytics.topProducts.map(
                                            (item) => item.sold,
                                        ),
                                        1,
                                    );

                                    return (
                                        <div key={product._id}>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-xs font-bold text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                                        {index + 1}
                                                    </span>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-bold text-gray-800 dark:text-gray-200">
                                                            {product.name}
                                                        </p>

                                                        <p className="text-xs text-gray-400 dark:text-gray-500">
                                                            {product.sold} sold
                                                            {" · "}
                                                            {product.unit}
                                                        </p>
                                                    </div>
                                                </div>

                                                <p className="shrink-0 text-sm font-bold text-gray-800 dark:text-gray-200">
                                                    {formatCurrency(
                                                        product.revenue,
                                                    )}
                                                </p>
                                            </div>

                                            <div className="ml-11 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                                <div
                                                    className="h-full rounded-full bg-emerald-500 transition-all"
                                                    style={{
                                                        width: `${(product.sold / maxSold) * 100}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                },
                            )
                        ) : (
                            <EmptyState message="No product sales available yet." />
                        )}
                    </div>
                </div>

                {/* Performance Summary */}

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                    <h2 className="font-bold text-gray-900 dark:text-white">
                        Sales Performance
                    </h2>

                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                        Your order status overview
                    </p>

                    <div className="mt-6 space-y-5">
                        <PerformanceRow
                            label="Delivered Orders"
                            value={orderStatistics?.DELIVERED ?? 0}
                            progress={getPercentage(
                                orderStatistics?.DELIVERED ?? 0,
                            )}
                            color="bg-emerald-500"
                        />

                        <PerformanceRow
                            label="Processing Orders"
                            value={orderStatistics?.PROCESSING ?? 0}
                            progress={getPercentage(
                                orderStatistics?.PROCESSING ?? 0,
                            )}
                            color="bg-blue-500"
                        />

                        <PerformanceRow
                            label="Pending Orders"
                            value={orderStatistics?.PENDING ?? 0}
                            progress={getPercentage(
                                orderStatistics?.PENDING ?? 0,
                            )}
                            color="bg-amber-500"
                        />

                        <PerformanceRow
                            label="Cancelled Orders"
                            value={orderStatistics?.CANCELLED ?? 0}
                            progress={getPercentage(
                                orderStatistics?.CANCELLED ?? 0,
                            )}
                            color="bg-red-500"
                        />
                    </div>

                    <div className="mt-8 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
                        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                            <TrendingUp size={18} />

                            <p className="text-sm font-bold">
                                Revenue Summary
                            </p>
                        </div>

                        <p className="mt-2 text-xs leading-5 text-emerald-700/80 dark:text-emerald-400/80">
                            You have generated{" "}
                            <strong>
                                {formatCurrency(
                                    summary?.totalSales ?? 0,
                                )}
                            </strong>{" "}
                            from your paid store orders.
                        </p>

                        <p className="mt-2 text-xs text-emerald-700/80 dark:text-emerald-400/80">
                            Total Discount:{" "}
                            <strong>
                                {formatCurrency(
                                    summary?.totalDiscount ?? 0,
                                )}
                            </strong>
                        </p>
                    </div>
                </div>
            </section>

            {/* Recent Transactions */}

            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-6">
                    <div>
                        <h2 className="font-bold text-gray-900 dark:text-white">
                            Recent Transactions
                        </h2>

                        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                            Latest orders from your store
                        </p>
                    </div>

                    <Link
                        href="/manager/orders"
                        className="flex w-fit items-center gap-1 text-xs font-bold text-emerald-600 transition hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                    >
                        View Orders
                        <ArrowUpRight size={15} />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left">
                        <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-4">Order ID</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Items</th>
                                <th className="px-6 py-4">Amount</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {transactions.length ? (
                                transactions.map((transaction) => (
                                    <tr
                                        key={transaction._id}
                                        className="transition hover:bg-gray-50/70 dark:hover:bg-gray-800/50"
                                    >
                                        <td className="px-6 py-4 text-sm font-bold text-gray-800 dark:text-gray-200">
                                            #{transaction.orderNumber}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                            {formatDate(
                                                transaction.orderCreatedAt ||
                                                transaction.createdAt,
                                            )}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                            {transaction.items.length} items
                                        </td>

                                        <td className="px-6 py-4 text-sm font-bold text-gray-800 dark:text-gray-200">
                                            {formatCurrency(
                                                transaction.total,
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(transaction.status)}`}
                                            >
                                                {transaction.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-6 py-12"
                                    >
                                        <EmptyState message="No transactions available." />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

// ============================================
// Summary Card
// ============================================

function SummaryCard({
    title,
    value,
    description,
    icon: Icon,
    color,
}: {
    title: string;
    value: string;
    description: string;
    icon: typeof Wallet;
    color: "emerald" | "blue" | "purple" | "orange";
}) {
    const colors = {
        emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
        blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
        purple: "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
        orange: "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
    };

    return (
        <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 sm:p-5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-800 sm:size-11">
                <div
                    className={`flex size-full items-center justify-center rounded-xl ${colors[color]}`}
                >
                    <Icon size={19} />
                </div>
            </div>

            <p className="mt-3 text-xs font-medium leading-4 text-gray-500 dark:text-gray-400 sm:mt-5 sm:text-sm">
                {title}
            </p>

            <h3 className="mt-1 break-words text-lg font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-2xl">
                {value}
            </h3>

            <p className="mt-1 text-[10px] leading-4 text-gray-400 dark:text-gray-500 sm:mt-2 sm:text-xs">
                {description}
            </p>
        </div>
    );
}

// ============================================
// Performance Row
// ============================================

function PerformanceRow({
    label,
    value,
    progress,
    color,
}: {
    label: string;
    value: number;
    progress: number;
    color: string;
}) {
    return (
        <div>
            <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {label}
                </span>

                <span className="shrink-0 text-sm font-bold text-gray-800 dark:text-gray-200">
                    {value} ({progress}%)
                </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${color}`}
                    style={{
                        width: `${progress}%`,
                    }}
                />
            </div>
        </div>
    );
}

// ============================================
// Empty State
// ============================================

function EmptyState({
    message,
}: {
    message: string;
}) {
    return (
        <div className="flex flex-col items-center justify-center py-8 text-center">
            <Package
                size={30}
                className="text-gray-300 dark:text-gray-600"
            />

            <p className="mt-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                {message}
            </p>
        </div>
    );
}
