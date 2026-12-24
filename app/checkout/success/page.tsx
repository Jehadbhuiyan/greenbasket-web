"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
    CheckCircle2,
    Clock,
    Loader2,
    ShoppingBag,
    ArrowRight,
    AlertCircle,
    Package,
} from "lucide-react";

import { getOrderByStripeSessionId } from "@/lib/api/order.api";
import type { OrderDetails } from "@/lib/types/order.types";

function CheckoutSuccessContent() {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("session_id");

    const [order, setOrder] = useState<OrderDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    const fetchOrder = useCallback(async () => {
        if (!sessionId) {
            setError("Stripe session ID was not found.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const response = await getOrderByStripeSessionId(sessionId);

            setOrder(response.data.order);
            setError("");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to retrieve your order.",
            );
        } finally {
            setLoading(false);
        }
    }, [sessionId]);

    useEffect(() => {
        fetchOrder();
    }, [fetchOrder]);

    // Webhook confirmation polling
    useEffect(() => {
        if (
            !order ||
            order.payment.status === "PAID" ||
            attempt >= 15 ||
            !sessionId
        ) {
            return;
        }

        const timer = setTimeout(async () => {
            try {
                const response = await getOrderByStripeSessionId(sessionId);

                setOrder(response.data.order);
            } catch {
                // Keep the last available order information.
            }

            setAttempt((prev) => prev + 1);
        }, 2000);

        return () => clearTimeout(timer);
    }, [order, attempt, sessionId]);

    const isPaid = order?.payment.status === "PAID";
    const isConfirmed = order?.status === "CONFIRMED";

    if (loading) {
        return (
            <main className="flex min-h-[80vh] items-center justify-center bg-background px-4">
                <div className="text-center">
                    <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-green-600 dark:text-emerald-400" />

                    <h2 className="text-lg font-semibold text-foreground">
                        Verifying your payment...
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Please wait while we confirm your order.
                    </p>
                </div>
            </main>
        );
    }

    if (!order) {
        return (
            <main className="flex min-h-[80vh] items-center justify-center bg-background px-4 py-8">
                <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
                    <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500 dark:text-red-400" />

                    <h1 className="text-2xl font-bold text-foreground">
                        Order Not Found
                    </h1>

                    <p className="mt-3 text-sm text-muted-foreground">
                        {error || "We couldn't retrieve your order."}
                    </p>

                    <Link
                        href="/shop"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
                    >
                        Continue Shopping
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-[80vh] bg-muted/30 px-4 py-12 text-foreground sm:py-16">
            <div className="mx-auto max-w-2xl">
                <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                    {/* Payment Status Header */}
                    <div className="px-6 py-10 text-center sm:px-10">
                        {isPaid ? (
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 dark:bg-emerald-500/10">
                                <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-emerald-400" />
                            </div>
                        ) : (
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-500/10">
                                <Clock className="h-12 w-12 text-amber-500 dark:text-amber-400" />
                            </div>
                        )}

                        <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                            {isPaid
                                ? "Payment Successful!"
                                : "Payment Processing"}
                        </h1>

                        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
                            {isPaid
                                ? "Thank you for shopping with GreenBasket. Your payment has been received."
                                : "Your payment is being verified. Please don't make another payment. This page will update automatically."}
                        </p>

                        {!isPaid && attempt >= 15 && (
                            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400">
                                Verification is taking longer than expected.
                                You can refresh the order status below.
                            </div>
                        )}
                    </div>

                    {/* Order Information */}
                    <div className="border-t border-border px-6 py-7 sm:px-10">
                        <h2 className="mb-5 flex items-center gap-2 font-semibold text-foreground">
                            <Package className="h-5 w-5 text-green-600 dark:text-emerald-400" />
                            Order Information
                        </h2>

                        <div className="space-y-4">
                            <div className="flex justify-between gap-4 text-sm">
                                <span className="text-muted-foreground">
                                    Order Number
                                </span>

                                <span className="break-all text-right font-semibold text-foreground">
                                    {order.orderNumber}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4 text-sm">
                                <span className="text-muted-foreground">
                                    Order Status
                                </span>

                                <span className="text-right font-semibold text-foreground">
                                    {order.status}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4 text-sm">
                                <span className="text-muted-foreground">
                                    Payment Status
                                </span>

                                <span
                                    className={
                                        isPaid
                                            ? "font-semibold text-green-600 dark:text-emerald-400"
                                            : "font-semibold text-amber-600 dark:text-amber-400"
                                    }
                                >
                                    {order.payment.status}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4 text-sm">
                                <span className="text-muted-foreground">
                                    Payment Method
                                </span>

                                <span className="text-right font-semibold text-foreground">
                                    {order.payment.method}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4 text-sm">
                                <span className="text-muted-foreground">
                                    Delivery Charge
                                </span>

                                <span className="font-semibold text-foreground">
                                    ৳{order.deliveryCharge.toFixed(2)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4 border-t border-border pt-4">
                                <span className="font-semibold text-foreground">
                                    Total Amount
                                </span>

                                <span className="text-xl font-bold text-green-600 dark:text-emerald-400">
                                    ৳{order.total.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Delivery Information */}
                    <div className="border-t border-border bg-muted/20 px-6 py-7 sm:px-10">
                        <h2 className="mb-4 font-semibold text-foreground">
                            Delivery Information
                        </h2>

                        <div className="space-y-2 text-sm">
                            <p className="font-medium text-foreground">
                                {order.deliveryAddress.fullName}
                            </p>

                            <p className="text-muted-foreground">
                                {order.deliveryAddress.phone}
                            </p>

                            <p className="break-words text-muted-foreground">
                                {order.deliveryAddress.address},{" "}
                                {order.deliveryAddress.area},{" "}
                                {order.deliveryAddress.city}
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-3 border-t border-border px-6 py-7 sm:flex-row sm:px-10">
                        <Link
                            href="/shop"
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                            <ShoppingBag className="h-4 w-4" />
                            Continue Shopping
                        </Link>

                        <button
                            onClick={() => {
                                setLoading(true);
                                setError("");
                                fetchOrder();
                            }}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
                        >
                            Refresh Status
                        </button>
                    </div>
                </div>

                {isPaid && isConfirmed && (
                    <p className="mt-5 text-center text-sm text-muted-foreground">
                        Your order has been confirmed. Thank you for choosing
                        GreenBasket!
                    </p>
                )}
            </div>
        </main>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-[80vh] items-center justify-center bg-background px-4">
                    <div className="flex items-center gap-3 text-green-600 dark:text-emerald-400">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span className="text-sm font-medium">
                            Loading payment information...
                        </span>
                    </div>
                </main>
            }
        >
            <CheckoutSuccessContent />
        </Suspense>
    );
}