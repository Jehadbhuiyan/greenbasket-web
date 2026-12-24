
"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    ArrowLeft,
    ImagePlus,
    Loader2,
    PackagePlus,
    UploadCloud,
    X,
} from "lucide-react";
import { toast } from "sonner";

import {
    createProduct,
    getCategories,
    uploadProductImage,
    type Category,
    type CreateProductPayload,
} from "@/lib/api/product.api";

const productFormSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(2, "Product name must be at least 2 characters")
            .max(100),

        description: z
            .string()
            .trim()
            .min(10, "Description must be at least 10 characters")
            .max(1000),

        price: z.coerce.number().positive("Price must be greater than 0"),

        discountPrice: z.string().optional(),

        categoryId: z.string().min(1, "Please select a category"),

        stock: z
            .coerce.number()
            .int("Stock must be a whole number")
            .min(0, "Stock cannot be negative"),

        unit: z.enum([
            "KG",
            "GRAM",
            "LITER",
            "ML",
            "PIECE",
            "PACK",
            "DOZEN",
        ]),
    })
    .superRefine((data, context) => {
        const discount = data.discountPrice?.trim();

        if (!discount) return;

        const discountNumber = Number(discount);

        if (!Number.isFinite(discountNumber) || discountNumber <= 0) {
            context.addIssue({
                code: "custom",
                message: "Enter a valid discount price",
                path: ["discountPrice"],
            });
            return;
        }

        if (discountNumber >= data.price) {
            context.addIssue({
                code: "custom",
                message: "Discount price must be lower than regular price",
                path: ["discountPrice"],
            });
        }
    });

type ProductFormInput = z.input<typeof productFormSchema>;
type ProductFormValues = z.output<typeof productFormSchema>;

const units = [
    "KG",
    "GRAM",
    "LITER",
    "ML",
    "PIECE",
    "PACK",
    "DOZEN",
] as const;

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 dark:border-gray-700 dark:bg-[#18181b] dark:text-white dark:placeholder:text-gray-500 dark:focus:border-green-500";

const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300";

const sectionClass =
    "rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-[#18181b] sm:p-7";

export default function AddProductPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [categories, setCategories] = useState<Category[]>([]);
    const [categoryLoading, setCategoryLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ProductFormInput, unknown, ProductFormValues>({
        resolver: zodResolver(productFormSchema),
        defaultValues: {
            name: "",
            description: "",
            price: undefined,
            discountPrice: "",
            categoryId: "",
            stock: 0,
            unit: "KG",
        },
    });

    // Load active categories
    useEffect(() => {
        const loadCategories = async () => {
            try {
                setCategoryLoading(true);

                const response = await getCategories();
                setCategories(response.data.categories);
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load categories",
                );
            } finally {
                setCategoryLoading(false);
            }
        };

        loadCategories();
    }, []);

    // Clean up image preview URL
    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    // Handle image selection
    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5 MB.");
            event.target.value = "";
            return;
        }

        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
    };

    // Remove selected image
    const removeImage = () => {
        setSelectedImage(null);
        setImagePreview("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Submit product
    const onSubmit = async (data: ProductFormValues) => {
        if (!selectedImage) {
            toast.error("Please select a product image.");
            return;
        }

        try {
            setSubmitting(true);

            toast.loading("Uploading product image...", {
                id: "product-submit",
            });

            const imageUrl = await uploadProductImage(selectedImage);

            const payload: CreateProductPayload = {
                name: data.name.trim(),
                description: data.description.trim(),
                price: data.price,
                discountPrice: data.discountPrice?.trim()
                    ? Number(data.discountPrice)
                    : null,
                image: imageUrl,
                categoryId: data.categoryId,
                stock: data.stock,
                unit: data.unit,
            };

            const response = await createProduct(payload);

            toast.success(
                response.message || "Product created successfully!",
                { id: "product-submit" },
            );

            router.push("/manager/products");
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to create product",
                { id: "product-submit" },
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto w-full max-w-5xl space-y-6 pb-10 text-gray-900 transition-colors dark:text-foreground">

            {/* Page heading */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-[#18181b] dark:text-gray-300 dark:hover:bg-gray-800"
                        aria-label="Go back"
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                            Add New Product
                        </h1>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Add a product to your store inventory.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 self-start rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                    <PackagePlus size={16} />
                    Product Management
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

                {/* Basic information */}

                <section className={sectionClass}>
                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Basic Information
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Provide the product name and description.
                        </p>
                    </div>

                    <div className="space-y-5">
                        <div>
                            <label className={labelClass}>
                                Product Name <span className="text-red-500">*</span>
                            </label>

                            <input
                                {...register("name")}
                                placeholder="e.g. Fresh Organic Tomatoes"
                                className={inputClass}
                            />

                            {errors.name && (
                                <p className="mt-1.5 text-xs text-red-500">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>
                                Product Description <span className="text-red-500">*</span>
                            </label>

                            <textarea
                                {...register("description")}
                                rows={5}
                                placeholder="Describe your product, its quality and details..."
                                className={`${inputClass} resize-y`}
                            />

                            {errors.description && (
                                <p className="mt-1.5 text-xs text-red-500">
                                    {errors.description.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Product image */}

                <section className={sectionClass}>
                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Product Image
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Upload a clear product photo. Maximum size 5 MB.
                        </p>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                    />

                    {imagePreview ? (
                        <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-[#202024]">
                            <div className="relative aspect-[4/3] w-full">
                                <Image
                                    src={imagePreview}
                                    alt="Product preview"
                                    fill
                                    unoptimized
                                    className="object-contain p-3"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={removeImage}
                                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:bg-red-50 dark:bg-gray-800 dark:hover:bg-gray-700"
                                aria-label="Remove image"
                            >
                                <X size={18} />
                            </button>

                            <div className="border-t border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-[#18181b]">
                                <p className="truncate text-sm font-medium text-gray-700 dark:text-gray-200">
                                    {selectedImage?.name}
                                </p>

                                <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                                    {selectedImage
                                        ? `${(selectedImage.size / 1024 / 1024).toFixed(2)} MB`
                                        : ""}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex min-h-52 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 px-5 py-8 text-center transition hover:border-green-400 hover:bg-green-50/50 dark:border-gray-700 dark:bg-[#202024] dark:hover:border-green-500 dark:hover:bg-green-500/5"
                        >
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                <ImagePlus size={27} />
                            </div>

                            <span className="text-sm font-bold text-gray-800 dark:text-gray-200">
                                Select Product Image
                            </span>

                            <span className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                JPG, PNG or WEBP · Up to 5 MB
                            </span>

                            <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
                                <UploadCloud size={16} />
                                Choose Image
                            </span>
                        </button>
                    )}
                </section>

                {/* Category and pricing */}

                <section className={sectionClass}>
                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Category & Pricing
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Select a category and set your product price.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className={labelClass}>
                                Product Category <span className="text-red-500">*</span>
                            </label>

                            <select
                                {...register("categoryId")}
                                disabled={categoryLoading}
                                className={inputClass}
                            >
                                <option value="">
                                    {categoryLoading
                                        ? "Loading categories..."
                                        : "Select a category"}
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

                            {errors.categoryId && (
                                <p className="mt-1.5 text-xs text-red-500">
                                    {errors.categoryId.message}
                                </p>
                            )}

                            {!categoryLoading && categories.length === 0 && (
                                <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">
                                    No active categories found. Please contact the administrator.
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>
                                Regular Price (৳) <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                {...register("price")}
                                placeholder="e.g. 120"
                                className={inputClass}
                            />

                            {errors.price && (
                                <p className="mt-1.5 text-xs text-red-500">
                                    {errors.price.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>
                                Discount Price (৳)
                                <span className="ml-1 font-normal text-gray-400 dark:text-gray-500">
                                    Optional
                                </span>
                            </label>

                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                {...register("discountPrice")}
                                placeholder="e.g. 100"
                                className={inputClass}
                            />

                            {errors.discountPrice && (
                                <p className="mt-1.5 text-xs text-red-500">
                                    {errors.discountPrice.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Inventory */}

                <section className={sectionClass}>
                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Inventory Information
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Set the available stock and selling unit.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>
                                Stock Quantity <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="number"
                                min="0"
                                step="1"
                                {...register("stock")}
                                placeholder="e.g. 50"
                                className={inputClass}
                            />

                            {errors.stock && (
                                <p className="mt-1.5 text-xs text-red-500">
                                    {errors.stock.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>
                                Product Unit <span className="text-red-500">*</span>
                            </label>

                            <select
                                {...register("unit")}
                                className={inputClass}
                            >
                                {units.map((unit) => (
                                    <option key={unit} value={unit}>
                                        {unit}
                                    </option>
                                ))}
                            </select>

                            {errors.unit && (
                                <p className="mt-1.5 text-xs text-red-500">
                                    {errors.unit.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Actions */}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        disabled={submitting}
                        className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-[#18181b] dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            submitting ||
                            categoryLoading ||
                            categories.length === 0
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Adding Product...
                            </>
                        ) : (
                            <>
                                <PackagePlus size={18} />
                                Add Product
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
