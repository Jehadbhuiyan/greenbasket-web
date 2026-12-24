
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Wallet,
    Store,
    TrendingUp,
    Search,
    ChevronLeft,
    ChevronRight,
    DollarSign,
    RefreshCw,
    CalendarDays,
    ShoppingBag,
    AlertCircle,
    Filter,
} from "lucide-react";

import { getAdminCommission } from "@/lib/api/admin.api";

import type {
    AdminCommissionResponse,
    AdminCommissionQuery,
} from "@/lib/types/admin.types";

const ITEMS_PER_PAGE = 5;

const formatPrice = (amount: number) =>
    `৳${amount.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })}`;

const formatNumber = (number: number) =>
    number.toLocaleString("en-BD");

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

const getDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const getDateRange = (filter: string) => {
    const today = new Date();

    if (filter === "Today") {
        const date = getDateString(today);

        return {
            startDate: date,
            endDate: date,
        };
    }

    if (filter === "Last 7 Days") {
        const start = new Date(today);
        start.setDate(today.getDate() - 6);

        return {
            startDate: getDateString(start),
            endDate: getDateString(today),
        };
    }

    if (filter === "This Month") {
        const start = new Date(
            today.getFullYear(),
            today.getMonth(),
            1,
        );

        return {
            startDate: getDateString(start),
            endDate: getDateString(today),
        };
    }

    return {};
};

// ============================================
// Main Component
// ============================================

export default function AdminCommissionPage() {
    const [commissionData, setCommissionData] =
        useState<AdminCommissionResponse["data"] | null>(null);

    const [search, setSearch] = useState("");
    const [storeFilter, setStoreFilter] = useState("All");
    const [dateFilter, setDateFilter] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const dateRange = useMemo(
        () => getDateRange(dateFilter),
        [dateFilter],
    );

    const fetchCommission = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params: AdminCommissionQuery = {
                search: search.trim() || undefined,
                storeId:
                    storeFilter === "All"
                        ? undefined
                        : storeFilter,
                startDate: dateRange.startDate,
                endDate: dateRange.endDate,
                page: currentPage,
                limit: ITEMS_PER_PAGE,
            };

            const response = await getAdminCommission(params);

            if (!response.success) {
                throw new Error(
                    response.message || "Failed to load commission data.",
                );
            }

            setCommissionData(response.data);
        } catch (err) {
            console.error("Commission fetch error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while loading commission data.",
            );
        } finally {
            setLoading(false);
        }
    }, [
        search,
        storeFilter,
        dateRange,
        currentPage,
    ]);

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchCommission();
        }, 350);

        return () => clearTimeout(timer);
    }, [fetchCommission]);

    const summary = commissionData?.summary;

    const monthlyHistory = commissionData?.monthlyHistory ?? [];
    const storeBreakdown = commissionData?.storeBreakdown ?? [];
    const orderHistory = commissionData?.orderHistory;

    const orders = orderHistory?.records ?? [];
    const pagination = orderHistory?.pagination;

    const totalPages = pagination?.totalPages ?? 0;
    const totalRecords = pagination?.totalRecords ?? 0;

    const maxCommission = Math.max(
        ...monthlyHistory.map((item) => item.commission),
        1,
    );

    const stores = useMemo(
        () =>
            commissionData?.storeBreakdown.map((store) => ({
                id: store._id,
                name: store.store,
            })) ?? [],
        [commissionData?.storeBreakdown],
    );

    const handleSearch = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const handleStoreFilter = (value: string) => {
        setStoreFilter(value);
        setCurrentPage(1);
    };

    const handleDateFilter = (value: string) => {
        setDateFilter(value);
        setCurrentPage(1);
    };

    return (
        <div className="space-y-6 pb-10 sm:space-y-7">

            {/* ============================================
                Header
            ============================================ */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-green-600 dark:text-green-400">
                        Admin / Commission
                    </p>

                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                        Commission & Revenue
                    </h1>

                    <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                        Track marketplace earnings and store-wise commission.
                    </p>
                </div>

                <div className="flex w-fit items-center gap-2 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 dark:border-green-900/40 dark:bg-green-950/30 dark:text-green-400">
                    <Wallet size={18} />
                    5% Commission
                </div>
            </div>

            {/* ============================================
                Error Message
            ============================================ */}

            {error && (
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center dark:border-red-900/40 dark:bg-red-950/30">
                    <div className="flex items-start gap-2 text-sm text-red-700 dark:text-red-400">
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        <p>{error}</p>
                    </div>

                    <button
                        onClick={() => void fetchCommission()}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                    >
                        <RefreshCw
                            size={15}
                            className={loading ? "animate-spin" : ""}
                        />
                        Retry
                    </button>
                </div>
            )}

            {/* ============================================
                Stats
            ============================================ */}

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-4">
                <StatCard
                    title="Total Product Sales"
                    value={formatPrice(summary?.totalSales ?? 0)}
                    subtitle="After product discounts"
                    icon={<DollarSign size={20} />}
                    color="green"
                    loading={loading && !commissionData}
                />

                <StatCard
                    title="Admin Commission"
                    value={formatPrice(summary?.totalCommission ?? 0)}
                    subtitle="5% of product sales"
                    icon={<Wallet size={20} />}
                    color="blue"
                    loading={loading && !commissionData}
                />

                <StatCard
                    title="Manager Earnings"
                    value={formatPrice(summary?.totalManagerEarnings ?? 0)}
                    subtitle="95% of product sales"
                    icon={<Store size={20} />}
                    color="purple"
                    loading={loading && !commissionData}
                />

                <StatCard
                    title="Paid Commission"
                    value={formatPrice(summary?.paidCommission ?? 0)}
                    subtitle={`${formatPrice(summary?.pendingCommission ?? 0)} potential pending`}
                    icon={<TrendingUp size={20} />}
                    color="orange"
                    loading={loading && !commissionData}
                />
            </div>

            {/* ============================================
                Commission Breakdown
            ============================================ */}

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                {/* Commission Distribution */}

                <SectionCard>
                    <SectionHeading
                        title="Commission Distribution"
                        description="Marketplace product sales sharing."
                    />

                    <div className="mt-6">
                        <div className="flex h-5 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                            <div
                                className="bg-green-600 transition-all"
                                style={{ width: "95%" }}
                            />

                            <div
                                className="bg-blue-500 transition-all"
                                style={{ width: "5%" }}
                            />
                        </div>

                        <div className="mt-6 space-y-5">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="h-3 w-3 shrink-0 rounded-full bg-green-600" />

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                            Manager Earnings
                                        </p>

                                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                                            95% Revenue Share
                                        </p>
                                    </div>
                                </div>

                                <p className="shrink-0 text-right text-sm font-bold text-green-700 dark:text-green-400">
                                    {formatPrice(summary?.totalManagerEarnings ?? 0)}
                                </p>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="h-3 w-3 shrink-0 rounded-full bg-blue-500" />

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                            Admin Commission
                                        </p>

                                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                                            5% Commission
                                        </p>
                                    </div>
                                </div>

                                <p className="shrink-0 text-right text-sm font-bold text-blue-700 dark:text-blue-400">
                                    {formatPrice(summary?.totalCommission ?? 0)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/60">
                            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                                Commission Formula
                            </p>

                            <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                Product Amount × 5% = Admin Commission
                            </p>

                            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                                Delivery charges are excluded.
                            </p>
                        </div>
                    </div>
                </SectionCard>

                {/* Monthly History */}

                <SectionCard>
                    <SectionHeading
                        title="Monthly Commission History"
                        description="Monthly sales and admin commission from paid orders."
                    />

                    {monthlyHistory.length > 0 ? (
                        <>
                            <div className="mt-6 flex h-64 items-end gap-3 overflow-x-auto pb-2 sm:gap-5">
                                {monthlyHistory.map((item) => {
                                    const monthName = new Date(
                                        item.year,
                                        item.month - 1,
                                    ).toLocaleDateString("en-US", {
                                        month: "short",
                                    });

                                    const barHeight = Math.max(
                                        (item.commission / maxCommission) * 140,
                                        8,
                                    );

                                    return (
                                        <div
                                            key={`${item.year}-${item.month}`}
                                            className="flex h-full min-w-[90px] flex-1 flex-col items-center justify-end"
                                        >
                                            <p className="mb-2 whitespace-nowrap text-xs font-bold text-blue-700 dark:text-blue-400">
                                                {formatPrice(item.commission)}
                                            </p>

                                            <div className="flex h-[140px] w-full items-end justify-center">
                                                <div
                                                    title={`Admin Commission: ${formatPrice(item.commission)}`}
                                                    className="w-full max-w-24 rounded-t-lg bg-blue-500 transition-all duration-300 hover:bg-blue-700"
                                                    style={{
                                                        height: `${barHeight}px`,
                                                    }}
                                                />
                                            </div>

                                            <p className="mt-3 text-xs font-semibold text-slate-700 dark:text-zinc-300 sm:text-sm">
                                                {monthName} {item.year}
                                            </p>

                                            <p className="mt-1 whitespace-nowrap text-[10px] text-slate-500 dark:text-zinc-400 sm:text-xs">
                                                Sales: {formatPrice(item.sales)}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-4 dark:border-zinc-800">
                                <div className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded-sm bg-blue-500" />
                                    <span className="text-xs text-slate-600 dark:text-zinc-400">
                                        Admin Commission (5%)
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                                        ৳
                                    </span>
                                    <span className="text-xs text-slate-600 dark:text-zinc-400">
                                        All amounts in BDT
                                    </span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <EmptyState message="No monthly commission data found." />
                    )}
                </SectionCard>
            </div>

            {/* ============================================
                Store-wise Breakdown
            ============================================ */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="border-b border-slate-100 px-4 py-5 sm:px-5 dark:border-zinc-800">
                    <SectionHeading
                        title="Store-wise Revenue Breakdown"
                        description="Commission and earnings for each store."
                    />
                </div>

                {storeBreakdown.length > 0 ? (
                    <>
                        {/* Mobile Cards */}

                        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:hidden">
                            {storeBreakdown.map((item) => (
                                <div
                                    key={item._id}
                                    className="rounded-xl border border-slate-100 p-4 dark:border-zinc-800 dark:bg-zinc-800/30"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400">
                                            <Store size={19} />
                                        </span>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                                {item.store}
                                            </p>

                                            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-zinc-400">
                                                {item.manager}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 dark:border-zinc-800">
                                        <InfoItem
                                            label="Orders"
                                            value={formatNumber(item.orders)}
                                        />

                                        <InfoItem
                                            label="Product Sales"
                                            value={formatPrice(item.sales)}
                                        />

                                        <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-950/30">
                                            <p className="text-[11px] text-blue-700 dark:text-blue-400">
                                                Admin 5%
                                            </p>
                                            <p className="mt-1 break-words text-sm font-bold text-blue-800 dark:text-blue-300">
                                                {formatPrice(item.commission)}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-green-50 p-3 dark:bg-green-950/30">
                                            <p className="text-[11px] text-green-700 dark:text-green-400">
                                                Manager 95%
                                            </p>
                                            <p className="mt-1 break-words text-sm font-bold text-green-800 dark:text-green-300">
                                                {formatPrice(item.managerEarning)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop Table */}

                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full min-w-[750px] text-left">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-zinc-800/70 dark:text-zinc-400">
                                    <tr>
                                        <th className="px-5 py-4">Store</th>
                                        <th className="px-5 py-4">Manager</th>
                                        <th className="px-5 py-4">Orders</th>
                                        <th className="px-5 py-4">Product Sales</th>
                                        <th className="px-5 py-4">Admin 5%</th>
                                        <th className="px-5 py-4">Manager 95%</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                                    {storeBreakdown.map((item) => (
                                        <tr
                                            key={item._id}
                                            className="transition hover:bg-slate-50 dark:hover:bg-zinc-800/40"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-lg bg-green-50 p-2 text-green-700 dark:bg-green-950/40 dark:text-green-400">
                                                        <Store size={17} />
                                                    </span>

                                                    <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                                        {item.store}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600 dark:text-zinc-400">
                                                {item.manager}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600 dark:text-zinc-400">
                                                {formatNumber(item.orders)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                                {formatPrice(item.sales)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-blue-700 dark:text-blue-400">
                                                {formatPrice(item.commission)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-green-700 dark:text-green-400">
                                                {formatPrice(item.managerEarning)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                ) : (
                    <EmptyState message="No store commission data found." />
                )}
            </div>

            {/* ============================================
                Order Commission History
            ============================================ */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="border-b border-slate-100 px-4 py-5 sm:px-5 dark:border-zinc-800">
                    <SectionHeading
                        title="Order-wise Commission History"
                        description="Commission details for individual store orders."
                    />
                </div>

                {/* Filters */}

                <div className="border-b border-slate-100 p-4 dark:border-zinc-800">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                        <Filter size={15} />
                        Filter Commission Records
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1fr_220px_180px]">
                        <div className="relative">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder="Search order, store or manager..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:placeholder:text-zinc-500"
                            />
                        </div>

                        <select
                            value={storeFilter}
                            onChange={(e) => handleStoreFilter(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-green-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                        >
                            <option value="All">All Stores</option>

                            {stores.map((store) => (
                                <option key={store.id} value={store.id}>
                                    {store.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={dateFilter}
                            onChange={(e) => handleDateFilter(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-green-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                        >
                            <option value="All">All Dates</option>
                            <option value="Today">Today</option>
                            <option value="Last 7 Days">Last 7 Days</option>
                            <option value="This Month">This Month</option>
                        </select>
                    </div>
                </div>

                {/* Loading */}

                {loading && (
                    <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500 dark:text-zinc-400">
                        <RefreshCw size={18} className="animate-spin" />
                        Loading commission data...
                    </div>
                )}

                {/* Orders */}

                {!loading && !error && orders.length > 0 && (
                    <>
                        {/* Mobile Cards */}

                        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:hidden">
                            {orders.map((order) => (
                                <div
                                    key={`${order._id}-${order.storeId}`}
                                    className="rounded-xl border border-slate-100 p-4 dark:border-zinc-800 dark:bg-zinc-800/30"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-xs text-slate-500 dark:text-zinc-400">
                                                Order ID
                                            </p>

                                            <p className="mt-1 break-all text-sm font-bold text-green-700 dark:text-green-400">
                                                {order.orderNumber}
                                            </p>
                                        </div>

                                        <span className="shrink-0 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                                            Paid
                                        </span>
                                    </div>

                                    <div className="mt-3 border-t border-slate-100 pt-3 dark:border-zinc-800">
                                        <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                            {order.store}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                                            Manager: {order.manager}
                                        </p>

                                        <p className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                                            <CalendarDays size={14} />
                                            {formatDate(order.date)}
                                        </p>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-3">
                                        <InfoItem
                                            label="Product Amount"
                                            value={formatPrice(order.productAmount)}
                                        />

                                        <InfoItem
                                            label="Admin 5%"
                                            value={formatPrice(order.commission)}
                                        />

                                        <div className="col-span-2 rounded-lg bg-green-50 p-3 dark:bg-green-950/30">
                                            <p className="text-[11px] text-green-700 dark:text-green-400">
                                                Manager Earnings (95%)
                                            </p>

                                            <p className="mt-1 text-sm font-bold text-green-800 dark:text-green-300">
                                                {formatPrice(order.managerEarning)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop Table */}

                        <div className="hidden overflow-x-auto xl:block">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-zinc-800/70 dark:text-zinc-400">
                                    <tr>
                                        <th className="px-5 py-4">Order ID</th>
                                        <th className="px-5 py-4">Store / Manager</th>
                                        <th className="px-5 py-4">Date</th>
                                        <th className="px-5 py-4">Product Amount</th>
                                        <th className="px-5 py-4">Admin 5%</th>
                                        <th className="px-5 py-4">Manager 95%</th>
                                        <th className="px-5 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                                    {orders.map((order) => (
                                        <tr
                                            key={`${order._id}-${order.storeId}`}
                                            className="transition hover:bg-slate-50 dark:hover:bg-zinc-800/40"
                                        >
                                            <td className="px-5 py-4 text-sm font-semibold text-green-700 dark:text-green-400">
                                                {order.orderNumber}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                                    {order.store}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                                                    {order.manager}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600 dark:text-zinc-400">
                                                {formatDate(order.date)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-slate-800 dark:text-zinc-200">
                                                {formatPrice(order.productAmount)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-blue-700 dark:text-blue-400">
                                                {formatPrice(order.commission)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-green-700 dark:text-green-400">
                                                {formatPrice(order.managerEarning)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                                                    Paid
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}

                        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5 dark:border-zinc-800">
                            <p className="text-xs text-slate-500 dark:text-zinc-400">
                                Showing{" "}
                                {totalRecords === 0
                                    ? 0
                                    : (currentPage - 1) * ITEMS_PER_PAGE + 1}
                                {" "}to{" "}
                                {Math.min(
                                    currentPage * ITEMS_PER_PAGE,
                                    totalRecords,
                                )}
                                {" "}of {formatNumber(totalRecords)} records
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    disabled={currentPage <= 1}
                                    onClick={() =>
                                        setCurrentPage((page) => page - 1)
                                    }
                                    className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span className="px-3 text-sm font-medium text-slate-700 dark:text-zinc-300">
                                    {currentPage} / {Math.max(totalPages, 1)}
                                </span>

                                <button
                                    disabled={
                                        currentPage >= totalPages ||
                                        totalPages === 0
                                    }
                                    onClick={() =>
                                        setCurrentPage((page) => page + 1)
                                    }
                                    className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    </>
                )}

                {/* Empty State */}

                {!loading && !error && orders.length === 0 && (
                    <EmptyState message="No commission records found." />
                )}
            </div>

            {/* ============================================
                Commission Note
            ============================================ */}

            <div className="flex gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
                <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-400"
                />

                <p className="text-xs leading-6 text-amber-800 dark:text-amber-300">
                    Commission is calculated only from verified paid orders.
                    Pending commission is shown separately as potential commission.
                    Delivery charges are excluded from the commission base.
                </p>
            </div>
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
    loading,
}: {
    title: string;
    value: string;
    subtitle: string;
    icon: React.ReactNode;
    color: "green" | "blue" | "purple" | "orange";
    loading: boolean;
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
                {loading ? (
                    <span className="inline-block h-7 w-24 animate-pulse rounded bg-slate-100 dark:bg-zinc-800" />
                ) : (
                    value
                )}
            </p>

            <p className="mt-2 text-[10px] leading-4 text-slate-400 sm:text-xs dark:text-zinc-500">
                {subtitle}
            </p>
        </div>
    );
}

// ============================================
// Info Item
// ============================================

function InfoItem({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="min-w-0">
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-bold text-slate-800 dark:text-zinc-200">
                {value}
            </p>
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
                <ShoppingBag size={22} />
            </div>

            <p className="mt-3 text-sm font-medium text-slate-600 dark:text-zinc-400">
                {message}
            </p>
        </div>
    );
}
