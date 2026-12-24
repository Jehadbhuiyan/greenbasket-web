
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock3,
    CreditCard,
    MapPin,
    Package,
    RefreshCw,
    Search,
    ShoppingBag,
    Truck,
    X,
    XCircle,
} from "lucide-react";

import type { StoreOrder, OrderStats } from "@/lib/types/order.types";
import { getMyOrders } from "@/lib/api/order.api";

// ============================================
// Constants
// ============================================

const PAGE_LIMIT = 10;

const filters = [
    "ALL",
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
] as const;

type FilterStatus = (typeof filters)[number];

const DEFAULT_STATS: OrderStats = {
    total: 0,
    pending: 0,
    cancelled: 0,
    delivered: 0,
};

// ============================================
// Helpers
// ============================================

const formatPrice = (amount: number) =>
    `৳${(amount ?? 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

const getStatusConfig = (status: string) => {
    const configs: Record<
        string,
        {
            label: string;
            className: string;
            icon: typeof Clock3;
        }
    > = {
        PENDING: {
            label: "Pending",
            className:
                "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400",
            icon: Clock3,
        },
        CONFIRMED: {
            label: "Confirmed",
            className:
                "border-green-200 bg-green-50 text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400",
            icon: CheckCircle2,
        },
        PROCESSING: {
            label: "Processing",
            className:
                "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400",
            icon: Package,
        },
        SHIPPED: {
            label: "Shipped",
            className:
                "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400",
            icon: Truck,
        },
        DELIVERED: {
            label: "Delivered",
            className:
                "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400",
            icon: CheckCircle2,
        },
        CANCELLED: {
            label: "Cancelled",
            className:
                "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400",
            icon: XCircle,
        },
    };

    return (
        configs[status] ?? {
            label: status || "Unknown",
            className:
                "border-gray-200 bg-gray-50 text-gray-600 dark:border-border dark:bg-muted dark:text-muted-foreground",
            icon: Package,
        }
    );
};

const getPaymentConfig = (status: string) => {
    const configs: Record<string, string> = {
        PAID:
            "border-green-200 bg-green-50 text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400",
        PENDING:
            "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400",
        FAILED:
            "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400",
        CANCELLED:
            "border-gray-200 bg-gray-100 text-gray-600 dark:border-border dark:bg-muted dark:text-muted-foreground",
    };

    return (
        configs[status] ??
        "border-gray-200 bg-gray-50 text-gray-600 dark:border-border dark:bg-muted dark:text-muted-foreground"
    );
};

// ============================================
// Main Component
// ============================================

export default function MyOrdersPage() {
    const [storeOrders, setStoreOrders] = useState<StoreOrder[]>([]);
    const [selectedOrder, setSelectedOrder] = useState<StoreOrder | null>(
        null,
    );

    const [stats, setStats] = useState<OrderStats>(DEFAULT_STATS);

    const [activeFilter, setActiveFilter] =
        useState<FilterStatus>("ALL");

    const [searchQuery, setSearchQuery] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);

    const [loading, setLoading] = useState(true);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [error, setError] = useState("");

    // ============================================
    // Fetch Store Orders
    // ============================================

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getMyOrders(
                currentPage,
                PAGE_LIMIT,
            );

            if (!response.success) {
                throw new Error(
                    response.message || "Failed to load orders.",
                );
            }

            const data = response.data;

            setStoreOrders(data.storeOrders ?? []);
            setStats(data.stats ?? DEFAULT_STATS);

            setTotalOrders(
                data.pagination.totalStoreOrders ?? 0,
            );

            setTotalPages(
                Math.max(data.pagination.totalPages ?? 1, 1),
            );
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Something went wrong while loading orders.";

            setError(message);
        } finally {
            setLoading(false);
            setHasLoaded(true);
        }
    }, [currentPage]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // ============================================
    // Search & Filter
    // ============================================

    const filteredOrders = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return storeOrders.filter((order) => {
            const matchesFilter =
                activeFilter === "ALL" ||
                order.status === activeFilter;

            const matchesSearch =
                !query ||
                order.orderNumber?.toLowerCase().includes(query) ||
                order.storeName?.toLowerCase().includes(query) ||
                order.items.some((item) =>
                    item.name.toLowerCase().includes(query),
                );

            return matchesFilter && matchesSearch;
        });
    }, [storeOrders, activeFilter, searchQuery]);

    // ============================================
    // Statistics
    // ============================================

    const summaryCards = [
        {
            label: "Total Orders",
            value: stats.total,
            icon: ShoppingBag,
            color: "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
        },
        {
            label: "Pending",
            value: stats.pending,
            icon: Clock3,
            color: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
        },
        {
            label: "Cancelled",
            value: stats.cancelled,
            icon: XCircle,
            color: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
        },
        {
            label: "Delivered",
            value: stats.delivered,
            icon: CheckCircle2,
            color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
        },
    ];

    // ============================================
    // Reset Filters
    // ============================================

    const clearFilters = () => {
        setActiveFilter("ALL");
        setSearchQuery("");
    };

    // ============================================
    // Loading State
    // ============================================

    if (loading && !hasLoaded) {
        return (
            <div className="min-h-screen space-y-7 pb-10">
                <div>
                    <div className="h-4 w-36 animate-pulse rounded bg-gray-200 dark:bg-muted" />
                    <div className="mt-4 h-8 w-48 animate-pulse rounded bg-gray-200 dark:bg-muted" />
                    <div className="mt-3 h-4 w-64 animate-pulse rounded bg-gray-100 dark:bg-muted" />
                </div>

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="h-28 animate-pulse rounded-2xl border border-gray-100 bg-white dark:border-border dark:bg-card"
                        />
                    ))}
                </div>

                <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 dark:border-border dark:bg-card">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-28 rounded-xl bg-gray-100 dark:bg-muted"
                        />
                    ))}
                </div>
            </div>
        );
    }

    // ============================================
    // Error State
    // ============================================

    if (error && !hasLoaded) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-400">
                    <XCircle size={30} />
                </div>

                <h2 className="mt-5 text-xl font-bold text-gray-900 dark:text-foreground">
                    Unable to load orders
                </h2>

                <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-muted-foreground">
                    {error}
                </p>

                <button
                    onClick={fetchOrders}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                >
                    <RefreshCw size={16} />
                    Try Again
                </button>
            </div>
        );
    }

    // ============================================
    // Main UI
    // ============================================

    return (
        <div className="min-h-screen space-y-7 pb-10">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm text-gray-500 dark:text-muted-foreground">
                        <Link
                            href="/dashboard"
                            className="transition hover:text-green-600 dark:hover:text-emerald-400"
                        >
                            Dashboard
                        </Link>

                        <span>/</span>

                        <span className="font-medium text-gray-800 dark:text-foreground">
                            My Orders
                        </span>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-foreground sm:text-3xl">
                        My Orders
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-muted-foreground">
                        Track each store order and delivery status.
                    </p>
                </div>

                <Link
                    href="/shop"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
                >
                    <ShoppingBag size={17} />
                    Continue Shopping
                </Link>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {summaryCards.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-border dark:bg-card sm:p-5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-xs font-medium text-gray-500 dark:text-muted-foreground sm:text-sm">
                                        {stat.label}
                                    </p>

                                    <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-foreground">
                                        {stat.value}
                                    </p>
                                </div>

                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}
                                >
                                    <Icon size={20} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Order History */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-border dark:bg-card">
                {/* Search and Filters */}
                <div className="border-b border-gray-100 p-4 dark:border-border sm:p-6">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-foreground">
                                Store Order History
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
                                You have {totalOrders} store orders in total.
                            </p>
                        </div>

                        <div className="relative w-full md:max-w-xs">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                            />

                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) =>
                                    setSearchQuery(e.target.value)
                                }
                                placeholder="Search order, store or product..."
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-border dark:bg-muted dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:border-emerald-400 dark:focus:ring-emerald-500/10"
                            />
                        </div>
                    </div>

                    {/* Status Filters */}
                    <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                        {filters.map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${activeFilter === filter
                                        ? "bg-green-600 text-white"
                                        : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700 dark:bg-muted dark:text-muted-foreground dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                                    }`}
                            >
                                {filter === "ALL"
                                    ? "All Orders"
                                    : filter.charAt(0) +
                                    filter.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Refresh Error */}
                {error && (
                    <div className="m-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
                        {error}
                    </div>
                )}

                {/* Store Order Cards */}
                <div className="divide-y divide-gray-100 dark:divide-border">
                    {filteredOrders.length > 0 ? (
                        filteredOrders.map((order) => {
                            const status = getStatusConfig(order.status);
                            const StatusIcon = status.icon;

                            const totalQuantity = order.items.reduce(
                                (sum, item) => sum + item.quantity,
                                0,
                            );

                            return (
                                <div
                                    key={order._id}
                                    className="p-4 transition hover:bg-gray-50/70 dark:hover:bg-muted/30 sm:p-6"
                                >
                                    {/* Order Header */}
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-bold text-gray-900 dark:text-foreground">
                                                    {order.storeName}
                                                </h3>

                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${status.className}`}
                                                >
                                                    <StatusIcon size={13} />
                                                    {status.label}
                                                </span>
                                            </div>

                                            <p className="mt-2 break-all text-xs text-gray-500 dark:text-muted-foreground">
                                                Order #{order.orderNumber}
                                            </p>

                                            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-muted-foreground">
                                                <CalendarDays size={14} />
                                                {formatDate(order.orderCreatedAt)}
                                            </div>
                                        </div>

                                        <div className="sm:text-right">
                                            <p className="text-xs text-gray-500 dark:text-muted-foreground">
                                                Store Total
                                            </p>

                                            <p className="mt-1 text-lg font-bold text-gray-900 dark:text-foreground">
                                                {formatPrice(order.total)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Products Preview */}
                                    <div className="mt-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                                        <div className="flex min-w-0 items-center gap-3">
                                            {order.items.length > 0 ? (
                                                <div className="flex shrink-0 -space-x-3">
                                                    {order.items
                                                        .slice(0, 3)
                                                        .map((item, index) => (
                                                            <div
                                                                key={`${item.productId}-${index}`}
                                                                className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-gray-100 dark:border-card dark:bg-muted"
                                                            >
                                                                {item.image ? (
                                                                    <img
                                                                        src={item.image}
                                                                        alt={item.name}
                                                                        className="h-full w-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <Package
                                                                        size={18}
                                                                        className="text-gray-400 dark:text-muted-foreground"
                                                                    />
                                                                )}
                                                            </div>
                                                        ))}
                                                </div>
                                            ) : (
                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                                                    <Package size={22} />
                                                </div>
                                            )}

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-gray-800 dark:text-foreground">
                                                    {order.items[0]?.name ??
                                                        "Order products"}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                                    {order.items.length} product
                                                    {order.items.length !== 1
                                                        ? "s"
                                                        : ""}{" "}
                                                    · {totalQuantity} items
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() =>
                                                setSelectedOrder(order)
                                            }
                                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-green-500 hover:bg-green-50 hover:text-green-700 dark:border-border dark:text-foreground dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                                        >
                                            View Details
                                            <ArrowRight size={16} />
                                        </button>
                                    </div>

                                    {/* Payment Information */}
                                    <div className="mt-4 flex flex-wrap items-center gap-2">
                                        <span className="text-xs text-gray-500 dark:text-muted-foreground">
                                            Payment:
                                        </span>

                                        <span
                                            className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getPaymentConfig(order.payment.status)}`}
                                        >
                                            {order.payment.status}
                                        </span>

                                        <span className="text-xs text-gray-400">
                                            ·
                                        </span>

                                        <span className="text-xs font-medium text-gray-500 dark:text-muted-foreground">
                                            {order.payment.method}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="px-5 py-16 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                                <Package size={30} />
                            </div>

                            <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-foreground">
                                {totalOrders === 0
                                    ? "No orders yet"
                                    : "No orders found"}
                            </h3>

                            <p className="mt-2 text-sm text-gray-500 dark:text-muted-foreground">
                                {totalOrders === 0
                                    ? "You haven't placed any orders yet. Start shopping and your orders will appear here."
                                    : "Try another filter or search for a different order."}
                            </p>

                            {totalOrders === 0 ? (
                                <Link
                                    href="/shop"
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                                >
                                    <ShoppingBag size={16} />
                                    Start Shopping
                                </Link>
                            ) : (
                                <button
                                    onClick={clearFilters}
                                    className="mt-5 text-sm font-semibold text-green-600 hover:text-green-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                                >
                                    Clear filters
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {totalOrders > 0 && (
                    <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-4 py-4 dark:border-border sm:flex-row sm:items-center sm:px-6">
                        <p className="text-xs text-gray-500 dark:text-muted-foreground sm:text-sm">
                            Page{" "}
                            <span className="font-semibold text-gray-900 dark:text-foreground">
                                {currentPage}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-gray-900 dark:text-foreground">
                                {totalPages}
                            </span>
                            {" · "}
                            {totalOrders} store orders
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                disabled={currentPage <= 1 || loading}
                                onClick={() =>
                                    setCurrentPage((page) =>
                                        Math.max(page - 1, 1),
                                    )
                                }
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-border dark:text-foreground dark:hover:bg-muted"
                            >
                                <ArrowLeft size={15} />
                                Previous
                            </button>

                            <button
                                disabled={
                                    currentPage >= totalPages || loading
                                }
                                onClick={() =>
                                    setCurrentPage((page) =>
                                        Math.min(page + 1, totalPages),
                                    )
                                }
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-border dark:text-foreground dark:hover:bg-muted"
                            >
                                Next
                                <ArrowRight size={15} />
                            </button>
                        </div>
                    </div>
                )}

                {loading && hasLoaded && (
                    <div className="flex items-center justify-center gap-2 border-t border-gray-100 py-3 text-xs font-medium text-gray-500 dark:border-border dark:text-muted-foreground">
                        <RefreshCw size={14} className="animate-spin" />
                        Updating orders...
                    </div>
                )}
            </section>

            {/* Support Banner */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-green-100 bg-green-50 p-5 dark:border-emerald-500/20 dark:bg-emerald-500/10 sm:flex-row sm:items-center sm:p-6">
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-foreground">
                        Need help with an order?
                    </h3>

                    <p className="mt-1 text-sm text-gray-600 dark:text-muted-foreground">
                        Our support team is ready to help you.
                    </p>
                </div>

                <Link
                    href="/dashboard/assistant"
                    className="inline-flex items-center gap-2 text-sm font-bold text-green-700 transition hover:text-green-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                    Get Support
                    <ArrowRight size={16} />
                </Link>
            </div>

            {/* ========================================
                Store Order Details Modal
            ======================================== */}

            {selectedOrder && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Store order details"
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl dark:border dark:border-border dark:bg-card sm:p-7"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-xs font-medium text-gray-500 dark:text-muted-foreground">
                                    Store Order Details
                                </p>

                                <h2 className="mt-1 text-xl font-bold text-gray-900 dark:text-foreground">
                                    {selectedOrder.storeName}
                                </h2>

                                <p className="mt-1 break-all text-xs text-gray-500 dark:text-muted-foreground">
                                    Order #{selectedOrder.orderNumber}
                                </p>

                                <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                    {formatDate(selectedOrder.orderCreatedAt)}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="shrink-0 rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                                aria-label="Close order details"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {/* Status */}
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-xl bg-gray-50 p-4 dark:bg-muted/50">
                                <p className="text-xs text-gray-500 dark:text-muted-foreground">
                                    Store Order Status
                                </p>

                                <span
                                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusConfig(selectedOrder.status).className}`}
                                >
                                    {getStatusConfig(selectedOrder.status).label}
                                </span>
                            </div>

                            <div className="rounded-xl bg-gray-50 p-4 dark:bg-muted/50">
                                <p className="text-xs text-gray-500 dark:text-muted-foreground">
                                    Payment Status
                                </p>

                                <span
                                    className={`mt-2 inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${getPaymentConfig(selectedOrder.payment.status)}`}
                                >
                                    {selectedOrder.payment.status}
                                </span>
                            </div>
                        </div>

                        {/* Products */}
                        <div className="mt-7">
                            <h3 className="font-bold text-gray-900 dark:text-foreground">
                                Ordered Products
                            </h3>

                            <div className="mt-4 space-y-3">
                                {selectedOrder.items.map((item, index) => (
                                    <div
                                        key={`${item.productId}-${index}`}
                                        className="flex items-center gap-3"
                                    >
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 dark:bg-muted">
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <Package
                                                    size={20}
                                                    className="text-gray-400 dark:text-muted-foreground"
                                                />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold text-gray-800 dark:text-foreground">
                                                {item.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                                {formatPrice(item.price)} ×{" "}
                                                {item.quantity} {item.unit}
                                            </p>
                                        </div>

                                        <p className="shrink-0 text-sm font-bold text-gray-900 dark:text-foreground">
                                            {formatPrice(item.subtotal)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Delivery Address */}
                        <div className="mt-7">
                            <h3 className="flex items-center gap-2 font-bold text-gray-900 dark:text-foreground">
                                <MapPin
                                    size={18}
                                    className="text-green-600 dark:text-emerald-400"
                                />
                                Delivery Address
                            </h3>

                            <div className="mt-3 rounded-xl bg-gray-50 p-4 dark:bg-muted/50">
                                <p className="text-sm font-semibold text-gray-900 dark:text-foreground">
                                    {selectedOrder.deliveryAddress.fullName}
                                </p>

                                <p className="mt-1 text-sm text-gray-600 dark:text-muted-foreground">
                                    {selectedOrder.deliveryAddress.phone}
                                </p>

                                <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-muted-foreground">
                                    {selectedOrder.deliveryAddress.address},{" "}
                                    {selectedOrder.deliveryAddress.area},{" "}
                                    {selectedOrder.deliveryAddress.city}
                                </p>

                                {selectedOrder.deliveryAddress.note && (
                                    <p className="mt-2 text-xs text-gray-500 dark:text-muted-foreground">
                                        Note:{" "}
                                        {selectedOrder.deliveryAddress.note}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Payment Information */}
                        <div className="mt-7">
                            <h3 className="flex items-center gap-2 font-bold text-gray-900 dark:text-foreground">
                                <CreditCard
                                    size={18}
                                    className="text-green-600 dark:text-emerald-400"
                                />
                                Payment Information
                            </h3>

                            <div className="mt-3 space-y-3 rounded-xl border border-gray-100 p-4 text-sm dark:border-border">
                                <div className="flex justify-between gap-3">
                                    <span className="text-gray-500 dark:text-muted-foreground">
                                        Payment Method
                                    </span>

                                    <span className="font-medium text-gray-900 dark:text-foreground">
                                        {selectedOrder.payment.method}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-gray-500 dark:text-muted-foreground">
                                        Payment Status
                                    </span>

                                    <span className="font-semibold text-green-700 dark:text-emerald-400">
                                        {selectedOrder.payment.status}
                                    </span>
                                </div>

                                {selectedOrder.payment.transactionId && (
                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500 dark:text-muted-foreground">
                                            Transaction ID
                                        </span>

                                        <span className="max-w-[60%] break-all text-right text-xs font-medium text-gray-800 dark:text-foreground">
                                            {selectedOrder.payment.transactionId}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Store Price Summary */}
                        <div className="mt-7 border-t border-gray-100 pt-5 dark:border-border">
                            <h3 className="mb-4 font-bold text-gray-900 dark:text-foreground">
                                Store Order Summary
                            </h3>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between gap-3 text-gray-500 dark:text-muted-foreground">
                                    <span>Subtotal</span>
                                    <span className="font-medium text-gray-800 dark:text-foreground">
                                        {formatPrice(selectedOrder.subtotal)}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3 text-gray-500 dark:text-muted-foreground">
                                    <span>Discount</span>
                                    <span className="font-medium text-green-600 dark:text-emerald-400">
                                        -{formatPrice(selectedOrder.discount)}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3 text-gray-500 dark:text-muted-foreground">
                                    <span>Delivery Charge</span>
                                    <span className="font-medium text-gray-800 dark:text-foreground">
                                        {formatPrice(selectedOrder.deliveryCharge)}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3 border-t border-gray-100 pt-4 text-base font-bold text-gray-900 dark:border-border dark:text-foreground">
                                    <span>Store Total</span>
                                    <span className="text-green-700 dark:text-emerald-400">
                                        {formatPrice(selectedOrder.total)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={() => setSelectedOrder(null)}
                            className="mt-7 w-full rounded-xl bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700"
                        >
                            Close Details
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
