
"use client";

import { useCallback, useEffect, useState } from "react";
import {
    Search,
    ShoppingBag,
    Clock,
    PackageCheck,
    Truck,
    Eye,
    ChevronLeft,
    ChevronRight,
    Loader2,
    RefreshCw,
    X,
    MapPin,
    Phone,
    CalendarDays,
    CreditCard,
    User,
} from "lucide-react";

import {
    getAdminOrders,
    getAdminOrderById,
} from "@/lib/api/admin.api";

import type {
    AdminOrder,
    AdminOrderStatus,
    AdminPaymentStatus,
} from "@/lib/types/admin.types";

const ITEMS_PER_PAGE = 5;

const statusOptions: {
    label: string;
    value: AdminOrderStatus | "";
}[] = [
        { label: "All Active Orders", value: "" },
        { label: "Pending", value: "PENDING" },
        { label: "Processing", value: "PROCESSING" },
        { label: "Shipped", value: "SHIPPED" },
    ];

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<AdminOrder[]>([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [status, setStatus] = useState<AdminOrderStatus | "">("");
    const [currentPage, setCurrentPage] = useState(1);

    const [stats, setStats] = useState({
        totalActive: 0,
        pending: 0,
        processing: 0,
        shipped: 0,
    });

    const [pagination, setPagination] = useState({
        currentPage: 1,
        limit: ITEMS_PER_PAGE,
        totalOrders: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
    });

    const [selectedOrder, setSelectedOrder] =
        useState<AdminOrder | null>(null);

    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [error, setError] = useState("");

    // Debounce Search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setCurrentPage(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // Fetch Orders
    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminOrders({
                search: debouncedSearch || undefined,
                status: status || undefined,
                page: currentPage,
                limit: ITEMS_PER_PAGE,
            });

            setOrders(response.data.orders);
            setStats(response.data.stats);
            setPagination(response.data.pagination);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load orders.",
            );
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch, status, currentPage]);

    useEffect(() => {
        void fetchOrders();
    }, [fetchOrders]);

    // Fetch Order Details
    const handleViewDetails = async (orderId: string) => {
        try {
            setDetailsLoading(true);
            setSelectedOrder(null);

            const response = await getAdminOrderById(orderId);

            setSelectedOrder(response.data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load order details.",
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    const formatDate = (date: string) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency: "BDT",
            maximumFractionDigits: 2,
        }).format(amount || 0);
    };

    return (
        <div className="min-h-screen space-y-6 pb-10 sm:space-y-7">

            {/* Header */}
            <div className="relative overflow-hidden rounded-3xl border border-green-100 bg-gradient-to-br from-green-50 via-white to-emerald-50 p-5 shadow-sm dark:border-green-900/40 dark:from-[#14251b] dark:via-[#18181b] dark:to-[#14251b] sm:p-7">
                <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-green-200/30 blur-3xl dark:bg-green-500/10" />

                <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-green-700 dark:border-green-800 dark:bg-green-950/40 dark:text-green-400">
                            <ShoppingBag size={14} />
                            Admin / Orders
                        </div>

                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                            Order Management
                        </h1>

                        <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
                            Monitor marketplace orders, track delivery
                            progress and review customer payment information.
                        </p>
                    </div>

                    <div className="flex w-fit shrink-0 items-center gap-3 rounded-2xl border border-green-100 bg-white/80 px-4 py-3 shadow-sm dark:border-green-900/50 dark:bg-white/5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                            <ShoppingBag size={22} />
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Marketplace
                            </p>
                            <p className="text-sm font-bold text-slate-800 dark:text-white">
                                All Orders
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <StatCard
                    title="Active Orders"
                    value={stats.totalActive}
                    icon={<ShoppingBag size={20} />}
                    color="green"
                />

                <StatCard
                    title="Pending"
                    value={stats.pending}
                    icon={<Clock size={20} />}
                    color="orange"
                />

                <StatCard
                    title="Processing"
                    value={stats.processing}
                    icon={<PackageCheck size={20} />}
                    color="blue"
                />

                <StatCard
                    title="Shipped"
                    value={stats.shipped}
                    icon={<Truck size={20} />}
                    color="purple"
                />
            </div>

            {/* Search and Filter */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#18181b] sm:p-5">
                <div className="mb-3 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400">
                        <Search size={18} />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                            Find Orders
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Search and filter marketplace orders.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-3 lg:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search order number or customer name..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-green-500 dark:focus:bg-slate-900 dark:focus:ring-green-900/40"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value as AdminOrderStatus | "");
                            setCurrentPage(1);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-green-500 dark:focus:ring-green-900/40 lg:w-60"
                    >
                        {statusOptions.map((option) => (
                            <option key={option.label} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Orders Container */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#18181b]">

                {/* Section Header */}
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:px-5 sm:py-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="font-bold text-slate-900 dark:text-white">
                                All Orders
                            </h2>

                            <span className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                {pagination.totalOrders}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Manage and monitor customer orders.
                        </p>
                    </div>

                    <button
                        onClick={() => void fetchOrders()}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-green-800 dark:hover:bg-green-500/10 dark:hover:text-green-400"
                    >
                        <RefreshCw
                            size={15}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 dark:bg-green-500/10">
                            <Loader2
                                size={28}
                                className="animate-spin text-green-600 dark:text-green-400"
                            />
                        </div>

                        <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                            Loading orders...
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Please wait a moment.
                        </p>
                    </div>
                ) : error ? (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10">
                            <ShoppingBag size={25} />
                        </div>

                        <p className="mt-4 font-semibold text-red-600 dark:text-red-400">
                            {error}
                        </p>

                        <button
                            onClick={() => void fetchOrders()}
                            className="mt-4 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                            Try Again
                        </button>
                    </div>
                ) : orders.length > 0 ? (
                    <>
                        {/* Mobile Order Cards */}
                        <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 lg:hidden sm:p-4">
                            {orders.map((order) => (
                                <div
                                    key={order._id}
                                    className="min-w-0 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-green-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-green-900"
                                >
                                    {/* Order Header */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                Order Number
                                            </p>

                                            <h3 className="mt-1 break-all text-sm font-bold text-slate-900 dark:text-white">
                                                {order.orderNumber}
                                            </h3>
                                        </div>

                                        <StatusBadge status={order.status} />
                                    </div>

                                    {/* Customer */}
                                    <div className="mt-4 flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                                            <User size={17} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                {order.deliveryAddress.fullName}
                                            </p>

                                            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                                <Phone size={11} />
                                                {order.deliveryAddress.phone}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Order Info */}
                                    <div className="my-4 grid grid-cols-2 gap-2">
                                        <div className="rounded-xl border border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-[#18181b]">
                                            <div className="flex items-center gap-1.5 text-slate-400">
                                                <ShoppingBag size={13} />
                                                <span className="text-[11px]">
                                                    Items
                                                </span>
                                            </div>

                                            <p className="mt-1 text-lg font-bold text-slate-800 dark:text-white">
                                                {order.items.length}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-[#18181b]">
                                            <div className="flex items-center gap-1.5 text-slate-400">
                                                <CreditCard size={13} />
                                                <span className="text-[11px]">
                                                    Total
                                                </span>
                                            </div>

                                            <p className="mt-1 truncate text-sm font-extrabold text-green-700 dark:text-green-400">
                                                {formatCurrency(order.total)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Date and Payment */}
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                                        <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                            <CalendarDays size={13} />
                                            {formatDate(order.createdAt)}
                                        </p>

                                        <PaymentBadge status={order.payment.status} />
                                    </div>

                                    {/* Action */}
                                    <button
                                        onClick={() => void handleViewDetails(order._id)}
                                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 py-2.5 text-xs font-bold text-green-700 transition hover:bg-green-100 dark:border-green-900/60 dark:bg-green-500/10 dark:text-green-400 dark:hover:bg-green-500/20"
                                    >
                                        <Eye size={15} />
                                        View Order Details
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full min-w-[950px] text-left">
                                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold">
                                            Order
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            Customer
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            Date
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            Amount
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            Payment
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            Status
                                        </th>

                                        <th className="px-5 py-4 text-right font-semibold">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {orders.map((order) => (
                                        <tr
                                            key={order._id}
                                            className="transition hover:bg-green-50/40 dark:hover:bg-green-500/5"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-800 dark:text-white">
                                                    {order.orderNumber}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    {order.items.length} items
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                                    {order.deliveryAddress.fullName}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    {order.deliveryAddress.phone}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                                                {formatDate(order.createdAt)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                {formatCurrency(order.total)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <PaymentBadge status={order.payment.status} />
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge status={order.status} />
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end">
                                                    <button
                                                        onClick={() => void handleViewDetails(order._id)}
                                                        title="View order details"
                                                        className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-green-800 dark:hover:bg-green-500/10 dark:hover:text-green-400"
                                                    >
                                                        <Eye size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:px-5">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Showing{" "}
                                {(pagination.currentPage - 1) *
                                    pagination.limit + 1}
                                {" "}to{" "}
                                {Math.min(
                                    pagination.currentPage * pagination.limit,
                                    pagination.totalOrders,
                                )}
                                {" "}of {pagination.totalOrders} orders
                            </p>

                            <div className="flex items-center justify-between gap-2 sm:justify-end">
                                <button
                                    disabled={!pagination.hasPreviousPage || loading}
                                    onClick={() => setCurrentPage((page) => page - 1)}
                                    className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span className="min-w-[75px] text-center text-sm font-bold text-slate-700 dark:text-slate-200">
                                    {pagination.currentPage} /{" "}
                                    {Math.max(pagination.totalPages, 1)}
                                </span>

                                <button
                                    disabled={!pagination.hasNextPage || loading}
                                    onClick={() => setCurrentPage((page) => page + 1)}
                                    className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                            <ShoppingBag size={30} />
                        </div>

                        <h3 className="mt-4 font-bold text-slate-800 dark:text-white">
                            No orders found
                        </h3>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Try changing your search or status filter.
                        </p>

                        {(search || status) && (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setStatus("");
                                    setCurrentPage(1);
                                }}
                                className="mt-4 rounded-xl bg-green-600 px-4 py-2 text-xs font-semibold text-white hover:bg-green-700"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Details Loading */}
            {detailsLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-xs rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-2xl dark:border-slate-700 dark:bg-[#18181b]">
                        <Loader2
                            size={32}
                            className="mx-auto animate-spin text-green-600 dark:text-green-400"
                        />

                        <p className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
                            Loading order details...
                        </p>
                    </div>
                </div>
            )}

            {/* Order Details Modal */}
            {selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                    formatDate={formatDate}
                    formatCurrency={formatCurrency}
                />
            )}
        </div>
    );
}

// ============================================
// Statistics Card
// ============================================

function StatCard({
    title,
    value,
    icon,
    color,
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
    color: "green" | "blue" | "orange" | "purple";
}) {
    const styles = {
        green: {
            icon: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400",
            glow: "from-green-500/5",
        },
        blue: {
            icon: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",
            glow: "from-blue-500/5",
        },
        orange: {
            icon: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",
            glow: "from-orange-500/5",
        },
        purple: {
            icon: "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-400",
            glow: "from-purple-500/5",
        },
    };

    return (
        <div className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-[#18181b] sm:p-5">
            <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${styles[color].glow} to-transparent opacity-0 transition group-hover:opacity-100`} />

            <div className="relative flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold leading-4 text-slate-500 dark:text-slate-400 sm:text-sm">
                        {title}
                    </p>

                    <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                        {value.toLocaleString("en-BD")}
                    </p>

                    <p className="mt-1 hidden text-[11px] text-slate-400 sm:block">
                        Order overview
                    </p>
                </div>

                <div className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${styles[color].icon}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

// ============================================
// Order Status Badge
// ============================================

function StatusBadge({
    status,
}: {
    status: AdminOrderStatus;
}) {
    const styles: Record<AdminOrderStatus, string> = {
        PENDING: "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
        PROCESSING: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
        SHIPPED: "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
        DELIVERED: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
        CANCELLED: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    };

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[status]}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {status}
        </span>
    );
}

// ============================================
// Payment Status Badge
// ============================================

function PaymentBadge({
    status,
}: {
    status: AdminPaymentStatus;
}) {
    const styles: Record<AdminPaymentStatus, string> = {
        PENDING: "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
        PAID: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
        FAILED: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
        CANCELLED: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
        REFUNDED: "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
    };

    return (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[status]}`}>
            {status}
        </span>
    );
}

// ============================================
// Order Details Modal
// ============================================

function OrderDetailsModal({
    order,
    onClose,
    formatDate,
    formatCurrency,
}: {
    order: AdminOrder;
    onClose: () => void;
    formatDate: (date: string) => string;
    formatCurrency: (amount: number) => string;
}) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
            onClick={onClose}
        >
            <div
                className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-100 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#18181b]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white px-5 py-5 dark:border-slate-800 dark:bg-[#18181b] sm:px-7">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-green-600 dark:text-green-400">
                            Order Details
                        </p>

                        <h2 className="mt-1 break-all text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                            {order.orderNumber}
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Placed on {formatDate(order.createdAt)}
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-6 p-5 sm:p-7">

                    {/* Status and Payment */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Order Status
                            </p>

                            <div className="mt-2">
                                <StatusBadge status={order.status} />
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Payment Status
                            </p>

                            <div className="mt-2">
                                <PaymentBadge status={order.payment.status} />
                            </div>
                        </div>
                    </div>

                    {/* Customer Information */}
                    <section>
                        <SectionTitle
                            icon={<User size={18} />}
                            title="Customer Information"
                        />

                        <div className="mt-3 rounded-2xl border border-slate-100 p-4 dark:border-slate-800">
                            <DetailRow
                                label="Full Name"
                                value={order.deliveryAddress.fullName}
                            />

                            <DetailRow
                                label="Phone"
                                value={order.deliveryAddress.phone}
                                icon={<Phone size={14} />}
                            />
                        </div>
                    </section>

                    {/* Delivery Address */}
                    <section>
                        <SectionTitle
                            icon={<MapPin size={18} />}
                            title="Delivery Address"
                        />

                        <div className="mt-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                {order.deliveryAddress.address}
                            </p>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                {order.deliveryAddress.area},{" "}
                                {order.deliveryAddress.city}
                            </p>
                        </div>
                    </section>

                    {/* Products */}
                    <section>
                        <SectionTitle
                            icon={<ShoppingBag size={18} />}
                            title="Ordered Products"
                        />

                        <div className="mt-3 space-y-3">
                            {order.items.map((item, index) => (
                                <div
                                    key={`${item.productId}-${index}`}
                                    className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 dark:border-slate-800"
                                >
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="h-14 w-14 shrink-0 rounded-xl bg-slate-100 object-cover dark:bg-slate-800"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            {item.name}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            {item.quantity} ×{" "}
                                            {formatCurrency(item.price)}
                                        </p>
                                    </div>

                                    <p className="shrink-0 text-sm font-bold text-slate-800 dark:text-white">
                                        {formatCurrency(item.subtotal)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Store Orders */}
                    {order.storeOrders.length > 0 && (
                        <section>
                            <SectionTitle
                                icon={<PackageCheck size={18} />}
                                title="Store Orders"
                            />

                            <div className="mt-3 space-y-3">
                                {order.storeOrders.map((storeOrder) => (
                                    <div
                                        key={storeOrder._id}
                                        className="rounded-2xl border border-slate-100 p-4 dark:border-slate-800"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-bold text-slate-800 dark:text-white">
                                                {storeOrder.storeName}
                                            </p>

                                            <StatusBadge status={storeOrder.status} />
                                        </div>

                                        <div className="mt-3 flex items-center justify-between gap-2">
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                {storeOrder.items.length} products
                                            </p>

                                            <p className="text-sm font-bold text-green-700 dark:text-green-400">
                                                {formatCurrency(storeOrder.total)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Payment Information */}
                    <section>
                        <SectionTitle
                            icon={<CreditCard size={18} />}
                            title="Payment Information"
                        />

                        <div className="mt-3 rounded-2xl border border-slate-100 p-4 dark:border-slate-800">
                            <DetailRow
                                label="Payment Method"
                                value={order.payment.method}
                            />

                            <DetailRow
                                label="Payment Status"
                                value={order.payment.status}
                            />

                            {order.payment.transactionId && (
                                <DetailRow
                                    label="Transaction ID"
                                    value={order.payment.transactionId}
                                />
                            )}

                            {order.payment.paymentIntentId && (
                                <DetailRow
                                    label="Payment Intent"
                                    value={order.payment.paymentIntentId}
                                />
                            )}

                            {order.payment.paidAt && (
                                <DetailRow
                                    label="Paid At"
                                    value={formatDate(order.payment.paidAt)}
                                    icon={<CalendarDays size={14} />}
                                />
                            )}
                        </div>
                    </section>

                    {/* Order Summary */}
                    <section className="rounded-2xl border border-green-100 bg-gradient-to-br from-green-50 to-emerald-50/50 p-4 dark:border-green-900/50 dark:from-green-950/40 dark:to-emerald-950/20">
                        <h3 className="font-bold text-slate-900 dark:text-white">
                            Order Summary
                        </h3>

                        <div className="mt-4 space-y-3">
                            <SummaryRow
                                label="Subtotal"
                                value={formatCurrency(order.subtotal)}
                            />

                            <SummaryRow
                                label="Discount"
                                value={`-${formatCurrency(order.discount)}`}
                            />

                            <SummaryRow
                                label="Delivery Charge"
                                value={formatCurrency(order.deliveryCharge)}
                            />

                            <div className="border-t border-green-200 pt-3 dark:border-green-900">
                                <SummaryRow
                                    label="Grand Total"
                                    value={formatCurrency(order.total)}
                                    strong
                                />
                            </div>
                        </div>
                    </section>

                    <p className="text-center text-xs text-slate-400">
                        Admin order details are view-only.
                    </p>

                    <button
                        onClick={onClose}
                        className="w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white shadow-sm shadow-green-600/20 transition hover:bg-green-700 active:scale-[0.99]"
                    >
                        Close Details
                    </button>
                </div>
            </div>
        </div>
    );
}

// ============================================
// Reusable UI Components
// ============================================

function SectionTitle({
    icon,
    title,
}: {
    icon: React.ReactNode;
    title: string;
}) {
    return (
        <h3 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <span className="text-green-600 dark:text-green-400">
                {icon}
            </span>
            {title}
        </h3>
    );
}

function DetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value: string;
    icon?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col justify-between gap-1.5 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800 sm:flex-row sm:items-center">
            <span className="text-sm text-slate-500 dark:text-slate-400">
                {label}
            </span>

            <span className="flex min-w-0 items-center gap-1.5 break-all text-sm font-semibold text-slate-800 dark:text-slate-200 sm:max-w-[65%] sm:justify-end sm:text-right">
                {icon && (
                    <span className="shrink-0 text-slate-400">
                        {icon}
                    </span>
                )}
                {value || "N/A"}
            </span>
        </div>
    );
}

function SummaryRow({
    label,
    value,
    strong = false,
}: {
    label: string;
    value: string;
    strong?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span
                className={
                    strong
                        ? "text-sm font-bold text-slate-900 dark:text-white"
                        : "text-sm text-slate-600 dark:text-slate-400"
                }
            >
                {label}
            </span>

            <span
                className={
                    strong
                        ? "text-lg font-extrabold text-green-700 dark:text-green-400"
                        : "text-sm font-semibold text-slate-800 dark:text-slate-200"
                }
            >
                {value}
            </span>
        </div>
    );
}
