
"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
    BadgePercent,
    CheckCircle2,
    Clock3,
    Copy,
    Edit3,
    Plus,
    Search,
    Tag,
    Trash2,
    TrendingUp,
    XCircle,
    RefreshCw,
    Loader2,
    X,
} from "lucide-react";
import { toast } from "sonner";

import {
    getMyCoupons,
    deleteCoupon,
} from "@/lib/api/coupon.api";

import type { Coupon } from "@/lib/api/coupon.api";

type CouponStatus = "Active" | "Expired" | "Scheduled" | "Inactive";

type CouponWithStatus = Coupon & {
    displayStatus: CouponStatus;
};

const statusStyles: Record<CouponStatus, string> = {
    Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20",
    Expired: "bg-red-50 text-red-600 ring-red-600/20 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20",
    Scheduled: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20",
    Inactive: "bg-gray-100 text-gray-600 ring-gray-500/20 dark:bg-muted dark:text-muted-foreground dark:ring-border",
};

function getCouponStatus(coupon: Coupon): CouponStatus {
    if (coupon.status === "INACTIVE") {
        return "Inactive";
    }

    const now = new Date();
    const startDate = new Date(coupon.startDate);
    const expiryDate = new Date(coupon.expiryDate);

    if (now < startDate) {
        return "Scheduled";
    }

    if (now > expiryDate || coupon.usedCount >= coupon.usageLimit) {
        return "Expired";
    }

    return "Active";
}

function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export default function ManagerCouponsPage() {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [couponToDelete, setCouponToDelete] = useState<Coupon | null>(null);

    const fetchCoupons = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getMyCoupons(1, 100);

            if (!response.success) {
                throw new Error(response.message || "Failed to load coupons");
            }

            setCoupons(response.data ?? []);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Unable to load coupons";

            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCoupons();
    }, [fetchCoupons]);

    const couponsWithStatus = useMemo<CouponWithStatus[]>(() => {
        return coupons.map((coupon) => ({
            ...coupon,
            displayStatus: getCouponStatus(coupon),
        }));
    }, [coupons]);

    const filteredCoupons = useMemo(() => {
        return couponsWithStatus.filter((coupon) => {
            const matchesSearch = coupon.code
                .toLowerCase()
                .includes(search.toLowerCase().trim());

            const matchesFilter =
                filter === "All" || coupon.displayStatus === filter;

            return matchesSearch && matchesFilter;
        });
    }, [couponsWithStatus, search, filter]);

    const activeCount = couponsWithStatus.filter(
        (coupon) => coupon.displayStatus === "Active",
    ).length;

    const totalUsage = coupons.reduce(
        (total, coupon) => total + coupon.usedCount,
        0,
    );

    const totalLimit = coupons.reduce(
        (total, coupon) => total + coupon.usageLimit,
        0,
    );

    const usagePercentage = totalLimit
        ? Math.min(Math.round((totalUsage / totalLimit) * 100), 100)
        : 0;

    // Open Delete Confirmation Dialog
    const handleDelete = (coupon: Coupon) => {
        setCouponToDelete(coupon);
    };

    // Confirm Delete
    const confirmDelete = async () => {
        if (!couponToDelete) return;

        const id = couponToDelete._id;

        try {
            setDeletingId(id);

            const response = await deleteCoupon(id);

            if (!response.success) {
                throw new Error(response.message || "Failed to delete coupon");
            }

            setCoupons((prev) =>
                prev.filter((coupon) => coupon._id !== id),
            );

            setCouponToDelete(null);

            toast.success(response.message || "Coupon deleted successfully");
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Unable to delete coupon",
            );
        } finally {
            setDeletingId(null);
        }
    };

    const handleCopy = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            toast.success("Coupon code copied!");
        } catch {
            toast.error("Unable to copy coupon code");
        }
    };

    return (
        <div className="min-h-screen space-y-6 bg-gray-50/70 p-4 text-gray-900 transition-colors dark:bg-background dark:text-foreground sm:p-6 lg:p-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        <Tag size={16} />
                        Store Management
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-foreground sm:text-3xl">
                        Coupon Management
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-muted-foreground">
                        Create and manage discount coupons for your store.
                    </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                        onClick={fetchCoupons}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <Link
                        href="/manager/coupons/create"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                        <Plus size={19} />
                        Create Coupon
                    </Link>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <StatCard
                    title="Total Coupons"
                    value={coupons.length}
                    subtitle="All created coupons"
                    icon={<BadgePercent size={21} />}
                    color="emerald"
                />

                <StatCard
                    title="Active Coupons"
                    value={activeCount}
                    subtitle="Currently available"
                    icon={<CheckCircle2 size={21} />}
                    color="blue"
                />

                <StatCard
                    title="Total Usage"
                    value={totalUsage}
                    subtitle="Times coupons redeemed"
                    icon={<TrendingUp size={21} />}
                    color="purple"
                />

                <StatCard
                    title="Usage Capacity"
                    value={`${usagePercentage}%`}
                    subtitle={`${totalUsage} / ${totalLimit} redemptions`}
                    icon={<Tag size={21} />}
                    color="orange"
                />
            </div>

            {/* Coupon Section */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-border dark:bg-card">

                <div className="flex flex-col gap-4 border-b border-gray-100 p-4 dark:border-border sm:p-6 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-foreground">
                            Your Coupons
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
                            Manage all your store discount offers.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                            />

                            <input
                                type="text"
                                placeholder="Search coupon..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:ring-emerald-500/10 sm:w-56"
                            />
                        </div>

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="h-11 rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-700 outline-none focus:border-emerald-500 dark:border-border dark:bg-muted/50 dark:text-foreground"
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Expired">Expired</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex flex-col items-center justify-center px-4 py-20">
                        <Loader2
                            size={34}
                            className="animate-spin text-emerald-600"
                        />
                        <p className="mt-4 text-sm font-medium text-gray-500 dark:text-muted-foreground">
                            Loading your coupons...
                        </p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="px-4 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-400">
                            <XCircle size={25} />
                        </div>

                        <h3 className="mt-4 font-semibold text-gray-900 dark:text-foreground">
                            Failed to load coupons
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500 dark:text-muted-foreground">
                            {error}
                        </p>

                        <button
                            onClick={fetchCoupons}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                        >
                            <RefreshCw size={16} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Coupon Data */}
                {!loading && !error && (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/80 dark:bg-muted/60">
                                    <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-muted-foreground">
                                        <th className="px-6 py-4">Coupon</th>
                                        <th className="px-6 py-4">Discount</th>
                                        <th className="px-6 py-4">Minimum Order</th>
                                        <th className="px-6 py-4">Usage</th>
                                        <th className="px-6 py-4">Expiry Date</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 dark:divide-border">
                                    {filteredCoupons.map((coupon) => (
                                        <tr
                                            key={coupon._id}
                                            className="transition hover:bg-gray-50/70 dark:hover:bg-muted/40"
                                        >
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 dark:border-border dark:bg-muted">
                                                        {coupon.products?.[0]?.image && (
                                                            <Image
                                                                src={coupon.products[0].image}
                                                                alt={coupon.products[0].name}
                                                                fill
                                                                unoptimized
                                                                className="object-cover"
                                                                sizes="48px"
                                                            />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate font-bold text-gray-900 dark:text-foreground">
                                                            {coupon.products?.[0]?.name ?? "Product unavailable"}
                                                        </p>

                                                        <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                                            {coupon.code}
                                                        </p>

                                                        <button
                                                            onClick={() => handleCopy(coupon.code)}
                                                            className="mt-1 flex items-center gap-1 text-xs text-gray-400 hover:text-emerald-600 dark:text-muted-foreground dark:hover:text-emerald-400"
                                                        >
                                                            <Copy size={12} />
                                                            Copy code
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-5">
                                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                                    {coupon.discountType === "PERCENTAGE"
                                                        ? `${coupon.discountValue}% OFF`
                                                        : `৳${coupon.discountValue} OFF`}
                                                </span>

                                                {coupon.maxDiscount && (
                                                    <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                                        Max ৳{coupon.maxDiscount}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-6 py-5 text-sm text-gray-600 dark:text-muted-foreground">
                                                ৳{coupon.minOrderAmount}
                                            </td>

                                            <td className="px-6 py-5">
                                                <UsageProgress
                                                    used={coupon.usedCount}
                                                    limit={coupon.usageLimit}
                                                />
                                            </td>

                                            <td className="px-6 py-5 text-sm text-gray-600 dark:text-muted-foreground">
                                                {formatDate(coupon.expiryDate)}
                                            </td>

                                            <td className="px-6 py-5">
                                                <StatusBadge status={coupon.displayStatus} />
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        href={`/manager/coupons/create?id=${coupon._id}`}
                                                        title="Edit coupon"
                                                        className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 dark:border-border dark:text-muted-foreground dark:hover:border-emerald-500/30 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                                                    >
                                                        <Edit3 size={16} />
                                                    </Link>

                                                    <button
                                                        onClick={() => handleDelete(coupon)}
                                                        disabled={deletingId === coupon._id}
                                                        title="Delete coupon"
                                                        className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:text-muted-foreground dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                                                    >
                                                        {deletingId === coupon._id ? (
                                                            <Loader2 size={16} className="animate-spin" />
                                                        ) : (
                                                            <Trash2 size={16} />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="grid gap-3 p-3 sm:gap-4 sm:p-4 md:hidden">
                            {filteredCoupons.map((coupon) => (
                                <div
                                    key={coupon._id}
                                    className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-colors dark:border-border dark:bg-background/50"
                                >
                                    {/* Coupon Header */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 dark:border-border dark:bg-muted">
                                                {coupon.products?.[0]?.image && (
                                                    <Image
                                                        src={coupon.products[0].image}
                                                        alt={coupon.products[0].name}
                                                        fill
                                                        unoptimized
                                                        className="object-cover"
                                                        sizes="48px"
                                                    />
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate font-bold text-gray-900 dark:text-foreground">
                                                    {coupon.products?.[0]?.name ?? "Product unavailable"}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                                    {coupon.code}
                                                </p>

                                                <button
                                                    onClick={() => handleCopy(coupon.code)}
                                                    className="mt-1 flex items-center gap-1 text-xs font-medium text-gray-400 transition hover:text-emerald-600 dark:text-muted-foreground dark:hover:text-emerald-400"
                                                >
                                                    <Copy size={12} />
                                                    Copy code
                                                </button>
                                            </div>
                                        </div>

                                        <StatusBadge status={coupon.displayStatus} />
                                    </div>

                                    {/* Discount */}
                                    <div className="mt-4 rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-500/10">
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <p className="text-xs font-medium text-emerald-700/70 dark:text-emerald-400/70">
                                                    Discount Offer
                                                </p>

                                                <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-400">
                                                    {coupon.discountType === "PERCENTAGE"
                                                        ? `${coupon.discountValue}% OFF`
                                                        : `৳${coupon.discountValue} OFF`}
                                                </p>
                                            </div>

                                            {coupon.maxDiscount && (
                                                <div className="text-right">
                                                    <p className="text-[11px] text-gray-500 dark:text-muted-foreground">
                                                        Maximum discount
                                                    </p>
                                                    <p className="mt-1 text-sm font-semibold text-gray-800 dark:text-foreground">
                                                        ৳{coupon.maxDiscount}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Details */}
                                    <div className="my-4 grid grid-cols-2 gap-3">
                                        <div className="rounded-xl bg-gray-50 p-3 dark:bg-muted/50">
                                            <p className="text-xs text-gray-400 dark:text-muted-foreground">
                                                Minimum Order
                                            </p>

                                            <p className="mt-1 text-sm font-bold text-gray-800 dark:text-foreground">
                                                ৳{coupon.minOrderAmount}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-gray-50 p-3 dark:bg-muted/50">
                                            <p className="text-xs text-gray-400 dark:text-muted-foreground">
                                                Expiry Date
                                            </p>

                                            <p className="mt-1 text-sm font-bold text-gray-800 dark:text-foreground">
                                                {formatDate(coupon.expiryDate)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Usage */}
                                    <div className="mb-4 rounded-xl border border-gray-100 p-3 dark:border-border">
                                        <div className="mb-2 flex items-center justify-between text-xs">
                                            <span className="font-medium text-gray-500 dark:text-muted-foreground">
                                                Coupon usage
                                            </span>

                                            <span className="font-bold text-gray-700 dark:text-foreground">
                                                {coupon.usedCount}/{coupon.usageLimit}
                                            </span>
                                        </div>

                                        <UsageProgress
                                            used={coupon.usedCount}
                                            limit={coupon.usageLimit}
                                        />
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center justify-between border-t border-gray-100 pt-3 dark:border-border">
                                        <span className="text-xs text-gray-400 dark:text-muted-foreground">
                                            Coupon Actions
                                        </span>

                                        <div className="flex gap-2">
                                            <Link
                                                href={`/manager/coupons/create?id=${coupon._id}`}
                                                title="Edit coupon"
                                                className="flex size-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:bg-emerald-50 hover:text-emerald-700 dark:border-border dark:text-muted-foreground dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                                            >
                                                <Edit3 size={16} />
                                            </Link>

                                            <button
                                                onClick={() => handleDelete(coupon)}
                                                disabled={deletingId === coupon._id}
                                                title="Delete coupon"
                                                className="flex size-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:border-border dark:text-muted-foreground dark:hover:bg-red-500/10 dark:hover:text-red-400"
                                            >
                                                {deletingId === coupon._id ? (
                                                    <Loader2 size={16} className="animate-spin" />
                                                ) : (
                                                    <Trash2 size={16} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Empty State */}
                        {filteredCoupons.length === 0 && (
                            <div className="px-4 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-muted dark:text-muted-foreground">
                                    <Search size={24} />
                                </div>

                                <h3 className="mt-4 font-semibold text-gray-900 dark:text-foreground">
                                    {coupons.length === 0
                                        ? "No coupons created yet"
                                        : "No coupons found"}
                                </h3>

                                <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
                                    {coupons.length === 0
                                        ? "Create your first coupon to offer discounts to customers."
                                        : "Try another search or change the status filter."}
                                </p>

                                {coupons.length === 0 && (
                                    <Link
                                        href="/manager/coupons/create"
                                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                                    >
                                        <Plus size={17} />
                                        Create Coupon
                                    </Link>
                                )}
                            </div>
                        )}

                        <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-400 dark:border-border dark:text-muted-foreground">
                            Showing {filteredCoupons.length} of {coupons.length} coupons
                        </div>
                    </>
                )}
            </div>

            {/* Information */}
            <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/5">
                <div className="mt-0.5 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={19} />
                </div>

                <div>
                    <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-400">
                        Store Coupon Information
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-emerald-800/80 dark:text-emerald-400/80">
                        Coupons created here are intended for your own store.
                        They should only discount eligible products from your
                        store, not products belonging to other store managers.
                    </p>
                </div>
            </div>

            {/* Delete Confirmation Dialog */}
            {couponToDelete && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onClick={(e) => {
                        if (
                            e.target === e.currentTarget &&
                            deletingId === null
                        ) {
                            setCouponToDelete(null);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-dialog-title"
                        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-gray-200 bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 dark:border-border dark:bg-card sm:p-7"
                    >
                        {/* Close Button */}
                        <button
                            type="button"
                            onClick={() => setCouponToDelete(null)}
                            disabled={deletingId !== null}
                            aria-label="Close dialog"
                            className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                        >
                            <X size={19} />
                        </button>

                        {/* Warning Icon */}
                        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
                            <Trash2 size={28} />
                        </div>

                        {/* Title */}
                        <div className="mt-5 text-center">
                            <h2
                                id="delete-dialog-title"
                                className="text-xl font-bold text-gray-900 dark:text-foreground"
                            >
                                Delete Coupon?
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-muted-foreground">
                                Are you sure you want to delete this coupon?
                                This action cannot be undone.
                            </p>
                        </div>

                        {/* Coupon Information */}
                        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3 dark:border-border dark:bg-muted/50">
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-border dark:bg-background">
                                {couponToDelete.products?.[0]?.image && (
                                    <Image
                                        src={couponToDelete.products[0].image}
                                        alt={couponToDelete.products[0].name}
                                        fill
                                        unoptimized
                                        className="object-cover"
                                        sizes="48px"
                                    />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-gray-900 dark:text-foreground">
                                    {couponToDelete.products?.[0]?.name ?? "Product unavailable"}
                                </p>

                                <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                    {couponToDelete.code}
                                </p>
                            </div>

                            <div className="shrink-0 text-right">
                                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                    {couponToDelete.discountType === "PERCENTAGE"
                                        ? `${couponToDelete.discountValue}% OFF`
                                        : `৳${couponToDelete.discountValue} OFF`}
                                </p>
                            </div>
                        </div>

                        {/* Warning */}
                        <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 dark:bg-red-500/10">
                            <XCircle
                                size={17}
                                className="mt-0.5 shrink-0 text-red-500 dark:text-red-400"
                            />

                            <p className="text-xs leading-5 text-red-700 dark:text-red-400">
                                Deleting this coupon will permanently remove it
                                from your store's coupon list.
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => setCouponToDelete(null)}
                                disabled={deletingId !== null}
                                className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:bg-background dark:text-foreground dark:hover:bg-muted"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={confirmDelete}
                                disabled={deletingId === couponToDelete._id}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {deletingId === couponToDelete._id ? (
                                    <>
                                        <Loader2 size={17} className="animate-spin" />
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={17} />
                                        Confirm Delete
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Statistics Card
function StatCard({
    title,
    value,
    subtitle,
    icon,
    color,
}: {
    title: string;
    value: string | number;
    subtitle: string;
    icon: ReactNode;
    color: "emerald" | "blue" | "purple" | "orange";
}) {
    const colors = {
        emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
        blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
        purple: "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
        orange: "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
    };

    return (
        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-border dark:bg-card sm:p-5">
            <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-xs font-medium leading-5 text-gray-500 dark:text-muted-foreground sm:text-sm">
                    {title}
                </p>

                <div className={`shrink-0 rounded-xl p-2 sm:p-2.5 ${colors[color]}`}>
                    {icon}
                </div>
            </div>

            <h3 className="mt-3 break-words text-2xl font-bold tracking-tight text-gray-900 dark:text-foreground sm:mt-4 sm:text-3xl">
                {value}
            </h3>

            <p className="mt-1 text-[10px] leading-4 text-gray-400 dark:text-muted-foreground sm:text-xs">
                {subtitle}
            </p>
        </div>
    );
}

// Usage Progress
function UsageProgress({
    used,
    limit,
}: {
    used: number;
    limit: number;
}) {
    const percentage = limit > 0
        ? Math.min((used / limit) * 100, 100)
        : 0;

    return (
        <div className="w-full max-w-28">
            <div className="mb-1 flex justify-between gap-2 text-xs">
                <span className="font-medium text-gray-700 dark:text-foreground">
                    {used}/{limit}
                </span>

                <span className="text-gray-400 dark:text-muted-foreground">
                    {Math.round(percentage)}%
                </span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-muted">
                <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

// Status Badge
function StatusBadge({
    status,
}: {
    status: CouponStatus;
}) {
    const icons = {
        Active: <CheckCircle2 size={13} />,
        Expired: <XCircle size={13} />,
        Scheduled: <Clock3 size={13} />,
        Inactive: <XCircle size={13} />,
    };

    return (
        <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset sm:text-xs ${statusStyles[status]}`}
        >
            {icons[status]}
            {status}
        </span>
    );
}
