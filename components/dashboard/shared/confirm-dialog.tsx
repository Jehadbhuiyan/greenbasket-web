
"use client";

import Image from "next/image";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
    Loader2,
    AlertTriangle,
    Trash2,
    CheckCircle2,
    Package,
} from "lucide-react";

export type ConfirmVariant = "danger" | "warning" | "success";

interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    variant?: ConfirmVariant;
    loading?: boolean;
    onConfirm: () => void;

    // Optional product preview
    productImage?: string;
    productName?: string;
    productPrice?: number;
    discountPrice?: number | null;
    productStock?: number;
    productUnit?: string;
}

const variantStyles = {
    danger: {
        icon: Trash2,
        iconBg: "bg-red-50 dark:bg-red-500/10",
        iconColor: "text-red-600 dark:text-red-400",
        button: "bg-red-600 hover:bg-red-700 focus-visible:ring-red-500",
    },
    warning: {
        icon: AlertTriangle,
        iconBg: "bg-amber-50 dark:bg-amber-500/10",
        iconColor: "text-amber-600 dark:text-amber-400",
        button: "bg-amber-500 hover:bg-amber-600 focus-visible:ring-amber-500",
    },
    success: {
        icon: CheckCircle2,
        iconBg: "bg-green-50 dark:bg-green-500/10",
        iconColor: "text-green-600 dark:text-green-400",
        button: "bg-green-600 hover:bg-green-700 focus-visible:ring-green-500",
    },
};

export default function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "warning",
    loading = false,
    onConfirm,

    productImage,
    productName,
    productPrice,
    discountPrice,
    productStock,
    productUnit,
}: ConfirmDialogProps) {
    const styles = variantStyles[variant];
    const Icon = styles.icon;

    const showProduct = Boolean(productImage || productName);

    return (
        <AlertDialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!loading) {
                    onOpenChange(nextOpen);
                }
            }}
        >
            <AlertDialogContent className="max-w-[440px] overflow-hidden rounded-2xl border border-gray-100 bg-white p-0 text-gray-900 shadow-2xl dark:border-border dark:bg-card dark:text-foreground">

                {/* Header */}
                <div className="px-6 pt-6">
                    <AlertDialogHeader className="items-center text-center">
                        <div
                            className={`mb-2 flex h-16 w-16 items-center justify-center rounded-2xl ${styles.iconBg}`}
                        >
                            <Icon
                                size={30}
                                className={styles.iconColor}
                            />
                        </div>

                        <AlertDialogTitle className="text-xl font-bold text-gray-900 dark:text-foreground">
                            {title}
                        </AlertDialogTitle>

                        <AlertDialogDescription className="max-w-sm text-sm leading-6 text-gray-500 dark:text-muted-foreground">
                            {description}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                </div>

                {/* Product Preview */}
                {showProduct && (
                    <div className="mx-6 mt-5 rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-border dark:bg-muted/50">
                        <div className="flex items-center gap-3">

                            {/* Product Image */}
                            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white dark:border-border dark:bg-card">
                                {productImage ? (
                                    <Image
                                        src={productImage}
                                        alt={productName || "Product image"}
                                        fill
                                        sizes="80px"
                                        unoptimized
                                        className="object-contain p-1.5"
                                    />
                                ) : (
                                    <Package
                                        size={30}
                                        className="text-gray-300 dark:text-muted-foreground"
                                    />
                                )}
                            </div>

                            {/* Product Details */}
                            <div className="min-w-0 flex-1">
                                <h3 className="truncate text-sm font-bold text-gray-900 dark:text-foreground">
                                    {productName || "Selected Product"}
                                </h3>

                                {typeof productPrice === "number" && (
                                    <div className="mt-1 flex flex-wrap items-center gap-2">
                                        {discountPrice != null ? (
                                            <>
                                                <span className="text-sm font-bold text-green-700 dark:text-green-400">
                                                    ৳{discountPrice}
                                                </span>

                                                <span className="text-xs text-gray-400 line-through dark:text-muted-foreground">
                                                    ৳{productPrice}
                                                </span>
                                            </>
                                        ) : (
                                            <span className="text-sm font-bold text-gray-800 dark:text-foreground">
                                                ৳{productPrice}
                                            </span>
                                        )}

                                        {productUnit && (
                                            <span className="text-xs text-gray-500 dark:text-muted-foreground">
                                                / {productUnit}
                                            </span>
                                        )}
                                    </div>
                                )}

                                {typeof productStock === "number" && (
                                    <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                        Stock: {productStock}{" "}
                                        {productUnit || "units"}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Warning Message */}
                {variant === "danger" && (
                    <div className="mx-6 mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 dark:bg-red-500/10">
                        <AlertTriangle
                            size={16}
                            className="mt-0.5 shrink-0 text-red-500 dark:text-red-400"
                        />

                        <p className="text-xs leading-5 text-red-700 dark:text-red-300">
                            This action cannot be undone. The product will be permanently removed.
                        </p>
                    </div>
                )}

                {/* Footer */}
                <AlertDialogFooter className="mt-5 flex-col-reverse gap-2 border-t border-gray-100 bg-gray-50/70 px-6 py-4 dark:border-border dark:bg-muted/30 sm:flex-row sm:justify-end">
                    <AlertDialogCancel
                        disabled={loading}
                        className="mt-0 w-full rounded-xl border border-gray-200 bg-white px-5 py-2.5 font-semibold text-gray-600 transition hover:bg-gray-50 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted sm:w-auto"
                    >
                        {cancelText}
                    </AlertDialogCancel>

                    <AlertDialogAction
                        disabled={loading}
                        onClick={(event) => {
                            event.preventDefault();
                            onConfirm();
                        }}
                        className={`w-full rounded-xl px-5 py-2.5 font-semibold text-white shadow-sm focus-visible:ring-2 focus-visible:ring-offset-2 sm:w-auto ${styles.button}`}
                    >
                        {loading ? (
                            <>
                                <Loader2
                                    size={16}
                                    className="mr-2 animate-spin"
                                />
                                Processing...
                            </>
                        ) : (
                            confirmText
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
