
"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
    AlertTriangle,
    Boxes,
    Package,
    PackageX,
    RefreshCw,
    Search,
    X,
    Loader2,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import {
    getInventoryOverview,
    getInventoryProducts,
    updateInventoryStock,
    type InventoryOverview,
    type InventoryQuery,
} from "@/lib/api/inventory.api";

import type { Product } from "@/lib/api/product.api";

const PAGE_LIMIT = 10;

type StockFilter = NonNullable<InventoryQuery["status"]>;

const EMPTY_OVERVIEW: InventoryOverview = {
    totalProducts: 0,
    totalStock: 0,
    lowStock: 0,
    outOfStock: 0,
};

export default function InventoryPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [overview, setOverview] =
        useState<InventoryOverview>(EMPTY_OVERVIEW);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updating, setUpdating] = useState(false);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<StockFilter>("ALL");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalProducts, setTotalProducts] = useState(0);

    const [selectedProduct, setSelectedProduct] =
        useState<Product | null>(null);
    const [stockValue, setStockValue] = useState("");

    const fetchOverview = useCallback(async () => {
        try {
            const response = await getInventoryOverview();
            setOverview(response.data.overview);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to load inventory statistics.",
            );
        }
    }, []);

    const fetchProducts = useCallback(
        async (showLoader = true) => {
            try {
                if (showLoader) {
                    setLoading(true);
                } else {
                    setRefreshing(true);
                }

                const response = await getInventoryProducts({
                    search: search.trim() || undefined,
                    status: filter,
                    page,
                    limit: PAGE_LIMIT,
                });

                setProducts(response.data.products);
                setTotalProducts(response.data.pagination.total);
                setTotalPages(response.data.pagination.totalPages);
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load inventory products.",
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [search, filter, page],
    );

    useEffect(() => {
        void fetchOverview();
    }, [fetchOverview]);

    useEffect(() => {
        void fetchProducts();
    }, [fetchProducts]);

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleFilter = (value: StockFilter) => {
        setFilter(value);
        setPage(1);
    };

    const handleRefresh = async () => {
        await Promise.all([fetchOverview(), fetchProducts(false)]);
    };

    const openStockModal = (product: Product) => {
        setSelectedProduct(product);
        setStockValue(String(product.stock));
    };

    const closeStockModal = () => {
        if (updating) return;

        setSelectedProduct(null);
        setStockValue("");
    };

    const handleStockUpdate = async () => {
        if (!selectedProduct) return;

        const newStock = Number(stockValue);

        if (
            stockValue.trim() === "" ||
            !Number.isInteger(newStock) ||
            newStock < 0
        ) {
            toast.error("Please enter a valid stock quantity.");
            return;
        }

        if (newStock === selectedProduct.stock) {
            toast.info("No stock changes detected.");
            return;
        }

        try {
            setUpdating(true);

            await updateInventoryStock(
                selectedProduct._id,
                newStock,
            );

            toast.success("Stock updated successfully!");

            setSelectedProduct(null);
            setStockValue("");

            await Promise.all([
                fetchOverview(),
                fetchProducts(false),
            ]);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update stock.",
            );
        } finally {
            setUpdating(false);
        }
    };

    const getStockStatus = (stock: number) => {
        if (stock === 0) {
            return {
                label: "Out of Stock",
                className:
                    "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
                dot: "bg-red-500",
            };
        }

        if (stock <= 10) {
            return {
                label: "Low Stock",
                className:
                    "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
                dot: "bg-amber-500",
            };
        }

        return {
            label: "In Stock",
            className:
                "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
            dot: "bg-emerald-500",
        };
    };

    return (
        <div className="space-y-7 pb-10 text-foreground">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                        <Boxes size={16} />
                        Inventory Management
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                        Inventory
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Monitor your product stock and manage inventory.
                    </p>
                </div>

                <button
                    onClick={handleRefresh}
                    disabled={refreshing || loading}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-[#18181b] dark:text-gray-200 dark:hover:bg-gray-800"
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Statistics - 2 Columns on Mobile */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <StatCard
                    title="Total Products"
                    value={overview.totalProducts}
                    icon={<Package size={21} />}
                    color="emerald"
                    description="All your products"
                />

                <StatCard
                    title="Total Stock"
                    value={overview.totalStock}
                    icon={<Boxes size={21} />}
                    color="blue"
                    description="Available stock units"
                />

                <StatCard
                    title="Low Stock"
                    value={overview.lowStock}
                    icon={<AlertTriangle size={21} />}
                    color="amber"
                    description="1–10 units remaining"
                />

                <StatCard
                    title="Out of Stock"
                    value={overview.outOfStock}
                    icon={<PackageX size={21} />}
                    color="red"
                    description="Products with zero stock"
                />
            </div>

            {/* Inventory Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-[#18181b]">
                <div className="border-b border-gray-100 p-5 dark:border-gray-700 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                Stock Overview
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Manage and update your product quantities.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    value={search}
                                    onChange={(event) =>
                                        handleSearch(event.target.value)
                                    }
                                    placeholder="Search products..."
                                    className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-gray-700 dark:bg-[#202024] dark:text-white dark:placeholder:text-gray-500 dark:focus:ring-emerald-500/10 sm:w-56"
                                />
                            </div>

                            <select
                                value={filter}
                                onChange={(event) =>
                                    handleFilter(
                                        event.target.value as StockFilter,
                                    )
                                }
                                className="h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-[#202024] dark:text-gray-200"
                            >
                                <option value="ALL">All Products</option>
                                <option value="IN_STOCK">In Stock</option>
                                <option value="LOW_STOCK">Low Stock</option>
                                <option value="OUT_OF_STOCK">
                                    Out of Stock
                                </option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="flex min-h-72 items-center justify-center">
                        <Loader2
                            size={30}
                            className="animate-spin text-emerald-600"
                        />
                    </div>
                ) : products.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500">
                            <PackageX size={30} />
                        </div>

                        <h3 className="font-semibold text-gray-900 dark:text-white">
                            {totalProducts === 0
                                ? "No products found"
                                : "No matching products"}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                            {totalProducts === 0
                                ? "Add your first product to start managing inventory."
                                : "Try changing your search or stock filter."}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:bg-[#202024] dark:text-gray-400">
                                    <tr>
                                        <th className="px-6 py-4">Product</th>
                                        <th className="px-6 py-4">Price</th>
                                        <th className="px-6 py-4">Stock</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {products.map((product) => {
                                        const status = getStockStatus(product.stock);

                                        return (
                                            <tr
                                                key={product._id}
                                                className="transition hover:bg-gray-50/70 dark:hover:bg-gray-800/50"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={product.image}
                                                            alt={product.name}
                                                            className="h-12 w-12 rounded-xl border border-gray-100 object-cover dark:border-gray-700"
                                                        />

                                                        <div>
                                                            <p className="font-semibold text-gray-900 dark:text-white">
                                                                {product.name}
                                                            </p>

                                                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                                {product.unit}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="font-semibold text-gray-900 dark:text-white">
                                                        ৳{product.discountPrice ?? product.price}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                                                        {product.stock}
                                                    </span>

                                                    <span className="ml-1 text-xs text-gray-400 dark:text-gray-500">
                                                        {product.unit}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <StatusBadge status={status} />
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => openStockModal(product)}
                                                        className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                                                    >
                                                        Update Stock
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="space-y-3 p-4 md:hidden">
                            {products.map((product) => {
                                const status = getStockStatus(product.stock);

                                return (
                                    <div
                                        key={product._id}
                                        className="rounded-xl border border-gray-100 p-4 dark:border-gray-700 dark:bg-[#202024]"
                                    >
                                        <div className="flex items-start gap-3">
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                className="h-14 w-14 rounded-xl border border-gray-100 object-cover dark:border-gray-700"
                                            />

                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate font-semibold text-gray-900 dark:text-white">
                                                    {product.name}
                                                </h3>

                                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                    ৳{product.discountPrice ?? product.price}
                                                    {" / "}
                                                    {product.unit}
                                                </p>

                                                <div className="mt-2">
                                                    <StatusBadge status={status} />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-700">
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    Available Stock
                                                </p>

                                                <p className="mt-1 font-bold text-gray-900 dark:text-white">
                                                    {product.stock}{" "}
                                                    <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                                                        {product.unit}
                                                    </span>
                                                </p>
                                            </div>

                                            <button
                                                onClick={() => openStockModal(product)}
                                                className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                                            >
                                                Update Stock
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 dark:border-gray-700 sm:flex-row">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Showing{" "}
                                {(page - 1) * PAGE_LIMIT + 1}–
                                {Math.min(page * PAGE_LIMIT, totalProducts)}{" "}
                                of {totalProducts} products
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() =>
                                        setPage((current) => Math.max(1, current - 1))
                                    }
                                    disabled={page <= 1 || loading}
                                    className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                                >
                                    <ChevronLeft size={15} />
                                    Previous
                                </button>

                                <span className="px-2 text-xs font-medium text-gray-600 dark:text-gray-300">
                                    {page} / {totalPages}
                                </span>

                                <button
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.min(totalPages, current + 1),
                                        )
                                    }
                                    disabled={page >= totalPages || loading}
                                    className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                                >
                                    Next
                                    <ChevronRight size={15} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Stock Update Modal */}
            {selectedProduct && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeStockModal();
                        }
                    }}
                >
                    <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl dark:border dark:border-gray-700 dark:bg-[#18181b] sm:p-6">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                    Update Stock
                                </h2>

                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    Change available product quantity.
                                </p>
                            </div>

                            <button
                                onClick={closeStockModal}
                                disabled={updating}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-white"
                                aria-label="Close modal"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="mb-5 flex items-center gap-3 rounded-xl bg-gray-50 p-3 dark:bg-[#202024]">
                            <img
                                src={selectedProduct.image}
                                alt={selectedProduct.name}
                                className="h-14 w-14 rounded-xl object-cover"
                            />

                            <div>
                                <p className="font-semibold text-gray-900 dark:text-white">
                                    {selectedProduct.name}
                                </p>

                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Current stock: {selectedProduct.stock}{" "}
                                    {selectedProduct.unit}
                                </p>
                            </div>
                        </div>

                        <label
                            htmlFor="stock-quantity"
                            className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                        >
                            New Stock Quantity
                        </label>

                        <input
                            id="stock-quantity"
                            type="number"
                            min="0"
                            step="1"
                            value={stockValue}
                            onChange={(event) => setStockValue(event.target.value)}
                            placeholder="Enter quantity"
                            className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-gray-700 dark:bg-[#202024] dark:text-white dark:placeholder:text-gray-500 dark:focus:ring-emerald-500/10"
                        />

                        {Number(stockValue) === 0 &&
                            stockValue.trim() !== "" && (
                                <p className="mt-2 flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                                    <AlertTriangle size={14} />
                                    This product will have zero available stock.
                                </p>
                            )}

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={closeStockModal}
                                disabled={updating}
                                className="h-11 flex-1 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleStockUpdate}
                                disabled={updating}
                                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                            >
                                {updating ? (
                                    <>
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={16} />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Statistics Card
function StatCard({
    title,
    value,
    icon,
    color,
    description,
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
    color: "emerald" | "blue" | "amber" | "red";
    description: string;
}) {
    const colors = {
        emerald:
            "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
        blue:
            "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
        amber:
            "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
        red:
            "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
    };

    return (
        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm transition-all duration-300 hover:shadow-md dark:border-gray-700 dark:bg-[#18181b] sm:p-5">
            <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
                    {title}
                </p>

                <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${colors[color]}`}
                >
                    {icon}
                </div>
            </div>

            <p className="mt-3 break-words text-xl font-bold tracking-tight text-gray-900 dark:text-white sm:mt-4 sm:text-2xl">
                {value.toLocaleString()}
            </p>

            <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400 sm:text-xs">
                {description}
            </p>
        </div>
    );
}

// Stock Status Badge
function StatusBadge({
    status,
}: {
    status: {
        label: string;
        className: string;
        dot: string;
    };
}) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
            {status.label}
        </span>
    );
}
