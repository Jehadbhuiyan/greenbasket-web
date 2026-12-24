
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    MapPin,
    Phone,
    User,
    Truck,
    ShieldCheck,
    CreditCard,
    ShoppingBag,
    LockKeyhole,
    CheckCircle2,
    Tag,
    TicketPercent,
    X,
} from "lucide-react";
import { toast } from "sonner";

import {
    getMyCart,
    type CartItem,
    type CartProduct,
} from "@/lib/api/cart.api";

import {
    getAvailableCoupons,
    validateCoupon,
    type AvailableCoupon,
    type ValidatedCoupon,
} from "@/lib/api/coupon.api";

import { createOrder } from "@/lib/api/order.api";
import { getGlobalSettings } from "@/lib/api/settings.api";

// ============================================
// Types
// ============================================

type CheckoutProduct = CartProduct & {
    quantity: number;
    storeId: string;
};

type DeliveryLocation = "DHAKA" | "OTHER";

interface CouponInputs {
    [storeId: string]: string;
}

interface AppliedCoupons {
    [storeId: string]: ValidatedCoupon;
}

interface DeliverySettings {
    insideDhakaDeliveryCharge: number;
    outsideDhakaDeliveryCharge: number;
    freeDeliveryMinimum: number;
}

// ============================================
// Default Settings
// ============================================

const DEFAULT_DELIVERY_SETTINGS: DeliverySettings = {
    insideDhakaDeliveryCharge: 60,
    outsideDhakaDeliveryCharge: 120,
    freeDeliveryMinimum: 1000,
};

// ============================================
// Helpers
// ============================================

const formatPrice = (price: number) =>
    `৳${price.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })}`;

const getProductPrice = (product: CheckoutProduct) => {
    return product.discountPrice != null &&
        product.discountPrice > 0 &&
        product.discountPrice < product.price
        ? product.discountPrice
        : product.price;
};

// ============================================
// Checkout Page
// ============================================

export default function CheckoutPage() {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [coupons, setCoupons] = useState<AvailableCoupon[]>([]);

    const [deliverySettings, setDeliverySettings] =
        useState<DeliverySettings>(DEFAULT_DELIVERY_SETTINGS);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [area, setArea] = useState("");
    const [note, setNote] = useState("");

    const [deliveryLocation, setDeliveryLocation] =
        useState<DeliveryLocation>("DHAKA");

    const [couponInputs, setCouponInputs] =
        useState<CouponInputs>({});

    const [appliedCoupons, setAppliedCoupons] =
        useState<AppliedCoupons>({});

    const [applyingCouponId, setApplyingCouponId] =
        useState<string | null>(null);

    // ========================================
    // Fetch Checkout Data
    // ========================================

    const fetchCheckoutData = useCallback(async () => {
        try {
            setLoading(true);

            const [
                cartResult,
                couponResult,
                settingsResult,
            ] = await Promise.allSettled([
                getMyCart(),
                getAvailableCoupons(),
                getGlobalSettings(),
            ]);

            if (cartResult.status === "fulfilled") {
                setCartItems(
                    cartResult.value.data?.cart?.items ?? [],
                );
            } else {
                console.error(
                    "CART API ERROR:",
                    cartResult.reason,
                );

                toast.error("Failed to load cart.");
                setCartItems([]);
            }

            if (couponResult.status === "fulfilled") {
                setCoupons(couponResult.value.data ?? []);
            } else {
                console.error(
                    "COUPON API ERROR:",
                    couponResult.reason,
                );

                setCoupons([]);
                toast.error("Failed to load available coupons.");
            }

            if (settingsResult.status === "fulfilled") {
                const delivery =
                    settingsResult.value.data?.settings?.delivery;

                setDeliverySettings({
                    insideDhakaDeliveryCharge:
                        delivery?.insideDhakaDeliveryCharge ?? 60,

                    outsideDhakaDeliveryCharge:
                        delivery?.outsideDhakaDeliveryCharge ?? 120,

                    freeDeliveryMinimum:
                        delivery?.freeDeliveryMinimum ?? 1000,
                });
            } else {
                console.error(
                    "SETTINGS API ERROR:",
                    settingsResult.reason,
                );

                setDeliverySettings(DEFAULT_DELIVERY_SETTINGS);
                toast.error(
                    "Could not load delivery settings. Default charges are being used.",
                );
            }
        } catch (error) {
            console.error("CHECKOUT ERROR:", error);
            toast.error("Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCheckoutData();
    }, [fetchCheckoutData]);

    // ========================================
    // Normalize Cart Items
    // ========================================

    const normalizedItems = useMemo<CheckoutProduct[]>(() => {
        return cartItems
            .filter(
                (
                    item,
                ): item is CartItem & {
                    product: CartProduct;
                } =>
                    item.product !== null &&
                    item.product !== undefined,
            )
            .map((item) => ({
                ...item.product,
                quantity: item.quantity,
                storeId: item.product.storeId ?? "",
            }));
    }, [cartItems]);

    // ========================================
    // Store IDs
    // ========================================

    const storeIds = useMemo(() => {
        return [
            ...new Set(
                normalizedItems
                    .map((item) => item.storeId)
                    .filter(Boolean),
            ),
        ];
    }, [normalizedItems]);

    // ========================================
    // Subtotal
    // ========================================

    const subtotal = useMemo(() => {
        return normalizedItems.reduce((total, item) => {
            return (
                total +
                getProductPrice(item) * item.quantity
            );
        }, 0);
    }, [normalizedItems]);

    // ========================================
    // Coupon Discount
    // ========================================

    const totalDiscount = useMemo(() => {
        return Object.values(appliedCoupons).reduce(
            (total, coupon) =>
                total + coupon.discountAmount,
            0,
        );
    }, [appliedCoupons]);

    // ========================================
    // Dynamic Delivery Fee
    // ========================================

    const selectedDeliveryCharge =
        deliveryLocation === "DHAKA"
            ? deliverySettings.insideDhakaDeliveryCharge
            : deliverySettings.outsideDhakaDeliveryCharge;

    const isFreeDelivery =
        subtotal >= deliverySettings.freeDeliveryMinimum;

    const deliveryFee = isFreeDelivery
        ? 0
        : selectedDeliveryCharge;

    const total = Math.max(
        0,
        subtotal + deliveryFee - totalDiscount,
    );

    // ========================================
    // Product Coupon Eligibility
    // ========================================

    const getProductCoupons = useCallback(
        (product: CheckoutProduct): AvailableCoupon[] => {
            const now = new Date();

            return coupons.filter((coupon) => {
                if (coupon.scope === "ALL_PRODUCTS") {
                    if (
                        coupon.expiryDate &&
                        new Date(coupon.expiryDate) < now
                    ) {
                        return false;
                    }

                    if (
                        "startDate" in coupon &&
                        coupon.startDate &&
                        new Date(coupon.startDate) > now
                    ) {
                        return false;
                    }

                    return true;
                }

                if (coupon.scope === "SELECTED_PRODUCTS") {
                    if (coupon.storeId !== product.storeId) {
                        return false;
                    }

                    if (
                        !coupon.productIds?.includes(product._id)
                    ) {
                        return false;
                    }

                    if (
                        coupon.expiryDate &&
                        new Date(coupon.expiryDate) < now
                    ) {
                        return false;
                    }

                    if (
                        "startDate" in coupon &&
                        coupon.startDate &&
                        new Date(coupon.startDate) > now
                    ) {
                        return false;
                    }

                    return true;
                }

                return false;
            });
        },
        [coupons],
    );

    // ========================================
    // Stores Having Applicable Coupons
    // ========================================

    const storesWithCoupons = useMemo(() => {
        return storeIds.filter((storeId) => {
            return normalizedItems.some(
                (product) =>
                    product.storeId === storeId &&
                    getProductCoupons(product).length > 0,
            );
        });
    }, [storeIds, normalizedItems, getProductCoupons]);

    // ========================================
    // Coupon Discount Label
    // ========================================

    const getCouponDiscountLabel = (
        coupon: AvailableCoupon,
    ) => {
        if (coupon.discountType === "PERCENTAGE") {
            return `${coupon.discountValue}% OFF`;
        }

        return `${formatPrice(coupon.discountValue)} OFF`;
    };

    // ========================================
    // Coupon Input
    // ========================================

    const handleCouponInput = (
        storeId: string,
        value: string,
    ) => {
        setCouponInputs((previous) => ({
            ...previous,
            [storeId]: value.toUpperCase(),
        }));
    };

    // ========================================
    // Apply Coupon
    // ========================================

    const handleApplyCoupon = async (storeId: string) => {
        if (!storeId) {
            toast.error("Store ID is missing.");
            return;
        }

        const code = couponInputs[storeId]?.trim();

        if (!code) {
            toast.error("Please enter a coupon code.");
            return;
        }

        if (appliedCoupons[storeId]) {
            toast.error("Remove the current coupon first.");
            return;
        }

        const storeItems = normalizedItems.filter(
            (item) => item.storeId === storeId,
        );

        if (!storeItems.length) {
            toast.error("No products found for this store.");
            return;
        }

        try {
            setApplyingCouponId(storeId);

            const response = await validateCoupon({
                code,
                storeId,
                items: storeItems.map((item) => ({
                    productId: item._id,
                    quantity: item.quantity,
                })),
            });

            const validatedCoupon = response.data;

            if (validatedCoupon.storeId !== storeId) {
                toast.error(
                    "This coupon does not belong to this store.",
                );
                return;
            }

            if (validatedCoupon.discountAmount <= 0) {
                toast.error(
                    "This coupon does not provide a discount.",
                );
                return;
            }

            setAppliedCoupons((previous) => ({
                ...previous,
                [storeId]: validatedCoupon,
            }));

            toast.success(
                `Coupon applied! You saved ${formatPrice(
                    validatedCoupon.discountAmount,
                )}.`,
            );
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to apply coupon.",
            );
        } finally {
            setApplyingCouponId(null);
        }
    };

    // ========================================
    // Remove Coupon
    // ========================================

    const handleRemoveCoupon = (storeId: string) => {
        setAppliedCoupons((previous) => {
            const updated = { ...previous };
            delete updated[storeId];
            return updated;
        });

        setCouponInputs((previous) => ({
            ...previous,
            [storeId]: "",
        }));

        toast.success("Coupon removed.");
    };

    // ========================================
    // Use Coupon
    // ========================================

    const handleUseCoupon = (
        storeId: string,
        code: string,
    ) => {
        if (appliedCoupons[storeId]) {
            toast.error(
                "Remove the current coupon first.",
            );
            return;
        }

        setCouponInputs((previous) => ({
            ...previous,
            [storeId]: code,
        }));

        toast.success(
            "Coupon code added. Click Apply to use it.",
        );
    };

    // ========================================
    // Place Order
    // ========================================

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>,
    ) => {
        e.preventDefault();

        if (!normalizedItems.length) {
            toast.error("Your cart is empty.");
            return;
        }

        if (
            !name.trim() ||
            !phone.trim() ||
            !address.trim() ||
            !area.trim()
        ) {
            toast.error(
                "Please fill in all required delivery information.",
            );
            return;
        }

        if (
            !/^(?:\+?88)?01[3-9]\d{8}$/.test(
                phone.trim(),
            )
        ) {
            toast.error(
                "Please enter a valid Bangladeshi phone number.",
            );
            return;
        }

        try {
            setSubmitting(true);

            const response = await createOrder({
                deliveryAddress: {
                    fullName: name.trim(),
                    phone: phone.trim(),

                    city:
                        deliveryLocation === "DHAKA"
                            ? "Dhaka"
                            : "Outside Dhaka",

                    area: area.trim(),
                    address: address.trim(),
                    note: note.trim() || undefined,
                },

                paymentMethod: "STRIPE",

                coupons: Object.entries(appliedCoupons).map(
                    ([storeId, coupon]) => ({
                        storeId,
                        code: coupon.code,
                    }),
                ),
            });

            if (!response.data?.checkoutUrl) {
                throw new Error(
                    "Stripe checkout URL was not received.",
                );
            }

            toast.success(
                "Order created! Redirecting to Stripe...",
            );

            window.location.href =
                response.data.checkoutUrl;
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to place order.",
            );

            setSubmitting(false);
        }
    };

    // ========================================
    // Loading
    // ========================================

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#dceee1] border-t-[#16834a] dark:border-green-950 dark:border-t-green-500" />
            </div>
        );
    }

    // ========================================
    // Empty Cart
    // ========================================

    if (!normalizedItems.length) {
        return (
            <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 text-center">
                <div className="mb-5 rounded-full bg-[#eff8f1] p-6 dark:bg-green-500/10">
                    <ShoppingBag
                        size={42}
                        className="text-[#16834a] dark:text-green-400"
                    />
                </div>

                <h2 className="text-2xl font-extrabold text-[#183b28] dark:text-foreground">
                    Your cart is empty
                </h2>

                <p className="mt-2 text-sm text-gray-500 dark:text-muted-foreground">
                    Add some fresh groceries before proceeding
                    to checkout.
                </p>

                <Link
                    href="/shop"
                    className="mt-6 rounded-xl bg-[#16834a] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#116b3b]"
                >
                    Explore Products
                </Link>
            </div>
        );
    }

    // ========================================
    // UI
    // ========================================

    const inputClass =
        "h-12 w-full rounded-xl border border-[#dceee1] bg-[#fbfdfb] px-4 text-sm text-[#183b28] outline-none placeholder:text-gray-400 focus:border-[#16834a] focus:ring-2 focus:ring-[#16834a]/10 dark:border-border dark:bg-muted/40 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:border-green-500 dark:focus:ring-green-500/10";

    const textareaClass =
        "w-full resize-none rounded-xl border border-[#dceee1] bg-[#fbfdfb] p-4 text-sm text-[#183b28] outline-none placeholder:text-gray-400 focus:border-[#16834a] focus:ring-2 focus:ring-[#16834a]/10 dark:border-border dark:bg-muted/40 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:border-green-500 dark:focus:ring-green-500/10";

    const sectionClass =
        "rounded-2xl border border-[#e5eee7] bg-white p-5 shadow-sm dark:border-border dark:bg-card sm:p-7";

    const labelClass =
        "mb-2 block text-sm font-bold text-[#244b34] dark:text-foreground";

    const mutedClass = "text-gray-500 dark:text-muted-foreground";

    return (
        <div className="min-h-screen bg-[#f7faf7] px-4 py-8 dark:bg-background sm:px-6 lg:py-12">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/shop"
                        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#16834a] hover:text-[#116b3b] dark:text-green-400"
                    >
                        <ArrowLeft size={17} />
                        Continue Shopping
                    </Link>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#16834a] dark:text-green-400">
                                GreenBasket Checkout
                            </p>

                            <h1 className="text-3xl font-black tracking-tight text-[#183b28] dark:text-foreground sm:text-4xl">
                                Complete Your Order
                            </h1>

                            <p className={`mt-2 text-sm ${mutedClass}`}>
                                Fresh groceries are just one step away.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl border border-[#dceee1] bg-white px-4 py-3 dark:border-border dark:bg-card">
                            <ShoppingBag
                                size={19}
                                className="text-[#16834a] dark:text-green-400"
                            />

                            <span className="text-sm font-bold text-[#183b28] dark:text-foreground">
                                {normalizedItems.length} Products
                            </span>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_410px]">

                        {/* Left Side */}
                        <div className="space-y-6">

                            {/* Delivery Information */}
                            <section className={sectionClass}>
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="rounded-xl bg-[#eff8f1] p-3 dark:bg-green-500/10">
                                        <MapPin
                                            className="text-[#16834a] dark:text-green-400"
                                            size={22}
                                        />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-extrabold text-[#183b28] dark:text-foreground">
                                            Delivery Information
                                        </h2>

                                        <p className={`text-xs ${mutedClass}`}>
                                            Where should we deliver your order?
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>
                                            Full Name *
                                        </label>

                                        <div className="relative">
                                            <User
                                                size={18}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                                            />

                                            <input
                                                required
                                                value={name}
                                                onChange={(e) =>
                                                    setName(e.target.value)
                                                }
                                                placeholder="Enter your full name"
                                                className={`${inputClass} pl-11`}
                                            />
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>
                                            Phone Number *
                                        </label>

                                        <div className="relative">
                                            <Phone
                                                size={18}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                                            />

                                            <input
                                                required
                                                type="tel"
                                                value={phone}
                                                onChange={(e) =>
                                                    setPhone(e.target.value)
                                                }
                                                placeholder="01XXXXXXXXX"
                                                className={`${inputClass} pl-11`}
                                            />
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>
                                            Delivery Address *
                                        </label>

                                        <textarea
                                            required
                                            rows={3}
                                            value={address}
                                            onChange={(e) =>
                                                setAddress(e.target.value)
                                            }
                                            placeholder="House, road, area and full address..."
                                            className={textareaClass}
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>
                                            Area / City *
                                        </label>

                                        <input
                                            required
                                            value={area}
                                            onChange={(e) =>
                                                setArea(e.target.value)
                                            }
                                            placeholder="Enter your area or city"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>
                                            Delivery Note (Optional)
                                        </label>

                                        <textarea
                                            rows={2}
                                            value={note}
                                            onChange={(e) =>
                                                setNote(e.target.value)
                                            }
                                            placeholder="Any special delivery instructions?"
                                            className={textareaClass}
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Delivery Location */}
                            <section className={sectionClass}>
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="rounded-xl bg-[#eff8f1] p-3 dark:bg-green-500/10">
                                        <Truck
                                            className="text-[#16834a] dark:text-green-400"
                                            size={22}
                                        />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-extrabold text-[#183b28] dark:text-foreground">
                                            Delivery Location
                                        </h2>

                                        <p className={`text-xs ${mutedClass}`}>
                                            Select your delivery zone.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    {(["DHAKA", "OTHER"] as const).map(
                                        (location) => {
                                            const charge =
                                                location === "DHAKA"
                                                    ? deliverySettings.insideDhakaDeliveryCharge
                                                    : deliverySettings.outsideDhakaDeliveryCharge;

                                            return (
                                                <button
                                                    key={location}
                                                    type="button"
                                                    onClick={() =>
                                                        setDeliveryLocation(location)
                                                    }
                                                    className={`rounded-xl border p-4 text-left transition ${deliveryLocation === location
                                                            ? "border-[#16834a] bg-[#eff8f1] dark:border-green-500 dark:bg-green-500/10"
                                                            : "border-[#e5eee7] bg-white hover:border-[#16834a] dark:border-border dark:bg-card dark:hover:border-green-500"
                                                        }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm font-extrabold text-[#183b28] dark:text-foreground">
                                                            {location === "DHAKA"
                                                                ? "Inside Dhaka"
                                                                : "Outside Dhaka"}
                                                        </span>

                                                        {deliveryLocation === location && (
                                                            <CheckCircle2
                                                                size={19}
                                                                className="text-[#16834a] dark:text-green-400"
                                                            />
                                                        )}
                                                    </div>

                                                    <p className="mt-2 text-sm font-bold text-[#16834a] dark:text-green-400">
                                                        {formatPrice(charge)} Delivery Fee
                                                    </p>
                                                </button>
                                            );
                                        },
                                    )}
                                </div>

                                {isFreeDelivery ? (
                                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#b8d9c1] bg-[#eff8f1] p-4 dark:border-green-500/20 dark:bg-green-500/5">
                                        <CheckCircle2
                                            size={20}
                                            className="mt-0.5 shrink-0 text-[#16834a] dark:text-green-400"
                                        />

                                        <div>
                                            <p className="text-sm font-extrabold text-[#16834a] dark:text-green-400">
                                                Congratulations! Free Delivery
                                            </p>

                                            <p className={`mt-1 text-xs leading-5 ${mutedClass}`}>
                                                Your subtotal reached{" "}
                                                {formatPrice(
                                                    deliverySettings.freeDeliveryMinimum,
                                                )}. Delivery is free!
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mt-4 rounded-xl bg-[#f7faf7] p-4 dark:bg-muted/40">
                                        <p className={`text-xs leading-5 ${mutedClass}`}>
                                            Spend{" "}
                                            <span className="font-extrabold text-[#16834a] dark:text-green-400">
                                                {formatPrice(
                                                    Math.max(
                                                        0,
                                                        deliverySettings.freeDeliveryMinimum - subtotal,
                                                    ),
                                                )}
                                            </span>{" "}
                                            more to get free delivery.
                                        </p>
                                    </div>
                                )}
                            </section>

                            {/* Payment Method */}
                            <section className={sectionClass}>
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="rounded-xl bg-[#eff8f1] p-3 dark:bg-green-500/10">
                                        <CreditCard
                                            className="text-[#16834a] dark:text-green-400"
                                            size={22}
                                        />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-extrabold text-[#183b28] dark:text-foreground">
                                            Payment Method
                                        </h2>

                                        <p className={`text-xs ${mutedClass}`}>
                                            Secure online payment.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex w-full items-center justify-between rounded-xl border border-[#16834a] bg-[#eff8f1] p-4 dark:border-green-500/40 dark:bg-green-500/10">
                                    <div className="flex items-center gap-3">
                                        <CreditCard
                                            size={24}
                                            className="text-[#16834a] dark:text-green-400"
                                        />

                                        <div>
                                            <p className="text-sm font-extrabold text-[#183b28] dark:text-foreground">
                                                Stripe Online Payment
                                            </p>

                                            <p className={`mt-1 text-xs ${mutedClass}`}>
                                                Pay securely using Stripe Test Mode.
                                            </p>
                                        </div>
                                    </div>

                                    <CheckCircle2
                                        className="text-[#16834a] dark:text-green-400"
                                        size={20}
                                    />
                                </div>

                                <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#f7faf7] p-3 dark:bg-muted/40">
                                    <ShieldCheck
                                        size={19}
                                        className="mt-0.5 shrink-0 text-[#16834a] dark:text-green-400"
                                    />

                                    <p className={`text-xs leading-5 ${mutedClass}`}>
                                        Your payment will be processed securely through Stripe.
                                        This project currently uses Stripe Test Mode.
                                        No real money will be charged.
                                    </p>
                                </div>
                            </section>
                        </div>

                        {/* Right Side */}
                        <aside className="space-y-5 lg:sticky lg:top-6">

                            {/* Order Summary */}
                            <section className="rounded-2xl border border-[#e5eee7] bg-white p-5 shadow-sm dark:border-border dark:bg-card sm:p-6">
                                <div className="mb-5 flex items-center justify-between">
                                    <h2 className="text-lg font-extrabold text-[#183b28] dark:text-foreground">
                                        Order Summary
                                    </h2>

                                    <span className="rounded-full bg-[#eff8f1] px-3 py-1 text-xs font-bold text-[#16834a] dark:bg-green-500/10 dark:text-green-400">
                                        {normalizedItems.length} Items
                                    </span>
                                </div>

                                {/* Products */}
                                <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
                                    {normalizedItems.map((product) => {
                                        const price = getProductPrice(product);

                                        const productCoupons =
                                            getProductCoupons(product);

                                        return (
                                            <div
                                                key={product._id}
                                                className="border-b border-dashed border-[#e5eee7] pb-4 last:border-0 dark:border-border"
                                            >
                                                <div className="flex gap-3">
                                                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f3f8f3] dark:bg-[#202b24]">
                                                        <img
                                                            src={product.image}
                                                            alt={product.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="line-clamp-2 text-sm font-bold text-[#183b28] dark:text-foreground">
                                                            {product.name}
                                                        </h3>

                                                        <p className={`mt-1 text-xs ${mutedClass}`}>
                                                            Qty: {product.quantity} ×{" "}
                                                            {formatPrice(price)}
                                                        </p>

                                                        <p className="mt-1 text-sm font-extrabold text-[#16834a] dark:text-green-400">
                                                            {formatPrice(
                                                                price * product.quantity,
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Applicable Coupons */}
                                                {productCoupons.length > 0 && (
                                                    <div className="mt-3 space-y-2">
                                                        {productCoupons.map((coupon) => (
                                                            <div
                                                                key={coupon._id}
                                                                className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-[#b8d9c1] bg-[#f4faf5] p-2.5 dark:border-green-500/20 dark:bg-green-500/5"
                                                            >
                                                                <div className="flex min-w-0 items-center gap-2">
                                                                    <TicketPercent
                                                                        size={17}
                                                                        className="shrink-0 text-[#16834a] dark:text-green-400"
                                                                    />

                                                                    <div className="min-w-0">
                                                                        <p className="truncate text-xs font-extrabold text-[#16834a] dark:text-green-400">
                                                                            {coupon.code}
                                                                        </p>

                                                                        <p className={`text-[10px] ${mutedClass}`}>
                                                                            {getCouponDiscountLabel(coupon)}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    disabled={
                                                                        !!appliedCoupons[product.storeId]
                                                                    }
                                                                    onClick={() =>
                                                                        handleUseCoupon(
                                                                            product.storeId,
                                                                            coupon.code,
                                                                        )
                                                                    }
                                                                    className="shrink-0 rounded-md bg-[#16834a] px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-[#116b3b] disabled:cursor-not-allowed disabled:opacity-40"
                                                                >
                                                                    Use Coupon
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Coupon Input */}
                                {storesWithCoupons.length > 0 && (
                                    <div className="my-5 rounded-xl border border-[#dceee1] bg-[#f0f8f2] p-4 dark:border-green-500/20 dark:bg-green-500/5">
                                        <div className="mb-4 flex items-center gap-3">
                                            <div className="rounded-lg bg-white p-2 dark:bg-green-500/10">
                                                <Tag
                                                    size={19}
                                                    className="text-[#16834a] dark:text-green-400"
                                                />
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-extrabold text-[#183b28] dark:text-foreground">
                                                    Have a Coupon Code?
                                                </h3>

                                                <p className={`mt-1 text-xs ${mutedClass}`}>
                                                    Apply a coupon to save more.
                                                </p>
                                            </div>
                                        </div>

                                        {storesWithCoupons.map(
                                            (storeId, index) => (
                                                <div
                                                    key={storeId}
                                                    className="mt-4 first:mt-0"
                                                >
                                                    <p className="mb-2 text-xs font-bold text-[#244b34] dark:text-foreground">
                                                        Store {index + 1}
                                                    </p>

                                                    {appliedCoupons[storeId] ? (
                                                        <div className="rounded-xl border border-[#b8d9c1] bg-white p-3 dark:border-green-500/20 dark:bg-card">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <div className="flex min-w-0 items-center gap-2">
                                                                    <CheckCircle2
                                                                        size={19}
                                                                        className="shrink-0 text-[#16834a] dark:text-green-400"
                                                                    />

                                                                    <div className="min-w-0">
                                                                        <p className="truncate text-sm font-extrabold text-[#16834a] dark:text-green-400">
                                                                            {appliedCoupons[storeId].code}
                                                                        </p>

                                                                        <p className={`mt-1 text-xs ${mutedClass}`}>
                                                                            You saved{" "}
                                                                            {formatPrice(
                                                                                appliedCoupons[storeId].discountAmount,
                                                                            )}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleRemoveCoupon(storeId)
                                                                    }
                                                                    className="flex shrink-0 items-center gap-1 rounded-lg bg-red-50 px-2.5 py-2 text-xs font-bold text-red-500 transition hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                                                                >
                                                                    <X size={14} />
                                                                    Remove
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex gap-2">
                                                            <input
                                                                type="text"
                                                                value={
                                                                    couponInputs[storeId] || ""
                                                                }
                                                                onChange={(e) =>
                                                                    handleCouponInput(
                                                                        storeId,
                                                                        e.target.value,
                                                                    )
                                                                }
                                                                placeholder="Enter coupon code"
                                                                className="h-11 min-w-0 flex-1 rounded-lg border border-[#dceee1] bg-white px-3 text-sm font-semibold uppercase text-[#183b28] outline-none placeholder:font-normal placeholder:normal-case focus:border-[#16834a] focus:ring-2 focus:ring-[#16834a]/10 dark:border-border dark:bg-muted/40 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:border-green-500"
                                                            />

                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    applyingCouponId === storeId
                                                                }
                                                                onClick={() =>
                                                                    handleApplyCoupon(storeId)
                                                                }
                                                                className="h-11 shrink-0 rounded-lg bg-[#16834a] px-4 text-sm font-bold text-white transition hover:bg-[#116b3b] disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                {applyingCouponId === storeId
                                                                    ? "Applying..."
                                                                    : "Apply"}
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}

                                {/* Price Summary */}
                                <div className="space-y-3 border-t border-dashed border-[#dceee1] pt-5 dark:border-border">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className={mutedClass}>
                                            Subtotal
                                        </span>

                                        <span className="font-bold text-[#183b28] dark:text-foreground">
                                            {formatPrice(subtotal)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-sm">
                                        <span className={mutedClass}>
                                            Delivery Fee
                                        </span>

                                        <span
                                            className={`font-bold ${isFreeDelivery
                                                    ? "text-[#16834a] dark:text-green-400"
                                                    : "text-[#183b28] dark:text-foreground"
                                                }`}
                                        >
                                            {isFreeDelivery
                                                ? "FREE"
                                                : formatPrice(deliveryFee)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-sm">
                                        <span className={mutedClass}>
                                            Coupon Discount
                                        </span>

                                        <span className="font-bold text-[#16834a] dark:text-green-400">
                                            -{formatPrice(totalDiscount)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-[#e5eee7] pt-4 dark:border-border">
                                        <span className="text-base font-extrabold text-[#183b28] dark:text-foreground">
                                            Total
                                        </span>

                                        <span className="text-2xl font-black text-[#16834a] dark:text-green-400">
                                            {formatPrice(total)}
                                        </span>
                                    </div>
                                </div>

                                {/* Place Order */}
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#16834a] text-sm font-extrabold text-white shadow-lg shadow-[#16834a]/20 transition hover:bg-[#116b3b] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting
                                        ? "Processing..."
                                        : "Proceed to Stripe Payment"}

                                    {!submitting && (
                                        <ArrowRight size={19} />
                                    )}
                                </button>

                                <div className={`mt-4 flex items-center justify-center gap-2 text-center text-[11px] ${mutedClass}`}>
                                    <LockKeyhole size={13} />
                                    Your information is safe and secure.
                                </div>
                            </section>

                            {/* Trust Information */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-[#e5eee7] bg-white p-3 text-center dark:border-border dark:bg-card">
                                    <ShieldCheck
                                        size={22}
                                        className="mx-auto mb-2 text-[#16834a] dark:text-green-400"
                                    />

                                    <p className="text-xs font-bold text-[#183b28] dark:text-foreground">
                                        Secure Checkout
                                    </p>
                                </div>

                                <div className="rounded-xl border border-[#e5eee7] bg-white p-3 text-center dark:border-border dark:bg-card">
                                    <Truck
                                        size={22}
                                        className="mx-auto mb-2 text-[#16834a] dark:text-green-400"
                                    />

                                    <p className="text-xs font-bold text-[#183b28] dark:text-foreground">
                                        Fresh Delivery
                                    </p>
                                </div>
                            </div>
                        </aside>
                    </div>
                </form>
            </div>
        </div>
    );
}
