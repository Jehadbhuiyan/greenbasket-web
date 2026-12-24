"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Loader2, AlertCircle } from "lucide-react";

import {
    getCategories,
    type Category,
} from "@/lib/api/category.api";

export default function PopularCategories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchCategories = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getCategories();

                if (isMounted) {
                    const activeCategories =
                        response.data.categories.filter(
                            (category) => category.status === "ACTIVE",
                        );

                    setCategories(activeCategories);
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load categories.",
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchCategories();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <section className="bg-background px-3 py-14 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
            <div className="mx-auto max-w-7xl">
                {/* Section Heading */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
                    <div>
                        <span className="inline-flex items-center rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                            EXPLORE CATEGORIES
                        </span>

                        <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                            Shop by{" "}
                            <span className="text-green-600 dark:text-green-400">
                                Category
                            </span>
                        </h2>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                            Find everything you need with our carefully
                            organized grocery categories.
                        </p>
                    </div>

                    <Link
                        href="/shop"
                        className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-green-700 transition hover:gap-3 dark:text-green-400"
                    >
                        Explore All
                        <ArrowUpRight size={17} />
                    </Link>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex min-h-48 items-center justify-center">
                        <div className="flex items-center gap-3 text-green-600 dark:text-green-400">
                            <Loader2 className="animate-spin" size={24} />
                            <span className="text-sm font-medium">
                                Loading categories...
                            </span>
                        </div>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 text-center dark:border-red-500/20 dark:bg-red-500/5">
                        <AlertCircle className="text-red-500" size={30} />

                        <p className="text-sm font-medium text-red-600 dark:text-red-400">
                            {error}
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && categories.length === 0 && (
                    <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-border bg-card px-4 text-center">
                        <div>
                            <h3 className="text-lg font-semibold text-foreground">
                                No Categories Available
                            </h3>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Categories added by the admin will appear here.
                            </p>
                        </div>
                    </div>
                )}

                {/* Categories Grid */}
                {!loading && !error && categories.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
                        {categories.map((category) => (
                            <Link
                                key={category._id}
                                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                                className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-lg dark:hover:border-green-500/30"
                            >
                                {/* Category Image */}
                                <div className="relative h-32 overflow-hidden bg-muted sm:h-36 lg:h-32">
                                    {category.image ? (
                                        <Image
                                            src={category.image}
                                            alt={category.name}
                                            fill
                                            unoptimized
                                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                                            className="object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center bg-green-50 px-2 text-center text-sm font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                            {category.name}
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-black/10 transition group-hover:bg-black/20" />

                                    <div className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-green-700 opacity-0 shadow-sm transition duration-300 group-hover:opacity-100">
                                        <ArrowUpRight size={15} />
                                    </div>
                                </div>

                                {/* Category Info */}
                                <div className="p-3 sm:p-4">
                                    <h3 className="line-clamp-1 text-sm font-bold text-foreground transition group-hover:text-green-700 dark:group-hover:text-green-400 sm:text-base">
                                        {category.name}
                                    </h3>

                                    <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground sm:text-xs">
                                        {category.description || "Explore Products"}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}