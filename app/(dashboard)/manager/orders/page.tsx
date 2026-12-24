
"use client";

import { useCallback, useEffect, useState } from "react";
import {
    ShoppingBag,
    Clock3,
    PackageCheck,
    Truck,
    CheckCircle2,
    RefreshCw,
    MapPin,
    Phone,
    CalendarDays,
    CreditCard,
    ChevronLeft,
    ChevronRight,
    Loader2,
    AlertCircle,
    Package,
} from "lucide-react";

import {
    getManagerOrders,
    updateStoreOrderStatus,
} from "@/lib/api/order.api";

import type {
    ManagerOrdersResponse,
    ManagerOrderStats,
} from "@/lib/api/order.api";

import type { StoreOrder } from "@/lib/types/order.types";

const ITEMS_PER_PAGE = 10;

const initialStats: ManagerOrderStats = {
    total: 0,
    pending: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
};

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

const statusStyles: Record<string, string> = {
    PENDING:
        "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30",
    PROCESSING:
        "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/30",
    SHIPPED:
        "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/30",
    DELIVERED:
        "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30",
    CANCELLED:
        "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/30",
};

const nextStatus: Record<
    string,
    "PROCESSING" | "SHIPPED" | "DELIVERED"
> = {
    PENDING: "PROCESSING",
    PROCESSING: "SHIPPED",
    SHIPPED: "DELIVERED",
};

const nextStatusLabel: Record<string, string> = {
    PENDING: "Start Processing",
    PROCESSING: "Mark as Shipped",
    SHIPPED: "Mark as Delivered",
};

export default function ManagerOrdersPage() {
    const [orders, setOrders] = useState<StoreOrder[]>([]);
    const [stats, setStats] = useState<ManagerOrderStats>(initialStats);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const fetchOrders = useCallback(
        async (showRefresh = false) => {
            try {
                setError("");

                if (showRefresh) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }

                const response: ManagerOrdersResponse =
                    await getManagerOrders(page, ITEMS_PER_PAGE);

                setOrders(response.data.storeOrders);
                setStats(response.data.stats);

                setTotalPages(
                    Math.max(1, response.data.pagination.totalPages),
                );
            } catch (err) {
                console.error("FETCH ORDERS ERROR:", err);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load orders.",
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [page],
    );

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // Update Order Status
    const handleStatusUpdate = async (order: StoreOrder) => {
        console.log("========== STATUS UPDATE ==========");
        console.log("BUTTON CLICKED");
        console.log("Order ID:", order._id);
        console.log("Current Status:", order.status);
        console.log("Payment Status:", order.payment.status);

        const status = nextStatus[order.status];

        console.log("Next Status:", status);

        if (!status) {
            console.error("No next status available.");
            setError("This order cannot be updated further.");
            return;
        }

        if (order.payment.status !== "PAID") {
            console.error("Payment is not completed.");
            setError("Payment must be completed before updating order status.");
            return;
        }

        try {
            setUpdatingId(order._id);
            setError("");
            setSuccessMessage("");

            console.log("Sending API request...");
            console.log("Request Data:", {
                storeOrderId: order._id,
                status,
            });

            const response = await updateStoreOrderStatus(
                order._id,
                status,
            );

            console.log("API RESPONSE:", response);

            setSuccessMessage(
                response.message || "Order status updated successfully.",
            );

            await fetchOrders(true);
        } catch (err) {
            console.error("STATUS UPDATE ERROR:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to update order status.",
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const statCards = [
        {
            title: "Total Orders",
            value: stats.total,
            icon: ShoppingBag,
            iconColor: "text-blue-600 dark:text-blue-400",
            iconBg: "bg-blue-50 dark:bg-blue-500/10",
        },
        {
            title: "Pending",
            value: stats.pending,
            icon: Clock3,
            iconColor: "text-amber-600 dark:text-amber-400",
            iconBg: "bg-amber-50 dark:bg-amber-500/10",
        },
        {
            title: "Processing",
            value: stats.processing,
            icon: Package,
            iconColor: "text-indigo-600 dark:text-indigo-400",
            iconBg: "bg-indigo-50 dark:bg-indigo-500/10",
        },
        {
            title: "Shipped",
            value: stats.shipped,
            icon: Truck,
            iconColor: "text-purple-600 dark:text-purple-400",
            iconBg: "bg-purple-50 dark:bg-purple-500/10",
        },
        {
            title: "Delivered",
            value: stats.delivered,
            icon: PackageCheck,
            iconColor: "text-emerald-600 dark:text-emerald-400",
            iconBg: "bg-emerald-50 dark:bg-emerald-500/10",
        },
    ];

    return (
        <div className="space-y-6 text-foreground">

            {/* Header */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        Store Manager Workspace
                    </p>

                    <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                        Manage Orders
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Manage your customer orders and delivery progress.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => fetchOrders(true)}
                    disabled={refreshing || loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-[#18181b] dark:text-gray-200 dark:hover:border-emerald-500/30 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
                {statCards.map((stat) => (
                    <div
                        key={stat.title}
                        className="min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition-all duration-300 hover:shadow-md dark:border-gray-700 dark:bg-[#18181b] sm:p-4"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
                                    {stat.title}
                                </p>

                                <p className="mt-2 text-xl font-extrabold text-gray-900 dark:text-white sm:text-2xl">
                                    {loading ? "—" : stat.value}
                                </p>
                            </div>

                            <div
                                className={`flex size-9 shrink-0 items-center justify-center rounded-lg sm:size-10 ${stat.iconBg} ${stat.iconColor}`}
                            >
                                <stat.icon size={19} />
                            </div>
                        </div>
                    </div>
                ))}
            </section>

            {/* Error */}
            {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    <p>{error}</p>
                </div>
            )}

            {/* Success */}
            {successMessage && (
                <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                    <p>{successMessage}</p>
                </div>
            )}

            {/* Orders */}
            <section className="space-y-4">

                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Store Orders
                        </h2>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Orders assigned to your store.
                        </p>
                    </div>

                    <span className="w-fit rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                        {stats.total} Total Orders
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-gray-100 bg-white dark:border-gray-700 dark:bg-[#18181b]">
                        <Loader2
                            size={30}
                            className="animate-spin text-emerald-600"
                        />

                        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                            Loading orders...
                        </p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white px-5 text-center dark:border-gray-700 dark:bg-[#18181b]">
                        <div className="flex size-14 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                            <ShoppingBag size={27} />
                        </div>

                        <h3 className="mt-3 font-bold text-gray-900 dark:text-white">
                            No Orders Found
                        </h3>

                        <p className="mt-1 max-w-sm text-xs leading-5 text-gray-500 dark:text-gray-400">
                            Customer orders assigned to your store will appear here.
                        </p>

                        <button
                            type="button"
                            onClick={() => fetchOrders(true)}
                            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                            Refresh Orders
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

                        {orders.map((order) => {
                            const canUpdate =
                                order.payment.status === "PAID" &&
                                Boolean(nextStatus[order.status]);

                            const isUpdating = updatingId === order._id;

                            return (
                                <article
                                    key={order._id}
                                    className="flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:border-emerald-100 hover:shadow-md dark:border-gray-700 dark:bg-[#18181b] dark:hover:border-emerald-500/30"
                                >
                                    {/* Card Header */}
                                    <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 dark:border-gray-700">
                                        <div className="min-w-0">
                                            <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                                                {order.orderNumber}
                                            </h3>

                                            <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                                                <CalendarDays size={12} />
                                                {formatDate(order.orderCreatedAt)}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                                            <span
                                                className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusStyles[order.status] || "border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"}`}
                                            >
                                                {order.status}
                                            </span>

                                            <span
                                                className={`rounded-md px-2 py-1 text-[10px] font-bold ${order.payment.status === "PAID"
                                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                                                        : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                                                    }`}
                                            >
                                                <CreditCard
                                                    size={11}
                                                    className="mr-1 inline"
                                                />
                                                {order.payment.status}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div className="flex flex-1 flex-col gap-4 p-4">

                                        {/* Products */}
                                        <div>
                                            <div className="mb-2 flex items-center justify-between">
                                                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">
                                                    Ordered Products
                                                </h4>

                                                <span className="text-[11px] text-gray-400 dark:text-gray-500">
                                                    {order.items.length} Products
                                                </span>
                                            </div>

                                            <div className="space-y-2">
                                                {order.items.map((item, index) => (
                                                    <div
                                                        key={`${item.productId}-${index}`}
                                                        className="flex items-center gap-2.5 rounded-lg bg-gray-50 p-2 dark:bg-[#202024]"
                                                    >
                                                        {item.image ? (
                                                            <img
                                                                src={item.image}
                                                                alt={item.name}
                                                                className="size-11 shrink-0 rounded-md object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex size-11 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                                                <Package size={19} />
                                                            </div>
                                                        )}

                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-xs font-semibold text-gray-900 dark:text-white">
                                                                {item.name}
                                                            </p>

                                                            <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                                                                {item.quantity} × {formatCurrency(item.price)}
                                                            </p>
                                                        </div>

                                                        <p className="shrink-0 text-xs font-bold text-gray-900 dark:text-white">
                                                            {formatCurrency(item.subtotal)}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Delivery Information */}
                                        <div className="rounded-lg border border-gray-100 p-3 dark:border-gray-700">
                                            <h4 className="mb-2 text-xs font-bold text-gray-800 dark:text-gray-200">
                                                Delivery Information
                                            </h4>

                                            <p className="text-xs font-semibold text-gray-900 dark:text-white">
                                                {order.deliveryAddress.fullName}
                                            </p>

                                            <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-5 text-gray-500 dark:text-gray-400">
                                                <MapPin
                                                    size={13}
                                                    className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400"
                                                />

                                                <span>
                                                    {order.deliveryAddress.address},{" "}
                                                    {order.deliveryAddress.area},{" "}
                                                    {order.deliveryAddress.city}
                                                </span>
                                            </p>

                                            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                                                <Phone
                                                    size={12}
                                                    className="text-emerald-600 dark:text-emerald-400"
                                                />

                                                {order.deliveryAddress.phone}
                                            </p>

                                            {order.deliveryAddress.note && (
                                                <p className="mt-2 rounded-md bg-gray-50 p-2 text-[11px] text-gray-500 dark:bg-[#202024] dark:text-gray-400">
                                                    Note: {order.deliveryAddress.note}
                                                </p>
                                            )}
                                        </div>

                                        {/* Order Total */}
                                        <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2.5 dark:bg-emerald-500/10">
                                            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                                Order Total
                                            </span>

                                            <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                                                {formatCurrency(order.total)}
                                            </span>
                                        </div>

                                        {/* Status Update */}
                                        <div className="mt-auto">
                                            {order.status === "DELIVERED" ? (
                                                <div className="flex items-center justify-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                                    <CheckCircle2 size={16} />
                                                    Order Delivered
                                                </div>
                                            ) : order.status === "CANCELLED" ? (
                                                <div className="rounded-lg bg-red-50 px-3 py-2.5 text-center text-xs font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-400">
                                                    This order was cancelled.
                                                </div>
                                            ) : order.payment.status !== "PAID" ? (
                                                <div className="rounded-lg bg-amber-50 px-3 py-2.5 text-center text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                                                    Payment pending. Status update unavailable.
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        console.log("STATUS BUTTON CLICKED:", order._id);
                                                        void handleStatusUpdate(order);
                                                    }}
                                                    disabled={isUpdating || !canUpdate}
                                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    {isUpdating ? (
                                                        <>
                                                            <Loader2
                                                                size={15}
                                                                className="animate-spin"
                                                            />
                                                            Updating...
                                                        </>
                                                    ) : (
                                                        <>
                                                            {nextStatusLabel[order.status] || "Update Status"}
                                                            <ChevronRight size={16} />
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Pagination */}
            {!loading && orders.length > 0 && (
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-gray-100 bg-white p-4 dark:border-gray-700 dark:bg-[#18181b] sm:flex-row sm:items-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Page{" "}
                        <span className="font-bold text-gray-900 dark:text-white">
                            {page}
                        </span>
                        {" "}of{" "}
                        <span className="font-bold text-gray-900 dark:text-white">
                            {totalPages}
                        </span>
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setPage((current) => current - 1)}
                            disabled={page <= 1}
                            className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            <ChevronLeft size={15} />
                            Previous
                        </button>

                        <button
                            type="button"
                            onClick={() => setPage((current) => current + 1)}
                            disabled={page >= totalPages}
                            className="flex items-center gap-1 rounded-lg border border-emerald-600 bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight size={15} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
