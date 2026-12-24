
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    BadgePercent,
    CalendarDays,
    Check,
    Info,
    Layers3,
    Loader2,
    Package,
    Search,
    Save,
    Tag,
    TicketPercent,
    X,
} from "lucide-react";
import { toast } from "sonner";

import {
    createCoupon,
    getCouponById,
    updateCoupon,
    type CouponStatus,
} from "@/lib/api/coupon.api";

import {
    getMyProducts,
    type Product,
} from "@/lib/api/product.api";

// ============================================
// Types
// ============================================

type CouponForm = {
    code: string;
    discountType: "Percentage" | "Fixed";
    discountValue: string;
    minOrder: string;
    maxDiscount: string;
    startDate: string;
    expiryDate: string;
    usageLimit: string;
    scope: "all" | "selected";
};

// ============================================
// Date Helper
// ============================================

const formatDateForInput = (date: string) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "";
    }

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(parsedDate);

    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;
    const day = parts.find((part) => part.type === "day")?.value;

    return year && month && day
        ? `${year}-${month}-${day}`
        : "";
};

// ============================================
// Coupon Form Component
// ============================================

function CreateCouponPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const couponId = searchParams.get("id");
    const isEditMode = Boolean(couponId);

    // ========================================
    // Form States
    // ========================================

    const [form, setForm] = useState<CouponForm>({
        code: "",
        discountType: "Percentage",
        discountValue: "",
        minOrder: "",
        maxDiscount: "",
        startDate: "",
        expiryDate: "",
        usageLimit: "",
        scope: "all",
    });

    const [loading, setLoading] = useState(false);
    const [couponLoading, setCouponLoading] = useState(false);

    const [couponStatus, setCouponStatus] =
        useState<CouponStatus>("ACTIVE");

    // ========================================
    // Product States
    // ========================================

    const [products, setProducts] = useState<Product[]>([]);
    const [selectedProductIds, setSelectedProductIds] =
        useState<string[]>([]);

    const [productLoading, setProductLoading] = useState(false);
    const [productSearch, setProductSearch] = useState("");

    // ========================================
    // Fetch Manager's Products
    // ========================================

    useEffect(() => {
        let isMounted = true;

        const fetchProducts = async () => {
            try {
                setProductLoading(true);

                const response = await getMyProducts();

                if (!isMounted) return;

                if (response.success) {
                    setProducts(
                        response.data.products.filter(
                            (product) => product.status === "ACTIVE",
                        ),
                    );
                } else {
                    toast.error("Failed to load your products");
                }
            } catch (error) {
                console.error("Fetch products error:", error);

                if (isMounted) {
                    toast.error("Unable to load your products");
                }
            } finally {
                if (isMounted) {
                    setProductLoading(false);
                }
            }
        };

        fetchProducts();

        return () => {
            isMounted = false;
        };
    }, []);

    // ========================================
    // Fetch Existing Coupon for Edit
    // ========================================

    useEffect(() => {
        if (!couponId) return;

        let isMounted = true;

        const fetchCoupon = async () => {
            try {
                setCouponLoading(true);

                const response = await getCouponById(couponId);

                if (!response.success || !response.data) {
                    throw new Error(
                        response.message || "Failed to load coupon",
                    );
                }

                if (!isMounted) return;

                const coupon = response.data;

                // Fill Existing Coupon Data
                setForm({
                    code: coupon.code ?? "",

                    discountType:
                        coupon.discountType === "PERCENTAGE"
                            ? "Percentage"
                            : "Fixed",

                    discountValue: String(
                        coupon.discountValue ?? "",
                    ),

                    minOrder: String(
                        coupon.minOrderAmount ?? 0,
                    ),

                    maxDiscount:
                        coupon.maxDiscount != null
                            ? String(coupon.maxDiscount)
                            : "",

                    startDate: formatDateForInput(
                        coupon.startDate,
                    ),

                    expiryDate: formatDateForInput(
                        coupon.expiryDate,
                    ),

                    usageLimit: String(
                        coupon.usageLimit ?? "",
                    ),

                    scope:
                        coupon.scope === "ALL_PRODUCTS"
                            ? "all"
                            : "selected",
                });

                // Preserve Existing Status
                setCouponStatus(coupon.status);

                // Restore Previously Selected Products
                const previousProductIds =
                    coupon.productIds?.length
                        ? coupon.productIds
                        : coupon.products?.map(
                            (product) => product._id,
                        ) ?? [];

                setSelectedProductIds(previousProductIds);
            } catch (error) {
                console.error("Fetch coupon error:", error);

                if (isMounted) {
                    toast.error(
                        error instanceof Error
                            ? error.message
                            : "Unable to load coupon data",
                    );
                }
            } finally {
                if (isMounted) {
                    setCouponLoading(false);
                }
            }
        };

        fetchCoupon();

        return () => {
            isMounted = false;
        };
    }, [couponId]);

    // ========================================
    // Update Form Field
    // ========================================

    const updateField = (
        field: keyof CouponForm,
        value: string,
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    // ========================================
    // Search Products
    // ========================================

    const filteredProducts = useMemo(() => {
        const search = productSearch.trim().toLowerCase();

        if (!search) return products;

        return products.filter((product) =>
            product.name.toLowerCase().includes(search),
        );
    }, [products, productSearch]);

    // ========================================
    // Select / Deselect Single Product
    // ========================================

    const toggleProduct = (productId: string) => {
        setSelectedProductIds((prev) =>
            prev.includes(productId)
                ? prev.filter((id) => id !== productId)
                : [...prev, productId],
        );
    };

    // ========================================
    // Select All Visible Products
    // ========================================

    const handleSelectAll = () => {
        const visibleIds = filteredProducts.map(
            (product) => product._id,
        );

        const allSelected = visibleIds.every((id) =>
            selectedProductIds.includes(id),
        );

        if (allSelected) {
            setSelectedProductIds((prev) =>
                prev.filter((id) => !visibleIds.includes(id)),
            );
        } else {
            setSelectedProductIds((prev) =>
                Array.from(new Set([...prev, ...visibleIds])),
            );
        }
    };

    // ========================================
    // Remove Selected Product
    // ========================================

    const removeSelectedProduct = (productId: string) => {
        setSelectedProductIds((prev) =>
            prev.filter((id) => id !== productId),
        );
    };

    // ========================================
    // Submit Coupon
    // ========================================

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>,
    ) => {
        e.preventDefault();

        if (couponLoading) {
            toast.error("Please wait until coupon data loads");
            return;
        }

        const discount = Number(form.discountValue);
        const minOrder = Number(form.minOrder || 0);
        const usageLimit = Number(form.usageLimit);

        const maxDiscount = form.maxDiscount
            ? Number(form.maxDiscount)
            : null;

        // Coupon Code Validation
        if (!form.code.trim()) {
            toast.error("Please enter a coupon code");
            return;
        }

        if (!/^[A-Za-z0-9_-]{3,30}$/.test(form.code.trim())) {
            toast.error(
                "Coupon code must be 3-30 characters and contain only letters, numbers, hyphens or underscores",
            );
            return;
        }

        // Discount Validation
        if (!Number.isFinite(discount) || discount <= 0) {
            toast.error("Please enter a valid discount value");
            return;
        }

        if (
            form.discountType === "Percentage" &&
            discount > 100
        ) {
            toast.error(
                "Percentage discount cannot exceed 100%",
            );
            return;
        }

        if (
            form.discountType === "Fixed" &&
            form.maxDiscount
        ) {
            toast.error(
                "Maximum discount is only applicable to percentage coupons",
            );
            return;
        }

        if (
            form.discountType === "Percentage" &&
            maxDiscount !== null &&
            (!Number.isFinite(maxDiscount) || maxDiscount <= 0)
        ) {
            toast.error("Please enter a valid maximum discount");
            return;
        }

        // Order and Usage Validation
        if (
            !Number.isFinite(minOrder) ||
            minOrder < 0 ||
            !Number.isInteger(usageLimit) ||
            usageLimit <= 0
        ) {
            toast.error(
                "Please enter valid order and usage limits",
            );
            return;
        }

        // Date Validation
        if (!form.startDate || !form.expiryDate) {
            toast.error(
                "Please select coupon start and expiry dates",
            );
            return;
        }

        if (
            new Date(form.expiryDate) <=
            new Date(form.startDate)
        ) {
            toast.error(
                "Expiry date must be after the start date",
            );
            return;
        }

        // Selected Product Validation
        if (
            form.scope === "selected" &&
            selectedProductIds.length === 0
        ) {
            toast.error("Please select at least one product");
            return;
        }

        try {
            setLoading(true);

            const couponData = {
                code: form.code.trim().toUpperCase(),

                discountType:
                    form.discountType === "Percentage"
                        ? ("PERCENTAGE" as const)
                        : ("FIXED" as const),

                discountValue: discount,
                minOrderAmount: minOrder,

                ...(form.discountType === "Percentage"
                    ? {
                        maxDiscount:
                            maxDiscount !== null
                                ? maxDiscount
                                : null,
                    }
                    : {}),

                startDate: `${form.startDate}T00:00:00+06:00`,

                expiryDate: `${form.expiryDate}T23:59:59.999+06:00`,

                usageLimit,

                scope:
                    form.scope === "all"
                        ? ("ALL_PRODUCTS" as const)
                        : ("SELECTED_PRODUCTS" as const),

                productIds:
                    form.scope === "selected"
                        ? selectedProductIds
                        : [],

                status: isEditMode
                    ? couponStatus
                    : ("ACTIVE" as const),
            };

            // Edit Mode: Update Existing Coupon
            // Create Mode: Create New Coupon

            const response = isEditMode && couponId
                ? await updateCoupon(couponId, couponData)
                : await createCoupon(couponData);

            if (response.success) {
                toast.success(
                    response.message ||
                    (isEditMode
                        ? "Coupon updated successfully!"
                        : "Coupon created successfully!"),
                );

                router.push("/manager/coupons");
            } else {
                toast.error(
                    response.message ||
                    (isEditMode
                        ? "Failed to update coupon"
                        : "Failed to create coupon"),
                );
            }
        } catch (error) {
            console.error("Save coupon error:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong while saving coupon",
            );
        } finally {
            setLoading(false);
        }
    };

    // ========================================
    // Select All State
    // ========================================

    const allVisibleSelected =
        filteredProducts.length > 0 &&
        filteredProducts.every((product) =>
            selectedProductIds.includes(product._id),
        );

    // ========================================
    // Loading Screen for Edit
    // ========================================

    if (couponLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50/70 dark:bg-background">
                <div className="flex flex-col items-center gap-3">
                    <Loader2
                        size={36}
                        className="animate-spin text-emerald-600"
                    />
                    <p className="text-sm font-medium text-gray-500 dark:text-muted-foreground">
                        Loading coupon information...
                    </p>
                </div>
            </div>
        );
    }

    // ========================================
    // Main UI
    // ========================================

    return (
        <div className="min-h-screen space-y-6 bg-gray-50/70 p-4 text-gray-900 transition-colors dark:bg-background dark:text-foreground sm:p-6 lg:p-8">

            {/* Header */}
            <div>
                <Link
                    href="/manager/coupons"
                    className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-emerald-600 dark:text-muted-foreground dark:hover:text-emerald-400"
                >
                    <ArrowLeft size={16} />
                    Back to Coupons
                </Link>

                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <TicketPercent size={20} />
                    <span className="text-sm font-semibold">
                        Coupon Management
                    </span>
                </div>

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-foreground sm:text-3xl">
                    {isEditMode
                        ? "Edit Coupon"
                        : "Create New Coupon"}
                </h1>

                <p className="mt-2 text-sm text-gray-500 dark:text-muted-foreground">
                    {isEditMode
                        ? "Update your existing coupon details and settings."
                        : "Set up a discount offer for your store customers."}
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3"
            >
                {/* Main Form */}
                <div className="space-y-6 xl:col-span-2">

                    {/* Basic Information */}
                    <section className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-border dark:bg-card">
                        <div className="flex items-center gap-3 border-b border-gray-100 p-5 dark:border-border sm:p-6">
                            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                <Tag size={20} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-900 dark:text-foreground">
                                    Basic Information
                                </h2>
                                <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                    Set your coupon name and discount details.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-5 p-5 sm:p-6">
                            {/* Coupon Code */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                    Coupon Code <span className="text-red-500">*</span>
                                </label>

                                <div className="relative">
                                    <Tag
                                        size={17}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                                    />

                                    <input
                                        required
                                        value={form.code}
                                        onChange={(e) =>
                                            updateField(
                                                "code",
                                                e.target.value
                                                    .toUpperCase()
                                                    .replace(/\s/g, ""),
                                            )
                                        }
                                        placeholder="e.g. FRESH20"
                                        maxLength={30}
                                        className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-10 pr-4 text-sm font-semibold uppercase tracking-wider text-gray-900 outline-none transition placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:bg-muted dark:focus:ring-emerald-500/10"
                                    />
                                </div>

                                <p className="mt-2 text-xs text-gray-400 dark:text-muted-foreground">
                                    Use a unique code that customers can enter at checkout.
                                </p>
                            </div>

                            {/* Discount Type & Value */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                        Discount Type
                                    </label>

                                    <select
                                        value={form.discountType}
                                        onChange={(e) =>
                                            updateField(
                                                "discountType",
                                                e.target.value,
                                            )
                                        }
                                        className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none focus:border-emerald-500 dark:border-border dark:bg-muted/50 dark:text-foreground"
                                    >
                                        <option value="Percentage">
                                            Percentage (%)
                                        </option>
                                        <option value="Fixed">
                                            Fixed Amount (৳)
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                        Discount Value <span className="text-red-500">*</span>
                                    </label>

                                    <div className="relative">
                                        <input
                                            required
                                            type="number"
                                            min="0.01"
                                            max={
                                                form.discountType === "Percentage"
                                                    ? "100"
                                                    : undefined
                                            }
                                            step="0.01"
                                            value={form.discountValue}
                                            onChange={(e) =>
                                                updateField(
                                                    "discountValue",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder={
                                                form.discountType === "Percentage"
                                                    ? "e.g. 20"
                                                    : "e.g. 100"
                                            }
                                            className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 pr-12 text-sm text-gray-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:ring-emerald-500/10"
                                        />

                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400 dark:text-muted-foreground">
                                            {form.discountType === "Percentage" ? "%" : "৳"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Minimum Order & Maximum Discount */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                        Minimum Order Amount (৳)
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.minOrder}
                                        onChange={(e) =>
                                            updateField(
                                                "minOrder",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g. 500"
                                        className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:ring-emerald-500/10"
                                    />
                                </div>

                                {form.discountType === "Percentage" && (
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                            Maximum Discount (৳)
                                        </label>

                                        <input
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            value={form.maxDiscount}
                                            onChange={(e) =>
                                                updateField(
                                                    "maxDiscount",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="e.g. 200"
                                            className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:ring-emerald-500/10"
                                        />

                                        <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                            Leave empty for no maximum cap.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Coupon Validity */}
                    <section className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-border dark:bg-card">
                        <div className="flex items-center gap-3 border-b border-gray-100 p-5 dark:border-border sm:p-6">
                            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                                <CalendarDays size={20} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-900 dark:text-foreground">
                                    Coupon Validity
                                </h2>
                                <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                    Choose when customers can use this coupon.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                    Start Date <span className="text-red-500">*</span>
                                </label>

                                <input
                                    required
                                    type="date"
                                    value={form.startDate}
                                    onChange={(e) =>
                                        updateField(
                                            "startDate",
                                            e.target.value,
                                        )
                                    }
                                    className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none focus:border-emerald-500 dark:border-border dark:bg-muted/50 dark:text-foreground"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                    Expiry Date <span className="text-red-500">*</span>
                                </label>

                                <input
                                    required
                                    type="date"
                                    min={form.startDate || undefined}
                                    value={form.expiryDate}
                                    onChange={(e) =>
                                        updateField(
                                            "expiryDate",
                                            e.target.value,
                                        )
                                    }
                                    className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none focus:border-emerald-500 dark:border-border dark:bg-muted/50 dark:text-foreground"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Usage and Scope */}
                    <section className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-border dark:bg-card">
                        <div className="flex items-center gap-3 border-b border-gray-100 p-5 dark:border-border sm:p-6">
                            <div className="rounded-xl bg-purple-50 p-2.5 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
                                <Layers3 size={20} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-900 dark:text-foreground">
                                    Usage & Product Scope
                                </h2>
                                <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                    Control coupon usage and eligible products.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-5 p-5 sm:p-6">
                            {/* Usage Limit */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                    Total Usage Limit <span className="text-red-500">*</span>
                                </label>

                                <input
                                    required
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={form.usageLimit}
                                    onChange={(e) =>
                                        updateField(
                                            "usageLimit",
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g. 100"
                                    className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none focus:border-emerald-500 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground sm:max-w-sm"
                                />

                                <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                    Maximum number of times this coupon can be redeemed.
                                </p>
                            </div>

                            {/* Product Scope */}
                            <div>
                                <label className="mb-3 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                    Apply Coupon To
                                </label>

                                <div className="space-y-3">
                                    {/* All Products */}
                                    <label
                                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${form.scope === "all"
                                            ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/10"
                                            : "border-gray-200 hover:border-gray-300 dark:border-border dark:hover:border-muted-foreground"
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="scope"
                                            value="all"
                                            checked={form.scope === "all"}
                                            onChange={() =>
                                                updateField("scope", "all")
                                            }
                                            className="mt-1 accent-emerald-600"
                                        />

                                        <div>
                                            <p className="text-sm font-semibold text-gray-800 dark:text-foreground">
                                                All Store Products
                                            </p>
                                            <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                                Apply this coupon to all eligible products in your store.
                                            </p>
                                        </div>
                                    </label>

                                    {/* Selected Products */}
                                    <label
                                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${form.scope === "selected"
                                            ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/10"
                                            : "border-gray-200 hover:border-gray-300 dark:border-border dark:hover:border-muted-foreground"
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="scope"
                                            value="selected"
                                            checked={form.scope === "selected"}
                                            onChange={() =>
                                                updateField("scope", "selected")
                                            }
                                            className="mt-1 accent-emerald-600"
                                        />

                                        <div>
                                            <p className="text-sm font-semibold text-gray-800 dark:text-foreground">
                                                Selected Products
                                            </p>
                                            <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                                Apply this coupon only to specific products.
                                            </p>
                                        </div>
                                    </label>
                                </div>

                                {/* Product Selector */}
                                {form.scope === "selected" && (
                                    <div className="mt-4 space-y-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4 dark:border-border dark:bg-muted/30 sm:p-5">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold text-gray-900 dark:text-foreground">
                                                    Select Products
                                                </h3>
                                                <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                                    Choose products eligible for this coupon.
                                                </p>
                                            </div>

                                            <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                                {selectedProductIds.length} Selected
                                            </span>
                                        </div>

                                        {/* Search */}
                                        <div className="relative">
                                            <Search
                                                size={17}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                                            />

                                            <input
                                                type="text"
                                                value={productSearch}
                                                onChange={(e) =>
                                                    setProductSearch(e.target.value)
                                                }
                                                placeholder="Search your products..."
                                                className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-border dark:bg-card dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:ring-emerald-500/10"
                                            />
                                        </div>

                                        {/* Select All */}
                                        {!productLoading &&
                                            filteredProducts.length > 0 && (
                                                <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-border">
                                                    <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-gray-700 dark:text-foreground">
                                                        <input
                                                            type="checkbox"
                                                            checked={allVisibleSelected}
                                                            onChange={handleSelectAll}
                                                            className="h-4 w-4 accent-emerald-600"
                                                        />
                                                        Select All
                                                    </label>

                                                    <span className="text-xs text-gray-400 dark:text-muted-foreground">
                                                        {filteredProducts.length} products found
                                                    </span>
                                                </div>
                                            )}

                                        {/* Product Loading */}
                                        {productLoading && (
                                            <div className="flex flex-col items-center justify-center py-10">
                                                <Loader2
                                                    size={28}
                                                    className="animate-spin text-emerald-600"
                                                />
                                                <p className="mt-3 text-sm text-gray-500 dark:text-muted-foreground">
                                                    Loading your products...
                                                </p>
                                            </div>
                                        )}

                                        {/* Product List */}
                                        {!productLoading &&
                                            filteredProducts.length > 0 && (
                                                <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                                                    {filteredProducts.map((product) => {
                                                        const isSelected =
                                                            selectedProductIds.includes(
                                                                product._id,
                                                            );

                                                        return (
                                                            <label
                                                                key={product._id}
                                                                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${isSelected
                                                                    ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10"
                                                                    : "border-gray-200 bg-white hover:border-emerald-300 dark:border-border dark:bg-card dark:hover:border-emerald-500/50"
                                                                    }`}
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isSelected}
                                                                    onChange={() =>
                                                                        toggleProduct(
                                                                            product._id,
                                                                        )
                                                                    }
                                                                    className="h-4 w-4 shrink-0 accent-emerald-600"
                                                                />

                                                                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-100 dark:border-border dark:bg-muted">
                                                                    {product.image ? (
                                                                        <img
                                                                            src={product.image}
                                                                            alt={product.name}
                                                                            className="h-full w-full object-cover"
                                                                        />
                                                                    ) : (
                                                                        <div className="flex h-full items-center justify-center text-gray-400 dark:text-muted-foreground">
                                                                            <Package size={22} />
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-sm font-semibold text-gray-800 dark:text-foreground">
                                                                        {product.name}
                                                                    </p>

                                                                    <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                                                        ৳{product.discountPrice ?? product.price}

                                                                        {product.discountPrice && (
                                                                            <span className="ml-2 text-gray-400 line-through dark:text-muted-foreground">
                                                                                ৳{product.price}
                                                                            </span>
                                                                        )}
                                                                    </p>

                                                                    <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                                                        Stock: {product.stock} {product.unit}
                                                                    </p>
                                                                </div>

                                                                {isSelected && (
                                                                    <Check
                                                                        size={19}
                                                                        className="shrink-0 text-emerald-600 dark:text-emerald-400"
                                                                    />
                                                                )}
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                        {/* Empty Products */}
                                        {!productLoading &&
                                            filteredProducts.length === 0 && (
                                                <div className="rounded-xl border border-dashed border-gray-300 bg-white py-10 text-center dark:border-border dark:bg-card">
                                                    <Package
                                                        size={30}
                                                        className="mx-auto text-gray-300 dark:text-muted-foreground"
                                                    />

                                                    <p className="mt-3 text-sm font-semibold text-gray-700 dark:text-foreground">
                                                        {products.length === 0
                                                            ? "No active products found"
                                                            : "No matching products found"}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                                                        {products.length === 0
                                                            ? "Create an active product before selecting products for a coupon."
                                                            : "Try searching with another product name."}
                                                    </p>
                                                </div>
                                            )}

                                        {/* Selected Product Summary */}
                                        {selectedProductIds.length > 0 && (
                                            <div className="rounded-xl border border-emerald-200 bg-white p-3 dark:border-emerald-500/30 dark:bg-card">
                                                <div className="mb-2 flex items-center justify-between">
                                                    <p className="text-xs font-bold text-gray-700 dark:text-foreground">
                                                        Selected Products
                                                    </p>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedProductIds([])
                                                        }
                                                        className="text-xs font-semibold text-red-500 transition hover:text-red-600"
                                                    >
                                                        Clear All
                                                    </button>
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    {selectedProductIds.map((id) => {
                                                        const product = products.find(
                                                            (item) => item._id === id,
                                                        );

                                                        if (!product) return null;

                                                        return (
                                                            <span
                                                                key={id}
                                                                className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                                                            >
                                                                <span className="max-w-[150px] truncate">
                                                                    {product.name}
                                                                </span>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        removeSelectedProduct(id)
                                                                    }
                                                                    className="shrink-0 rounded-full hover:text-red-600"
                                                                    aria-label={`Remove ${product.name}`}
                                                                >
                                                                    <X size={13} />
                                                                </button>
                                                            </span>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </div>

                {/* Preview Sidebar */}
                <div className="space-y-5 xl:sticky xl:top-6">

                    {/* Coupon Preview */}
                    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-border dark:bg-card">
                        <div className="bg-emerald-600 p-5 text-white">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-emerald-100">
                                    Coupon Preview
                                </span>

                                <BadgePercent size={22} />
                            </div>

                            <h2 className="mt-5 text-3xl font-bold">
                                {form.discountValue || "20"}
                                {form.discountType === "Percentage" ? "%" : "৳"}
                            </h2>

                            <p className="mt-1 text-sm text-emerald-100">
                                {form.discountType === "Percentage"
                                    ? "Discount on eligible products"
                                    : "Discount on your order"}
                            </p>
                        </div>

                        <div className="space-y-4 p-5">
                            <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50 p-4 text-center dark:border-emerald-500/30 dark:bg-emerald-500/10">
                                <p className="text-xs font-medium text-gray-500 dark:text-muted-foreground">
                                    COUPON CODE
                                </p>

                                <p className="mt-1 break-all text-xl font-bold tracking-widest text-emerald-700 dark:text-emerald-400">
                                    {form.code || "YOURCODE"}
                                </p>
                            </div>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500 dark:text-muted-foreground">
                                        Minimum order
                                    </span>

                                    <span className="font-semibold text-gray-800 dark:text-foreground">
                                        ৳{form.minOrder || "0"}
                                    </span>
                                </div>

                                {form.discountType === "Percentage" && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-gray-500 dark:text-muted-foreground">
                                            Maximum discount
                                        </span>

                                        <span className="font-semibold text-gray-800 dark:text-foreground">
                                            {form.maxDiscount
                                                ? `৳${form.maxDiscount}`
                                                : "No limit"}
                                        </span>
                                    </div>
                                )}

                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500 dark:text-muted-foreground">
                                        Usage limit
                                    </span>

                                    <span className="font-semibold text-gray-800 dark:text-foreground">
                                        {form.usageLimit || "Not set"}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500 dark:text-muted-foreground">
                                        Product scope
                                    </span>

                                    <span className="text-right font-semibold text-gray-800 dark:text-foreground">
                                        {form.scope === "all"
                                            ? "All Products"
                                            : `${selectedProductIds.length} Selected`}
                                    </span>
                                </div>
                            </div>

                            <div className="rounded-xl bg-gray-50 p-3 text-xs leading-5 text-gray-500 dark:bg-muted/50 dark:text-muted-foreground">
                                <div className="mb-1 flex items-center gap-2 font-semibold text-gray-700 dark:text-foreground">
                                    <Info size={14} />
                                    Important
                                </div>

                                This coupon is intended for your store only.
                                Backend validation will enforce the store
                                ownership and discount rules.
                            </div>
                        </div>
                    </section>

                    {/* Before Publishing */}
                    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-border dark:bg-card">
                        <h3 className="font-bold text-gray-900 dark:text-foreground">
                            Before publishing
                        </h3>

                        <ul className="mt-4 space-y-3 text-sm text-gray-600 dark:text-muted-foreground">
                            <li className="flex items-start gap-2">
                                <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                Use a unique coupon code.
                            </li>

                            <li className="flex items-start gap-2">
                                <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                Set a valid discount amount.
                            </li>

                            <li className="flex items-start gap-2">
                                <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-muted-foreground" />
                                Check the expiry date.
                            </li>

                            <li className="flex items-start gap-2">
                                <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                Confirm the usage limit.
                            </li>

                            <li className="flex items-start gap-2">
                                <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                Select eligible products.
                            </li>
                        </ul>
                    </section>

                    {/* Submit Buttons */}
                    <div className="flex flex-col gap-3">
                        <button
                            type="submit"
                            disabled={
                                loading ||
                                productLoading ||
                                couponLoading
                            }
                            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2
                                        size={18}
                                        className="animate-spin"
                                    />

                                    {isEditMode
                                        ? "Updating Coupon..."
                                        : "Creating Coupon..."}
                                </>
                            ) : (
                                <>
                                    <Save size={18} />

                                    {isEditMode
                                        ? "Update Coupon"
                                        : "Create Coupon"}
                                </>
                            )}
                        </button>

                        <Link
                            href="/manager/coupons"
                            className="flex h-12 items-center justify-center rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-600 transition hover:bg-gray-50 dark:border-border dark:bg-card dark:text-muted-foreground dark:hover:bg-accent"
                        >
                            Cancel
                        </Link>
                    </div>
                </div>
            </form>
        </div>
    );
}

// ============================================
// Suspense Boundary
// ============================================

export default function CreateCouponPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-gray-50/70 dark:bg-background">
                    <div className="flex flex-col items-center gap-3">
                        <Loader2
                            size={36}
                            className="animate-spin text-emerald-600"
                        />
                        <p className="text-sm font-medium text-gray-500 dark:text-muted-foreground">
                            Loading coupon page...
                        </p>
                    </div>
                </div>
            }
        >
            <CreateCouponPageContent />
        </Suspense>
    );
}
