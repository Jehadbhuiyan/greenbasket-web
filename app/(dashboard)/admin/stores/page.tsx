
"use client";

import { useCallback, useEffect, useState } from "react";
import {
    Search,
    Store,
    Package,
    ShoppingBag,
    MapPin,
    Eye,
    CheckCircle,
    Ban,
    ChevronLeft,
    ChevronRight,
    X,
    Loader2,
    RefreshCw,
    Mail,
    Phone,
} from "lucide-react";

import {
    getAdminStores,
    getAdminStoreById,
} from "@/lib/api/admin.api";

import type {
    AdminStore,
    AdminStoreStatus,
} from "@/lib/types/admin.types";

const ITEMS_PER_PAGE = 5;

export default function AdminStoresPage() {
    const [stores, setStores] = useState<AdminStore[]>([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const [stats, setStats] = useState({
        totalStores: 0,
        activeStores: 0,
        suspendedStores: 0,
    });

    const [pagination, setPagination] = useState({
        currentPage: 1,
        limit: ITEMS_PER_PAGE,
        totalStores: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
    });

    const [selectedStore, setSelectedStore] =
        useState<AdminStore | null>(null);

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

    // Fetch Stores
    const fetchStores = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminStores({
                search: debouncedSearch || undefined,
                page: currentPage,
                limit: ITEMS_PER_PAGE,
            });

            setStores(response.data.stores);
            setStats(response.data.stats);
            setPagination(response.data.pagination);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load stores.",
            );
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch, currentPage]);

    useEffect(() => {
        void fetchStores();
    }, [fetchStores]);

    // Fetch Store Details
    const handleViewDetails = async (storeId: string) => {
        try {
            setDetailsLoading(true);
            setSelectedStore(null);

            const response = await getAdminStoreById(storeId);

            setSelectedStore(response.data.store);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load store details.",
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
                            <Store size={14} />
                            Admin / Stores
                        </div>

                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                            Store Management
                        </h1>

                        <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
                            Monitor marketplace stores, check performance
                            and manage store information from one place.
                        </p>
                    </div>

                    <div className="flex w-fit shrink-0 items-center gap-3 rounded-2xl border border-green-100 bg-white/80 px-4 py-3 shadow-sm dark:border-green-900/50 dark:bg-white/5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                            <Store size={22} />
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Marketplace
                            </p>
                            <p className="text-sm font-bold text-slate-800 dark:text-white">
                                All Stores
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                <StatCard
                    title="Total Stores"
                    value={stats.totalStores}
                    icon={<Store size={20} />}
                    color="green"
                />

                <StatCard
                    title="Active Stores"
                    value={stats.activeStores}
                    icon={<CheckCircle size={20} />}
                    color="blue"
                />

                <StatCard
                    title="Suspended Stores"
                    value={stats.suspendedStores}
                    icon={<Ban size={20} />}
                    color="orange"
                />
            </div>

            {/* Search */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#18181b] sm:p-5">
                <div className="mb-3 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400">
                        <Search size={18} />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                            Find Stores
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Search by store name, manager or email.
                        </p>
                    </div>
                </div>

                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search store, manager or email..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-green-500 dark:focus:bg-slate-900 dark:focus:ring-green-900/40"
                    />
                </div>
            </div>

            {/* Stores Container */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#18181b]">

                {/* Section Header */}
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:px-5 sm:py-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="font-bold text-slate-900 dark:text-white">
                                All Stores
                            </h2>

                            <span className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                {pagination.totalStores}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Manage and monitor marketplace stores.
                        </p>
                    </div>

                    <button
                        onClick={() => void fetchStores()}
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
                            Loading stores...
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Please wait a moment.
                        </p>
                    </div>
                ) : error ? (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10">
                            <Ban size={25} />
                        </div>

                        <p className="mt-4 font-semibold text-red-600 dark:text-red-400">
                            {error}
                        </p>

                        <button
                            onClick={() => void fetchStores()}
                            className="mt-4 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                            Try Again
                        </button>
                    </div>
                ) : stores.length > 0 ? (
                    <>
                        {/* Mobile Store Cards */}
                        <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 lg:hidden sm:p-4">
                            {stores.map((store) => (
                                <div
                                    key={store._id}
                                    className="min-w-0 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-green-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-green-900"
                                >
                                    <div className="flex items-start gap-3">
                                        {store.image ? (
                                            <img
                                                src={store.image}
                                                alt={store.storeName}
                                                className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                                            />
                                        ) : (
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                                                <Store size={22} />
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                                {store.storeName}
                                            </h3>

                                            <div className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                                <MapPin size={12} className="shrink-0" />
                                                <span className="truncate">
                                                    {store.location || "N/A"}
                                                </span>
                                            </div>

                                            <StatusBadge status={store.status} />
                                        </div>
                                    </div>

                                    <div className="my-4 grid grid-cols-2 gap-2">
                                        <div className="rounded-xl border border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-[#18181b]">
                                            <div className="flex items-center gap-1.5 text-slate-400">
                                                <Package size={14} />
                                                <span className="text-[11px]">
                                                    Products
                                                </span>
                                            </div>
                                            <p className="mt-1 text-lg font-bold text-slate-800 dark:text-white">
                                                {store.products}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-[#18181b]">
                                            <div className="flex items-center gap-1.5 text-slate-400">
                                                <ShoppingBag size={14} />
                                                <span className="text-[11px]">
                                                    Orders
                                                </span>
                                            </div>
                                            <p className="mt-1 text-lg font-bold text-slate-800 dark:text-white">
                                                {store.orders}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                            Store Manager
                                        </p>

                                        <p className="mt-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            {store.manager?.name || "N/A"}
                                        </p>

                                        <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                                            {store.manager?.email || "N/A"}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => void handleViewDetails(store._id)}
                                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 py-2.5 text-xs font-bold text-green-700 transition hover:bg-green-100 dark:border-green-900/60 dark:bg-green-500/10 dark:text-green-400 dark:hover:bg-green-500/20"
                                    >
                                        <Eye size={15} />
                                        View Store Details
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold">
                                            Store
                                        </th>
                                        <th className="px-5 py-4 font-semibold">
                                            Manager
                                        </th>
                                        <th className="px-5 py-4 font-semibold">
                                            Products
                                        </th>
                                        <th className="px-5 py-4 font-semibold">
                                            Orders
                                        </th>
                                        <th className="px-5 py-4 font-semibold">
                                            Status
                                        </th>
                                        <th className="px-5 py-4 text-right font-semibold">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {stores.map((store) => (
                                        <tr
                                            key={store._id}
                                            className="transition hover:bg-green-50/40 dark:hover:bg-green-500/5"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    {store.image ? (
                                                        <img
                                                            src={store.image}
                                                            alt={store.storeName}
                                                            className="h-10 w-10 shrink-0 rounded-xl border border-slate-100 object-cover dark:border-slate-700"
                                                        />
                                                    ) : (
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                                            <Store size={19} />
                                                        </div>
                                                    )}

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-800 dark:text-white">
                                                            {store.storeName}
                                                        </p>
                                                        <p className="mt-1 max-w-[200px] truncate text-xs text-slate-500 dark:text-slate-400">
                                                            {store.location}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                                    {store.manager?.name || "N/A"}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    {store.manager?.email || "N/A"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                                                {store.products}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                                                {store.orders}
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge status={store.status} />
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end">
                                                    <button
                                                        onClick={() => void handleViewDetails(store._id)}
                                                        title="View details"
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
                                    pagination.totalStores,
                                )}
                                {" "}of {pagination.totalStores} stores
                            </p>

                            <div className="flex items-center justify-between gap-2 sm:justify-end">
                                <button
                                    disabled={!pagination.hasPrevPage || loading}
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
                            <Store size={30} />
                        </div>

                        <h3 className="mt-4 font-bold text-slate-800 dark:text-white">
                            No stores found
                        </h3>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Try changing your search keyword.
                        </p>

                        {search && (
                            <button
                                onClick={() => setSearch("")}
                                className="mt-4 rounded-xl bg-green-600 px-4 py-2 text-xs font-semibold text-white hover:bg-green-700"
                            >
                                Clear Search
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
                            Loading store details...
                        </p>
                    </div>
                </div>
            )}

            {/* Store Details Modal */}
            {selectedStore && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-4"
                    onClick={() => setSelectedStore(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-100 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-[#18181b] sm:p-7"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                                {selectedStore.image ? (
                                    <img
                                        src={selectedStore.image}
                                        alt={selectedStore.storeName}
                                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 object-cover dark:border-slate-700"
                                    />
                                ) : (
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                        <Store size={23} />
                                    </div>
                                )}

                                <div className="min-w-0">
                                    <h2 className="truncate text-lg font-bold text-slate-900 dark:text-white">
                                        {selectedStore.storeName}
                                    </h2>
                                    <StatusBadge status={selectedStore.status} />
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedStore(null)}
                                className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Stats */}
                        <div className="my-6 grid grid-cols-2 gap-3">
                            <DetailStat
                                icon={<Package size={18} />}
                                label="Products"
                                value={selectedStore.products}
                            />

                            <DetailStat
                                icon={<ShoppingBag size={18} />}
                                label="Orders"
                                value={selectedStore.orders}
                            />
                        </div>

                        {/* Sales */}
                        <div className="mb-5 overflow-hidden rounded-2xl border border-green-100 bg-gradient-to-r from-green-50 to-emerald-50 p-4 dark:border-green-900/50 dark:from-green-950/40 dark:to-emerald-950/20">
                            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                                <ShoppingBag size={16} />
                                <p className="text-xs font-semibold">
                                    Total Sales
                                </p>
                            </div>

                            <p className="mt-2 text-2xl font-extrabold text-green-800 dark:text-green-300">
                                {formatCurrency(selectedStore.totalSales)}
                            </p>
                        </div>

                        {/* Details */}
                        <div className="space-y-4">
                            <DetailRow
                                label="Manager"
                                value={selectedStore.manager?.name || "N/A"}
                            />

                            <DetailRow
                                label="Email"
                                value={selectedStore.manager?.email || "N/A"}
                                icon={<Mail size={15} />}
                            />

                            <DetailRow
                                label="Phone"
                                value={selectedStore.phone || "N/A"}
                                icon={<Phone size={15} />}
                            />

                            <DetailRow
                                label="Location"
                                value={selectedStore.location || "N/A"}
                                icon={<MapPin size={15} />}
                            />

                            <DetailRow
                                label="Joined"
                                value={formatDate(selectedStore.createdAt)}
                            />
                        </div>

                        <button
                            onClick={() => setSelectedStore(null)}
                            className="mt-7 w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white shadow-sm shadow-green-600/20 transition hover:bg-green-700 active:scale-[0.99]"
                        >
                            Close Details
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Stat Card
function StatCard({
    title,
    value,
    icon,
    color,
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
    color: "green" | "blue" | "orange";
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
                        Marketplace overview
                    </p>
                </div>

                <div className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${styles[color].icon}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

// Status Badge
function StatusBadge({
    status,
}: {
    status: AdminStoreStatus;
}) {
    const isActive = status === "ACTIVE";

    return (
        <span
            className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${isActive
                    ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                    : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-green-500" : "bg-red-500"
                    }`}
            />
            {isActive ? "Active" : "Suspended"}
        </span>
    );
}

// Detail Stat
function DetailStat({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: number;
}) {
    return (
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                {icon}
                <span className="text-xs font-medium">{label}</span>
            </div>

            <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {value.toLocaleString("en-BD")}
            </p>
        </div>
    );
}

// Detail Row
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
        <div className="flex flex-col justify-between gap-1.5 border-b border-slate-100 pb-3 dark:border-slate-800 sm:flex-row sm:items-center">
            <span className="text-sm text-slate-500 dark:text-slate-400">
                {label}
            </span>

            <span className="flex min-w-0 items-center gap-1.5 break-all text-sm font-semibold text-slate-800 dark:text-slate-200 sm:justify-end sm:text-right">
                {icon && <span className="shrink-0 text-slate-400">{icon}</span>}
                {value}
            </span>
        </div>
    );
}
