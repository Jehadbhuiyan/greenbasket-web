
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
    ArrowRight,
    Building2,
    Camera,
    Eye,
    EyeOff,
    Leaf,
    LockKeyhole,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    ShoppingBasket,
    Sparkles,
    Store,
    Truck,
    User,
    UserRound,
    X,
} from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
    registerSchema,
    type RegisterFormValues,
} from "@/lib/validations/register-schema";

import { registerUser } from "@/lib/api/auth.api";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function RegisterPage() {
    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [submitMessage, setSubmitMessage] = useState("");
    const [submitError, setSubmitError] = useState(false);
    const [imagePreview, setImagePreview] = useState("");
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        mode: "onTouched",
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            role: "CUSTOMER",
            storeName: "",
            phone: "",
            location: "",
        },
    });

    const accountType = watch("role");
    const selectedImage = watch("image");

    // ============================================
    // Google Sign Up
    // ============================================

    const handleGoogleSignUp = async () => {
        try {
            setIsGoogleLoading(true);

            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL: "http://localhost:3000/",
                errorCallbackURL: "http://localhost:3000/register",
            });

            if (error) {
                throw new Error(error.message);
            }
        } catch (error) {
            console.error("Google sign-up error:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Google sign-up failed. Please try again.",
            );

            setIsGoogleLoading(false);
        }
    };

    // ============================================
    // Image Preview
    // ============================================

    useEffect(() => {
        if (!selectedImage) {
            setImagePreview("");
            return;
        }

        const objectUrl = URL.createObjectURL(selectedImage);

        setImagePreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedImage]);

    // ============================================
    // Image Selection
    // ============================================

    const handleImageChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        setValue("image", file, {
            shouldValidate: true,
            shouldDirty: true,
            shouldTouch: true,
        });

        setSubmitMessage("");
        setSubmitError(false);

        event.target.value = "";
    };

    // ============================================
    // Remove Selected Image
    // ============================================

    const removeImage = () => {
        setValue("image", undefined, {
            shouldValidate: true,
            shouldDirty: true,
            shouldTouch: true,
        });

        setImagePreview("");
    };

    // ============================================
    // Form Submission
    // ============================================

    const onSubmit = async (data: RegisterFormValues) => {
        setSubmitMessage("");
        setSubmitError(false);

        try {
            await registerUser({
                name: data.name.trim(),
                email: data.email.trim().toLowerCase(),
                password: data.password,
                confirmPassword: data.confirmPassword,
                role: data.role,
                storeName: data.storeName,
                phone: data.phone,
                location: data.location,
                image: data.image,
            });

            toast.success(
                "Registration successful! Welcome to GreenBasket!",
            );

            window.dispatchEvent(new Event("auth-changed"));

            const redirectPath =
                data.role === "STORE_MANAGER"
                    ? "/manager/dashboard"
                    : "/";

            setSubmitMessage(
                "Registration successful! Redirecting...",
            );

            router.replace(redirectPath);
            router.refresh();
        } catch (error) {
            setSubmitError(true);

            const message =
                error instanceof Error
                    ? error.message
                    : "Registration failed. Please try again.";

            setSubmitMessage(message);
            toast.error(message);
        }
    };

    const inputClass =
        "h-13 w-full rounded-2xl border border-gray-200 bg-[#fafcfb] pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#16834a] focus:bg-white focus:ring-4 focus:ring-green-50 dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:border-emerald-500 dark:focus:bg-muted dark:focus:ring-emerald-500/10";

    const labelClass =
        "mb-2 block text-sm font-semibold text-gray-700 dark:text-foreground";

    const iconClass =
        "absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted-foreground";

    return (
        <main className="min-h-screen overflow-x-hidden bg-[#f5f8f5] transition-colors dark:bg-background lg:grid lg:grid-cols-2">

            {/* ================= DESKTOP BRANDING ================= */}

            <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#116b3a] p-12 text-white lg:flex xl:p-16">
                <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[45px] border-white/5" />

                <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-white/5" />

                <Link
                    href="/"
                    className="relative z-10 flex w-fit items-center gap-3"
                >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#16834a]">
                        <ShoppingBasket size={27} />
                    </div>

                    <span className="text-2xl font-extrabold">
                        Green<span className="text-[#b5f2c9]">Basket</span>
                    </span>
                </Link>

                <div className="relative z-10 max-w-xl">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-green-50">
                        <Sparkles size={16} />
                        Join our fresh community
                    </div>

                    <h1 className="text-5xl font-extrabold leading-tight xl:text-6xl">
                        Start Your
                        <br />
                        <span className="text-[#b5f2c9]">
                            Fresh Journey.
                        </span>
                    </h1>

                    <p className="mt-6 max-w-md text-lg leading-8 text-green-100">
                        Create your GreenBasket account and discover a
                        smarter way to shop fresh groceries from your
                        favorite local stores.
                    </p>

                    <div className="mt-12 grid grid-cols-3 gap-4">
                        {[
                            { icon: Leaf, title: "Fresh Products" },
                            { icon: Truck, title: "Fast Delivery" },
                            { icon: ShieldCheck, title: "Secure Shopping" },
                        ].map((item) => (
                            <div
                                key={item.title}
                                className="rounded-2xl border border-white/15 bg-white/10 p-4"
                            >
                                <item.icon
                                    size={25}
                                    className="mb-3 text-[#b5f2c9]"
                                />

                                <p className="text-sm font-semibold">
                                    {item.title}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <p className="relative z-10 text-sm text-green-100/70">
                    © {new Date().getFullYear()} GreenBasket. All rights
                    reserved.
                </p>
            </section>

            {/* ================= MOBILE HEADER ================= */}

            <section className="relative overflow-hidden bg-[#116b3a] px-5 pb-24 pt-7 text-white lg:hidden sm:px-8">
                <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border-[30px] border-white/5" />

                <div className="absolute -bottom-24 -left-16 h-52 w-52 rounded-full bg-white/5" />

                <div className="relative z-10 mx-auto max-w-md">
                    <Link
                        href="/"
                        className="flex w-fit items-center gap-2.5"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#16834a]">
                            <ShoppingBasket size={23} />
                        </div>

                        <span className="text-xl font-extrabold">
                            Green<span className="text-[#b5f2c9]">Basket</span>
                        </span>
                    </Link>

                    <div className="mt-9">
                        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-green-100">
                            <Leaf size={15} />
                            Join our community
                        </div>

                        <h1 className="text-[34px] font-extrabold leading-[1.13] tracking-tight sm:text-4xl">
                            Fresh starts.
                            <br />
                            <span className="text-[#b5f2c9]">
                                Better living.
                            </span>
                        </h1>

                        <p className="mt-3 max-w-xs text-sm leading-6 text-green-100">
                            Create your account and make everyday grocery
                            shopping easier.
                        </p>
                    </div>

                    <div className="absolute -bottom-4 right-5 flex h-24 w-24 rotate-6 items-center justify-center rounded-[28px] border border-white/20 bg-white/10 shadow-xl backdrop-blur-sm sm:right-10">
                        <ShoppingBasket
                            size={49}
                            strokeWidth={1.4}
                            className="text-[#d4f9df]"
                        />

                        <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#f59e0b] text-white shadow-md">
                            <Sparkles size={15} />
                        </span>
                    </div>
                </div>
            </section>

            {/* ================= REGISTER FORM ================= */}

            <section className="relative z-10 -mt-12 px-4 pb-8 sm:px-8 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:px-12 lg:py-12">
                <div className="mx-auto w-full max-w-md rounded-[28px] border border-gray-200 bg-white p-6 shadow-[0_15px_60px_rgba(20,70,40,0.09)] transition-colors dark:border-border dark:bg-card dark:shadow-none sm:p-9 lg:rounded-[28px] lg:border lg:border-gray-200 lg:bg-white lg:p-10 lg:shadow-[0_15px_60px_rgba(20,70,40,0.09)] dark:lg:border-border dark:lg:bg-card dark:lg:shadow-none">

                    {/* Heading */}

                    <div className="mb-6">
                        <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e9f7ef] text-[#16834a] dark:bg-emerald-500/10 dark:text-emerald-400">
                            <UserRound size={21} />
                        </div>

                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16834a] dark:text-emerald-400">
                            Create Account
                        </p>

                        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#173b29] dark:text-foreground sm:text-3xl">
                            Join GreenBasket
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-muted-foreground">
                            Fill in your details to get started.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                        className="space-y-5"
                    >
                        {/* Account Type */}

                        <div>
                            <label className={labelClass}>
                                Choose Account Type
                            </label>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setValue("role", "CUSTOMER", {
                                            shouldValidate: true,
                                            shouldDirty: true,
                                        });

                                        setSubmitMessage("");
                                        setSubmitError(false);
                                    }}
                                    aria-pressed={accountType === "CUSTOMER"}
                                    className={`flex min-h-[76px] items-center gap-3 rounded-2xl border p-3 text-left transition ${accountType === "CUSTOMER"
                                            ? "border-[#16834a] bg-[#e9f7ef] ring-2 ring-green-100 dark:border-emerald-500 dark:bg-emerald-500/10 dark:ring-emerald-500/10"
                                            : "border-gray-200 bg-[#fafcfb] hover:border-green-300 dark:border-border dark:bg-muted/40 dark:hover:border-emerald-500/50"
                                        }`}
                                >
                                    <div
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accountType === "CUSTOMER"
                                                ? "bg-[#16834a] text-white"
                                                : "bg-gray-100 text-gray-500 dark:bg-muted dark:text-muted-foreground"
                                            }`}
                                    >
                                        <UserRound size={20} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-[#173b29] dark:text-foreground">
                                            Customer
                                        </p>

                                        <p className="text-[11px] text-gray-500 dark:text-muted-foreground">
                                            Shop groceries
                                        </p>
                                    </div>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setValue("role", "STORE_MANAGER", {
                                            shouldValidate: true,
                                            shouldDirty: true,
                                        });

                                        setSubmitMessage("");
                                        setSubmitError(false);
                                    }}
                                    aria-pressed={
                                        accountType === "STORE_MANAGER"
                                    }
                                    className={`flex min-h-[76px] items-center gap-3 rounded-2xl border p-3 text-left transition ${accountType === "STORE_MANAGER"
                                            ? "border-[#16834a] bg-[#e9f7ef] ring-2 ring-green-100 dark:border-emerald-500 dark:bg-emerald-500/10 dark:ring-emerald-500/10"
                                            : "border-gray-200 bg-[#fafcfb] hover:border-green-300 dark:border-border dark:bg-muted/40 dark:hover:border-emerald-500/50"
                                        }`}
                                >
                                    <div
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accountType === "STORE_MANAGER"
                                                ? "bg-[#16834a] text-white"
                                                : "bg-gray-100 text-gray-500 dark:bg-muted dark:text-muted-foreground"
                                            }`}
                                    >
                                        <Store size={20} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-[#173b29] dark:text-foreground">
                                            Store Manager
                                        </p>

                                        <p className="text-[11px] text-gray-500 dark:text-muted-foreground">
                                            Manage store
                                        </p>
                                    </div>
                                </button>
                            </div>

                            <input type="hidden" {...register("role")} />
                        </div>

                        {/* Manager Information */}

                        {accountType === "STORE_MANAGER" && (
                            <div className="space-y-4 rounded-2xl border border-green-100 bg-[#f4fbf6] p-4 dark:border-emerald-500/20 dark:bg-emerald-500/5">
                                <div>
                                    <div className="flex items-center gap-2 text-[#16834a] dark:text-emerald-400">
                                        <Building2 size={19} />

                                        <h3 className="text-sm font-bold">
                                            Company Information
                                        </h3>
                                    </div>

                                    <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-muted-foreground">
                                        Provide your store or company details.
                                    </p>
                                </div>

                                {/* Store Name */}

                                <div>
                                    <label
                                        htmlFor="storeName"
                                        className={labelClass}
                                    >
                                        Company / Store Name
                                    </label>

                                    <div className="relative">
                                        <Store
                                            size={18}
                                            className={iconClass}
                                        />

                                        <input
                                            id="storeName"
                                            type="text"
                                            placeholder="Enter company name"
                                            {...register("storeName")}
                                            className={inputClass}
                                        />
                                    </div>

                                    {errors.storeName && (
                                        <p className="mt-1.5 text-xs font-medium text-red-500 dark:text-red-400">
                                            {errors.storeName.message}
                                        </p>
                                    )}
                                </div>

                                {/* Phone */}

                                <div>
                                    <label
                                        htmlFor="phone"
                                        className={labelClass}
                                    >
                                        Phone Number
                                    </label>

                                    <div className="relative">
                                        <Phone
                                            size={18}
                                            className={iconClass}
                                        />

                                        <input
                                            id="phone"
                                            type="tel"
                                            placeholder="+880 1XXXXXXXXX"
                                            autoComplete="tel"
                                            {...register("phone")}
                                            className={inputClass}
                                        />
                                    </div>

                                    {errors.phone && (
                                        <p className="mt-1.5 text-xs font-medium text-red-500 dark:text-red-400">
                                            {errors.phone.message}
                                        </p>
                                    )}
                                </div>

                                {/* Location */}

                                <div>
                                    <label
                                        htmlFor="location"
                                        className={labelClass}
                                    >
                                        Company Location
                                    </label>

                                    <div className="relative">
                                        <MapPin
                                            size={18}
                                            className={iconClass}
                                        />

                                        <input
                                            id="location"
                                            type="text"
                                            placeholder="Area, City, District"
                                            {...register("location")}
                                            className={inputClass}
                                        />
                                    </div>

                                    {errors.location && (
                                        <p className="mt-1.5 text-xs font-medium text-red-500 dark:text-red-400">
                                            {errors.location.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Full Name */}

                        <div>
                            <label
                                htmlFor="name"
                                className={labelClass}
                            >
                                Full Name
                            </label>

                            <div className="relative">
                                <User
                                    size={18}
                                    className={iconClass}
                                />

                                <input
                                    id="name"
                                    type="text"
                                    placeholder="Enter your full name"
                                    autoComplete="name"
                                    {...register("name")}
                                    className={inputClass}
                                />
                            </div>

                            {errors.name && (
                                <p className="mt-1.5 text-xs font-medium text-red-500 dark:text-red-400">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        {/* Email */}

                        <div>
                            <label
                                htmlFor="email"
                                className={labelClass}
                            >
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={18}
                                    className={iconClass}
                                />

                                <input
                                    id="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    {...register("email")}
                                    className={inputClass}
                                />
                            </div>

                            {errors.email && (
                                <p className="mt-1.5 text-xs font-medium text-red-500 dark:text-red-400">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* Profile Image */}

                        <div className="space-y-3">
                            <label className="block text-sm font-semibold text-gray-700 dark:text-foreground">
                                Profile Image
                                <span className="ml-1 text-gray-400 dark:text-muted-foreground">
                                    (Optional)
                                </span>
                            </label>

                            <div className="flex items-center gap-4 rounded-2xl border border-dashed border-green-200 bg-green-50/50 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/5">
                                <div className="relative h-20 w-20 shrink-0">
                                    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-white bg-green-100 shadow-sm dark:border-border dark:bg-muted">
                                        {imagePreview ? (
                                            <img
                                                src={imagePreview}
                                                alt="Profile preview"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <User className="h-9 w-9 text-green-600 dark:text-emerald-400" />
                                        )}
                                    </div>

                                    {imagePreview && (
                                        <button
                                            type="button"
                                            onClick={removeImage}
                                            aria-label="Delete profile image"
                                            className="absolute -right-1 -top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-red-500 text-white shadow-md transition hover:scale-110 hover:bg-red-600 dark:border-card"
                                        >
                                            <X size={14} strokeWidth={2.5} />
                                        </button>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-gray-800 dark:text-foreground">
                                        Upload your photo
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                                        PNG, JPG or WEBP (Max 5MB)
                                    </p>

                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <label
                                            htmlFor="profileImage"
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
                                        >
                                            <Camera className="h-4 w-4" />
                                            Choose Image
                                        </label>

                                        {selectedImage && (
                                            <button
                                                type="button"
                                                onClick={removeImage}
                                                className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
                                            >
                                                <X size={14} />
                                                Remove
                                            </button>
                                        )}
                                    </div>

                                    <input
                                        id="profileImage"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={handleImageChange}
                                    />
                                </div>
                            </div>

                            {errors.image && (
                                <p className="text-xs font-medium text-red-500 dark:text-red-400">
                                    {errors.image.message}
                                </p>
                            )}
                        </div>

                        {/* Password */}

                        <div>
                            <label
                                htmlFor="password"
                                className={labelClass}
                            >
                                Password
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={18}
                                    className={iconClass}
                                />

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    {...register("password")}
                                    className={`${inputClass} pr-12`}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#16834a] dark:text-muted-foreground dark:hover:text-emerald-400"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>

                            {errors.password && (
                                <p className="mt-1.5 text-xs font-medium text-red-500 dark:text-red-400">
                                    {errors.password.message}
                                </p>
                            )}

                            <p className="mt-2 text-xs text-gray-400 dark:text-muted-foreground">
                                Minimum 6 characters, including uppercase and
                                lowercase letters.
                            </p>
                        </div>

                        {/* Confirm Password */}

                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className={labelClass}
                            >
                                Confirm Password
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={18}
                                    className={iconClass}
                                />

                                <input
                                    id="confirmPassword"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Confirm your password"
                                    autoComplete="new-password"
                                    {...register("confirmPassword")}
                                    className={`${inputClass} pr-12`}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword,
                                        )
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#16834a] dark:text-muted-foreground dark:hover:text-emerald-400"
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>

                            {errors.confirmPassword && (
                                <p className="mt-1.5 text-xs font-medium text-red-500 dark:text-red-400">
                                    {errors.confirmPassword.message}
                                </p>
                            )}
                        </div>

                        {/* Submission Message */}

                        {submitMessage && (
                            <div
                                role="alert"
                                className={`rounded-xl border p-3 text-sm leading-6 ${submitError
                                        ? "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
                                        : "border-green-200 bg-green-50 text-green-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
                                    }`}
                            >
                                {submitMessage}
                            </div>
                        )}

                        {/* Submit Button */}

                        <button
                            type="submit"
                            disabled={isSubmitting || isGoogleLoading}
                            className="group flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#16834a] text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#116b3a] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    Create My Account
                                    <ArrowRight
                                        size={18}
                                        className="transition group-hover:translate-x-1"
                                    />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}

                    <div className="my-6 flex items-center gap-3">
                        <div className="h-px flex-1 bg-gray-200 dark:bg-border" />

                        <span className="text-[10px] font-bold tracking-widest text-gray-400 dark:text-muted-foreground">
                            OR
                        </span>

                        <div className="h-px flex-1 bg-gray-200 dark:bg-border" />
                    </div>

                    {/* Google Sign Up */}

                    <button
                        type="button"
                        onClick={handleGoogleSignUp}
                        disabled={isGoogleLoading || isSubmitting}
                        className="flex h-13 w-full items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 shadow-sm transition hover:border-green-300 hover:bg-green-50/50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:border-border dark:bg-muted/50 dark:text-foreground dark:hover:border-emerald-500/50 dark:hover:bg-muted"
                    >
                        {isGoogleLoading ? (
                            <>
                                <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-[#16834a] dark:border-muted-foreground/30 dark:border-t-emerald-400" />
                                Connecting to Google...
                            </>
                        ) : (
                            <>
                                <svg
                                    viewBox="0 0 48 48"
                                    className="h-5 w-5"
                                >
                                    <path
                                        fill="#EA4335"
                                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                                    />
                                    <path
                                        fill="#4285F4"
                                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.72 6C44.42 37.98 46.98 31.85 46.98 24.55z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M10.53 28.59A14.4 14.4 0 0 1 9.5 24c0-1.59.27-3.12.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.72-6c-2.14 1.45-4.89 2.3-8.19 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                                    />
                                </svg>

                                Continue with Google
                            </>
                        )}
                    </button>

                    <p className="mt-2 text-center text-[11px] text-gray-400 dark:text-muted-foreground">
                        Sign up securely with your Google account.
                    </p>

                    {/* Login Link */}

                    <p className="mt-7 text-center text-sm text-gray-500 dark:text-muted-foreground">
                        Already have an account?{" "}
                        <Link
                            href="/login"
                            className="font-bold text-[#16834a] hover:text-green-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                        >
                            Login here
                        </Link>
                    </p>

                    <p className="mt-6 text-center text-[11px] text-gray-400 dark:text-muted-foreground lg:hidden">
                        © {new Date().getFullYear()} GreenBasket. Made for
                        fresh living.
                    </p>
                </div>
            </section>
        </main>
    );
}
