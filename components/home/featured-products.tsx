
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    ShoppingCart,
    Tag,
    Loader2,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";

import {
    getProducts,
    getCategories,
    type Product,
    type Category,
} from "@/lib/api/product.api";

import { addToCart } from "@/lib/api/cart.api";

export default function FeaturedProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [addingProduct, setAddingProduct] = useState<string | null>(null);

    // Store previous product IDs
    const previousProductIds = useRef<string[]>([]);

    // Fetch Featured Products
    const fetchFeaturedProducts = useCallback(async () => {
        try {
            setError("");

            const response = await getProducts({
                page: 1,
                limit: 100,
            });

            const activeProducts = response.data.products.filter(
                (product) =>
                    product.status === "ACTIVE" && product.stock > 0
            );

            // Fisher-Yates Random Shuffle
            const shuffledProducts = [...activeProducts];

            for (let i = shuffledProducts.length - 1; i > 0; i--) {
                const randomIndex = Math.floor(Math.random() * (i + 1));

                [shuffledProducts[i], shuffledProducts[randomIndex]] = [
                    shuffledProducts[randomIndex],
                    shuffledProducts[i],
                ];
            }

            // Select 4 random products
            let selectedProducts = shuffledProducts.slice(0, 4);

            // Avoid showing the same 4 products again
            const currentIds = selectedProducts
                .map((product) => product._id)
                .sort();

            const previousIds = [...previousProductIds.current].sort();

            const sameProducts =
                currentIds.length === previousIds.length &&
                currentIds.every((id, index) => id === previousIds[index]);

            if (sameProducts && shuffledProducts.length > 4) {
                selectedProducts = shuffledProducts.slice(1, 5);
            }

            // Save current product IDs
            previousProductIds.current = selectedProducts.map(
                (product) => product._id
            );

            setProducts(selectedProducts);
        } catch (err) {
            console.error("Featured products error:", err);
            setError("Unable to load featured products.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch Categories
    const fetchProductCategories = useCallback(async () => {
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

    // Initial Fetch + 30 Seconds Auto Refresh
    useEffect(() => {
        fetchFeaturedProducts();
        fetchProductCategories();

        const interval = setInterval(() => {
            fetchFeaturedProducts();
            fetchProductCategories();
        }, 30_000);

        return () => clearInterval(interval);
    }, [fetchFeaturedProducts, fetchProductCategories]);

    // Category Name
    const getCategoryName = (categoryId: string) => {
        return (
            categories.find((category) => category._id === categoryId)?.name ||
            "Grocery"
        );
    };

    // Selling Price
    const getSellingPrice = (product: Product) => {
        if (
            product.discountPrice &&
            product.discountPrice > 0 &&
            product.discountPrice < product.price
        ) {
            return product.discountPrice;
        }

        return product.price;
    };

    // Discount Percentage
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

    // Add to Cart
    const handleAddToCart = async (product: Product) => {
        if (!product._id) return;

        if (product.stock <= 0) {
            toast.error("This product is out of stock.");
            return;
        }

        try {
            setAddingProduct(product._id);

            await addToCart({
                productId: product._id,
                quantity: 1,
            });

            toast.success(`${product.name} added to cart!`);
        } catch (err) {
            console.error("Add to cart error:", err);
            toast.error("Failed to add product to cart.");
        } finally {
            setAddingProduct(null);
        }
    };

    return (
        <section className="bg-background px-4 py-14 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
            <div className="mx-auto max-w-[1440px]">

                {/* Section Header */}
                <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
                    <div>
                        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#16834a]">
                            <span className="h-0.5 w-7 bg-[#16834a]" />
                            HANDPICKED FOR YOU
                        </div>

                        <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                            Featured Products
                        </h2>

                        <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
                            Discover fresh and quality groceries picked especially for you.
                        </p>
                    </div>

                    <Link
                        href="/shop"
                        className="group mb-1 inline-flex shrink-0 items-center gap-2 text-xs font-bold text-[#16834a] transition hover:text-[#105d34] sm:text-sm"
                    >
                        View All
                        <ArrowRight
                            size={17}
                            className="transition-transform group-hover:translate-x-1"
                        />
                    </Link>
                </div>

                {/* Loading Skeleton */}
                {loading ? (
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div
                                key={index}
                                className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm sm:rounded-3xl"
                            >
                                <div className="aspect-square animate-pulse bg-muted" />

                                <div className="space-y-3 p-3 sm:p-4">
                                    <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                                    <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                                    <div className="h-3 w-full animate-pulse rounded bg-muted" />
                                    <div className="h-6 w-1/2 animate-pulse rounded bg-muted" />
                                    <div className="h-10 animate-pulse rounded-xl bg-muted" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    /* Error State */
                    <div className="rounded-2xl border border-border bg-card px-5 py-12 text-center">
                        <p className="text-sm text-red-500">{error}</p>

                        <button
                            type="button"
                            onClick={fetchFeaturedProducts}
                            className="mt-4 rounded-xl bg-[#16834a] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#105d34]"
                        >
                            Try Again
                        </button>
                    </div>
                ) : products.length === 0 ? (
                    /* Empty State */
                    <div className="rounded-2xl border border-border bg-card px-5 py-12 text-center">
                        <ShoppingCart
                            size={32}
                            className="mx-auto text-[#16834a]"
                        />

                        <h3 className="mt-4 text-lg font-bold text-foreground">
                            No Featured Products Yet
                        </h3>

                        <p className="mt-2 text-sm text-muted-foreground">
                            Fresh products will appear here soon.
                        </p>
                    </div>
                ) : (
                    /* Animated Product Grid */
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={products.map((product) => product._id).join("-")}
                            initial={{
                                opacity: 0,
                                y: 20,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            exit={{
                                opacity: 0,
                                y: -15,
                            }}
                            transition={{
                                duration: 0.6,
                                ease: "easeInOut",
                            }}
                            className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
                        >
                            {products.map((product) => {
                                const sellingPrice = getSellingPrice(product);
                                const discount = getDiscount(product);
                                const isAdding =
                                    addingProduct === product._id;
                                const outOfStock = product.stock <= 0;

                                return (
                                    <div
                                        key={product._id}
                                        className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/5 sm:rounded-3xl"
                                    >
                                        {/* Product Image */}
                                        <div className="relative aspect-square overflow-hidden bg-muted">
                                            <Link
                                                href={`/shop/${product._id}`}
                                                className="block h-full w-full"
                                            >
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                />
                                            </Link>

                                            {/* Discount Badge */}
                                            {discount > 0 && (
                                                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#16834a] px-2 py-1 text-[10px] font-bold text-white shadow-sm sm:left-3 sm:top-3 sm:px-3 sm:text-xs">
                                                    <Tag size={11} />
                                                    {discount}% OFF
                                                </span>
                                            )}

                                            {/* Stock */}
                                            <span
                                                className={`absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold shadow-sm sm:bottom-3 sm:right-3 sm:px-3 sm:text-xs ${outOfStock
                                                        ? "bg-red-500 text-white dark:bg-red-500"
                                                        : "bg-[#16834a] text-white dark:bg-[#16834a]"
                                                    }`}
                                            >
                                                {outOfStock
                                                    ? "Out of Stock"
                                                    : "In Stock"}
                                            </span>
                                        </div>

                                        {/* Product Details */}
                                        <div className="p-3 sm:p-4">
                                            <div className="mb-2 flex items-center justify-between gap-1">
                                                <span className="truncate text-[10px] font-semibold text-[#16834a] sm:text-xs">
                                                    {getCategoryName(
                                                        product.categoryId
                                                    )}
                                                </span>

                                                <span className="shrink-0 text-[10px] font-medium text-muted-foreground sm:text-xs">
                                                    {product.unit}
                                                </span>
                                            </div>

                                            <Link href={`/shop/${product._id}`}>
                                                <h3 className="line-clamp-1 text-sm font-bold text-foreground transition hover:text-[#16834a] sm:text-base">
                                                    {product.name}
                                                </h3>
                                            </Link>

                                            <p className="mt-1 truncate text-[10px] text-muted-foreground sm:text-xs">
                                                Sold by{" "}
                                                {product.store?.storeName ||
                                                    "GreenBasket Store"}
                                            </p>

                                            {/* Price */}
                                            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                                                <span className="text-base font-extrabold text-foreground sm:text-lg">
                                                    ৳
                                                    {sellingPrice.toLocaleString(
                                                        "en-BD"
                                                    )}
                                                </span>

                                                {discount > 0 && (
                                                    <span className="text-[11px] text-muted-foreground line-through sm:text-xs">
                                                        ৳
                                                        {product.price.toLocaleString(
                                                            "en-BD"
                                                        )}
                                                    </span>
                                                )}

                                                <span className="text-[10px] text-muted-foreground">
                                                    / {product.unit}
                                                </span>
                                            </div>

                                            {/* Add to Cart */}
                                            <button
                                                type="button"
                                                disabled={
                                                    outOfStock || isAdding
                                                }
                                                onClick={() =>
                                                    handleAddToCart(product)
                                                }
                                                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#e9f7ef] px-2 py-2.5 text-xs font-bold text-[#16834a] transition duration-300 hover:bg-[#16834a] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:py-3 sm:text-sm dark:bg-[#153b27] dark:text-[#b5f2c5] dark:hover:bg-[#16834a] dark:hover:text-white"
                                            >
                                                {isAdding ? (
                                                    <>
                                                        <Loader2
                                                            size={15}
                                                            className="animate-spin"
                                                        />
                                                        Adding...
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShoppingCart
                                                            size={15}
                                                        />
                                                        {outOfStock
                                                            ? "Out of Stock"
                                                            : "Add to Cart"}
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </motion.div>
                    </AnimatePresence>
                )}
            </div>
        </section>
    );
}
