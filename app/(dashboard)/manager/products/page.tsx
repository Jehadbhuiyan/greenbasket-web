
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    AlertCircle,
    Boxes,
    CheckCircle,
    Loader2,
    Package,
    Plus,
    RefreshCw,
    Search,
    Tag,
    Trash2,
    Pencil,
    Power,
} from "lucide-react";
import { toast } from "sonner";

import {
    deleteProduct,
    getCategories,
    getMyProducts,
    updateProduct,
    updateProductStatus,
    type Category,
    type Product,
    type CreateProductPayload,
} from "@/lib/api/product.api";

import ConfirmDialog from "@/components/dashboard/shared/confirm-dialog";

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";
type ModalType = "EDIT" | "ACTIVATE" | null;

type PendingAction = {
    product: Product;
    action: "DELETE" | "DEACTIVATE";
} | null;

interface ProductForm {
    name: string;
    description: string;
    price: string;
    discountPrice: string;
    categoryId: string;
    stock: string;
    unit: CreateProductPayload["unit"];
}

const units: CreateProductPayload["unit"][] = [
    "KG",
    "GRAM",
    "LITER",
    "ML",
    "PIECE",
    "PACK",
    "DOZEN",
];

const emptyForm: ProductForm = {
    name: "",
    description: "",
    price: "",
    discountPrice: "",
    categoryId: "",
    stock: "",
    unit: "PIECE",
};

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<StatusFilter>("ALL");

    const [modalType, setModalType] = useState<ModalType>(null);
    const [selectedProduct, setSelectedProduct] =
        useState<Product | null>(null);

    const [form, setForm] = useState<ProductForm>(emptyForm);

    const [saving, setSaving] = useState(false);
    const [processingId, setProcessingId] =
        useState<string | null>(null);

    const [pendingAction, setPendingAction] =
        useState<PendingAction>(null);

    // Load Products
    const loadProducts = useCallback(async () => {
        try {
            setLoading(true);

            const [productResponse, categoryResponse] =
                await Promise.all([
                    getMyProducts(),
                    getCategories(),
                ]);

            setProducts(productResponse.data.products);
            setCategories(categoryResponse.data.categories);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to load products.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadProducts();
    }, [loadProducts]);

    // Category Name
    const categoryName = useCallback(
        (categoryId: string) => {
            return (
                categories.find(
                    (category) => category._id === categoryId,
                )?.name ?? "Unknown Category"
            );
        },
        [categories],
    );

    // Filter Products
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const keyword = search.toLowerCase();

            const matchesSearch =
                product.name.toLowerCase().includes(keyword) ||
                categoryName(product.categoryId)
                    .toLowerCase()
                    .includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" ||
                product.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [products, search, statusFilter, categoryName]);

    const activeCount = products.filter(
        (product) => product.status === "ACTIVE",
    ).length;

    const inactiveCount = products.filter(
        (product) => product.status === "INACTIVE",
    ).length;

    // Open Edit Modal
    const openEditModal = (product: Product) => {
        setSelectedProduct(product);

        setForm({
            name: product.name,
            description: product.description,
            price: String(product.price),
            discountPrice:
                product.discountPrice != null
                    ? String(product.discountPrice)
                    : "",
            categoryId: product.categoryId,
            stock: String(product.stock),
            unit: product.unit,
        });

        setModalType("EDIT");
    };

    // Open Activate Modal
    const openActivateModal = (product: Product) => {
        setSelectedProduct(product);

        setForm({
            ...emptyForm,
            price: String(product.price),
            stock: String(product.stock),
        });

        setModalType("ACTIVATE");
    };

    // Close Modal
    const closeModal = (force = false) => {
        if (saving && !force) return;

        setModalType(null);
        setSelectedProduct(null);
        setForm(emptyForm);
    };

    // Form Input Change
    const handleFormChange = (
        field: keyof ProductForm,
        value: string,
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    // Compare Product Changes
    const getProductChanges = (
        oldProduct: Product,
        newData: ProductForm,
    ): string[] => {
        const changes: string[] = [];

        const compare = (
            label: string,
            oldValue: string | number,
            newValue: string | number,
        ) => {
            if (String(oldValue) !== String(newValue)) {
                changes.push(
                    `${label}: ${oldValue} → ${newValue}`,
                );
            }
        };

        compare(
            "Name",
            oldProduct.name,
            newData.name.trim(),
        );

        if (
            oldProduct.description !==
            newData.description.trim()
        ) {
            changes.push("Description updated");
        }

        compare(
            "Price",
            oldProduct.price,
            Number(newData.price),
        );

        compare(
            "Discount",
            oldProduct.discountPrice ?? "None",
            newData.discountPrice.trim()
                ? Number(newData.discountPrice)
                : "None",
        );

        compare(
            "Category",
            categoryName(oldProduct.categoryId),
            categoryName(newData.categoryId),
        );

        compare(
            "Stock",
            oldProduct.stock,
            Number(newData.stock),
        );

        compare(
            "Unit",
            oldProduct.unit,
            newData.unit,
        );

        return changes;
    };

    // Save Product Edit / Activate
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (!selectedProduct || saving) return;

        const price = Number(form.price);
        const stock = Number(form.stock);

        if (!Number.isFinite(price) || price <= 0) {
            toast.error("Enter a valid product price.");
            return;
        }

        if (!Number.isInteger(stock) || stock < 0) {
            toast.error(
                "Stock must be a valid whole number.",
            );
            return;
        }

        if (modalType === "ACTIVATE" && stock <= 0) {
            toast.error(
                "Stock quantity must be greater than zero.",
            );
            return;
        }

        if (modalType === "EDIT") {
            if (
                !form.name.trim() ||
                form.name.trim().length < 2
            ) {
                toast.error(
                    "Product name must contain at least 2 characters.",
                );
                return;
            }

            if (
                !form.description.trim() ||
                form.description.trim().length < 10
            ) {
                toast.error(
                    "Description must contain at least 10 characters.",
                );
                return;
            }

            if (!form.categoryId) {
                toast.error("Please select a category.");
                return;
            }

            if (
                form.discountPrice.trim() !== "" &&
                (
                    !Number.isFinite(Number(form.discountPrice)) ||
                    Number(form.discountPrice) <= 0 ||
                    Number(form.discountPrice) >= price
                )
            ) {
                toast.error(
                    "Discount price must be lower than regular price.",
                );
                return;
            }

            const changes = getProductChanges(
                selectedProduct,
                form,
            );

            if (changes.length === 0) {
                toast.info("No changes detected.", {
                    description:
                        "You haven't modified any product information.",
                });
                return;
            }

            const payload: Partial<CreateProductPayload> = {
                name: form.name.trim(),
                description: form.description.trim(),
                price,
                discountPrice:
                    form.discountPrice.trim() === ""
                        ? null
                        : Number(form.discountPrice),
                categoryId: form.categoryId,
                stock,
                unit: form.unit,
            };

            try {
                setSaving(true);

                const response = await updateProduct(
                    selectedProduct._id,
                    payload,
                );

                toast.success(
                    response.message ||
                    "Product updated successfully!",
                    {
                        description: changes.join(" • "),
                        duration: 6000,
                    },
                );

                closeModal(true);
                await loadProducts();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to update product.",
                );
            } finally {
                setSaving(false);
            }

            return;
        }

        if (modalType === "ACTIVATE") {
            try {
                setSaving(true);

                const response = await updateProductStatus(
                    selectedProduct._id,
                    "ACTIVE",
                    { price, stock },
                );

                toast.success(
                    response.message ||
                    "Product activated successfully.",
                );

                closeModal(true);
                await loadProducts();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to activate product.",
                );
            } finally {
                setSaving(false);
            }
        }
    };

    // Open Deactivate Confirmation
    const handleDeactivate = (product: Product) => {
        setPendingAction({
            product,
            action: "DEACTIVATE",
        });
    };

    // Open Permanent Delete Confirmation
    const handlePermanentDelete = (product: Product) => {
        setPendingAction({
            product,
            action: "DELETE",
        });
    };

    // Confirm Delete / Deactivate
    const confirmPendingAction = async () => {
        if (!pendingAction || processingId) return;

        const { product, action } = pendingAction;

        try {
            setProcessingId(product._id);

            if (action === "DELETE") {
                const response = await deleteProduct(
                    product._id,
                );

                setProducts((previous) =>
                    previous.filter(
                        (item) => item._id !== product._id,
                    ),
                );

                toast.success(
                    response.message ||
                    "Product permanently deleted.",
                    {
                        description:
                            `${product.name} has been removed from your store.`,
                    },
                );
            }

            if (action === "DEACTIVATE") {
                const response = await updateProductStatus(
                    product._id,
                    "INACTIVE",
                );

                setProducts((previous) =>
                    previous.map((item) =>
                        item._id === product._id
                            ? {
                                ...item,
                                status: "INACTIVE",
                            }
                            : item,
                    ),
                );

                toast.success(
                    response.message ||
                    "Product deactivated.",
                    {
                        description:
                            `${product.name} is now inactive.`,
                    },
                );
            }

            setPendingAction(null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong.",
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Action Buttons
    const renderActions = (product: Product) => {
        const processing = processingId === product._id;

        return (
            <div className="flex flex-wrap items-center justify-end gap-2">
                {product.status === "ACTIVE" ? (
                    <>
                        <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            disabled={processing || saving}
                            title="Edit product"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 disabled:opacity-50 dark:border-blue-500/30 dark:text-blue-400 dark:hover:bg-blue-500/10"
                        >
                            <Pencil size={14} />
                            Edit
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                handleDeactivate(product)
                            }
                            disabled={processing || saving}
                            title="Deactivate product"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-100 px-3 py-2 text-xs font-semibold text-amber-600 transition hover:bg-amber-50 disabled:opacity-50 dark:border-amber-500/30 dark:text-amber-400 dark:hover:bg-amber-500/10"
                        >
                            <Power size={14} />
                            Deactivate
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => openActivateModal(product)}
                        disabled={processing || saving}
                        title="Activate product"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-green-100 px-3 py-2 text-xs font-semibold text-green-600 transition hover:bg-green-50 disabled:opacity-50 dark:border-green-500/30 dark:text-green-400 dark:hover:bg-green-500/10"
                    >
                        <CheckCircle size={14} />
                        Activate
                    </button>
                )}

                <button
                    type="button"
                    onClick={() =>
                        handlePermanentDelete(product)
                    }
                    disabled={processing || saving}
                    title="Permanently delete product"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
                >
                    {processing ? (
                        <Loader2
                            size={14}
                            className="animate-spin"
                        />
                    ) : (
                        <Trash2 size={14} />
                    )}
                    Delete
                </button>
            </div>
        );
    };

    return (
        <div className="mx-auto w-full max-w-7xl space-y-6 pb-10 text-foreground">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-400">
                        <Package size={17} />
                        Product Management
                    </div>

                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-foreground sm:text-3xl">
                        Manage Products
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
                        View and manage the products in your store.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => void loadProducts()}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted"
                    >
                        <RefreshCw
                            size={16}
                            className={
                                loading ? "animate-spin" : ""
                            }
                        />
                        Refresh
                    </button>

                    <Link
                        href="/manager/products/add"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-700"
                    >
                        <Plus size={18} />
                        Add Product
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                <StatCard
                    label="Total Products"
                    value={products.length}
                    icon={<Boxes size={23} />}
                    color="blue"
                />

                <StatCard
                    label="Active Products"
                    value={activeCount}
                    icon={<Package size={23} />}
                    color="green"
                />

                <StatCard
                    label="Inactive Products"
                    value={inactiveCount}
                    icon={<AlertCircle size={23} />}
                    color="gray"
                />
            </div>

            {/* Search and Filter */}
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-border dark:bg-card sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                        />

                        <input
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search by product or category..."
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-500/10 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:bg-muted"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(
                                event.target.value as StatusFilter,
                            )
                        }
                        className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-green-500 dark:border-border dark:bg-muted/50 dark:text-foreground"
                    >
                        <option value="ALL">All Products</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>
            </div>

            {/* Products */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-border dark:bg-card">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-border">
                    <div>
                        <h2 className="font-bold text-gray-900 dark:text-foreground">
                            Your Products
                        </h2>

                        <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                            {filteredProducts.length} product(s) found
                        </p>
                    </div>

                    <span className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                        My Store
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                        <Loader2
                            size={30}
                            className="animate-spin text-green-600"
                        />

                        <p className="text-sm text-gray-500 dark:text-muted-foreground">
                            Loading your products...
                        </p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-muted dark:text-muted-foreground">
                            <Package size={30} />
                        </div>

                        <h3 className="mt-4 text-lg font-bold text-gray-800 dark:text-foreground">
                            {products.length === 0
                                ? "No Products Yet"
                                : "No Products Found"}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-muted-foreground">
                            {products.length === 0
                                ? "Start adding products to your store and manage your inventory here."
                                : "Try changing your search keyword or status filter."}
                        </p>

                        {products.length === 0 && (
                            <Link
                                href="/manager/products/add"
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-700"
                            >
                                <Plus size={17} />
                                Add Your First Product
                            </Link>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-muted/60 dark:text-muted-foreground">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold">Product</th>
                                        <th className="px-5 py-4 font-semibold">Category</th>
                                        <th className="px-5 py-4 font-semibold">Price</th>
                                        <th className="px-5 py-4 font-semibold">Stock</th>
                                        <th className="px-5 py-4 font-semibold">Status</th>
                                        <th className="px-5 py-4 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 dark:divide-border">
                                    {filteredProducts.map((product) => (
                                        <tr
                                            key={product._id}
                                            className="transition hover:bg-gray-50/70 dark:hover:bg-muted/30"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex min-w-56 items-center gap-3">
                                                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 dark:border-border dark:bg-muted">
                                                        <Image
                                                            src={product.image}
                                                            alt={product.name}
                                                            fill
                                                            unoptimized
                                                            sizes="56px"
                                                            className="object-cover"
                                                        />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-bold text-gray-900 dark:text-foreground">
                                                            {product.name}
                                                        </p>

                                                        <p className="mt-1 line-clamp-1 max-w-48 text-xs text-gray-500 dark:text-muted-foreground">
                                                            {product.description}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="inline-flex items-center gap-1.5 text-sm text-gray-600 dark:text-muted-foreground">
                                                    <Tag size={14} />
                                                    {categoryName(product.categoryId)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="text-sm font-bold text-gray-900 dark:text-foreground">
                                                    ৳{product.discountPrice ?? product.price}
                                                </div>

                                                {product.discountPrice != null && (
                                                    <div className="text-xs text-gray-400 line-through dark:text-muted-foreground">
                                                        ৳{product.price}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="text-sm font-semibold text-gray-800 dark:text-foreground">
                                                    {product.stock}
                                                </span>

                                                <span className="ml-1 text-xs text-gray-500 dark:text-muted-foreground">
                                                    {product.unit}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge status={product.status} />
                                            </td>

                                            <td className="px-5 py-4">
                                                {renderActions(product)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="grid gap-3 p-4 md:hidden">
                            {filteredProducts.map((product) => (
                                <div
                                    key={product._id}
                                    className="rounded-xl border border-gray-100 bg-white p-3 dark:border-border dark:bg-card"
                                >
                                    <div className="flex gap-3">
                                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-50 dark:bg-muted">
                                            <Image
                                                src={product.image}
                                                alt={product.name}
                                                fill
                                                unoptimized
                                                sizes="80px"
                                                className="object-cover"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <h3 className="line-clamp-2 text-sm font-bold text-gray-900 dark:text-foreground">
                                                    {product.name}
                                                </h3>

                                                <StatusBadge status={product.status} />
                                            </div>

                                            <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                                {categoryName(product.categoryId)}
                                            </p>

                                            <div className="mt-2 flex items-center justify-between gap-2">
                                                <div>
                                                    <span className="text-sm font-bold text-gray-900 dark:text-foreground">
                                                        ৳{product.discountPrice ?? product.price}
                                                    </span>

                                                    {product.discountPrice != null && (
                                                        <span className="ml-2 text-xs text-gray-400 line-through dark:text-muted-foreground">
                                                            ৳{product.price}
                                                        </span>
                                                    )}
                                                </div>

                                                <span className="text-xs text-gray-500 dark:text-muted-foreground">
                                                    Stock: {product.stock} {product.unit}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-3 border-t border-gray-100 pt-3 dark:border-border">
                                        {renderActions(product)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Edit / Activate Modal */}
            {modalType && selectedProduct && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-3 backdrop-blur-sm sm:p-5"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget
                        ) {
                            closeModal();
                        }
                    }}
                >
                    <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl dark:border-border dark:bg-card">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-border sm:px-6">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900 dark:text-foreground">
                                    {modalType === "EDIT"
                                        ? "Edit Product"
                                        : "Reactivate Product"}
                                </h2>

                                <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                    {selectedProduct.name}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => closeModal()}
                                disabled={saving}
                                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50 dark:text-muted-foreground dark:hover:bg-muted"
                            >
                                <span className="sr-only">Close</span>
                                ×
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4 p-5 sm:p-6"
                        >
                            {modalType === "EDIT" ? (
                                <>
                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                            Product Name
                                        </label>

                                        <input
                                            required
                                            minLength={2}
                                            maxLength={100}
                                            value={form.name}
                                            onChange={(e) =>
                                                handleFormChange("name", e.target.value)
                                            }
                                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                            Description
                                        </label>

                                        <textarea
                                            required
                                            minLength={10}
                                            maxLength={1000}
                                            rows={3}
                                            value={form.description}
                                            onChange={(e) =>
                                                handleFormChange("description", e.target.value)
                                            }
                                            className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 dark:border-border dark:bg-muted/50 dark:text-foreground"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                            Category
                                        </label>

                                        <select
                                            required
                                            value={form.categoryId}
                                            onChange={(e) =>
                                                handleFormChange("categoryId", e.target.value)
                                            }
                                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-border dark:bg-muted/50 dark:text-foreground"
                                        >
                                            <option value="">
                                                Select Category
                                            </option>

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

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                                Regular Price (৳)
                                            </label>

                                            <input
                                                required
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                value={form.price}
                                                onChange={(e) =>
                                                    handleFormChange("price", e.target.value)
                                                }
                                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-border dark:bg-muted/50 dark:text-foreground"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                                Discount Price (৳)
                                            </label>

                                            <input
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                placeholder="Optional"
                                                value={form.discountPrice}
                                                onChange={(e) =>
                                                    handleFormChange("discountPrice", e.target.value)
                                                }
                                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-500 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                                Stock Quantity
                                            </label>

                                            <input
                                                required
                                                type="number"
                                                min="0"
                                                step="1"
                                                value={form.stock}
                                                onChange={(e) =>
                                                    handleFormChange("stock", e.target.value)
                                                }
                                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-border dark:bg-muted/50 dark:text-foreground"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                                Unit
                                            </label>

                                            <select
                                                value={form.unit}
                                                onChange={(e) =>
                                                    handleFormChange("unit", e.target.value)
                                                }
                                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-border dark:bg-muted/50 dark:text-foreground"
                                            >
                                                {units.map((unit) => (
                                                    <option key={unit} value={unit}>
                                                        {unit}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex items-center gap-3 rounded-xl bg-green-50 p-4 dark:bg-green-500/10">
                                        <CheckCircle
                                            className="shrink-0 text-green-600 dark:text-green-400"
                                            size={24}
                                        />

                                        <div>
                                            <p className="text-sm font-bold text-green-800 dark:text-green-400">
                                                Reactivate this product
                                            </p>

                                            <p className="mt-1 text-xs text-green-700 dark:text-green-300">
                                                Set a new price and available stock quantity to make this product active again.
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                            New Price (৳)
                                        </label>

                                        <input
                                            required
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            value={form.price}
                                            onChange={(e) =>
                                                handleFormChange("price", e.target.value)
                                            }
                                            placeholder="Enter new price"
                                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-500 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-foreground">
                                            New Stock Quantity
                                        </label>

                                        <input
                                            required
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={form.stock}
                                            onChange={(e) =>
                                                handleFormChange("stock", e.target.value)
                                            }
                                            placeholder="Enter available quantity"
                                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-500 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground"
                                        />
                                    </div>
                                </>
                            )}

                            {/* Buttons */}
                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 dark:border-border sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => closeModal()}
                                    disabled={saving}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-border dark:text-foreground dark:hover:bg-muted"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2
                                                size={17}
                                                className="animate-spin"
                                            />
                                            Processing...
                                        </>
                                    ) : modalType === "EDIT" ? (
                                        <>
                                            <CheckCircle size={17} />
                                            Save Changes
                                        </>
                                    ) : (
                                        <>
                                            <Power size={17} />
                                            Activate Product
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Product Confirmation Dialog */}
            <ConfirmDialog
                open={Boolean(pendingAction)}
                onOpenChange={(open) => {
                    if (!open && !processingId) {
                        setPendingAction(null);
                    }
                }}
                title={
                    pendingAction?.action === "DELETE"
                        ? "Delete Product?"
                        : "Deactivate Product?"
                }
                description={
                    pendingAction?.action === "DELETE"
                        ? "Are you sure you want to permanently delete this product? This action cannot be undone."
                        : "This product will no longer be available for customers until you activate it again."
                }
                confirmText={
                    pendingAction?.action === "DELETE"
                        ? "Delete Product"
                        : "Deactivate"
                }
                cancelText="Keep Product"
                variant={
                    pendingAction?.action === "DELETE"
                        ? "danger"
                        : "warning"
                }
                loading={Boolean(processingId)}
                onConfirm={confirmPendingAction}
                productImage={pendingAction?.product.image}
                productName={pendingAction?.product.name}
                productPrice={pendingAction?.product.price}
                discountPrice={pendingAction?.product.discountPrice}
                productStock={pendingAction?.product.stock}
                productUnit={pendingAction?.product.unit}
            />
        </div>
    );
}

// Stat Card
function StatCard({
    label,
    value,
    icon,
    color,
}: {
    label: string;
    value: number;
    icon: ReactNode;
    color: "blue" | "green" | "gray";
}) {
    const styles = {
        blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
        green: "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
        gray: "bg-gray-100 text-gray-600 dark:bg-gray-500/10 dark:text-gray-400",
    };

    const valueStyles = {
        blue: "text-gray-900 dark:text-foreground",
        green: "text-green-600 dark:text-green-400",
        gray: "text-gray-700 dark:text-gray-300",
    };

    return (
        <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition-all duration-300 hover:shadow-md dark:border-border dark:bg-card sm:p-5">
            <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-500 dark:text-muted-foreground sm:text-sm">
                        {label}
                    </p>

                    <h3 className={`mt-2 text-2xl font-bold sm:text-3xl ${valueStyles[color]}`}>
                        {value}
                    </h3>
                </div>

                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${styles[color]}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

// Product Status Badge
function StatusBadge({
    status,
}: {
    status: Product["status"];
}) {
    return (
        <span
            className={`inline-flex shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${status === "ACTIVE"
                    ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-500/10 dark:text-gray-400"
                }`}
        >
            {status}
        </span>
    );
}
