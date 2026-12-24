
"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
    ArrowLeft,
    Minus,
    Plus,
    ShoppingCart,
    Store,
    Package,
    Truck,
    ShieldCheck,
    Loader2,
    RefreshCw,
    Tag,
    Leaf,
    Copy,
    Check,
    TicketPercent,
} from "lucide-react";

import { toast } from "sonner";

import {
    getProductById,
    getCategories,
    getProducts,
    type Product,
    type Category,
} from "@/lib/api/product.api";

import {
    getAvailableCoupons,
    type AvailableCoupon,
} from "@/lib/api/coupon.api";

import { addToCart } from "@/lib/api/cart.api";
import { getCurrentSession } from "@/lib/api/auth.api";

export default function ProductDetailsPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    const productId = params.id;

    const autoAddHandled = useRef(false);

    const [product, setProduct] = useState<Product | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [coupons, setCoupons] = useState<AvailableCoupon[]>([]);
    const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);

    const [quantity, setQuantity] = useState(1);

    const [loading, setLoading] = useState(true);
    const [addingToCart, setAddingToCart] = useState(false);
    const [error, setError] = useState("");

    // =========================================
    // Fetch Related Products
    // =========================================

    // =========================================
    // Fetch Related Products
    // =========================================

    const fetchRelatedProducts = async (currentProduct: Product) => {
        try {
            const response = await getProducts({
                page: 1,
                limit: 100,
                category: currentProduct.categoryId,
            });

            const related = (response.data.products || [])
                .filter(
                    (item) =>
                        item._id !== currentProduct._id &&
                        item.categoryId === currentProduct.categoryId &&
                        item.status === "ACTIVE",
                )
                .slice(0, 4);

            setRelatedProducts(related);
        } catch (err) {
            console.error("Failed to load related products:", err);
            setRelatedProducts([]);
        }
    };
    // =========================================
    // Fetch Product Details
    // =========================================

    const fetchProduct = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            setProduct(null);
            setRelatedProducts([]);
            setQuantity(1);

            // Reset auto add guard when product changes
            autoAddHandled.current = false;

            const response = await getProductById(productId);

            if (!response.success || !response.data?.product) {
                throw new Error("Product not found.");
            }

            const currentProduct = response.data.product;

            setProduct(currentProduct);

            await fetchRelatedProducts(currentProduct);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Failed to load product.";

            setError(message);
        } finally {
            setLoading(false);
        }
    }, [productId]);

    // =========================================
    // Initial Data Fetch
    // =========================================

    useEffect(() => {
        fetchProduct();

        getCategories()
            .then((response) => {
                setCategories(response.data.categories || []);
            })
            .catch((err) => {
                console.error("Failed to load categories:", err);
            });

        getAvailableCoupons()
            .then((response) => {
                setCoupons(response.data || []);
            })
            .catch((err) => {
                console.error("Failed to load coupons:", err);
                setCoupons([]);
            });
    }, [fetchProduct]);

    // =========================================
    // Auto Add To Cart After Login
    // =========================================

    useEffect(() => {
        if (loading || !product || autoAddHandled.current) {
            return;
        }

        const handlePendingAddToCart = async () => {
            const searchParams = new URLSearchParams(
                window.location.search,
            );

            const shouldAddToCart =
                searchParams.get("addToCart") === "true";

            if (!shouldAddToCart) return;

            autoAddHandled.current = true;

            const requestedQuantity = Number(
                searchParams.get("quantity") || 1,
            );

            const validQuantity =
                Number.isInteger(requestedQuantity) &&
                    requestedQuantity > 0
                    ? Math.min(requestedQuantity, product.stock)
                    : 1;

            // Remove temporary query parameters
            const cleanUrl = `/shop/${product._id}`;

            try {
                if (product.stock <= 0) {
                    toast.error("This product is out of stock.");
                    router.replace(cleanUrl);
                    return;
                }

                // Verify login session
                const session = await getCurrentSession();

                if (!session?.user) {
                    const redirectUrl =
                        `/shop/${product._id}?addToCart=true&quantity=${validQuantity}`;

                    router.replace(
                        `/login?redirect=${encodeURIComponent(redirectUrl)}`,
                    );

                    return;
                }

                setQuantity(validQuantity);
                setAddingToCart(true);

                await addToCart({
                    productId: product._id,
                    quantity: validQuantity,
                });

                toast.success(
                    `${product.name} added to cart successfully!`,
                );

                // Remove query to prevent duplicate cart insertion
                router.replace(cleanUrl);
                router.refresh();
            } catch (err) {
                console.error("Auto add to cart error:", err);

                toast.error(
                    err instanceof Error
                        ? err.message
                        : "Failed to add product to cart.",
                );

                // Remove pending action after failure
                router.replace(cleanUrl);
            } finally {
                setAddingToCart(false);
            }
        };

        handlePendingAddToCart();
    }, [loading, product, router]);

    // =========================================
    // Applicable Coupons
    // =========================================

    const productCoupons = product
        ? coupons.filter((coupon) => {
            if (coupon.storeId !== product.storeId) {
                return false;
            }

            if (new Date(coupon.expiryDate) < new Date()) {
                return false;
            }

            if (coupon.scope === "ALL_PRODUCTS") {
                return true;
            }

            if (coupon.scope === "SELECTED_PRODUCTS") {
                return coupon.productIds?.includes(product._id) ?? false;
            }

            return false;
        })
        : [];

    // =========================================
    // Coupon Discount Label
    // =========================================

    const getCouponDiscountLabel = (coupon: AvailableCoupon) => {
        return coupon.discountType === "PERCENTAGE"
            ? `${coupon.discountValue}% OFF`
            : `৳${coupon.discountValue.toLocaleString("en-BD")} OFF`;
    };

    // =========================================
    // Copy Coupon Code
    // =========================================

    const handleCopyCoupon = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);

            setCopiedCoupon(code);
            toast.success("Coupon code copied!");

            window.setTimeout(() => {
                setCopiedCoupon((current) =>
                    current === code ? null : current,
                );
            }, 2000);
        } catch {
            toast.error("Failed to copy coupon code.");
        }
    };

    // =========================================
    // Product Discount
    // =========================================

    const hasDiscount =
        product?.discountPrice !== undefined &&
        product?.discountPrice !== null &&
        product.discountPrice > 0 &&
        product.discountPrice < product.price;

    const sellingPrice = hasDiscount
        ? product!.discountPrice!
        : product?.price ?? 0;

    const discountPercentage =
        product && hasDiscount
            ? Math.round(
                ((product.price - sellingPrice) / product.price) * 100,
            )
            : 0;

    // =========================================
    // Category Name
    // =========================================

    const categoryName =
        categories.find(
            (category) => category._id === product?.categoryId,
        )?.name || "Grocery";

    // =========================================
    // Stock
    // =========================================

    const outOfStock = !product || product.stock <= 0;

    // =========================================
    // Quantity Handler
    // =========================================

    const handleQuantityChange = (type: "increase" | "decrease") => {
        if (!product) return;

        setQuantity((current) => {
            if (type === "increase") {
                return Math.min(current + 1, product.stock);
            }

            return Math.max(1, current - 1);
        });
    };

    // =========================================
    // Add To Cart
    // =========================================

    const handleAddToCart = async () => {
        if (!product || outOfStock || addingToCart) return;

        try {
            // Check current login session first
            const session = await getCurrentSession();

            // If not logged in, redirect to login
            if (!session?.user) {
                const redirectUrl =
                    `/shop/${product._id}?addToCart=true&quantity=${quantity}`;

                router.push(
                    `/login?redirect=${encodeURIComponent(redirectUrl)}`,
                );

                return;
            }

            // Logged in: add product to cart
            setAddingToCart(true);

            await addToCart({
                productId: product._id,
                quantity,
            });

            toast.success("Product added to cart!");
        } catch (err) {
            console.error("Add to cart error:", err);

            toast.error(
                err instanceof Error
                    ? err.message
                    : "Failed to add product to cart.",
            );
        } finally {
            setAddingToCart(false);
        }
    };

    // =========================================
    // Loading State
    // =========================================

    if (loading) {
        return (
            <main className="flex min-h-[70vh] items-center justify-center bg-background px-4">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-10 w-10 animate-spin text-green-600 dark:text-green-400" />

                    <p className="text-sm font-medium text-muted-foreground">
                        Loading product details...
                    </p>
                </div>
            </main>
        );
    }

    // =========================================
    // Error State
    // =========================================

    if (error || !product) {
        return (
            <main className="flex min-h-[70vh] items-center justify-center bg-background px-4">
                <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
                    <Package className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />

                    <h2 className="text-xl font-bold text-foreground">
                        Product Not Found
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {error || "This product may no longer be available."}
                    </p>

                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                        <button
                            onClick={fetchProduct}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Try Again
                        </button>

                        <Link
                            href="/shop"
                            className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
                        >
                            Back to Shop
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    // =========================================
    // Main UI
    // =========================================

    return (
        <main className="min-h-screen bg-background">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

                {/* Breadcrumb */}
                <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-1 transition hover:text-green-600 dark:hover:text-green-400"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Shop
                    </Link>

                    <span>/</span>
                    <span>{categoryName}</span>
                    <span>/</span>

                    <span className="max-w-[180px] truncate font-medium text-foreground">
                        {product.name}
                    </span>
                </div>

                {/* Product Details */}
                <div className="grid gap-8 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6 lg:grid-cols-2 lg:gap-12 lg:p-10">

                    {/* Product Image */}
                    <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-2xl bg-[#f3f8f2] p-5 dark:bg-[#202b24] sm:min-h-[420px]">
                        {hasDiscount && (
                            <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                                <Tag className="h-3.5 w-3.5" />
                                {discountPercentage}% OFF
                            </span>
                        )}

                        <img
                            src={product.image}
                            alt={product.name}
                            className="h-full max-h-[400px] w-full object-contain transition duration-500 hover:scale-105"
                        />
                    </div>

                    {/* Product Information */}
                    <div className="flex flex-col">

                        {/* Category & Unit */}
                        <div className="mb-4 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                {categoryName}
                            </span>

                            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                                {product.unit}
                            </span>
                        </div>

                        {/* Product Name */}
                        <h1 className="text-2xl font-bold leading-tight text-foreground sm:text-3xl lg:text-4xl">
                            {product.name}
                        </h1>

                        {/* Store Information */}
                        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border bg-muted/50 p-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                                <Store className="h-5 w-5" />
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Sold by
                                </p>

                                <p className="text-sm font-bold text-foreground">
                                    {product.store?.storeName || "GreenBasket Store"}
                                </p>
                            </div>
                        </div>

                        {/* Price */}
                        <div className="mt-7 border-b border-border pb-6">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="text-3xl font-extrabold text-green-700 dark:text-green-400 sm:text-4xl">
                                    ৳{sellingPrice.toLocaleString("en-BD")}
                                </span>

                                {hasDiscount && (
                                    <>
                                        <span className="text-lg text-muted-foreground/60 line-through">
                                            ৳{product.price.toLocaleString("en-BD")}
                                        </span>

                                        <span className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600 dark:bg-red-500/10 dark:text-red-400">
                                            Save {discountPercentage}%
                                        </span>
                                    </>
                                )}
                            </div>

                            <p className="mt-2 text-xs text-muted-foreground">
                                Price per {product.unit}
                            </p>
                        </div>

                        {/* Available Coupons */}
                        {productCoupons.length > 0 && (
                            <div className="mt-6">
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                                        <TicketPercent className="h-5 w-5 text-green-600 dark:text-green-400" />
                                        Available Coupons
                                    </h3>

                                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                        {productCoupons.length} Available
                                    </span>
                                </div>

                                <div className="space-y-3">
                                    {productCoupons.map((coupon) => (
                                        <div
                                            key={coupon._id}
                                            className="relative overflow-hidden rounded-2xl border border-dashed border-green-300 bg-green-50/70 p-3 dark:border-green-500/30 dark:bg-green-500/5 sm:p-4"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                                                    <Tag className="h-5 w-5" />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-green-700 dark:text-green-400">
                                                        Special Coupon
                                                    </p>

                                                    <p className="truncate text-base font-extrabold tracking-wide text-[#183b28] dark:text-green-200">
                                                        {coupon.code}
                                                    </p>
                                                </div>

                                                <span className="shrink-0 rounded-lg bg-green-600 px-2.5 py-1.5 text-xs font-extrabold text-white">
                                                    {getCouponDiscountLabel(coupon)}
                                                </span>
                                            </div>

                                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-green-200 pt-3 dark:border-green-500/20">
                                                <div className="space-y-1">
                                                    <p className="text-[11px] font-medium text-green-800 dark:text-green-300">
                                                        Minimum order: ৳
                                                        {coupon.minOrderAmount.toLocaleString("en-BD")}
                                                    </p>

                                                    {coupon.maxDiscount != null && (
                                                        <p className="text-[11px] text-green-800 dark:text-green-300">
                                                            Maximum discount: ৳
                                                            {coupon.maxDiscount.toLocaleString("en-BD")}
                                                        </p>
                                                    )}

                                                    <p className="text-[10px] text-green-700 dark:text-green-400">
                                                        Expires:{" "}
                                                        {new Date(
                                                            coupon.expiryDate,
                                                        ).toLocaleDateString(
                                                            "en-BD",
                                                            {
                                                                day: "numeric",
                                                                month: "short",
                                                                year: "numeric",
                                                            },
                                                        )}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleCopyCoupon(coupon.code)
                                                    }
                                                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-green-300 bg-white px-3 py-2 text-xs font-bold text-green-700 transition hover:border-green-600 hover:bg-green-600 hover:text-white dark:border-green-500/30 dark:bg-background dark:text-green-400 dark:hover:bg-green-600 dark:hover:text-white"
                                                >
                                                    {copiedCoupon === coupon.code ? (
                                                        <>
                                                            <Check className="h-3.5 w-3.5" />
                                                            Copied
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="h-3.5 w-3.5" />
                                                            Copy Code
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Description */}
                        <div className="py-6">
                            <h3 className="mb-2 text-sm font-bold text-foreground">
                                Product Description
                            </h3>

                            <p className="text-sm leading-7 text-muted-foreground">
                                {product.description ||
                                    "Fresh and quality product selected for your everyday needs."}
                            </p>
                        </div>

                        {/* Stock Status */}
                        <div className="mb-6 flex items-center gap-2">
                            <span
                                className={`h-2.5 w-2.5 rounded-full ${outOfStock ? "bg-red-500" : "bg-green-500"
                                    }`}
                            />

                            <span
                                className={`text-sm font-semibold ${outOfStock
                                    ? "text-red-600 dark:text-red-400"
                                    : "text-green-700 dark:text-green-400"
                                    }`}
                            >
                                {outOfStock
                                    ? "Out of Stock"
                                    : `${product.stock} ${product.unit} available`}
                            </span>
                        </div>

                        {/* Quantity Selector */}
                        <div className="mb-6">
                            <p className="mb-3 text-sm font-bold text-foreground">
                                Select Quantity
                            </p>

                            <div className="flex items-center gap-4">
                                <div className="inline-flex items-center overflow-hidden rounded-xl border border-border">
                                    <button
                                        onClick={() =>
                                            handleQuantityChange("decrease")
                                        }
                                        disabled={quantity <= 1 || outOfStock}
                                        className="flex h-11 w-11 items-center justify-center text-muted-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                                        aria-label="Decrease quantity"
                                    >
                                        <Minus className="h-4 w-4" />
                                    </button>

                                    <span className="flex h-11 min-w-12 items-center justify-center border-x border-border text-sm font-bold text-foreground">
                                        {quantity}
                                    </span>

                                    <button
                                        onClick={() =>
                                            handleQuantityChange("increase")
                                        }
                                        disabled={
                                            outOfStock ||
                                            quantity >= product.stock
                                        }
                                        className="flex h-11 w-11 items-center justify-center text-muted-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                                        aria-label="Increase quantity"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                </div>

                                <p className="text-xs text-muted-foreground">
                                    Maximum: {product.stock}
                                </p>
                            </div>
                        </div>

                        {/* Total Price & Add To Cart */}
                        <div className="mt-auto rounded-2xl bg-green-50 p-4 dark:bg-green-500/10 sm:p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    Total Price
                                </span>

                                <span className="text-2xl font-extrabold text-green-700 dark:text-green-400">
                                    ৳{(sellingPrice * quantity).toLocaleString("en-BD")}
                                </span>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                disabled={addingToCart || outOfStock}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {addingToCart ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        Adding to Cart...
                                    </>
                                ) : (
                                    <>
                                        <ShoppingCart className="h-5 w-5" />
                                        {outOfStock
                                            ? "Out of Stock"
                                            : "Add to Cart"}
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Trust Features */}
                        <div className="mt-6 grid grid-cols-3 gap-2 border-t border-border pt-5">
                            <div className="flex flex-col items-center gap-2 text-center">
                                <ShieldCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
                                <span className="text-[10px] font-medium text-muted-foreground sm:text-xs">
                                    Quality Product
                                </span>
                            </div>

                            <div className="flex flex-col items-center gap-2 text-center">
                                <Truck className="h-5 w-5 text-green-600 dark:text-green-400" />
                                <span className="text-[10px] font-medium text-muted-foreground sm:text-xs">
                                    Fast Delivery
                                </span>
                            </div>

                            <div className="flex flex-col items-center gap-2 text-center">
                                <Package className="h-5 w-5 text-green-600 dark:text-green-400" />
                                <span className="text-[10px] font-medium text-muted-foreground sm:text-xs">
                                    Fresh Products
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <section className="mt-14">

                        {/* Section Heading */}
                        <div className="mb-7 flex items-end justify-between gap-3">
                            <div>
                                <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
                                    <Leaf className="h-4 w-4" />
                                    YOU MAY ALSO LIKE
                                </p>

                                <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                                    Related Products
                                </h2>

                                <p className="mt-2 text-sm text-muted-foreground">
                                    More fresh products from the same category.
                                </p>
                            </div>

                            <Link
                                href="/shop"
                                className="shrink-0 text-sm font-semibold text-green-700 transition hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                            >
                                View All
                            </Link>
                        </div>

                        {/* Product Cards */}
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                            {relatedProducts.map((item) => {
                                const discounted =
                                    item.discountPrice != null &&
                                    item.discountPrice > 0 &&
                                    item.discountPrice < item.price;

                                const price = discounted
                                    ? item.discountPrice!
                                    : item.price;

                                const discount = discounted
                                    ? Math.round(
                                        ((item.price - price) / item.price) * 100,
                                    )
                                    : 0;

                                return (
                                    <Link
                                        key={item._id}
                                        href={`/shop/${item._id}`}
                                        className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                                    >
                                        {/* Image */}
                                        <div className="relative flex h-36 items-center justify-center overflow-hidden bg-[#f3f8f2] p-4 dark:bg-[#202b24] sm:h-48">
                                            {discounted && (
                                                <span className="absolute left-2 top-2 rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-bold text-white">
                                                    {discount}% OFF
                                                </span>
                                            )}

                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="h-full w-full object-contain transition duration-500 group-hover:scale-110"
                                            />
                                        </div>

                                        {/* Information */}
                                        <div className="p-3 sm:p-4">
                                            <h3 className="line-clamp-2 min-h-10 text-sm font-bold text-foreground transition group-hover:text-green-700 dark:group-hover:text-green-400">
                                                {item.name}
                                            </h3>

                                            <p className="mt-2 text-xs text-muted-foreground">
                                                {item.unit}
                                            </p>

                                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                                <span className="text-base font-extrabold text-green-700 dark:text-green-400">
                                                    ৳{price.toLocaleString("en-BD")}
                                                </span>

                                                {discounted && (
                                                    <span className="text-xs text-muted-foreground/60 line-through">
                                                        ৳{item.price.toLocaleString("en-BD")}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mt-3 flex items-center justify-center rounded-lg bg-green-50 px-3 py-2 text-xs font-bold text-green-700 transition group-hover:bg-green-600 group-hover:text-white dark:bg-green-500/10 dark:text-green-400 dark:group-hover:bg-green-600 dark:group-hover:text-white">
                                                View Details
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Back to Shop */}
                <div className="mt-8">
                    <button
                        onClick={() => router.push("/shop")}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-green-700 dark:hover:text-green-400"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Continue Shopping
                    </button>
                </div>
            </div>
        </main>
    );
}
