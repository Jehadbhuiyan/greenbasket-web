
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
    Plus,
    Search,
    TicketPercent,
    Tag,
    CalendarDays,
    Pencil,
    Trash2,
    X,
    CheckCircle2,
    Copy,
    Percent,
    ToggleLeft,
    ToggleRight,
    Loader2,
    RefreshCw,
    AlertTriangle,
} from "lucide-react";

import {
    AdminCoupon,
    AdminCouponPayload,
    createAdminCoupon,
    deleteAdminCoupon,
    getAdminCoupons,
    updateAdminCoupon,
} from "@/lib/api/admin-coupon.api";

// ============================================
// Types
// ============================================

type DiscountType = "percentage" | "fixed";

type CouponForm = {
    code: string;
    discountType: DiscountType;
    discountValue: string;
    minPurchase: string;
    maxDiscount: string;
    usageLimit: string;
    expiryDate: string;
};

const emptyForm: CouponForm = {
    code: "",
    discountType: "percentage",
    discountValue: "",
    minPurchase: "",
    maxDiscount: "",
    usageLimit: "",
    expiryDate: "",
};

// ============================================
// Helpers
// ============================================

const formatPrice = (amount: number) =>
    `৳${amount.toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

const getDateInputValue = (date: string) => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
        return "";
    }

    return [
        parsed.getFullYear(),
        String(parsed.getMonth() + 1).padStart(2, "0"),
        String(parsed.getDate()).padStart(2, "0"),
    ].join("-");
};

const getErrorMessage = (error: unknown): string => {
    if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
    ) {
        const response = (
            error as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            }
        ).response;

        if (response?.data?.message) {
            return response.data.message;
        }
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Something went wrong. Please try again.";
};

// ============================================
// Component
// ============================================

export default function AdminCouponsPage() {
    const [coupons, setCoupons] = useState<AdminCoupon[]>([]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCoupon, setEditingCoupon] =
        useState<AdminCoupon | null>(null);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deletingCoupon, setDeletingCoupon] =
        useState<AdminCoupon | null>(null);

    const [form, setForm] = useState<CouponForm>(emptyForm);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [actionId, setActionId] = useState<string | null>(null);

    const [error, setError] = useState("");
    const [pageError, setPageError] = useState("");
    const [success, setSuccess] = useState("");

    const today = getDateInputValue(new Date().toISOString());

    // ========================================
    // Fetch Coupons
    // ========================================

    const fetchCoupons = useCallback(async () => {
        try {
            setLoading(true);
            setPageError("");

            const result = await getAdminCoupons(1, 100);

            setCoupons(result.data.coupons);
        } catch (error) {
            setPageError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchCoupons();
    }, [fetchCoupons]);

    // ========================================
    // Filter Coupons
    // ========================================

    const filteredCoupons = useMemo(() => {
        return coupons.filter((coupon) => {
            const matchesSearch = coupon.code
                .toLowerCase()
                .includes(search.toLowerCase());

            const expiryDate = getDateInputValue(coupon.expiryDate);
            const isExpired = expiryDate < today;

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" &&
                    coupon.status === "ACTIVE" &&
                    !isExpired) ||
                (statusFilter === "inactive" &&
                    coupon.status === "INACTIVE") ||
                (statusFilter === "expired" && isExpired);

            const matchesType =
                typeFilter === "all" ||
                (typeFilter === "percentage" &&
                    coupon.discountType === "PERCENTAGE") ||
                (typeFilter === "fixed" &&
                    coupon.discountType === "FIXED");

            return matchesSearch && matchesStatus && matchesType;
        });
    }, [coupons, search, statusFilter, typeFilter, today]);

    // ========================================
    // Statistics
    // ========================================

    const activeCount = coupons.filter(
        (coupon) =>
            coupon.status === "ACTIVE" &&
            getDateInputValue(coupon.expiryDate) >= today,
    ).length;

    const expiredCount = coupons.filter(
        (coupon) =>
            getDateInputValue(coupon.expiryDate) < today,
    ).length;

    const totalUses = coupons.reduce(
        (sum, coupon) => sum + coupon.usedCount,
        0,
    );

    // ========================================
    // Create / Edit Modal
    // ========================================

    const openCreateModal = () => {
        setEditingCoupon(null);
        setForm({
            ...emptyForm,
            expiryDate: "",
        });
        setError("");
        setModalOpen(true);
    };

    const openEditModal = (coupon: AdminCoupon) => {
        setEditingCoupon(coupon);

        setForm({
            code: coupon.code,
            discountType:
                coupon.discountType === "PERCENTAGE"
                    ? "percentage"
                    : "fixed",
            discountValue: String(coupon.discountValue),
            minPurchase: String(coupon.minOrderAmount),
            maxDiscount: String(coupon.maxDiscount ?? ""),
            usageLimit: String(coupon.usageLimit),
            expiryDate: getDateInputValue(coupon.expiryDate),
        });

        setError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (submitting) return;

        setModalOpen(false);
        setEditingCoupon(null);
        setForm(emptyForm);
        setError("");
    };

    // ========================================
    // Create / Update Coupon
    // ========================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const code = form.code.trim().toUpperCase();

        const discountValue = Number(form.discountValue);
        const minPurchase = Number(form.minPurchase);
        const maxDiscount = Number(form.maxDiscount || 0);
        const usageLimit = Number(form.usageLimit);

        if (!/^[A-Z0-9_-]{3,30}$/.test(code)) {
            setError(
                "Use 3-30 letters, numbers, hyphens or underscores.",
            );
            return;
        }

        if (!Number.isFinite(discountValue) || discountValue <= 0) {
            setError("Enter a valid discount value.");
            return;
        }

        if (
            form.discountType === "percentage" &&
            discountValue > 100
        ) {
            setError("Percentage discount cannot exceed 100%.");
            return;
        }

        if (
            !Number.isFinite(minPurchase) ||
            minPurchase < 0 ||
            !Number.isFinite(maxDiscount) ||
            maxDiscount < 0 ||
            !Number.isInteger(usageLimit) ||
            usageLimit <= 0
        ) {
            setError(
                "Please enter valid purchase, discount and usage values.",
            );
            return;
        }

        if (
            form.discountType === "percentage" &&
            maxDiscount <= 0
        ) {
            setError(
                "Maximum discount must be greater than zero for percentage coupons.",
            );
            return;
        }

        if (!form.expiryDate || form.expiryDate < today) {
            setError(
                "Expiry date must be today or a future date.",
            );
            return;
        }

        const payload: AdminCouponPayload = {
            code,
            discountType:
                form.discountType === "percentage"
                    ? "PERCENTAGE"
                    : "FIXED",
            discountValue,
            minOrderAmount: minPurchase,
            maxDiscount:
                form.discountType === "percentage"
                    ? maxDiscount
                    : null,
            startDate: editingCoupon
                ? editingCoupon.startDate
                : new Date().toISOString(),
            expiryDate: new Date(
                `${form.expiryDate}T23:59:59`,
            ).toISOString(),
            usageLimit,
            scope: "ALL_PRODUCTS",
            productIds: [],
            status: editingCoupon?.status ?? "ACTIVE",
        };

        try {
            setSubmitting(true);

            if (editingCoupon) {
                await updateAdminCoupon(
                    editingCoupon._id,
                    payload,
                );

                setSuccess("Coupon updated successfully.");
            } else {
                await createAdminCoupon(payload);

                setSuccess("Coupon created successfully.");
            }

            setModalOpen(false);
            setEditingCoupon(null);
            setForm(emptyForm);

            await fetchCoupons();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSubmitting(false);
        }
    };

    // ========================================
    // Toggle Status
    // ========================================

    const toggleStatus = async (coupon: AdminCoupon) => {
        const nextStatus =
            coupon.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        try {
            setActionId(coupon._id);
            setPageError("");
            setSuccess("");

            await updateAdminCoupon(coupon._id, {
                status: nextStatus,
            });

            setSuccess(
                `Coupon ${nextStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`,
            );

            await fetchCoupons();
        } catch (error) {
            setPageError(getErrorMessage(error));
        } finally {
            setActionId(null);
        }
    };

    // ========================================
    // Delete Confirmation Dialog
    // ========================================

    const openDeleteModal = (coupon: AdminCoupon) => {
        setDeletingCoupon(coupon);
        setDeleteModalOpen(true);
        setPageError("");
    };

    const closeDeleteModal = () => {
        if (actionId) return;

        setDeleteModalOpen(false);
        setDeletingCoupon(null);
    };

    const handleDeleteCoupon = async () => {
        if (!deletingCoupon) return;

        const id = deletingCoupon._id;

        try {
            setActionId(id);
            setPageError("");
            setSuccess("");

            await deleteAdminCoupon(id);

            setCoupons((previous) =>
                previous.filter((coupon) => coupon._id !== id),
            );

            setSuccess("Coupon deleted successfully.");

            setDeleteModalOpen(false);
            setDeletingCoupon(null);
        } catch (error) {
            setPageError(getErrorMessage(error));
        } finally {
            setActionId(null);
        }
    };

    // ========================================
    // Copy Coupon
    // ========================================

    const copyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setSuccess("Coupon code copied!");
        } catch {
            setPageError("Unable to copy coupon code.");
        }
    };

    // ========================================
    // Render
    // ========================================

    return (
        <div className="space-y-5 pb-10 sm:space-y-7">
            {/* Header */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-semibold text-green-600 sm:text-sm">
                        Admin / Coupons
                    </p>

                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 sm:text-3xl">
                        Coupon Management
                    </h1>

                    <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400 sm:text-sm">
                        Create and manage marketplace discount coupons.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex">
                    <button
                        onClick={() => void fetchCoupons()}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 sm:px-4 sm:text-sm"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        onClick={openCreateModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-3 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-green-700 sm:px-5 sm:text-sm"
                    >
                        <Plus size={17} />
                        Create Coupon
                    </button>
                </div>
            </div>

            {/* Notifications */}

            {success && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-700 dark:border-green-900/60 dark:bg-green-950/30 dark:text-green-400 sm:p-4 sm:text-sm">
                    <span>{success}</span>
                    <button
                        onClick={() => setSuccess("")}
                        aria-label="Dismiss success message"
                        className="shrink-0 rounded-lg p-1 hover:bg-green-100 dark:hover:bg-green-900/40"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {pageError && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400 sm:p-4 sm:text-sm">
                    <span>{pageError}</span>
                    <button
                        onClick={() => setPageError("")}
                        aria-label="Dismiss error message"
                        className="shrink-0 rounded-lg p-1 hover:bg-red-100 dark:hover:bg-red-900/40"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Statistics */}

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatCard
                    title="Total Coupons"
                    value={coupons.length.toString()}
                    icon={<TicketPercent size={20} />}
                    color="green"
                />

                <StatCard
                    title="Active Coupons"
                    value={activeCount.toString()}
                    icon={<CheckCircle2 size={20} />}
                    color="blue"
                />

                <StatCard
                    title="Expired Coupons"
                    value={expiredCount.toString()}
                    icon={<CalendarDays size={20} />}
                    color="orange"
                />

                <StatCard
                    title="Total Coupon Uses"
                    value={totalUses.toLocaleString("en-BD")}
                    icon={<Tag size={20} />}
                    color="purple"
                />
            </div>

            {/* Filters */}

            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-4 lg:flex-row">
                <div className="relative flex-1">
                    <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        placeholder="Search coupon code..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                </div>

                <div className="grid grid-cols-2 gap-2 lg:flex">
                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                        className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-700 outline-none focus:border-green-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 sm:px-4 sm:text-sm"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="expired">Expired</option>
                    </select>

                    <select
                        value={typeFilter}
                        onChange={(event) =>
                            setTypeFilter(event.target.value)
                        }
                        className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-700 outline-none focus:border-green-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 sm:px-4 sm:text-sm"
                    >
                        <option value="all">All Discount Types</option>
                        <option value="percentage">Percentage</option>
                        <option value="fixed">Fixed Amount</option>
                    </select>
                </div>
            </div>

            {/* Coupon List */}

            {loading ? (
                <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="text-center">
                        <Loader2
                            size={32}
                            className="mx-auto animate-spin text-green-600"
                        />
                        <p className="mt-3 text-sm text-slate-500 dark:text-zinc-400">
                            Loading coupons...
                        </p>
                    </div>
                </div>
            ) : filteredCoupons.length > 0 ? (
                // Desktop: 3 cards | Tablet: 2 cards | Mobile: 1 card
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredCoupons.map((coupon) => {
                        const expired =
                            getDateInputValue(coupon.expiryDate) < today;

                        const isActive =
                            coupon.status === "ACTIVE" && !expired;

                        const usagePercentage =
                            coupon.usageLimit > 0
                                ? Math.min(
                                    (coupon.usedCount /
                                        coupon.usageLimit) *
                                    100,
                                    100,
                                )
                                : 0;

                        const busy = actionId === coupon._id;

                        return (
                            <div
                                key={coupon._id}
                                className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div className="flex flex-1 flex-col p-4 sm:p-5">
                                    {/* Coupon Header */}

                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex min-w-0 items-start gap-2.5">
                                            <div className="shrink-0 rounded-xl bg-green-50 p-2.5 text-green-700 dark:bg-green-950/50 dark:text-green-400 sm:p-3">
                                                <TicketPercent size={21} />
                                            </div>

                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-1">
                                                    <h3 className="break-all text-base font-bold text-slate-900 dark:text-zinc-100 sm:text-lg">
                                                        {coupon.code}
                                                    </h3>

                                                    <button
                                                        onClick={() =>
                                                            void copyCode(
                                                                coupon.code,
                                                            )
                                                        }
                                                        title="Copy coupon code"
                                                        aria-label="Copy coupon code"
                                                        className="shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-green-700 dark:hover:bg-zinc-800 dark:hover:text-green-400"
                                                    >
                                                        <Copy size={14} />
                                                    </button>
                                                </div>

                                                <p className="mt-1 text-[10px] text-slate-500 dark:text-zinc-400 sm:text-xs">
                                                    Global marketplace coupon
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:text-xs ${isActive
                                                    ? "bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-400"
                                                    : expired
                                                        ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"
                                                        : "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400"
                                                }`}
                                        >
                                            {expired
                                                ? "Expired"
                                                : coupon.status === "ACTIVE"
                                                    ? "Active"
                                                    : "Inactive"}
                                        </span>
                                    </div>

                                    {/* Discount Offer */}

                                    <div className="mt-5 flex items-center justify-between rounded-xl bg-green-50 p-3 dark:bg-green-950/30 sm:p-4">
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-medium text-green-700 dark:text-green-400 sm:text-xs">
                                                Discount Offer
                                            </p>

                                            <p className="mt-1 break-words text-xl font-bold text-green-800 dark:text-green-300 sm:text-2xl">
                                                {coupon.discountType ===
                                                    "PERCENTAGE"
                                                    ? `${coupon.discountValue}% OFF`
                                                    : `${formatPrice(
                                                        coupon.discountValue,
                                                    )} OFF`}
                                            </p>
                                        </div>

                                        <div className="shrink-0 rounded-xl bg-white p-2.5 text-green-700 dark:bg-zinc-800 dark:text-green-400 sm:p-3">
                                            {coupon.discountType ===
                                                "PERCENTAGE" ? (
                                                <Percent size={22} />
                                            ) : (
                                                <Tag size={22} />
                                            )}
                                        </div>
                                    </div>

                                    {/* Coupon Information */}

                                    <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-800/40 sm:p-4">
                                        <Info
                                            label="Minimum Purchase"
                                            value={formatPrice(
                                                coupon.minOrderAmount,
                                            )}
                                        />

                                        <Info
                                            label="Maximum Discount"
                                            value={
                                                coupon.discountType ===
                                                    "PERCENTAGE"
                                                    ? formatPrice(
                                                        coupon.maxDiscount ??
                                                        0,
                                                    )
                                                    : "Not applicable"
                                            }
                                        />

                                        <Info
                                            label="Expiry Date"
                                            value={formatDate(
                                                coupon.expiryDate,
                                            )}
                                        />

                                        <Info
                                            label="Usage"
                                            value={`${coupon.usedCount} / ${coupon.usageLimit}`}
                                        />
                                    </div>

                                    {/* Usage Progress */}

                                    <div className="mt-5">
                                        <div className="mb-2 flex justify-between text-xs">
                                            <span className="font-medium text-slate-600 dark:text-zinc-300">
                                                Usage Progress
                                            </span>

                                            <span className="font-semibold text-slate-500 dark:text-zinc-400">
                                                {Math.round(
                                                    usagePercentage,
                                                )}
                                                %
                                            </span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                                            <div
                                                className="h-full rounded-full bg-green-500 transition-all duration-500"
                                                style={{
                                                    width: `${usagePercentage}%`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Actions */}

                                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-zinc-800">
                                        <button
                                            onClick={() =>
                                                void toggleStatus(coupon)
                                            }
                                            disabled={expired || busy}
                                            className="flex items-center gap-1.5 text-xs font-medium text-slate-600 transition hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-400 dark:hover:text-green-400 sm:text-sm"
                                        >
                                            {busy ? (
                                                <Loader2
                                                    size={19}
                                                    className="animate-spin"
                                                />
                                            ) : coupon.status ===
                                                "ACTIVE" ? (
                                                <ToggleRight
                                                    size={21}
                                                    className="text-green-600"
                                                />
                                            ) : (
                                                <ToggleLeft size={21} />
                                            )}

                                            {coupon.status === "ACTIVE"
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() =>
                                                    openEditModal(coupon)
                                                }
                                                disabled={busy}
                                                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-[11px] font-semibold text-slate-600 transition hover:border-green-300 hover:bg-green-50 hover:text-green-700 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-green-800 dark:hover:bg-green-950/30 dark:hover:text-green-400 sm:gap-1.5 sm:px-3 sm:text-xs"
                                            >
                                                <Pencil size={13} />
                                                Edit
                                            </button>

                                            <button
                                                onClick={() =>
                                                    openDeleteModal(coupon)
                                                }
                                                disabled={busy}
                                                className="flex items-center gap-1 rounded-lg border border-red-100 px-2.5 py-2 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30 sm:gap-1.5 sm:px-3 sm:text-xs"
                                            >
                                                {busy ? (
                                                    <Loader2
                                                        size={13}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <Trash2 size={13} />
                                                )}
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900 sm:py-16">
                    <TicketPercent
                        size={36}
                        className="mx-auto text-slate-300 dark:text-zinc-600"
                    />

                    <h3 className="mt-3 font-semibold text-slate-800 dark:text-zinc-100">
                        No coupons found
                    </h3>

                    <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400 sm:text-sm">
                        Try changing your filters or create a new coupon.
                    </p>

                    {coupons.length === 0 && (
                        <button
                            onClick={openCreateModal}
                            className="mt-5 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                            Create Your First Coupon
                        </button>
                    )}
                </div>
            )}

            {/* Create / Edit Modal */}

            {modalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900 sm:px-5">
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100 sm:text-lg">
                                    {editingCoupon
                                        ? "Edit Coupon"
                                        : "Create New Coupon"}
                                </h2>

                                <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400 sm:text-xs">
                                    Configure your global marketplace discount.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                disabled={submitting}
                                aria-label="Close modal"
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4 p-4 sm:p-5"
                        >
                            <Field label="Coupon Code">
                                <input
                                    required
                                    minLength={3}
                                    maxLength={30}
                                    value={form.code}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            code: event.target.value.toUpperCase(),
                                        })
                                    }
                                    placeholder="e.g. WELCOME10"
                                    className="form-input"
                                />
                            </Field>

                            <div className="rounded-xl border border-green-100 bg-green-50 p-3 text-xs leading-5 text-green-800 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-300">
                                <strong>Global Coupon:</strong> This coupon
                                will be applicable to all eligible products
                                across every store.
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field label="Discount Type">
                                    <select
                                        value={form.discountType}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                discountType:
                                                    event.target.value as DiscountType,
                                                maxDiscount: "",
                                            })
                                        }
                                        className="form-input"
                                    >
                                        <option value="percentage">
                                            Percentage (%)
                                        </option>
                                        <option value="fixed">
                                            Fixed Amount (৳)
                                        </option>
                                    </select>
                                </Field>

                                <Field label="Discount Value">
                                    <input
                                        required
                                        type="number"
                                        min="0.01"
                                        max={
                                            form.discountType ===
                                                "percentage"
                                                ? 100
                                                : undefined
                                        }
                                        step="0.01"
                                        value={form.discountValue}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                discountValue:
                                                    event.target.value,
                                            })
                                        }
                                        placeholder="e.g. 10"
                                        className="form-input"
                                    />
                                </Field>

                                <Field label="Minimum Purchase (৳)">
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.minPurchase}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                minPurchase:
                                                    event.target.value,
                                            })
                                        }
                                        placeholder="e.g. 500"
                                        className="form-input"
                                    />
                                </Field>

                                <Field label="Maximum Discount (৳)">
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        disabled={
                                            form.discountType === "fixed"
                                        }
                                        required={
                                            form.discountType ===
                                            "percentage"
                                        }
                                        value={form.maxDiscount}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                maxDiscount:
                                                    event.target.value,
                                            })
                                        }
                                        placeholder="e.g. 200"
                                        className="form-input disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
                                    />
                                </Field>

                                <Field label="Usage Limit">
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={form.usageLimit}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                usageLimit:
                                                    event.target.value,
                                            })
                                        }
                                        placeholder="e.g. 100"
                                        className="form-input"
                                    />
                                </Field>

                                <Field label="Expiry Date">
                                    <input
                                        required
                                        type="date"
                                        min={today}
                                        value={form.expiryDate}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                expiryDate:
                                                    event.target.value,
                                            })
                                        }
                                        className="form-input"
                                    />
                                </Field>
                            </div>

                            {error && (
                                <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400 sm:text-sm">
                                    {error}
                                </p>
                            )}

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 dark:border-zinc-800 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={submitting}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting && (
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />
                                    )}

                                    {submitting
                                        ? "Saving..."
                                        : editingCoupon
                                            ? "Save Changes"
                                            : "Create Coupon"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Dialog */}

            {deleteModalOpen && deletingCoupon && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeDeleteModal();
                        }
                    }}
                >
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900 sm:p-6">
                        <div className="flex items-start gap-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 sm:h-12 sm:w-12">
                                <AlertTriangle size={24} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                                    Delete Coupon?
                                </h2>

                                <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-zinc-400 sm:text-sm">
                                    Are you sure you want to delete this
                                    coupon? This action cannot be undone.
                                </p>
                            </div>

                            <button
                                onClick={closeDeleteModal}
                                disabled={actionId === deletingCoupon._id}
                                aria-label="Close delete dialog"
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/30">
                            <p className="text-xs font-medium text-red-600 dark:text-red-400">
                                Coupon code
                            </p>

                            <p className="mt-1 break-all text-lg font-bold tracking-wide text-slate-900 dark:text-zinc-100">
                                {deletingCoupon.code}
                            </p>

                            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                                {deletingCoupon.discountType === "PERCENTAGE"
                                    ? `${deletingCoupon.discountValue}% discount`
                                    : `${formatPrice(deletingCoupon.discountValue)} discount`}
                            </p>
                        </div>

                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                onClick={closeDeleteModal}
                                disabled={actionId === deletingCoupon._id}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={() => void handleDeleteCoupon()}
                                disabled={actionId === deletingCoupon._id}
                                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {actionId === deletingCoupon._id ? (
                                    <>
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={16} />
                                        Delete Coupon
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                .form-input {
                    width: 100%;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    background: #f8fafc;
                    color: #1e293b;
                    padding: 11px 12px;
                    font-size: 13px;
                    outline: none;
                    transition: border-color 0.2s;
                    color-scheme: light;
                }

                .form-input:focus {
                    border-color: #16a34a;
                }

                :global(.dark) .form-input {
                    border-color: #3f3f46;
                    background: #27272a;
                    color: #f4f4f5;
                    color-scheme: dark;
                }

                :global(.dark) .form-input::placeholder {
                    color: #71717a;
                }

                :global(.dark) .form-input:focus {
                    border-color: #16a34a;
                }
            `}</style>
        </div>
    );
}

// ============================================
// Reusable Components
// ============================================

function StatCard({
    title,
    value,
    icon,
    color,
}: {
    title: string;
    value: string;
    icon: ReactNode;
    color: "green" | "blue" | "orange" | "purple";
}) {
    const styles = {
        green: "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400",
        blue: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",
        orange: "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400",
        purple: "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400",
    };

    return (
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
            <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-medium leading-4 text-slate-500 dark:text-zinc-400 sm:text-sm">
                    {title}
                </p>

                <div className={`shrink-0 rounded-xl p-2 sm:p-3 ${styles[color]}`}>
                    {icon}
                </div>
            </div>

            <p className="mt-3 break-words text-xl font-bold text-slate-900 dark:text-zinc-100 sm:mt-4 sm:text-2xl">
                {value}
            </p>
        </div>
    );
}

function Info({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="min-w-0">
            <p className="text-[10px] text-slate-500 dark:text-zinc-400 sm:text-xs">
                {label}
            </p>
            <p className="mt-1 break-words text-xs font-semibold text-slate-800 dark:text-zinc-200 sm:text-sm">
                {value}
            </p>
        </div>
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <label className="block space-y-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300 sm:text-sm">
                {label}
            </span>
            {children}
        </label>
    );
}
