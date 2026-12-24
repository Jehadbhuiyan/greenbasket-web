
"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import {
    ArrowRight,
    BadgeCheck,
    Camera,
    Check,
    ChevronRight,
    CircleUserRound,
    Clock3,
    ImagePlus,
    Leaf,
    LockKeyhole,
    Mail,
    MapPin,
    Package,
    Phone,
    Save,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { getCurrentSession, updateUserProfile } from "@/lib/api/auth.api";
import type { AuthUser } from "@/lib/types/auth.types";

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
    role: "CUSTOMER",
};

export default function ProfilePage() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [profile, setProfile] = useState<ProfileForm>(initialProfile);
    const [originalProfile, setOriginalProfile] =
        useState<ProfileForm>(initialProfile);

    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let active = true;

        const loadProfile = async () => {
            try {
                const session = await getCurrentSession();

                if (!active) return;

                if (!session?.user) {
                    toast.error("Please login to view your profile.");
                    return;
                }

                const user = session.user as AuthUser;

                const userProfile: ProfileForm = {
                    name: user.name || "",
                    email: user.email || "",
                    phone: user.phone || "",
                    image: user.image || null,
                    role: user.role || "CUSTOMER",
                };

                setProfile(userProfile);
                setOriginalProfile(userProfile);
            } catch {
                if (active) {
                    toast.error("Failed to load profile.");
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

    useEffect(() => {
        return () => {
            if (previewImage) URL.revokeObjectURL(previewImage);
        };
    }, [previewImage]);

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB.");
            event.target.value = "";
            return;
        }

        if (previewImage) URL.revokeObjectURL(previewImage);

        const preview = URL.createObjectURL(file);

        setSelectedImage(file);
        setPreviewImage(preview);

        toast.success("Profile image selected.");
    };

    const handleInputChange = (
        field: "name" | "phone",
        value: string,
    ) => {
        setProfile((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleCancel = () => {
        setProfile(originalProfile);
        setSelectedImage(null);

        if (previewImage) {
            URL.revokeObjectURL(previewImage);
            setPreviewImage(null);
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        toast.info("Changes discarded.");
    };

    const handleSave = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!profile.name.trim()) {
            toast.error("Name is required.");
            return;
        }

        if (profile.phone && !/^[0-9+\-\s]{7,20}$/.test(profile.phone)) {
            toast.error("Please enter a valid phone number.");
            return;
        }

        const nameChanged = profile.name.trim() !== originalProfile.name;
        const phoneChanged = profile.phone.trim() !== originalProfile.phone;

        if (!nameChanged && !phoneChanged && !selectedImage) {
            toast.info("No changes to save.");
            return;
        }

        try {
            setSaving(true);

            const response = await updateUserProfile({
                ...(nameChanged && { name: profile.name.trim() }),
                ...(phoneChanged && { phone: profile.phone.trim() }),
                ...(selectedImage && { image: selectedImage }),
            });

            const updatedUser = response.data.user;

            const updatedProfile: ProfileForm = {
                name: updatedUser.name || "",
                email: updatedUser.email || "",
                phone: updatedUser.phone || "",
                image: updatedUser.image || null,
                role: updatedUser.role || "CUSTOMER",
            };

            setProfile(updatedProfile);
            setOriginalProfile(updatedProfile);
            setSelectedImage(null);

            if (previewImage) {
                URL.revokeObjectURL(previewImage);
                setPreviewImage(null);
            }

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            toast.success(response.message || "Profile updated successfully.");
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to update profile.";

            toast.error(message);
        } finally {
            setSaving(false);
        }
    };

    const avatar = previewImage || profile.image;

    const initials = profile.name
        ? profile.name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase()
        : "GB";

    const roleLabel = profile.role
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());

    if (loading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600 dark:border-emerald-950 dark:border-t-emerald-400" />
                    <p className="text-sm font-medium text-muted-foreground">
                        Loading your profile...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-background px-3 py-6 text-foreground sm:px-6 sm:py-8 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-7">

                {/* Page Heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                            <Leaf size={16} />
                            GreenBasket Account
                        </div>

                        <h1 className="text-2xl font-black tracking-tight text-gray-950 dark:text-foreground sm:text-3xl">
                            My Profile
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500 dark:text-muted-foreground">
                            Manage your personal information and account settings.
                        </p>
                    </div>

                    <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 shadow-sm dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:shadow-none">
                        <ShieldCheck size={15} />
                        Secure Account
                    </div>
                </div>

                {/* Premium Profile Hero */}
                <section className="relative isolate overflow-hidden rounded-[28px] bg-[#062f25] shadow-xl shadow-emerald-950/10">
                    <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(52,211,153,0.25),transparent_32%),radial-gradient(circle_at_5%_100%,rgba(16,185,129,0.16),transparent_35%)]" />

                    <div className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full border border-white/10" />
                    <div className="absolute -right-8 -top-16 -z-10 h-56 w-56 rounded-full border border-white/10" />

                    <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center lg:px-11 lg:py-10">

                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                            {/* Avatar */}
                            <div className="relative w-fit shrink-0">
                                <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-[5px] border-white/20 bg-emerald-700 text-3xl font-black text-white shadow-2xl ring-4 ring-emerald-400/20 sm:h-36 sm:w-36">
                                    {avatar ? (
                                        <Image
                                            src={avatar}
                                            alt={profile.name || "Profile"}
                                            fill
                                            unoptimized
                                            className="object-cover"
                                            sizes="144px"
                                        />
                                    ) : (
                                        initials
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-[#062f25] bg-emerald-400 text-emerald-950 shadow-lg transition hover:scale-110 hover:bg-emerald-300"
                                    aria-label="Change profile image"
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

                            {/* User Info */}
                            <div className="min-w-0 space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200">
                                        Account Profile
                                    </span>

                                    <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80">
                                        <BadgeCheck size={12} />
                                        Verified Account
                                    </span>
                                </div>

                                <div>
                                    <h2 className="break-words text-3xl font-black leading-tight tracking-[-0.04em] text-white sm:text-4xl lg:text-[42px]">
                                        {profile.name || "Welcome"}
                                    </h2>

                                    <p className="mt-2 flex items-center gap-2 break-all text-sm font-medium text-emerald-100/70">
                                        <Mail size={15} className="shrink-0" />
                                        {profile.email}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <span className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                                        {roleLabel}
                                    </span>

                                    <span className="flex items-center gap-1.5 text-xs text-emerald-200/70">
                                        <Sparkles size={13} />
                                        GreenBasket Member
                                    </span>
                                </div>

                                <p className="text-xs text-emerald-100/50">
                                    Click the camera icon to update your profile photo.
                                </p>
                            </div>
                        </div>

                        {/* Hero Side */}
                        <div className="grid grid-cols-2 gap-3 lg:w-64 lg:grid-cols-1">
                            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm">
                                <div className="mb-3 flex items-center gap-2 text-emerald-200">
                                    <CircleUserRound size={17} />
                                    <span className="text-xs font-semibold">
                                        Account Type
                                    </span>
                                </div>
                                <p className="text-lg font-bold text-white">
                                    {roleLabel}
                                </p>
                                <p className="mt-1 text-[11px] text-white/50">
                                    Your account role
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm">
                                <div className="mb-3 flex items-center gap-2 text-emerald-200">
                                    <ShieldCheck size={17} />
                                    <span className="text-xs font-semibold">
                                        Security
                                    </span>
                                </div>
                                <p className="text-lg font-bold text-white">
                                    Protected
                                </p>
                                <p className="mt-1 text-[11px] text-white/50">
                                    Secure account access
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-black/10 px-6 py-4 sm:px-10">
                        <div className="flex items-center gap-2 text-xs text-emerald-100/70">
                            <Check size={15} className="text-emerald-300" />
                            Your information is securely stored.
                        </div>

                        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-200/70">
                            <Leaf size={13} />
                            Fresh living, better shopping.
                        </div>
                    </div>
                </section>

                {/* Main Content */}
                <div className="grid gap-6 lg:grid-cols-[1fr_340px]">

                    {/* Personal Information */}
                    <section className="overflow-hidden rounded-[24px] border border-gray-100 bg-white shadow-sm dark:border-border dark:bg-card dark:shadow-none">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 dark:border-border sm:px-7">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    <UserRound size={21} />
                                </div>

                                <div>
                                    <h3 className="font-bold text-gray-950 dark:text-foreground">
                                        Personal Information
                                    </h3>
                                    <p className="mt-0.5 text-xs text-gray-400 dark:text-muted-foreground">
                                        Update your personal details
                                    </p>
                                </div>
                            </div>

                            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                Editable
                            </span>
                        </div>

                        <form onSubmit={handleSave} className="space-y-6 p-5 sm:p-7">
                            <div className="grid gap-5 sm:grid-cols-2">
                                {/* Full Name */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="fullName"
                                        className="text-xs font-bold text-gray-700 dark:text-foreground"
                                    >
                                        Full Name
                                    </label>

                                    <div className="relative">
                                        <UserRound
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                                        />
                                        <input
                                            id="fullName"
                                            type="text"
                                            value={profile.name}
                                            onChange={(e) =>
                                                handleInputChange("name", e.target.value)
                                            }
                                            placeholder="Enter your full name"
                                            className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50/70 pl-11 pr-4 text-sm font-medium text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:bg-muted"
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="email"
                                        className="text-xs font-bold text-gray-700 dark:text-foreground"
                                    >
                                        Email Address
                                    </label>

                                    <div className="relative">
                                        <Mail
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                                        />
                                        <input
                                            id="email"
                                            type="email"
                                            value={profile.email}
                                            readOnly
                                            className="h-12 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100/80 pl-11 pr-4 text-sm font-medium text-gray-500 outline-none dark:border-border dark:bg-muted dark:text-muted-foreground"
                                        />
                                        <LockKeyhole
                                            size={14}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                                        />
                                    </div>

                                    <p className="text-[10px] text-gray-400 dark:text-muted-foreground">
                                        Email address cannot be changed here.
                                    </p>
                                </div>

                                {/* Phone */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="phone"
                                        className="text-xs font-bold text-gray-700 dark:text-foreground"
                                    >
                                        Phone Number
                                    </label>

                                    <div className="relative">
                                        <Phone
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                                        />
                                        <input
                                            id="phone"
                                            type="tel"
                                            value={profile.phone}
                                            onChange={(e) =>
                                                handleInputChange("phone", e.target.value)
                                            }
                                            placeholder="Enter your phone number"
                                            className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50/70 pl-11 pr-4 text-sm font-medium text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:bg-muted"
                                        />
                                    </div>
                                </div>

                                {/* Account Role */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="accountRole"
                                        className="text-xs font-bold text-gray-700 dark:text-foreground"
                                    >
                                        Account Role
                                    </label>

                                    <div className="relative">
                                        <ShieldCheck
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground"
                                        />
                                        <input
                                            id="accountRole"
                                            type="text"
                                            value={roleLabel}
                                            readOnly
                                            className="h-12 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100/80 pl-11 pr-4 text-sm font-medium text-gray-500 outline-none dark:border-border dark:bg-muted dark:text-muted-foreground"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Selected Image */}
                            {selectedImage && (
                                <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                                    <ImagePlus
                                        size={19}
                                        className="shrink-0 text-emerald-700 dark:text-emerald-400"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-xs font-bold text-emerald-900 dark:text-emerald-300">
                                            {selectedImage.name}
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-emerald-700 dark:text-emerald-400">
                                            New profile image selected
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedImage(null);
                                            if (previewImage) {
                                                URL.revokeObjectURL(previewImage);
                                                setPreviewImage(null);
                                            }
                                            if (fileInputRef.current) {
                                                fileInputRef.current.value = "";
                                            }
                                        }}
                                        className="rounded-lg px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}

                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 dark:border-border sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={saving}
                                    className="h-12 rounded-xl border border-gray-200 px-6 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-border dark:text-muted-foreground dark:hover:bg-muted"
                                >
                                    Discard Changes
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-7 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-800 hover:shadow-emerald-700/30 disabled:cursor-not-allowed disabled:opacity-60"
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

                    {/* Right Sidebar */}
                    <aside className="space-y-5">

                        {/* Security Card */}
                        <section className="rounded-[24px] border border-gray-100 bg-white p-5 shadow-sm dark:border-border dark:bg-card dark:shadow-none sm:p-6">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    <ShieldCheck size={20} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-gray-950 dark:text-foreground">
                                        Account Security
                                    </h3>
                                    <p className="text-[11px] text-gray-400 dark:text-muted-foreground">
                                        Your account protection
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3 dark:bg-muted/60">
                                    <div className="flex items-center gap-2.5">
                                        <LockKeyhole size={16} className="text-emerald-700 dark:text-emerald-400" />
                                        <span className="text-xs font-semibold text-gray-700 dark:text-foreground">
                                            Secure Session
                                        </span>
                                    </div>
                                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                        <Check size={12} />
                                        Active
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3 dark:bg-muted/60">
                                    <div className="flex items-center gap-2.5">
                                        <Mail size={16} className="text-emerald-700 dark:text-emerald-400" />
                                        <span className="text-xs font-semibold text-gray-700 dark:text-foreground">
                                            Email Account
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                        Connected
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3 dark:bg-muted/60">
                                    <div className="flex items-center gap-2.5">
                                        <Clock3 size={16} className="text-emerald-700 dark:text-emerald-400" />
                                        <span className="text-xs font-semibold text-gray-700 dark:text-foreground">
                                            Session Access
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                        Protected
                                    </span>
                                </div>
                            </div>
                        </section>

                        {/* Account Details */}
                        <section className="rounded-[24px] border border-gray-100 bg-white p-5 shadow-sm dark:border-border dark:bg-card dark:shadow-none sm:p-6">
                            <h3 className="mb-4 text-sm font-bold text-gray-950 dark:text-foreground">
                                Account Overview
                            </h3>

                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                                        <ShoppingBag size={18} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-bold text-gray-800 dark:text-foreground">
                                            Shopping Account
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-gray-400 dark:text-muted-foreground">
                                            Manage your shopping experience
                                        </p>
                                    </div>
                                    <ChevronRight size={16} className="text-gray-300 dark:text-muted-foreground" />
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                                        <Package size={18} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-bold text-gray-800 dark:text-foreground">
                                            Order History
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-gray-400 dark:text-muted-foreground">
                                            Keep track of your orders
                                        </p>
                                    </div>
                                    <ChevronRight size={16} className="text-gray-300 dark:text-muted-foreground" />
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
                                        <MapPin size={18} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-bold text-gray-800 dark:text-foreground">
                                            Delivery Address
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-gray-400 dark:text-muted-foreground">
                                            Delivery address management
                                        </p>
                                    </div>
                                    <ChevronRight size={16} className="text-gray-300 dark:text-muted-foreground" />
                                </div>
                            </div>
                        </section>

                        {/* Premium GreenBasket Card */}
                        <section className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-br from-emerald-700 via-emerald-800 to-[#063c2e] p-6 text-white shadow-lg shadow-emerald-900/10">
                            <div className="absolute -right-8 -top-8 -z-10 h-36 w-36 rounded-full border border-white/10" />
                            <div className="absolute -right-1 -top-1 -z-10 h-20 w-20 rounded-full border border-white/10" />

                            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-emerald-200">
                                <Leaf size={23} />
                            </div>

                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200">
                                GreenBasket
                            </p>

                            <h3 className="mt-2 text-xl font-black leading-snug">
                                Fresh choices,
                                <br />
                                better living.
                            </h3>

                            <p className="mt-2 text-xs leading-relaxed text-emerald-100/70">
                                Your everyday grocery partner. Freshness and quality,
                                delivered to your doorstep.
                            </p>

                            <div className="mt-5 flex items-center gap-2 text-xs font-bold text-emerald-200">
                                <Sparkles size={14} />
                                Made for a fresher lifestyle
                            </div>
                        </section>
                    </aside>
                </div>

                {/* Bottom Privacy Banner */}
                <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm dark:bg-emerald-500/10 dark:text-emerald-400 dark:shadow-none">
                            <ShieldCheck size={18} />
                        </div>

                        <div>
                            <p className="text-xs font-bold text-emerald-950 dark:text-emerald-300">
                                Your privacy matters to us
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/70 dark:text-emerald-200/70">
                                Your personal information is used to provide a better
                                shopping and delivery experience.
                            </p>
                        </div>
                    </div>

                    <span className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                        <LockKeyhole size={13} />
                        Privacy protected
                    </span>
                </div>

            </div>
        </main>
    );
}
