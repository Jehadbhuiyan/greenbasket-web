
"use client";

import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from "react";
import Image from "next/image";
import {
    ArrowRight,
    BadgeCheck,
    Building2,
    CalendarDays,
    Camera,
    Check,
    Clock3,
    ImagePlus,
    Leaf,
    LockKeyhole,
    Mail,
    MapPin,
    Phone,
    Save,
    ShieldCheck,
    Sparkles,
    Store,
    UserRound,
    X,
} from "lucide-react";
import { toast } from "sonner";

import {
    getCurrentSession,
    updateUserProfile,
} from "@/lib/api/auth.api";
import { getMyStore } from "@/lib/api/store.api";

import type { AuthUser } from "@/lib/types/auth.types";
import type { Store as StoreType } from "@/lib/types/store.types";

interface ProfileForm {
    name: string;
    email: string;
    phone: string;
    image: string | null;
    role: string;
}

const initialProfile: ProfileForm = {
    name: "",
    email: "",
    phone: "",
    image: null,
    role: "STORE_MANAGER",
};

function formatDate(date?: string) {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Not available";
    }

    return parsedDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

function formatStatus(status?: string) {
    if (!status) return "Unknown";

    return status
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function InfoRow({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value?: string | null;
    icon: React.ElementType;
}) {
    return (
        <div>
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                {label}
            </p>

            <div className="flex items-start gap-2">
                <Icon
                    size={17}
                    className="mt-0.5 shrink-0 text-emerald-700"
                />

                <p className="break-words text-sm font-semibold text-gray-800">
                    {value || "Not available"}
                </p>
            </div>
        </div>
    );
}

export default function ManagerProfilePage() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [profile, setProfile] =
        useState<ProfileForm>(initialProfile);

    const [originalProfile, setOriginalProfile] =
        useState<ProfileForm>(initialProfile);

    const [store, setStore] = useState<StoreType | null>(null);

    const [storeError, setStoreError] = useState("");

    const [selectedImage, setSelectedImage] =
        useState<File | null>(null);

    const [previewImage, setPreviewImage] =
        useState<string | null>(null);

    const [imageFailed, setImageFailed] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Load profile and store information
    useEffect(() => {
        let active = true;

        const loadProfile = async () => {
            try {
                const [sessionResult, storeResult] =
                    await Promise.allSettled([
                        getCurrentSession(),
                        getMyStore(),
                    ]);

                if (!active) return;

                if (
                    sessionResult.status === "rejected" ||
                    !sessionResult.value?.user
                ) {
                    toast.error("Unable to load manager profile.");
                    return;
                }

                const user =
                    sessionResult.value.user as AuthUser;

                const userProfile: ProfileForm = {
                    name: user.name || "",
                    email: user.email || "",
                    phone: user.phone || "",
                    image: user.image || null,
                    role: user.role || "STORE_MANAGER",
                };

                setProfile(userProfile);
                setOriginalProfile(userProfile);

                if (storeResult.status === "fulfilled") {
                    setStore(storeResult.value.data.store);
                    setStoreError("");
                } else {
                    setStoreError(
                        storeResult.reason instanceof Error
                            ? storeResult.reason.message
                            : "Unable to retrieve store information.",
                    );
                }
            } catch (error) {
                if (active) {
                    toast.error(
                        error instanceof Error
                            ? error.message
                            : "Something went wrong.",
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadProfile();

        return () => {
            active = false;
        };
    }, []);

    // Cleanup preview URL
    useEffect(() => {
        return () => {
            if (previewImage) {
                URL.revokeObjectURL(previewImage);
            }
        };
    }, [previewImage]);

    // Select profile image
    const handleImageChange = (
        event: ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be smaller than 5MB.");
            event.target.value = "";
            return;
        }

        setSelectedImage(file);
        setPreviewImage(URL.createObjectURL(file));
        setImageFailed(false);

        toast.success("Profile image selected.");
    };

    // Save profile
    const handleSave = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (!profile.name.trim()) {
            toast.error("Name is required.");
            return;
        }

        if (
            profile.phone &&
            !/^[0-9+\-\s]{7,20}$/.test(profile.phone)
        ) {
            toast.error("Please enter a valid phone number.");
            return;
        }

        const nameChanged =
            profile.name.trim() !== originalProfile.name;

        const phoneChanged =
            profile.phone.trim() !== originalProfile.phone;

        if (!nameChanged && !phoneChanged && !selectedImage) {
            toast.info("No changes to save.");
            return;
        }

        try {
            setSaving(true);

            const response = await updateUserProfile({
                ...(nameChanged && {
                    name: profile.name.trim(),
                }),
                ...(phoneChanged && {
                    phone: profile.phone.trim(),
                }),
                ...(selectedImage && {
                    image: selectedImage,
                }),
            });

            const updatedUser = response.data.user;

            const updatedProfile: ProfileForm = {
                name: updatedUser.name || "",
                email: updatedUser.email || "",
                phone: updatedUser.phone || "",
                image: updatedUser.image || null,
                role: updatedUser.role || "STORE_MANAGER",
            };

            setProfile(updatedProfile);
            setOriginalProfile(updatedProfile);

            setSelectedImage(null);
            setPreviewImage(null);
            setImageFailed(false);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            toast.success(
                response.message ||
                "Profile updated successfully.",
            );
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update profile.",
            );
        } finally {
            setSaving(false);
        }
    };

    // Discard changes
    const handleCancel = () => {
        setProfile(originalProfile);
        setSelectedImage(null);
        setPreviewImage(null);
        setImageFailed(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        toast.info("Changes discarded.");
    };

    // Remove selected image
    const handleRemoveImage = () => {
        setSelectedImage(null);
        setPreviewImage(null);
        setImageFailed(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const initials = profile.name
        ? profile.name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase()
        : "GB";

    const avatar = previewImage || profile.image;

    const formattedDate = formatDate(store?.createdAt);
    const statusLabel = formatStatus(store?.status);

    if (loading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />

                    <p className="text-sm font-medium text-gray-500">
                        Loading manager profile...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#f5f8f6] px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-7">

                {/* Heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-700">
                            <Store size={16} />
                            Store Management
                        </div>

                        <h1 className="text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
                            Manager Profile
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Manage your personal account and store information.
                        </p>
                    </div>

                    <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 shadow-sm">
                        <ShieldCheck size={15} />
                        Manager Account
                    </div>
                </div>

                {/* Hero */}
                <section className="relative isolate overflow-hidden rounded-[28px] bg-[#062f25] shadow-xl shadow-emerald-950/10">
                    <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(52,211,153,0.25),transparent_32%),radial-gradient(circle_at_5%_100%,rgba(16,185,129,0.16),transparent_35%)]" />

                    <div className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full border border-white/10" />

                    <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center lg:px-11 lg:py-10">
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">

                            {/* Avatar */}
                            <div className="relative w-fit shrink-0">
                                <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-[5px] border-white/20 bg-emerald-700 text-3xl font-black text-white shadow-2xl ring-4 ring-emerald-400/20 sm:h-36 sm:w-36">
                                    {avatar && !imageFailed ? (
                                        <Image
                                            src={avatar}
                                            alt={profile.name || "Manager"}
                                            fill
                                            unoptimized
                                            sizes="144px"
                                            loading="eager"
                                            onError={() => {
                                                setImageFailed(true);
                                            }}
                                            className="object-cover"
                                        />
                                    ) : (
                                        initials
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    aria-label="Change profile image"
                                    className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-[#062f25] bg-emerald-400 text-emerald-950 shadow-lg transition hover:scale-110 hover:bg-emerald-300"
                                >
                                    <Camera size={17} />
                                </button>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleImageChange}
                                />
                            </div>

                            {/* Identity */}
                            <div className="min-w-0 space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200">
                                        Store Manager
                                    </span>

                                    <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80">
                                        <BadgeCheck size={12} />
                                        Business Account
                                    </span>
                                </div>

                                <div>
                                    <h2 className="break-words text-3xl font-black leading-tight tracking-[-0.04em] text-white sm:text-4xl lg:text-[42px]">
                                        {profile.name || "Welcome Manager"}
                                    </h2>

                                    <p className="mt-2 flex items-center gap-2 break-all text-sm font-medium text-emerald-100/70">
                                        <Mail size={15} className="shrink-0" />
                                        {profile.email}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <span className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                                        {store?.storeName || "My Store"}
                                    </span>

                                    <span className="flex items-center gap-1.5 text-xs text-emerald-200/70">
                                        <Sparkles size={13} />
                                        GreenBasket Partner
                                    </span>
                                </div>

                                <p className="text-xs text-emerald-100/50">
                                    Update your profile photo using the camera button.
                                </p>
                            </div>
                        </div>

                        {/* Hero Stats */}
                        <div className="grid grid-cols-2 gap-3 lg:w-64 lg:grid-cols-1">
                            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm">
                                <div className="mb-3 flex items-center gap-2 text-emerald-200">
                                    <Building2 size={17} />
                                    <span className="text-xs font-semibold">
                                        Store Status
                                    </span>
                                </div>

                                <p className="text-lg font-bold text-white">
                                    {statusLabel}
                                </p>

                                <p className="mt-1 text-[11px] text-white/50">
                                    Current store status
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm">
                                <div className="mb-3 flex items-center gap-2 text-emerald-200">
                                    <CalendarDays size={17} />
                                    <span className="text-xs font-semibold">
                                        Joined On
                                    </span>
                                </div>

                                <p className="text-sm font-bold text-white">
                                    {formattedDate}
                                </p>

                                <p className="mt-1 text-[11px] text-white/50">
                                    Store registration date
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-black/10 px-6 py-4 sm:px-10">
                        <div className="flex items-center gap-2 text-xs text-emerald-100/70">
                            <Check size={15} className="text-emerald-300" />
                            Your manager account is protected.
                        </div>

                        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-200/70">
                            <Leaf size={13} />
                            Growing business together.
                        </div>
                    </div>
                </section>

                {/* Main Content */}
                <div className="grid gap-6 lg:grid-cols-[1fr_350px]">

                    {/* Personal Information */}
                    <section className="overflow-hidden rounded-[24px] border border-gray-100 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                                    <UserRound size={21} />
                                </div>

                                <div>
                                    <h3 className="font-bold text-gray-950">
                                        Personal Information
                                    </h3>

                                    <p className="mt-0.5 text-xs text-gray-400">
                                        Manage your manager account details
                                    </p>
                                </div>
                            </div>

                            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                Editable
                            </span>
                        </div>

                        <form
                            onSubmit={handleSave}
                            className="space-y-6 p-5 sm:p-7"
                        >
                            <div className="grid gap-5 sm:grid-cols-2">

                                {/* Name */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="managerName"
                                        className="text-xs font-bold text-gray-700"
                                    >
                                        Full Name
                                    </label>

                                    <div className="relative">
                                        <UserRound
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            id="managerName"
                                            value={profile.name}
                                            onChange={(e) =>
                                                setProfile((prev) => ({
                                                    ...prev,
                                                    name: e.target.value,
                                                }))
                                            }
                                            placeholder="Your full name"
                                            className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50/70 pl-11 pr-4 text-sm font-medium text-gray-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="managerEmail"
                                        className="text-xs font-bold text-gray-700"
                                    >
                                        Email Address
                                    </label>

                                    <div className="relative">
                                        <Mail
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            id="managerEmail"
                                            value={profile.email}
                                            readOnly
                                            className="h-12 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 pl-11 pr-11 text-sm font-medium text-gray-500 outline-none"
                                        />

                                        <LockKeyhole
                                            size={14}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="managerPhone"
                                        className="text-xs font-bold text-gray-700"
                                    >
                                        Phone Number
                                    </label>

                                    <div className="relative">
                                        <Phone
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            id="managerPhone"
                                            type="tel"
                                            value={profile.phone}
                                            onChange={(e) =>
                                                setProfile((prev) => ({
                                                    ...prev,
                                                    phone: e.target.value,
                                                }))
                                            }
                                            placeholder="Your phone number"
                                            className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50/70 pl-11 pr-4 text-sm font-medium text-gray-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                                        />
                                    </div>
                                </div>

                                {/* Role */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="managerRole"
                                        className="text-xs font-bold text-gray-700"
                                    >
                                        Account Role
                                    </label>

                                    <div className="relative">
                                        <ShieldCheck
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            id="managerRole"
                                            value="Store Manager"
                                            readOnly
                                            className="h-12 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 pl-11 pr-4 text-sm font-medium text-gray-500 outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Selected Image */}
                            {selectedImage && (
                                <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
                                    <ImagePlus
                                        size={19}
                                        className="shrink-0 text-emerald-700"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-xs font-bold text-emerald-900">
                                            {selectedImage.name}
                                        </p>

                                        <p className="mt-0.5 text-[10px] text-emerald-700">
                                            New profile image selected
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                        aria-label="Remove selected image"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={saving}
                                    className="h-12 rounded-xl border border-gray-200 px-6 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Discard Changes
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-7 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={17} />
                                            Save Changes
                                            <ArrowRight size={15} />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </section>

                    {/* Sidebar */}
                    <aside className="space-y-5">

                        {/* Store Information */}
                        <section className="overflow-hidden rounded-[24px] border border-gray-100 bg-white shadow-sm">
                            <div className="border-b border-gray-100 p-5 sm:p-6">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                                        <Store size={21} />
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-gray-950">
                                            Store Information
                                        </h3>

                                        <p className="mt-0.5 text-[11px] text-gray-400">
                                            Your registered business details
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-5 p-5 sm:p-6">
                                {storeError ? (
                                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                                        <p className="text-xs font-bold text-amber-900">
                                            Store information unavailable
                                        </p>

                                        <p className="mt-2 break-words text-xs leading-relaxed text-amber-800">
                                            {storeError}
                                        </p>

                                        <p className="mt-2 text-[11px] text-amber-700">
                                            Please check the store API route and your login session.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <InfoRow
                                            label="Store Name"
                                            value={store?.storeName}
                                            icon={Building2}
                                        />

                                        <InfoRow
                                            label="Store Phone"
                                            value={store?.phone}
                                            icon={Phone}
                                        />

                                        <InfoRow
                                            label="Store Location"
                                            value={store?.location}
                                            icon={MapPin}
                                        />

                                        <InfoRow
                                            label="Registration Date"
                                            value={formattedDate}
                                            icon={CalendarDays}
                                        />

                                        <div className="border-t border-gray-100 pt-4">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-xs font-bold text-gray-600">
                                                    Store Status
                                                </span>

                                                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">
                                                    {statusLabel}
                                                </span>
                                            </div>
                                        </div>
                                    </>
                                )}

                                <p className="rounded-xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800">
                                    <LockKeyhole
                                        size={13}
                                        className="mr-1 inline"
                                    />
                                    Store details are currently view-only. Editing will be available after the store update API is implemented.
                                </p>
                            </div>
                        </section>

                        {/* Security */}
                        <section className="rounded-[24px] border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                    <ShieldCheck size={20} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-gray-950">
                                        Account Security
                                    </h3>

                                    <p className="text-[11px] text-gray-400">
                                        Your account protection
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {[
                                    {
                                        label: "Secure Session",
                                        status: "Active",
                                        icon: LockKeyhole,
                                    },
                                    {
                                        label: "Email Account",
                                        status: "Connected",
                                        icon: Mail,
                                    },
                                    {
                                        label: "Session Access",
                                        status: "Protected",
                                        icon: Clock3,
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex items-center justify-between rounded-xl bg-gray-50 p-3"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <item.icon
                                                size={16}
                                                className="text-emerald-700"
                                            />

                                            <span className="text-xs font-semibold text-gray-700">
                                                {item.label}
                                            </span>
                                        </div>

                                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                                            <Check size={12} />
                                            {item.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Brand Card */}
                        <section className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-br from-emerald-700 via-emerald-800 to-[#063c2e] p-6 text-white shadow-lg shadow-emerald-900/10">
                            <div className="absolute -right-8 -top-8 -z-10 h-36 w-36 rounded-full border border-white/10" />

                            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-emerald-200">
                                <Leaf size={23} />
                            </div>

                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200">
                                GreenBasket Partner
                            </p>

                            <h3 className="mt-2 text-xl font-black leading-snug">
                                Grow your business,
                                <br />
                                grow with us.
                            </h3>

                            <p className="mt-2 text-xs leading-relaxed text-emerald-100/70">
                                Manage your store, serve customers and build a better grocery experience.
                            </p>

                            <div className="mt-5 flex items-center gap-2 text-xs font-bold text-emerald-200">
                                <Sparkles size={14} />
                                Together for a fresher future
                            </div>
                        </section>
                    </aside>
                </div>

                {/* Privacy Footer */}
                <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                            <ShieldCheck size={18} />
                        </div>

                        <div>
                            <p className="text-xs font-bold text-emerald-950">
                                Your business information matters
                            </p>

                            <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/70">
                                Your account and store information are protected by GreenBasket security.
                            </p>
                        </div>
                    </div>

                    <span className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold text-emerald-700">
                        <LockKeyhole size={13} />
                        Privacy protected
                    </span>
                </div>
            </div>
        </main>
    );
}
