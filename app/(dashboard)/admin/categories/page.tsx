
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
    Plus,
    Search,
    Tags,
    CheckCircle2,
    XCircle,
    Pencil,
    Trash2,
    X,
    Loader2,
    RefreshCw,
    Image as ImageIcon,
    ToggleLeft,
    ToggleRight,
    FolderOpen,
    AlertTriangle,
} from "lucide-react";

import {
    Category,
    CategoryPayload,
    createCategory,
    deleteCategory,
    getAdminCategories,
    updateCategory,
} from "@/lib/api/category.api";

// ============================================
// Types
// ============================================

type CategoryForm = {
    name: string;
    description: string;
    image: string;
};

const emptyForm: CategoryForm = {
    name: "",
    description: "",
    image: "",
};

// ============================================
// Helpers
// ============================================

const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error) {
        return error.message;
    }

    return "Something went wrong. Please try again.";
};

// ============================================
// Component
// ============================================

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] =
        useState<Category | null>(null);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deletingCategory, setDeletingCategory] =
        useState<Category | null>(null);

    const [form, setForm] = useState<CategoryForm>(emptyForm);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [actionId, setActionId] = useState<string | null>(null);

    const [error, setError] = useState("");
    const [pageError, setPageError] = useState("");
    const [success, setSuccess] = useState("");

    // ========================================
    // Fetch Categories
    // ========================================

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            setPageError("");

            const result = await getAdminCategories();

            setCategories(result.data.categories);
        } catch (error) {
            setPageError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchCategories();
    }, [fetchCategories]);

    // ========================================
    // Filter Categories
    // ========================================

    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            const matchesSearch =
                category.name
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                category.slug
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "all" ||
                category.status.toLowerCase() === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [categories, search, statusFilter]);

    // ========================================
    // Statistics
    // ========================================

    const activeCount = categories.filter(
        (category) => category.status === "ACTIVE",
    ).length;

    const inactiveCount = categories.filter(
        (category) => category.status === "INACTIVE",
    ).length;

    // ========================================
    // Create / Edit Modal
    // ========================================

    const openCreateModal = () => {
        setEditingCategory(null);
        setForm(emptyForm);
        setError("");
        setModalOpen(true);
    };

    const openEditModal = (category: Category) => {
        setEditingCategory(category);

        setForm({
            name: category.name,
            description: category.description ?? "",
            image: category.image ?? "",
        });

        setError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (submitting) return;

        setModalOpen(false);
        setEditingCategory(null);
        setForm(emptyForm);
        setError("");
    };

    // ========================================
    // Create / Update Category
    // ========================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const name = form.name.trim();
        const description = form.description.trim();
        const image = form.image.trim();

        if (name.length < 2 || name.length > 50) {
            setError(
                "Category name must be between 2 and 50 characters.",
            );
            return;
        }

        if (description.length > 300) {
            setError("Description cannot exceed 300 characters.");
            return;
        }

        if (image) {
            try {
                new URL(image);
            } catch {
                setError("Please provide a valid image URL.");
                return;
            }
        }

        const payload: CategoryPayload = {
            name,
            description,
            ...(image ? { image } : {}),
        };

        try {
            setSubmitting(true);

            if (editingCategory) {
                await updateCategory(
                    editingCategory._id,
                    payload,
                );

                setSuccess("Category updated successfully.");
            } else {
                await createCategory(payload);

                setSuccess("Category created successfully.");
            }

            setModalOpen(false);
            setEditingCategory(null);
            setForm(emptyForm);

            await fetchCategories();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSubmitting(false);
        }
    };

    // ========================================
    // Toggle Category Status
    // ========================================

    const toggleStatus = async (category: Category) => {
        const nextStatus =
            category.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        try {
            setActionId(category._id);
            setPageError("");
            setSuccess("");

            await updateCategory(category._id, {
                status: nextStatus,
            });

            setSuccess(
                `Category ${nextStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`,
            );

            await fetchCategories();
        } catch (error) {
            setPageError(getErrorMessage(error));
        } finally {
            setActionId(null);
        }
    };

    // ========================================
    // Delete Confirmation Dialog
    // ========================================

    const openDeleteModal = (category: Category) => {
        setDeletingCategory(category);
        setDeleteModalOpen(true);
        setPageError("");
    };

    const closeDeleteModal = () => {
        if (actionId) return;

        setDeleteModalOpen(false);
        setDeletingCategory(null);
    };

    // ========================================
    // Delete Category
    // ========================================

    const handleDeleteCategory = async () => {
        if (!deletingCategory) return;

        try {
            setActionId(deletingCategory._id);
            setPageError("");
            setSuccess("");

            await deleteCategory(deletingCategory._id);

            setCategories((previous) =>
                previous.filter(
                    (item) => item._id !== deletingCategory._id,
                ),
            );

            setSuccess("Category deleted successfully.");

            setDeleteModalOpen(false);
            setDeletingCategory(null);
        } catch (error) {
            setPageError(getErrorMessage(error));
        } finally {
            setActionId(null);
        }
    };

    // ========================================
    // Render
    // ========================================

    return (
        <div className="space-y-5 pb-10 sm:space-y-7">

            {/* Header */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-semibold text-green-600 sm:text-sm">
                        Admin / Categories
                    </p>

                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 sm:text-3xl">
                        Category Management
                    </h1>

                    <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400 sm:text-sm">
                        Organize and manage product categories across the marketplace.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex">
                    <button
                        onClick={() => void fetchCategories()}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 sm:px-4 sm:text-sm"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        onClick={openCreateModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-3 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-green-700 sm:px-5 sm:text-sm"
                    >
                        <Plus size={17} />
                        Add Category
                    </button>
                </div>
            </div>

            {/* Notifications */}

            {success && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-700 dark:border-green-900/60 dark:bg-green-950/30 dark:text-green-400 sm:p-4 sm:text-sm">
                    <span>{success}</span>

                    <button
                        onClick={() => setSuccess("")}
                        aria-label="Dismiss success message"
                        className="shrink-0 rounded-lg p-1 hover:bg-green-100 dark:hover:bg-green-900/40"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {pageError && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400 sm:p-4 sm:text-sm">
                    <span>{pageError}</span>

                    <button
                        onClick={() => setPageError("")}
                        aria-label="Dismiss error message"
                        className="shrink-0 rounded-lg p-1 hover:bg-red-100 dark:hover:bg-red-900/40"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Statistics */}

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                <StatCard
                    title="Total Categories"
                    value={categories.length.toString()}
                    icon={<Tags size={20} />}
                    color="green"
                />

                <StatCard
                    title="Active Categories"
                    value={activeCount.toString()}
                    icon={<CheckCircle2 size={20} />}
                    color="blue"
                />

                <StatCard
                    title="Inactive Categories"
                    value={inactiveCount.toString()}
                    icon={<XCircle size={20} />}
                    color="orange"
                />
            </div>

            {/* Filters */}

            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:p-4">
                <div className="relative flex-1">
                    <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        placeholder="Search category name..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) =>
                        setStatusFilter(event.target.value)
                    }
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 outline-none focus:border-green-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 sm:text-sm"
                >
                    <option value="all">All Categories</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            {/* Category List */}

            {loading ? (
                <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="text-center">
                        <Loader2
                            size={32}
                            className="mx-auto animate-spin text-green-600"
                        />

                        <p className="mt-3 text-sm text-slate-500 dark:text-zinc-400">
                            Loading categories...
                        </p>
                    </div>
                </div>
            ) : filteredCategories.length > 0 ? (
                // Mobile: 1 | Tablet: 2 | Desktop: 3
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredCategories.map((category) => {
                        const busy = actionId === category._id;

                        return (
                            <div
                                key={category._id}
                                className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                {/* Image */}

                                <div className="relative flex h-40 items-center justify-center overflow-hidden bg-slate-100 dark:bg-zinc-800 sm:h-44">
                                    {category.image ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            className="h-full w-full object-cover transition duration-300 hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center text-slate-300 dark:text-zinc-600">
                                            <ImageIcon size={42} />

                                            <span className="mt-2 text-xs">
                                                No category image
                                            </span>
                                        </div>
                                    )}

                                    <span
                                        className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] font-semibold sm:text-xs ${category.status === "ACTIVE"
                                                ? "bg-green-100 text-green-700 dark:bg-green-950/70 dark:text-green-400"
                                                : "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300"
                                            }`}
                                    >
                                        {category.status}
                                    </span>
                                </div>

                                {/* Content */}

                                <div className="flex flex-1 flex-col p-4 sm:p-5">
                                    <div>
                                        <h3 className="break-words text-base font-bold text-slate-900 dark:text-zinc-100 sm:text-lg">
                                            {category.name}
                                        </h3>

                                        <p className="mt-1 break-all text-[10px] text-slate-400 dark:text-zinc-500 sm:text-xs">
                                            /{category.slug}
                                        </p>
                                    </div>

                                    <p className="mt-3 min-h-10 text-xs leading-5 text-slate-500 dark:text-zinc-400 sm:text-sm">
                                        {category.description ||
                                            "No description provided."}
                                    </p>

                                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-zinc-800">
                                        <button
                                            onClick={() =>
                                                void toggleStatus(category)
                                            }
                                            disabled={busy}
                                            className="flex items-center gap-1.5 text-xs font-medium text-slate-600 transition hover:text-green-700 disabled:opacity-50 dark:text-zinc-400 dark:hover:text-green-400 sm:text-sm"
                                        >
                                            {busy ? (
                                                <Loader2
                                                    size={19}
                                                    className="animate-spin"
                                                />
                                            ) : category.status === "ACTIVE" ? (
                                                <ToggleRight
                                                    size={21}
                                                    className="text-green-600"
                                                />
                                            ) : (
                                                <ToggleLeft size={21} />
                                            )}

                                            {category.status === "ACTIVE"
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() =>
                                                    openEditModal(category)
                                                }
                                                disabled={busy}
                                                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-[11px] font-semibold text-slate-600 transition hover:border-green-300 hover:bg-green-50 hover:text-green-700 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-green-800 dark:hover:bg-green-950/30 dark:hover:text-green-400 sm:gap-1.5 sm:px-3 sm:text-xs"
                                            >
                                                <Pencil size={13} />
                                                Edit
                                            </button>

                                            <button
                                                onClick={() =>
                                                    openDeleteModal(category)
                                                }
                                                disabled={busy}
                                                className="flex items-center gap-1 rounded-lg border border-red-100 px-2.5 py-2 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30 sm:gap-1.5 sm:px-3 sm:text-xs"
                                            >
                                                <Trash2 size={13} />
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900 sm:py-16">
                    <FolderOpen
                        size={40}
                        className="mx-auto text-slate-300 dark:text-zinc-600"
                    />

                    <h3 className="mt-3 font-semibold text-slate-800 dark:text-zinc-100">
                        No categories found
                    </h3>

                    <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400 sm:text-sm">
                        Try changing your filters or create a new category.
                    </p>

                    {categories.length === 0 && (
                        <button
                            onClick={openCreateModal}
                            className="mt-5 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                            Create Your First Category
                        </button>
                    )}
                </div>
            )}

            {/* Create / Edit Modal */}

            {modalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900 sm:px-5">
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100 sm:text-lg">
                                    {editingCategory
                                        ? "Edit Category"
                                        : "Create New Category"}
                                </h2>

                                <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400 sm:text-xs">
                                    Add marketplace product category information.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                disabled={submitting}
                                aria-label="Close modal"
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4 p-4 sm:p-5"
                        >
                            <Field label="Category Name">
                                <input
                                    required
                                    minLength={2}
                                    maxLength={50}
                                    value={form.name}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            name: event.target.value,
                                        })
                                    }
                                    placeholder="e.g. Fresh Fruits"
                                    className="form-input"
                                />
                            </Field>

                            <Field label="Description">
                                <textarea
                                    rows={3}
                                    maxLength={300}
                                    value={form.description}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            description: event.target.value,
                                        })
                                    }
                                    placeholder="Write a short category description..."
                                    className="form-input resize-none"
                                />

                                <p className="text-right text-xs text-slate-400 dark:text-zinc-500">
                                    {form.description.length}/300
                                </p>
                            </Field>

                            <Field label="Category Image URL (Optional)">
                                <input
                                    type="url"
                                    value={form.image}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            image: event.target.value,
                                        })
                                    }
                                    placeholder="https://example.com/image.jpg"
                                    className="form-input"
                                />
                            </Field>

                            {form.image.trim() && (
                                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-700">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={form.image}
                                        alt="Category preview"
                                        className="h-40 w-full object-cover"
                                    />
                                </div>
                            )}

                            <div className="rounded-xl border border-green-100 bg-green-50 p-3 text-xs leading-5 text-green-800 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-300">
                                <strong>Note:</strong> Only active categories
                                will be available to Store Managers when adding
                                products and to customers in the Shop page.
                            </div>

                            {error && (
                                <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400 sm:text-sm">
                                    {error}
                                </p>
                            )}

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 dark:border-zinc-800 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={submitting}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting && (
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />
                                    )}

                                    {submitting
                                        ? "Saving..."
                                        : editingCategory
                                            ? "Save Changes"
                                            : "Create Category"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Dialog */}

            {deleteModalOpen && deletingCategory && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeDeleteModal();
                        }
                    }}
                >
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900 sm:p-6">
                        <div className="flex justify-center">
                            <div className="rounded-full bg-red-50 p-4 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                                <AlertTriangle size={30} />
                            </div>
                        </div>

                        <div className="mt-5 text-center">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                                Delete Category?
                            </h2>

                            <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-zinc-400 sm:text-sm">
                                Are you sure you want to delete{" "}
                                <strong className="text-slate-800 dark:text-zinc-200">
                                    {deletingCategory.name}
                                </strong>
                                ? This action cannot be undone.
                            </p>

                            <p className="mt-3 rounded-lg border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                                If products are using this category, the
                                deletion will be rejected.
                            </p>
                        </div>

                        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={closeDeleteModal}
                                disabled={actionId === deletingCategory._id}
                                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={() => void handleDeleteCategory()}
                                disabled={actionId === deletingCategory._id}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {actionId === deletingCategory._id ? (
                                    <>
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={17} />
                                        Delete Category
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                .form-input {
                    width: 100%;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    background: #f8fafc;
                    color: #1e293b;
                    padding: 11px 12px;
                    font-size: 13px;
                    outline: none;
                    transition: border-color 0.2s;
                    color-scheme: light;
                }

                .form-input:focus {
                    border-color: #16a34a;
                }

                :global(.dark) .form-input {
                    border-color: #3f3f46;
                    background: #27272a;
                    color: #f4f4f5;
                    color-scheme: dark;
                }

                :global(.dark) .form-input::placeholder {
                    color: #71717a;
                }

                :global(.dark) .form-input:focus {
                    border-color: #16a34a;
                }
            `}</style>
        </div>
    );
}

// ============================================
// Reusable Components
// ============================================

function StatCard({
    title,
    value,
    icon,
    color,
}: {
    title: string;
    value: string;
    icon: ReactNode;
    color: "green" | "blue" | "orange";
}) {
    const styles = {
        green: "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400",
        blue: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",
        orange: "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400",
    };

    return (
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
            <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-medium leading-4 text-slate-500 dark:text-zinc-400 sm:text-sm">
                    {title}
                </p>

                <div className={`shrink-0 rounded-xl p-2 sm:p-3 ${styles[color]}`}>
                    {icon}
                </div>
            </div>

            <p className="mt-3 break-words text-xl font-bold text-slate-900 dark:text-zinc-100 sm:mt-4 sm:text-2xl">
                {value}
            </p>
        </div>
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <label className="block space-y-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300 sm:text-sm">
                {label}
            </span>
            {children}
        </label>
    );
}
