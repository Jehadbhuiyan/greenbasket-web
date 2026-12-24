"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    Clock3,
    Tag,
} from "lucide-react";

import {
    getProducts,
    getCategories,
    type Product,
    type Category,
} from "@/lib/api/product.api";

export default function SpecialOffers() {
    const [offers, setOffers] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Calculate Discount
    const getDiscount = (product: Product) => {
        if (
            !product.discountPrice ||
            product.discountPrice <= 0 ||
            product.discountPrice >= product.price
        ) {
            return 0;
        }

        return Math.round(
            ((product.price - product.discountPrice) / product.price) * 100
        );
    };

    // Fetch Highest Discount Products
    const fetchSpecialOffers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getProducts({
                page: 1,
                limit: 100,
            });

            const discountedProducts = response.data.products
                .filter(
                    (product) =>
                        product.status === "ACTIVE" &&
                        product.stock > 0 &&
                        product.discountPrice !== null &&
                        product.discountPrice !== undefined &&
                        product.discountPrice > 0 &&
                        product.discountPrice < product.price
                )
                .sort(
                    (a, b) => getDiscount(b) - getDiscount(a)
                )
                .slice(0, 4);

            setOffers(discountedProducts);
        } catch (err) {
            console.error("Special offers error:", err);
            setError("Unable to load special offers.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch Categories
    const fetchCategories = useCallback(async () => {
        try {
            const response = await getCategories();

            setCategories(
                response.data.categories.filter(
                    (category) => category.status === "ACTIVE"
                )
            );
        } catch (err) {
            console.error("Categories fetch error:", err);
        }
    }, []);

    useEffect(() => {
        fetchSpecialOffers();
        fetchCategories();
    }, [fetchSpecialOffers, fetchCategories]);

    // Get Category Name
    const getCategoryName = (categoryId: string) => {
        return (
            categories.find(
                (category) => category._id === categoryId
            )?.name || "Grocery"
        );
    };

    return (
        <section className="bg-background px-3 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
            <div className="mx-auto max-w-7xl">

                {/* Section Heading */}
                <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                            <Tag size={14} />
                            LIMITED TIME DEALS
                        </div>

                        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                            Special{" "}
                            <span className="text-green-600 dark:text-green-400">
                                Offers
                            </span>
                        </h2>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                            Grab your favorite groceries at amazing prices.
                            Save more on your everyday essentials.
                        </p>
                    </div>

                    <Link
                        href="/shop?discounted=true"
                        className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-green-700 transition hover:gap-3 dark:text-green-400"
                    >
                        View All Offers
                        <ArrowRight size={17} />
                    </Link>
                </div>

                {/* Loading State */}
                {loading ? (
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div
                                key={index}
                                className="overflow-hidden rounded-xl border border-border bg-card shadow-sm sm:rounded-2xl"
                            >
                                <div className="h-36 animate-pulse bg-muted sm:h-48 lg:h-52" />

                                <div className="space-y-3 p-3 sm:p-4">
                                    <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                                    <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                                    <div className="h-6 w-1/2 animate-pulse rounded bg-muted" />
                                    <div className="h-9 animate-pulse rounded-lg bg-muted" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-border bg-muted/40 px-5 py-12 text-center">
                        <p className="text-sm text-red-500">{error}</p>

                        <button
                            type="button"
                            onClick={fetchSpecialOffers}
                            className="mt-4 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                            Try Again
                        </button>
                    </div>
                ) : offers.length === 0 ? (
                    <div className="rounded-2xl border border-border bg-muted/40 px-5 py-12 text-center">
                        <Tag
                            size={30}
                            className="mx-auto text-green-600 dark:text-green-400"
                        />

                        <h3 className="mt-4 text-lg font-bold text-foreground">
                            No Special Offers Available
                        </h3>

                        <p className="mt-2 text-sm text-muted-foreground">
                            Check back later for exciting discounts.
                        </p>
                    </div>
                ) : (
                    /* Offers Grid */
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                        {offers.map((product, index) => {
                            const discount = getDiscount(product);
                            const offerPrice = product.discountPrice!;

                            return (
                                <div
                                    key={product._id}
                                    className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:rounded-2xl"
                                >
                                    {/* Product Image */}
                                    <Link
                                        href={`/shop/${product._id}`}
                                        className="relative block h-36 overflow-hidden bg-[#f1f6f1] dark:bg-[#202b24] sm:h-48 lg:h-52"
                                    >
                                        <Image
                                            src={product.image}
                                            alt={product.name}
                                            fill
                                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                                            className="object-cover transition duration-500 group-hover:scale-105"
                                        />

                                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#16834a] px-2 py-1 text-[10px] font-bold text-white shadow-sm sm:left-3 sm:top-3 sm:px-3 sm:text-xs">
                                            <Tag size={11} />
                                            {discount}% OFF
                                        </span>

                                        <span className="absolute right-2 top-2 rounded-full bg-white/95 px-2 py-1 text-[9px] font-semibold text-green-700 shadow-sm sm:right-3 sm:top-3 sm:px-2.5 sm:text-xs">
                                            {index === 0
                                                ? "Best Deal"
                                                : index === 1
                                                    ? "Hot Offer"
                                                    : "Special Price"}
                                        </span>
                                    </Link>

                                    {/* Product Information */}
                                    <div className="p-2.5 sm:p-4">
                                        <div className="mb-2 flex items-center justify-between gap-1">
                                            <span className="truncate rounded-full bg-green-50 px-2 py-1 text-[10px] font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400 sm:text-xs">
                                                {getCategoryName(
                                                    product.categoryId
                                                )}
                                            </span>

                                            <span className="hidden items-center gap-1 text-[11px] text-muted-foreground sm:flex">
                                                <Clock3 size={12} />
                                                Limited offer
                                            </span>
                                        </div>

                                        <Link href={`/shop`}>
                                            <h3 className="line-clamp-1 text-sm font-bold text-foreground transition group-hover:text-green-700 dark:group-hover:text-green-400 sm:text-base">
                                                {product.name}
                                            </h3>
                                        </Link>

                                        <p className="mt-1 truncate text-[11px] text-muted-foreground sm:text-xs">
                                            Sold by{" "}
                                            <span className="font-medium text-foreground/80">
                                                {product.store?.storeName ||
                                                    "GreenBasket Store"}
                                            </span>
                                        </p>

                                        {/* Price */}
                                        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                                            <span className="text-lg font-bold text-green-700 dark:text-green-400 sm:text-xl">
                                                ৳
                                                {offerPrice.toLocaleString(
                                                    "en-BD"
                                                )}
                                            </span>

                                            <span className="text-xs text-muted-foreground/70 line-through sm:text-sm">
                                                ৳
                                                {product.price.toLocaleString(
                                                    "en-BD"
                                                )}
                                            </span>
                                        </div>

                                        <p className="mt-0.5 text-[10px] text-muted-foreground sm:text-xs">
                                            Per {product.unit}
                                        </p>

                                        {/* Shop Button */}
                                        <Link
                                            href={`/shop`}
                                            className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-green-600 px-2 text-xs font-semibold text-white transition hover:bg-green-700 active:scale-95 sm:h-10 sm:rounded-xl sm:text-sm"
                                        >
                                            Shop Now
                                            <ArrowRight size={14} />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Bottom Offer Banner */}
                <div className="relative mt-8 overflow-hidden rounded-2xl bg-green-700 px-5 py-7 text-white sm:px-9 sm:py-9">
                    <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10" />
                    <div className="absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-white/10" />

                    <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-green-100">
                                More savings, more happiness
                            </p>

                            <h3 className="text-2xl font-bold sm:text-3xl">
                                Fresh Deals Are Waiting!
                            </h3>

                            <p className="mt-2 max-w-lg text-sm leading-6 text-green-100">
                                Explore our latest grocery deals and enjoy
                                more savings on your daily shopping.
                            </p>
                        </div>

                        <Link
                            href="/shop?discounted=true"
                            className="inline-flex h-11 w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-green-800 shadow-sm transition hover:bg-green-50 hover:shadow-md active:scale-95"
                        >
                            Explore Deals
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}