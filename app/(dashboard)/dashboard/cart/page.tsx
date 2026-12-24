
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
    ArrowLeft,
    ArrowRight,
    ShoppingBag,
    ShoppingCart,
    Trash2,
    Plus,
    Minus,
    Truck,
    ShieldCheck,
    PackageCheck,
    Leaf,
} from "lucide-react";
import { toast } from "sonner";

import {
    getMyCart,
    updateCartItem,
    removeCartItem,
    type CartItem as ApiCartItem,
} from "@/lib/api/cart.api";

type CartPageItem = {
    id: string;
    name: string;
    category: string;
    image: string;
    price: number;
    originalPrice?: number;
    unit: string;
    quantity: number;
    store: string;
    stock: number;
};

const formatPrice = (price: number) =>
    `৳${price.toLocaleString("en-IN")}`;

const mapCartItems = (items: ApiCartItem[] = []): CartPageItem[] => {
    return items
        .filter((item) => item.product)
        .map((item) => {
            const product = item.product!;

            const hasDiscount =
                product.discountPrice !== null &&
                product.discountPrice !== undefined &&
                product.discountPrice > 0 &&
                product.discountPrice < product.price;

            return {
                id: item.productId,
                name: product.name,
                category: product.category || "Grocery",
                image: product.image,
                price: hasDiscount
                    ? product.discountPrice!
                    : product.price,
                originalPrice: hasDiscount ? product.price : undefined,
                unit: product.unit,
                quantity: item.quantity,
                store: product.store || "GreenBasket Store",
                stock: product.stock,
            };
        });
};

export default function CustomerCartPage() {
    const [cartItems, setCartItems] = useState<CartPageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingItemId, setProcessingItemId] = useState<string | null>(
        null,
    );

    useEffect(() => {
        const loadCart = async () => {
            try {
                setLoading(true);

                const response = await getMyCart();

                setCartItems(
                    mapCartItems(response.data.cart?.items || []),
                );
            } catch (error) {
                console.error("Cart loading error:", error);

                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load cart",
                );
            } finally {
                setLoading(false);
            }
        };

        loadCart();
    }, []);

    const updateQuantity = async (
        productId: string,
        change: number,
    ) => {
        const item = cartItems.find((item) => item.id === productId);

        if (!item || processingItemId) return;

        const newQuantity = item.quantity + change;

        if (newQuantity < 1) return;

        if (newQuantity > item.stock) {
            toast.error("Not enough stock available");
            return;
        }

        try {
            setProcessingItemId(productId);

            const response = await updateCartItem(productId, {
                quantity: newQuantity,
            });

            setCartItems(
                mapCartItems(response.data.cart?.items || []),
            );

            toast.success("Cart quantity updated");
        } catch (error) {
            console.error("Cart update error:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update quantity",
            );
        } finally {
            setProcessingItemId(null);
        }
    };

    const removeItem = async (productId: string) => {
        if (processingItemId) return;

        try {
            setProcessingItemId(productId);

            const response = await removeCartItem(productId);

            setCartItems(
                mapCartItems(response.data.cart?.items || []),
            );

            toast.success("Product removed from cart");
        } catch (error) {
            console.error("Cart remove error:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to remove product",
            );
        } finally {
            setProcessingItemId(null);
        }
    };

    const subtotal = useMemo(
        () =>
            cartItems.reduce(
                (total, item) => total + item.price * item.quantity,
                0,
            ),
        [cartItems],
    );

    const totalItems = cartItems.reduce(
        (total, item) => total + item.quantity,
        0,
    );

    const total = subtotal;

    return (
        <div className="space-y-7 pb-10">
            {/* Header */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#16834a] dark:text-green-400">
                        <ShoppingCart size={15} />
                        CUSTOMER DASHBOARD
                    </div>

                    <h1 className="text-2xl font-extrabold tracking-tight text-[#183b28] dark:text-foreground sm:text-3xl">
                        My Shopping Cart
                    </h1>

                    <p className="mt-2 text-sm text-[#829187] dark:text-muted-foreground">
                        Review your items and get ready for checkout.
                    </p>
                </div>

                <Link
                    href="/shop"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#dce9df] bg-white px-4 text-sm font-bold text-[#16834a] transition-colors hover:bg-[#e9f7ef] dark:border-border dark:bg-card dark:text-green-400 dark:hover:bg-green-500/10"
                >
                    <ArrowLeft size={17} />
                    Continue Shopping
                </Link>
            </section>

            {/* Loading State */}
            {loading ? (
                <section className="rounded-2xl border border-[#e8eee9] bg-white p-8 text-center shadow-sm dark:border-border dark:bg-card">
                    <div className="mx-auto size-9 animate-spin rounded-full border-4 border-[#dceee1] border-t-[#16834a] dark:border-green-950 dark:border-t-green-500" />

                    <p className="mt-4 text-sm font-medium text-[#829187] dark:text-muted-foreground">
                        Loading your shopping cart...
                    </p>
                </section>
            ) : (
                <>
                    {/* Cart Summary */}
                    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dceee1] bg-[#f0f8f2] p-4 dark:border-green-500/20 dark:bg-green-500/5 sm:p-5">
                        <div className="flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-white text-[#16834a] shadow-sm dark:bg-green-500/10 dark:text-green-400">
                                <ShoppingBag size={21} />
                            </div>

                            <div>
                                <h2 className="font-bold text-[#183b28] dark:text-foreground">
                                    Your Cart Items
                                </h2>

                                <p className="text-xs text-[#829187] dark:text-muted-foreground">
                                    {cartItems.length} different products
                                </p>
                            </div>
                        </div>

                        <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#16834a] dark:bg-green-500/10 dark:text-green-400">
                            {totalItems} Items
                        </span>
                    </section>

                    {cartItems.length === 0 ? (
                        /* Empty Cart */
                        <section className="rounded-3xl border border-[#e8eee9] bg-white px-5 py-16 text-center shadow-sm dark:border-border dark:bg-card">
                            <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#e9f7ef] text-[#16834a] dark:bg-green-500/10 dark:text-green-400">
                                <ShoppingCart size={36} />
                            </div>

                            <h2 className="mt-6 text-xl font-extrabold text-[#183b28] dark:text-foreground">
                                Your cart is empty!
                            </h2>

                            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#829187] dark:text-muted-foreground">
                                Looks like you haven't added anything to your
                                cart yet. Explore our fresh grocery collection.
                            </p>

                            <Link
                                href="/shop"
                                className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-[#16834a] px-6 text-sm font-bold text-white transition-colors hover:bg-[#116b3b]"
                            >
                                Explore Products
                                <ArrowRight size={17} />
                            </Link>
                        </section>
                    ) : (
                        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_360px]">
                            {/* Cart Products */}
                            <section className="min-w-0 space-y-4">
                                <div className="rounded-2xl border border-[#e8eee9] bg-white p-4 shadow-sm dark:border-border dark:bg-card sm:p-5">
                                    <div className="mb-5 flex items-center justify-between">
                                        <h2 className="font-bold text-[#183b28] dark:text-foreground">
                                            Cart Products
                                        </h2>

                                        <span className="text-xs text-[#829187] dark:text-muted-foreground">
                                            Price Details
                                        </span>
                                    </div>

                                    <div className="divide-y divide-[#edf1ed] dark:divide-border">
                                        {cartItems.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                                            >
                                                {/* Product */}
                                                <div className="flex min-w-0 flex-1 items-center gap-4">
                                                    <div className="relative size-[88px] shrink-0 overflow-hidden rounded-xl bg-[#f4f7f4] dark:bg-[#202b24]">
                                                        <Image
                                                            src={item.image}
                                                            alt={item.name}
                                                            fill
                                                            sizes="88px"
                                                            className="object-cover"
                                                            unoptimized
                                                        />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#16834a] dark:text-green-400">
                                                            {item.category}
                                                        </p>

                                                        <h3 className="mt-1 line-clamp-2 text-sm font-bold text-[#244b34] dark:text-foreground sm:text-base">
                                                            {item.name}
                                                        </h3>

                                                        <p className="mt-1 text-xs text-[#829187] dark:text-muted-foreground">
                                                            {item.unit} · {item.store}
                                                        </p>

                                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                                            <span className="text-base font-extrabold text-[#183b28] dark:text-foreground">
                                                                {formatPrice(item.price)}
                                                            </span>

                                                            {item.originalPrice !== undefined && (
                                                                <span className="text-xs text-[#a0aaa3] line-through dark:text-muted-foreground">
                                                                    {formatPrice(item.originalPrice)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Quantity & Remove */}
                                                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
                                                    <div className="flex items-center gap-3 rounded-xl border border-[#e5ece7] p-1 dark:border-border">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateQuantity(item.id, -1)
                                                            }
                                                            disabled={
                                                                item.quantity <= 1 ||
                                                                processingItemId !== null
                                                            }
                                                            className="flex size-8 items-center justify-center rounded-lg text-[#526158] transition-colors hover:bg-[#e9f7ef] hover:text-[#16834a] disabled:cursor-not-allowed disabled:opacity-30 dark:text-muted-foreground dark:hover:bg-green-500/10 dark:hover:text-green-400"
                                                            aria-label="Decrease quantity"
                                                        >
                                                            <Minus size={15} />
                                                        </button>

                                                        <span className="min-w-5 text-center text-sm font-bold text-[#183b28] dark:text-foreground">
                                                            {item.quantity}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateQuantity(item.id, 1)
                                                            }
                                                            disabled={
                                                                item.quantity >= item.stock ||
                                                                processingItemId !== null
                                                            }
                                                            className="flex size-8 items-center justify-center rounded-lg text-[#526158] transition-colors hover:bg-[#e9f7ef] hover:text-[#16834a] disabled:cursor-not-allowed disabled:opacity-30 dark:text-muted-foreground dark:hover:bg-green-500/10 dark:hover:text-green-400"
                                                            aria-label="Increase quantity"
                                                        >
                                                            <Plus size={15} />
                                                        </button>
                                                    </div>

                                                    <div className="flex items-center gap-3">
                                                        <p className="text-sm font-extrabold text-[#183b28] dark:text-foreground sm:hidden">
                                                            {formatPrice(item.price * item.quantity)}
                                                        </p>

                                                        <button
                                                            type="button"
                                                            onClick={() => removeItem(item.id)}
                                                            disabled={processingItemId !== null}
                                                            className="flex size-9 items-center justify-center rounded-lg text-[#e05252] transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-red-500/10"
                                                            aria-label={`Remove ${item.name}`}
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    </div>

                                                    <p className="hidden text-sm font-extrabold text-[#183b28] dark:text-foreground sm:block">
                                                        {formatPrice(item.price * item.quantity)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Delivery Notice */}
                                <div className="flex items-start gap-3 rounded-2xl border border-[#e8eee9] bg-white p-4 dark:border-border dark:bg-card">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e9f7ef] text-[#16834a] dark:bg-green-500/10 dark:text-green-400">
                                        <Truck size={20} />
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-[#244b34] dark:text-foreground">
                                            Fresh groceries delivered to your door
                                        </h3>

                                        <p className="mt-1 text-xs leading-5 text-[#829187] dark:text-muted-foreground">
                                            Your products will be carefully packed
                                            and delivered to your selected address.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* Order Summary */}
                            <aside className="space-y-4 xl:sticky xl:top-24">
                                <section className="rounded-2xl border border-[#e8eee9] bg-white p-5 shadow-sm dark:border-border dark:bg-card">
                                    <h2 className="text-lg font-extrabold text-[#183b28] dark:text-foreground">
                                        Order Summary
                                    </h2>

                                    <p className="mt-1 text-xs text-[#829187] dark:text-muted-foreground">
                                        Review your purchase details
                                    </p>

                                    <div className="my-5 space-y-4 border-b border-[#edf1ed] pb-5 dark:border-border">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-[#829187] dark:text-muted-foreground">
                                                Subtotal
                                            </span>

                                            <span className="font-bold text-[#244b34] dark:text-foreground">
                                                {formatPrice(subtotal)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Checkout Notice */}
                                    <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#dceee1] bg-[#f0f8f2] p-3 dark:border-green-500/20 dark:bg-green-500/5">
                                        <div className="mt-0.5 text-[#16834a] dark:text-green-400">
                                            <Truck size={17} />
                                        </div>

                                        <div>
                                            <p className="text-xs font-bold text-[#244b34] dark:text-foreground">
                                                Delivery & Coupons
                                            </p>

                                            <p className="mt-1 text-[11px] leading-5 text-[#829187] dark:text-muted-foreground">
                                                Delivery charges and available
                                                coupon discounts will be calculated
                                                during checkout.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Total */}
                                    <div className="flex items-center justify-between rounded-xl bg-[#f1f8f3] p-4 dark:bg-green-500/10">
                                        <span className="text-sm font-bold text-[#244b34] dark:text-foreground">
                                            Total Amount
                                        </span>

                                        <span className="text-xl font-extrabold text-[#16834a] dark:text-green-400">
                                            {formatPrice(total)}
                                        </span>
                                    </div>

                                    <Link
                                        href="/dashboard/checkout"
                                        className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16834a] text-sm font-bold text-white shadow-lg shadow-green-900/10 transition-all hover:-translate-y-0.5 hover:bg-[#116b3b]"
                                    >
                                        Proceed to Checkout
                                        <ArrowRight size={17} />
                                    </Link>

                                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#829187] dark:text-muted-foreground">
                                        <ShieldCheck
                                            size={15}
                                            className="text-[#16834a] dark:text-green-400"
                                        />
                                        Secure checkout experience
                                    </div>
                                </section>

                                {/* Benefits */}
                                <section className="rounded-2xl border border-[#e8eee9] bg-white p-4 dark:border-border dark:bg-card">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <Leaf
                                                size={19}
                                                className="text-[#16834a] dark:text-green-400"
                                            />

                                            <span className="text-xs font-medium text-[#526158] dark:text-muted-foreground">
                                                Fresh & quality checked products
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Truck
                                                size={19}
                                                className="text-[#16834a] dark:text-green-400"
                                            />

                                            <span className="text-xs font-medium text-[#526158] dark:text-muted-foreground">
                                                Reliable home delivery
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <PackageCheck
                                                size={19}
                                                className="text-[#16834a] dark:text-green-400"
                                            />

                                            <span className="text-xs font-medium text-[#526158] dark:text-muted-foreground">
                                                Carefully packed groceries
                                            </span>
                                        </div>
                                    </div>
                                </section>
                            </aside>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
