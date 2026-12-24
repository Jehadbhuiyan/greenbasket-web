"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Search,
    ShoppingCart,
    SlidersHorizontal,
    ArrowUpDown,
    X,
    ChevronLeft,
    ChevronRight,
    Loader2,
    RefreshCw,
    ShoppingBag,
    Tag,
} from "lucide-react";
import { toast } from "sonner";

import {
    getProducts,
    getCategories,
    type Product,
    type Category,
} from "@/lib/api/product.api";

import {
    getAvailableCoupons,
    type AvailableCoupon,
} from "@/lib/api/coupon.api";

import { addToCart } from "@/lib/api/cart.api";

const PRODUCTS_PER_PAGE = 12;
const API_LIMIT = 100;

type SortOption = "newest" | "price-low" | "price-high" | "name";

export default function ShopPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [coupons, setCoupons] = useState<AvailableCoupon[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [sortBy, setSortBy] = useState<SortOption>("newest");
    const [discountOnly, setDiscountOnly] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);

    const [addingProduct, setAddingProduct] = useState<string | null>(null);

    // Check whether product has a valid discount
    const hasDiscount = (product: Product) => {
        return (
            product.discountPrice != null &&
            product.discountPrice > 0 &&
            product.discountPrice < product.price
        );
    };

    // Discount Percentage
    const getDiscount = (product: Product) => {
        if (!hasDiscount(product)) return 0;

        return Math.round(
            ((product.price - product.discountPrice!) / product.price) * 100
        );
    };

    // Selling Price
    const getSellingPrice = (product: Product) => {
        return hasDiscount(product)
            ? product.discountPrice!
            : product.price;
    };

    // Fetch Products
    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            if (discountOnly) {
                const firstResponse = await getProducts({
                    page: 1,
                    limit: API_LIMIT,
                });

                const firstPageProducts = firstResponse.data.products;
                const apiTotalPages =
                    firstResponse.data.pagination.totalPages || 1;

                const allProducts = [...firstPageProducts];

                if (apiTotalPages > 1) {
                    const remainingPages = await Promise.all(
                        Array.from(
                            { length: apiTotalPages - 1 },
                            (_, index) =>
                                getProducts({
                                    page: index + 2,
                                    limit: API_LIMIT,
                                })
                        )
                    );

                    remainingPages.forEach((response) => {
                        allProducts.push(...response.data.products);
                    });
                }

                const discountedProducts = allProducts.filter(
                    (product) =>
                        product.status === "ACTIVE" &&
                        hasDiscount(product)
                );

                setProducts(discountedProducts);
                setTotalProducts(discountedProducts.length);
                setTotalPages(
                    Math.max(
                        1,
                        Math.ceil(
                            discountedProducts.length / PRODUCTS_PER_PAGE
                        )
                    )
                );
            } else {
                const response = await getProducts({
                    page: currentPage,
                    limit: PRODUCTS_PER_PAGE,
                });

                const activeProducts = response.data.products.filter(
                    (product) => product.status === "ACTIVE"
                );

                setProducts(activeProducts);
                setTotalPages(
                    response.data.pagination.totalPages || 1
                );
                setTotalProducts(response.data.pagination.total || 0);
            }
        } catch (err) {
            console.error("Products fetch error:", err);
            setError("Failed to load products. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [currentPage, discountOnly]);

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

    // Fetch Available Coupons
    const fetchCoupons = useCallback(async () => {
        try {
            const response = await getAvailableCoupons();
            setCoupons(response.data);
        } catch (err) {
            console.error("Coupons fetch error:", err);
            setCoupons([]);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    useEffect(() => {
        fetchCoupons();
    }, [fetchCoupons]);

    // Category Name
    const getCategoryName = (categoryId: string) => {
        return (
            categories.find((category) => category._id === categoryId)?.name ||
            "Grocery"
        );
    };

    // Get Coupons Applicable to a Product
    const getProductCoupons = (product: Product) => {
        const now = new Date();

        return coupons.filter((coupon) => {
            if (coupon.storeId !== product.storeId) {
                return false;
            }

            if (new Date(coupon.expiryDate) < now) {
                return false;
            }

            if (coupon.scope === "ALL_PRODUCTS") {
                return true;
            }

            if (coupon.scope === "SELECTED_PRODUCTS") {
                return coupon.productIds?.includes(product._id) ?? false;
            }

            return false;
        });
    };

    // Coupon Discount Label
    const getCouponDiscountLabel = (coupon: AvailableCoupon) => {
        return coupon.discountType === "PERCENTAGE"
            ? `${coupon.discountValue}% OFF`
            : `৳${coupon.discountValue} OFF`;
    };

    // Filter and Sort Products
    const filteredProducts = useMemo(() => {
        let result = [...products];

        if (discountOnly) {
            result = result.filter(hasDiscount);

            result.sort(
                (a, b) => getDiscount(b) - getDiscount(a)
            );
        }

        if (selectedCategory !== "all") {
            result = result.filter(
                (product) => product.categoryId === selectedCategory
            );
        }

        if (search.trim()) {
            const searchTerm = search.toLowerCase().trim();

            result = result.filter(
                (product) =>
                    product.name.toLowerCase().includes(searchTerm) ||
                    product.description.toLowerCase().includes(searchTerm)
            );
        }

        if (!discountOnly) {
            switch (sortBy) {
                case "price-low":
                    result.sort(
                        (a, b) => getSellingPrice(a) - getSellingPrice(b)
                    );
                    break;

                case "price-high":
                    result.sort(
                        (a, b) => getSellingPrice(b) - getSellingPrice(a)
                    );
                    break;

                case "name":
                    result.sort((a, b) =>
                        a.name.localeCompare(b.name)
                    );
                    break;

                default:
                    break;
            }
        }

        return result;
    }, [products, selectedCategory, search, sortBy, discountOnly]);

    // Display Pagination
    const displayTotalPages = discountOnly
        ? Math.max(
            1,
            Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)
        )
        : totalPages;

    const displayedProducts = discountOnly
        ? filteredProducts.slice(
            (currentPage - 1) * PRODUCTS_PER_PAGE,
            currentPage * PRODUCTS_PER_PAGE
        )
        : filteredProducts;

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

    // Reset Filters
    const resetFilters = () => {
        setSearch("");
        setSelectedCategory("all");
        setSortBy("newest");
        setDiscountOnly(false);
        setCurrentPage(1);
    };

    const hasActiveFilters =
        search.trim() !== "" ||
        selectedCategory !== "all" ||
        sortBy !== "newest" ||
        discountOnly;

    return (
        <main className="min-h-screen bg-background">
            <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

                {/* Page Heading */}
                <div className="mb-7 flex flex-col gap-3 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <span className="mb-2 inline-block text-xs font-bold uppercase tracking-[2px] text-[#16834a] dark:text-green-400">
                            GreenBasket Marketplace
                        </span>

                        <h1 className="text-2xl font-extrabold tracking-tight text-[#183b28] dark:text-foreground sm:text-3xl lg:text-4xl">
                            Explore Our Products
                        </h1>

                        <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
                            Discover fresh groceries and everyday essentials
                            from trusted stores.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <ShoppingBag size={18} className="text-[#16834a] dark:text-green-400" />
                        <span>
                            <strong className="text-foreground">
                                {discountOnly
                                    ? filteredProducts.length
                                    : totalProducts}
                            </strong>{" "}
                            {discountOnly
                                ? "Discount Products"
                                : "Products Available"}
                        </span>
                    </div>
                </div>

                {/* Search and Filter */}
                <section className="mb-7 rounded-2xl border border-border bg-card p-3 shadow-sm sm:mb-9 sm:p-4">
                    <div className="flex flex-col gap-3 lg:flex-row">

                        {/* Search */}
                        <div className="relative flex-1">
                            <Search
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                            />

                            <input
                                type="text"
                                placeholder="Search fresh products..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="h-12 w-full rounded-xl border border-border bg-background pl-11 pr-10 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-[#16834a] focus:ring-2 focus:ring-green-100 dark:focus:ring-green-500/10"
                            />

                            {search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setCurrentPage(1);
                                    }}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                                    aria-label="Clear search"
                                >
                                    <X size={17} />
                                </button>
                            )}
                        </div>

                        {/* Category Filter and Sorting */}
                        <div className="flex gap-2">
                            <div className="relative flex-1 lg:w-52 lg:flex-none">
                                <SlidersHorizontal
                                    size={16}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#16834a] dark:text-green-400"
                                />

                                <select
                                    value={selectedCategory}
                                    onChange={(e) => {
                                        setSelectedCategory(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="h-12 w-full appearance-none rounded-xl border border-border bg-background pl-9 pr-8 text-sm font-medium text-foreground outline-none transition focus:border-[#16834a]"
                                >
                                    <option value="all">All Categories</option>

                                    {categories.map((category) => (
                                        <option
                                            key={category._id}
                                            value={category._id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Sorting */}
                            <div className="relative flex-1 lg:w-48 lg:flex-none">
                                <ArrowUpDown
                                    size={16}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#16834a] dark:text-green-400"
                                />

                                <select
                                    value={sortBy}
                                    onChange={(e) => {
                                        setSortBy(e.target.value as SortOption);
                                        setCurrentPage(1);
                                    }}
                                    className="h-12 w-full appearance-none rounded-xl border border-border bg-background pl-9 pr-8 text-sm font-medium text-foreground outline-none transition focus:border-[#16834a]"
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="price-low">
                                        Price: Low to High
                                    </option>
                                    <option value="price-high">
                                        Price: High to Low
                                    </option>
                                    <option value="name">Name: A to Z</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Discount Filter */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                        <button
                            type="button"
                            onClick={() => {
                                setDiscountOnly(false);
                                setCurrentPage(1);
                            }}
                            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${!discountOnly
                                ? "bg-[#16834a] text-white"
                                : "border border-border bg-background text-muted-foreground hover:border-[#16834a] hover:text-[#16834a] dark:hover:text-green-400"
                                }`}
                        >
                            All Products
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setDiscountOnly(true);
                                setCurrentPage(1);
                            }}
                            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${discountOnly
                                ? "bg-[#16834a] text-white"
                                : "border border-border bg-background text-muted-foreground hover:border-[#16834a] hover:text-[#16834a] dark:hover:text-green-400"
                                }`}
                        >
                            <Tag size={15} />
                            Discount Only
                        </button>
                    </div>

                    {/* Filter Bottom */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                        <p className="text-xs text-muted-foreground">
                            Showing{" "}
                            <span className="font-bold text-foreground">
                                {displayedProducts.length}
                            </span>{" "}
                            products on this page
                        </p>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="flex items-center gap-1 text-xs font-semibold text-[#16834a] transition hover:text-[#105f35] dark:text-green-400 dark:hover:text-green-300"
                            >
                                <RefreshCw size={13} />
                                Clear Filters
                            </button>
                        )}
                    </div>
                </section>

                {/* Loading State */}
                {loading ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:gap-6">
                        {Array.from({ length: 8 }).map((_, index) => (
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
                    <div className="rounded-2xl border border-red-200 bg-card px-5 py-16 text-center dark:border-red-500/20">
                        <p className="text-sm font-medium text-red-500">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={fetchProducts}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#16834a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#126c3c]"
                        >
                            <RefreshCw size={15} />
                            Try Again
                        </button>
                    </div>
                ) : displayedProducts.length === 0 ? (
                    /* Empty State */
                    <div className="rounded-2xl border border-border bg-card px-5 py-16 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e9f7ef] text-[#16834a] dark:bg-green-500/10 dark:text-green-400">
                            {discountOnly ? (
                                <Tag size={28} />
                            ) : (
                                <ShoppingBag size={28} />
                            )}
                        </div>

                        <h3 className="mt-5 text-lg font-bold text-foreground">
                            {discountOnly
                                ? "No Discount Products Found"
                                : "No Products Found"}
                        </h3>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {discountOnly
                                ? "There are currently no products available with discounts."
                                : "We couldn't find any products matching your search."}
                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-5 rounded-xl bg-[#16834a] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#126c3c]"
                        >
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Product Grid */}
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:gap-6">
                            {displayedProducts.map((product) => {
                                const sellingPrice = getSellingPrice(product);
                                const discount = getDiscount(product);
                                const outOfStock = product.stock <= 0;
                                const isAdding = addingProduct === product._id;

                                const productCoupons =
                                    getProductCoupons(product);

                                return (
                                    <article
                                        key={product._id}
                                        className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/5 sm:rounded-3xl"
                                    >
                                        {/* Product Image */}
                                        <div className="relative aspect-square overflow-hidden bg-[#f1f6f1] dark:bg-[#202b24]">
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

                                            {discount > 0 && (
                                                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#16834a] px-2 py-1 text-[10px] font-bold text-white shadow-sm sm:left-3 sm:top-3 sm:px-3 sm:text-xs">
                                                    <Tag size={11} />
                                                    {discount}% OFF
                                                </span>
                                            )}

                                            <span
                                                className={`absolute bottom-2 right-2 rounded-full px-2 py-1 text-[9px] font-bold shadow-sm sm:bottom-3 sm:right-3 sm:px-3 sm:text-xs ${outOfStock
                                                    ? "bg-red-500 text-white"
                                                    : "bg-[#16834a] text-white"
                                                    }`}
                                            >
                                                {outOfStock
                                                    ? "Out of Stock"
                                                    : "In Stock"}
                                            </span>
                                        </div>

                                        {/* Product Details */}
                                        <div className="p-3 sm:p-4">
                                            <div className="mb-2 flex items-center justify-between gap-2">
                                                <span className="truncate text-[10px] font-semibold text-[#16834a] dark:text-green-400 sm:text-xs">
                                                    {getCategoryName(
                                                        product.categoryId
                                                    )}
                                                </span>

                                                <span className="shrink-0 text-[10px] text-muted-foreground sm:text-xs">
                                                    {product.unit}
                                                </span>
                                            </div>

                                            <Link href={`/shop/${product._id}`}>
                                                <h3 className="line-clamp-1 text-sm font-bold text-foreground transition hover:text-[#16834a] dark:hover:text-green-400 sm:text-base">
                                                    {product.name}
                                                </h3>
                                            </Link>

                                            <p className="mt-1 truncate text-[10px] text-muted-foreground sm:text-xs">
                                                Sold by{" "}
                                                {product.store?.storeName ||
                                                    "GreenBasket Store"}
                                            </p>

                                            <p className="mt-1 line-clamp-1 text-[10px] text-muted-foreground sm:text-xs">
                                                {product.description}
                                            </p>

                                            {/* Price */}
                                            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                                                <span className="text-base font-extrabold text-[#183b28] dark:text-foreground sm:text-lg">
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
                                                disabled={outOfStock || isAdding}
                                                onClick={() =>
                                                    handleAddToCart(product)
                                                }
                                                className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#e9f7ef] px-2 py-2.5 text-xs font-bold text-[#16834a] transition duration-300 hover:bg-[#16834a] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-green-500/10 dark:text-green-400 dark:hover:bg-[#16834a] dark:hover:text-white sm:h-11 sm:py-3 sm:text-sm"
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
                                                        <ShoppingCart size={15} />
                                                        {outOfStock
                                                            ? "Out of Stock"
                                                            : "Add to Cart"}
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        {/* Pagination */}
                        {displayTotalPages > 1 && (
                            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        setCurrentPage((prev) => prev - 1)
                                    }
                                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition hover:border-[#16834a] hover:text-[#16834a] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-green-400"
                                    aria-label="Previous page"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                {Array.from(
                                    { length: displayTotalPages },
                                    (_, index) => index + 1
                                ).map((page) => (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() => setCurrentPage(page)}
                                        className={`h-10 min-w-10 rounded-xl px-3 text-sm font-bold transition ${currentPage === page
                                            ? "bg-[#16834a] text-white shadow-md shadow-green-900/10"
                                            : "border border-border bg-card text-muted-foreground hover:border-[#16834a] hover:text-[#16834a] dark:hover:text-green-400"
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    disabled={
                                        currentPage === displayTotalPages
                                    }
                                    onClick={() =>
                                        setCurrentPage((prev) => prev + 1)
                                    }
                                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition hover:border-[#16834a] hover:text-[#16834a] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-green-400"
                                    aria-label="Next page"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}