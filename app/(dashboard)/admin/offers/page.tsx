
"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Image from "next/image";
import {
    ImagePlus,
    Trash2,
    Upload,
    Loader2,
    RefreshCw,
    Tag,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { createOffer, deleteOffer, getActiveOffer, Offer } from "@/lib/api/offer.api";

export default function AdminOffersPage() {
    const [offer, setOffer] = useState<Offer | null>(null);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchOffer = async () => {
        try {
            setIsLoading(true);

            const response = await getActiveOffer();

            setOffer(response.data ?? null);
        } catch (error) {
            console.error("Failed to fetch offer:", error);
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to load offer",
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchOffer();
    }, []);

    const handleImageChange = (
        event: ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB");
            return;
        }

        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setSelectedImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleRemoveSelectedImage = () => {
        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setSelectedImage(null);
        setPreview(null);
    };

    const handleCreateOffer = async () => {
        if (!selectedImage) {
            toast.error("Please select an offer image first");
            return;
        }

        try {
            setIsUploading(true);

            const response = await createOffer(selectedImage);

            if (!response.data) {
                throw new Error(
                    response.message || "Failed to create offer",
                );
            }

            setOffer(response.data);
            handleRemoveSelectedImage();

            toast.success(
                response.message || "Offer created successfully",
            );
        } catch (error) {
            console.error("Failed to create offer:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to create offer",
            );
        } finally {
            setIsUploading(false);
        }
    };

    const handleDeleteOffer = async () => {
        if (!offer) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete this offer?",
        );

        if (!confirmed) return;

        try {
            setIsDeleting(true);

            const response = await deleteOffer(offer._id);

            setOffer(null);

            toast.success(
                response.message || "Offer deleted successfully",
            );
        } catch (error) {
            console.error("Failed to delete offer:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to delete offer",
            );
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="min-h-screen space-y-8 bg-background p-4 sm:p-6 lg:p-8">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
                        <Tag className="h-4 w-4" />
                        Marketing Management
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Offer Management
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Manage promotional offers displayed to your customers.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchOffer}
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-muted disabled:opacity-50"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                    />
                    Refresh
                </button>
            </div>

            {/* Offer Status */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Current Offer
                            </p>

                            <h2 className="mt-2 text-2xl font-bold">
                                {isLoading ? "..." : offer ? "Active" : "None"}
                            </h2>
                        </div>

                        <div className="rounded-xl bg-primary/10 p-3 text-primary">
                            <ImagePlus className="h-6 w-6" />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Upload Limit
                            </p>

                            <h2 className="mt-2 text-2xl font-bold">
                                5 MB
                            </h2>
                        </div>

                        <div className="rounded-xl bg-primary/10 p-3 text-primary">
                            <Upload className="h-6 w-6" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Offer */}
            {!offer && (
                <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                    <div className="mb-6">
                        <h2 className="text-lg font-bold">
                            Create New Offer
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Upload an image to display as a promotional popup
                            on the customer website.
                        </p>
                    </div>

                    <label
                        htmlFor="offer-image"
                        className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/30 p-6 text-center transition hover:border-primary hover:bg-primary/5"
                    >
                        {preview ? (
                            <div className="relative w-full max-w-lg">
                                <div className="relative aspect-video overflow-hidden rounded-xl">
                                    <Image
                                        src={preview}
                                        alt="Offer preview"
                                        fill
                                        unoptimized
                                        className="object-contain"
                                    />
                                </div>

                                <p className="mt-3 text-sm font-medium">
                                    {selectedImage?.name}
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Click to select another image
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="mb-4 rounded-2xl bg-primary/10 p-4 text-primary">
                                    <Upload className="h-8 w-8" />
                                </div>

                                <p className="font-semibold">
                                    Click to upload offer image
                                </p>

                                <p className="mt-2 text-sm text-muted-foreground">
                                    PNG, JPG, WEBP (Maximum 5MB)
                                </p>
                            </>
                        )}
                    </label>

                    <input
                        id="offer-image"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={handleImageChange}
                    />

                    {selectedImage && (
                        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={handleCreateOffer}
                                disabled={isUploading}
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isUploading ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <Upload className="h-5 w-5" />
                                )}

                                {isUploading
                                    ? "Uploading..."
                                    : "Create Offer"}
                            </button>

                            <button
                                type="button"
                                onClick={handleRemoveSelectedImage}
                                disabled={isUploading}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-5 py-3 font-semibold transition hover:bg-muted disabled:opacity-50"
                            >
                                <X className="h-5 w-5" />
                                Remove Image
                            </button>
                        </div>
                    )}
                </section>
            )}

            {/* Existing Offer */}
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-bold">
                            Current Promotional Offer
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            This image is displayed to customers after login.
                        </p>
                    </div>

                    {offer && (
                        <span className="w-fit rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-600">
                            Active Offer
                        </span>
                    )}
                </div>

                {isLoading ? (
                    <div className="flex min-h-56 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : offer ? (
                    <div className="space-y-5">
                        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-muted">
                            <Image
                                src={offer.displayUrl || offer.imageUrl}
                                alt="Current promotional offer"
                                fill
                                unoptimized
                                className="object-contain"
                            />
                        </div>

                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <p className="text-sm font-semibold">
                                    Offer Image
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Created:{" "}
                                    {new Date(
                                        offer.createdAt,
                                    ).toLocaleString()}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleDeleteOffer}
                                disabled={isDeleting}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-destructive px-5 py-3 font-semibold text-destructive-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isDeleting ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <Trash2 className="h-5 w-5" />
                                )}

                                {isDeleting ? "Deleting..." : "Delete Offer"}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 p-6 text-center">
                        <ImagePlus className="mb-4 h-12 w-12 text-muted-foreground/50" />

                        <h3 className="font-semibold">
                            No Active Offer
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                            You have not created any promotional offer yet.
                            Upload an image above to get started.
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
}
