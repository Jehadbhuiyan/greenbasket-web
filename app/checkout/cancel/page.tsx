
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    XCircle,
    ShoppingCart,
    RefreshCcw,
    ShieldAlert,
    ArrowLeft,
} from "lucide-react";
import { Suspense } from "react";

function CheckoutCancelContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("orderId");

    return (
        <main className="min-h-screen bg-gradient-to-b from-red-50/70 via-background to-background px-4 py-12 dark:from-red-950/20 dark:via-background dark:to-background">
            <div className="mx-auto flex min-h-[75vh] max-w-2xl items-center justify-center">
                <div className="w-full rounded-3xl border border-red-100 bg-card p-6 text-center shadow-xl shadow-red-100/40 dark:border-red-500/20 dark:shadow-none sm:p-10">
                    {/* Cancel Icon */}
                    <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-50 dark:bg-red-500/10">
                        <XCircle className="h-14 w-14 text-red-500 dark:text-red-400" />
                    </div>

                    <span className="inline-flex rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-600 dark:bg-red-500/10 dark:text-red-400">
                        Payment Cancelled
                    </span>

                    <h1 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 dark:text-foreground sm:text-4xl">
                        Payment Was Not Completed
                    </h1>

                    <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500 dark:text-muted-foreground sm:text-base">
                        Your payment process was cancelled or interrupted.
                        Don't worry, you can return to your cart and try again.
                    </p>

                    {/* Order Information */}
                    {orderId && (
                        <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-4 text-left dark:border-border dark:bg-muted/50">
                            <p className="text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-muted-foreground">
                                Order Reference
                            </p>

                            <p className="mt-2 break-all text-sm font-semibold text-gray-800 dark:text-foreground">
                                {orderId}
                            </p>
                        </div>
                    )}

                    {/* Information */}
                    <div className="mt-6 flex gap-3 rounded-xl bg-amber-50 p-4 text-left dark:border dark:border-amber-500/20 dark:bg-amber-500/10">
                        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />

                        <p className="text-sm leading-6 text-amber-800 dark:text-amber-300">
                            No successful payment confirmation was received.
                            If any amount was deducted, please check your payment
                            account before trying again.
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-8 grid gap-3 sm:grid-cols-2">
                        <Link
                            href="/dashboard/checkout"
                            className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                            <ShoppingCart className="h-4 w-4" />
                            Back to Cart
                        </Link>

                        <Link
                            href="/shop"
                            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-background px-5 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-border dark:text-foreground dark:hover:bg-muted"
                        >
                            <RefreshCcw className="h-4 w-4" />
                            Continue Shopping
                        </Link>
                    </div>

                    <Link
                        href="/"
                        className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-600 dark:text-muted-foreground dark:hover:text-emerald-400"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Return to Homepage
                    </Link>

                    <div className="mt-9 border-t border-gray-100 pt-6 dark:border-border">
                        <p className="text-sm font-semibold text-green-700 dark:text-emerald-400">
                            GreenBasket
                        </p>

                        <p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground">
                            Fresh groceries, delivered to your doorstep.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default function CheckoutCancelPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
                    Loading...
                </div>
            }
        >
            <CheckoutCancelContent />
        </Suspense>
    );
}
