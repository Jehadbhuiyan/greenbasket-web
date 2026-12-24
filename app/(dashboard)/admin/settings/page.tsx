
"use client";

import { useCallback, useEffect, useState } from "react";
import {
    Settings,
    Globe,
    Mail,
    Phone,
    MapPin,
    Truck,
    Save,
    RefreshCw,
    Image as ImageIcon,
    CheckCircle2,
    AlertCircle,
    Loader2,
    RotateCcw,
    Wallet,
    Sparkles,
} from "lucide-react";

import {
    getGlobalSettings,
    updateGlobalSettings,
    type GeneralSettings,
    type ContactSettings,
    type DeliverySettings,
} from "@/lib/api/settings.api";

const DEFAULT_GENERAL: GeneralSettings = {
    websiteName: "GreenBasket",
    tagline: "Fresh groceries delivered to your door",
    currency: "BDT",
    logoUrl: "",
};

const DEFAULT_CONTACT: ContactSettings = {
    email: "support@greenbasket.com",
    phone: "+880 1700-000000",
    address: "Bangladesh",
};

const DEFAULT_DELIVERY: DeliverySettings = {
    insideDhakaDeliveryCharge: 60,
    outsideDhakaDeliveryCharge: 120,
    freeDeliveryMinimum: 1000,
};

export default function AdminSettingsPage() {
    const [general, setGeneral] =
        useState<GeneralSettings>(DEFAULT_GENERAL);

    const [contact, setContact] =
        useState<ContactSettings>(DEFAULT_CONTACT);

    const [delivery, setDelivery] =
        useState<DeliverySettings>(DEFAULT_DELIVERY);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadSettings = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await getGlobalSettings();
            const settings = response.data.settings;

            setGeneral({
                websiteName:
                    settings.general?.websiteName ?? "GreenBasket",
                tagline:
                    settings.general?.tagline ??
                    "Fresh groceries delivered to your door",
                currency: settings.general?.currency ?? "BDT",
                logoUrl: settings.general?.logoUrl ?? "",
            });

            setContact({
                email:
                    settings.contact?.email ??
                    "support@greenbasket.com",
                phone:
                    settings.contact?.phone ?? "+880 1700-000000",
                address: settings.contact?.address ?? "Bangladesh",
            });

            setDelivery({
                insideDhakaDeliveryCharge:
                    settings.delivery?.insideDhakaDeliveryCharge ?? 60,
                outsideDhakaDeliveryCharge:
                    settings.delivery?.outsideDhakaDeliveryCharge ?? 120,
                freeDeliveryMinimum:
                    settings.delivery?.freeDeliveryMinimum ?? 1000,
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load settings.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadSettings();
    }, [loadSettings]);

    const handleSave = async () => {
        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                general,
                contact,
                delivery: {
                    insideDhakaDeliveryCharge:
                        Number(delivery.insideDhakaDeliveryCharge) || 0,
                    outsideDhakaDeliveryCharge:
                        Number(delivery.outsideDhakaDeliveryCharge) || 0,
                    freeDeliveryMinimum:
                        Number(delivery.freeDeliveryMinimum) || 0,
                },
            };

            const response = await updateGlobalSettings(payload);
            const updated = response.data.settings;

            setGeneral({
                websiteName:
                    updated.general?.websiteName ?? general.websiteName,
                tagline: updated.general?.tagline ?? general.tagline,
                currency: updated.general?.currency ?? general.currency,
                logoUrl: updated.general?.logoUrl ?? general.logoUrl,
            });

            setContact({
                email: updated.contact?.email ?? contact.email,
                phone: updated.contact?.phone ?? contact.phone,
                address: updated.contact?.address ?? contact.address,
            });

            setDelivery({
                insideDhakaDeliveryCharge:
                    updated.delivery?.insideDhakaDeliveryCharge ??
                    payload.delivery.insideDhakaDeliveryCharge,
                outsideDhakaDeliveryCharge:
                    updated.delivery?.outsideDhakaDeliveryCharge ??
                    payload.delivery.outsideDhakaDeliveryCharge,
                freeDeliveryMinimum:
                    updated.delivery?.freeDeliveryMinimum ??
                    payload.delivery.freeDeliveryMinimum,
            });

            setSuccess("Settings updated successfully.");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to update settings.",
            );
        } finally {
            setSaving(false);
        }
    };

    const handleReset = () => {
        void loadSettings();
    };

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-green-500";

    const labelClass =
        "mb-2 block text-sm font-semibold text-gray-700 dark:text-zinc-300";

    const sectionClass =
        "overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

    const sectionHeaderClass =
        "flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-7 dark:border-zinc-800";

    const headingClass =
        "text-sm font-bold text-gray-900 dark:text-white";

    const descriptionClass =
        "mt-1 text-xs leading-5 text-gray-500 dark:text-zinc-400";

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-gray-50 dark:bg-zinc-950">
                <div className="flex flex-col items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 dark:bg-green-500/10">
                        <Loader2 className="h-7 w-7 animate-spin text-green-600" />
                    </div>

                    <p className="text-sm font-medium text-gray-500 dark:text-zinc-400">
                        Loading settings...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 dark:bg-zinc-950">
            <div className="mx-auto max-w-6xl space-y-6">

                {/* Header */}
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-green-700 dark:text-green-400">
                            <Settings size={15} />
                            Admin Dashboard
                            <span className="text-gray-400 dark:text-zinc-600">
                                /
                            </span>
                            <span className="text-gray-500 dark:text-zinc-400">
                                Settings
                            </span>
                        </div>

                        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl dark:text-white">
                            Global Settings
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500 dark:text-zinc-400">
                            Manage your website information, contact details,
                            branding and delivery configuration.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:flex">
                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={saving}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            <RotateCcw size={16} />
                            Reset
                        </button>

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 sm:px-5"
                        >
                            {saving ? (
                                <Loader2
                                    size={17}
                                    className="animate-spin"
                                />
                            ) : (
                                <Save size={17} />
                            )}
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </div>

                {/* Alerts */}
                {error && (
                    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                        <AlertCircle
                            size={19}
                            className="mt-0.5 shrink-0"
                        />
                        <p>{error}</p>
                    </div>
                )}

                {success && (
                    <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400">
                        <CheckCircle2
                            size={19}
                            className="mt-0.5 shrink-0"
                        />
                        <p>{success}</p>
                    </div>
                )}

                {/* General Information */}
                <section className={sectionClass}>
                    <div className={sectionHeaderClass}>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                            <Globe size={21} />
                        </div>

                        <div>
                            <h2 className={headingClass}>
                                General Information
                            </h2>
                            <p className={descriptionClass}>
                                Configure your website identity and branding.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
                        <div>
                            <label className={labelClass}>
                                Website Name
                            </label>

                            <input
                                className={inputClass}
                                value={general.websiteName}
                                onChange={(e) =>
                                    setGeneral((prev) => ({
                                        ...prev,
                                        websiteName: e.target.value,
                                    }))
                                }
                                placeholder="GreenBasket"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Currency
                            </label>

                            <select
                                className={inputClass}
                                value={general.currency}
                                onChange={(e) =>
                                    setGeneral((prev) => ({
                                        ...prev,
                                        currency: e.target.value,
                                    }))
                                }
                            >
                                <option value="BDT">BDT (৳)</option>
                                <option value="USD">USD ($)</option>
                                <option value="INR">INR (₹)</option>
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label className={labelClass}>
                                Website Tagline
                            </label>

                            <textarea
                                className={`${inputClass} min-h-24 resize-y`}
                                value={general.tagline}
                                onChange={(e) =>
                                    setGeneral((prev) => ({
                                        ...prev,
                                        tagline: e.target.value,
                                    }))
                                }
                                placeholder="Fresh groceries delivered to your door"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className={labelClass}>
                                Logo Image URL
                            </label>

                            <div className="relative">
                                <ImageIcon
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500"
                                />

                                <input
                                    className={`${inputClass} pl-11`}
                                    value={general.logoUrl}
                                    onChange={(e) =>
                                        setGeneral((prev) => ({
                                            ...prev,
                                            logoUrl: e.target.value,
                                        }))
                                    }
                                    placeholder="https://example.com/logo.png"
                                />
                            </div>

                            {general.logoUrl && (
                                <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/60">
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-900">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={general.logoUrl}
                                            alt="Website logo preview"
                                            className="h-full w-full object-contain"
                                        />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-gray-800 dark:text-zinc-200">
                                            Logo Preview
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
                                            Your website branding image.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Contact Information */}
                <section className={sectionClass}>
                    <div className={sectionHeaderClass}>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                            <Mail size={21} />
                        </div>

                        <div>
                            <h2 className={headingClass}>
                                Contact Information
                            </h2>
                            <p className={descriptionClass}>
                                Manage the contact details displayed on your website.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
                        <div>
                            <label className={labelClass}>
                                Support Email
                            </label>

                            <div className="relative">
                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500"
                                />

                                <input
                                    type="email"
                                    className={`${inputClass} pl-11`}
                                    value={contact.email}
                                    onChange={(e) =>
                                        setContact((prev) => ({
                                            ...prev,
                                            email: e.target.value,
                                        }))
                                    }
                                    placeholder="support@greenbasket.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Contact Phone
                            </label>

                            <div className="relative">
                                <Phone
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500"
                                />

                                <input
                                    type="tel"
                                    className={`${inputClass} pl-11`}
                                    value={contact.phone}
                                    onChange={(e) =>
                                        setContact((prev) => ({
                                            ...prev,
                                            phone: e.target.value,
                                        }))
                                    }
                                    placeholder="+880 1700-000000"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className={labelClass}>
                                Business Address
                            </label>

                            <div className="relative">
                                <MapPin
                                    size={18}
                                    className="absolute left-4 top-4 text-gray-400 dark:text-zinc-500"
                                />

                                <textarea
                                    className={`${inputClass} min-h-24 resize-y pl-11`}
                                    value={contact.address}
                                    onChange={(e) =>
                                        setContact((prev) => ({
                                            ...prev,
                                            address: e.target.value,
                                        }))
                                    }
                                    placeholder="Your business address"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Delivery Configuration */}
                <section className={sectionClass}>
                    <div className={sectionHeaderClass}>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                            <Truck size={21} />
                        </div>

                        <div>
                            <h2 className={headingClass}>
                                Delivery Configuration
                            </h2>
                            <p className={descriptionClass}>
                                Set delivery charges based on customer location.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6 p-5 sm:p-7">
                        <div className="grid gap-4 sm:grid-cols-2">

                            {/* Inside Dhaka */}
                            <div className="rounded-2xl border border-green-200 bg-green-50/60 p-5 dark:border-green-900/50 dark:bg-green-950/20">
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                                        <MapPin size={19} />
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                                            Inside Dhaka
                                        </h3>
                                        <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
                                            Delivery charge within Dhaka
                                        </p>
                                    </div>
                                </div>

                                <label className={labelClass}>
                                    Delivery Charge (৳)
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    className={inputClass}
                                    value={
                                        delivery.insideDhakaDeliveryCharge ?? 60
                                    }
                                    onChange={(e) =>
                                        setDelivery((prev) => ({
                                            ...prev,
                                            insideDhakaDeliveryCharge:
                                                e.target.value === ""
                                                    ? 0
                                                    : Number(e.target.value),
                                        }))
                                    }
                                    placeholder="60"
                                />
                            </div>

                            {/* Outside Dhaka */}
                            <div className="rounded-2xl border border-orange-200 bg-orange-50/60 p-5 dark:border-orange-900/50 dark:bg-orange-950/20">
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400">
                                        <Truck size={19} />
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                                            Outside Dhaka
                                        </h3>
                                        <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
                                            Delivery charge outside Dhaka
                                        </p>
                                    </div>
                                </div>

                                <label className={labelClass}>
                                    Delivery Charge (৳)
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    className={inputClass}
                                    value={
                                        delivery.outsideDhakaDeliveryCharge ?? 120
                                    }
                                    onChange={(e) =>
                                        setDelivery((prev) => ({
                                            ...prev,
                                            outsideDhakaDeliveryCharge:
                                                e.target.value === ""
                                                    ? 0
                                                    : Number(e.target.value),
                                        }))
                                    }
                                    placeholder="120"
                                />
                            </div>
                        </div>

                        {/* Free Delivery */}
                        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-900/50 dark:bg-blue-950/20">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400">
                                    <Wallet size={19} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                                        Free Delivery Minimum
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
                                        Minimum order amount required for free delivery.
                                    </p>
                                </div>
                            </div>

                            <label className={labelClass}>
                                Minimum Order Amount (৳)
                            </label>

                            <input
                                type="number"
                                min="0"
                                className={inputClass}
                                value={delivery.freeDeliveryMinimum ?? 1000}
                                onChange={(e) =>
                                    setDelivery((prev) => ({
                                        ...prev,
                                        freeDeliveryMinimum:
                                            e.target.value === ""
                                                ? 0
                                                : Number(e.target.value),
                                    }))
                                }
                                placeholder="1000"
                            />

                            <p className="mt-3 text-xs leading-5 text-gray-500 dark:text-zinc-400">
                                Example: If the minimum is ৳1000, eligible
                                orders of ৳1000 or more will receive free
                                delivery.
                            </p>
                        </div>

                        {/* Delivery Summary */}
                        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-zinc-700 dark:bg-zinc-800/50">
                            <div className="mb-5 flex items-center gap-2">
                                <Sparkles
                                    size={17}
                                    className="text-green-600 dark:text-green-400"
                                />

                                <h3 className="text-sm font-bold text-gray-800 dark:text-zinc-200">
                                    Current Delivery Summary
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div className="rounded-xl border border-green-100 bg-white p-4 dark:border-green-900/40 dark:bg-zinc-900">
                                    <p className="text-xs font-medium text-gray-500 dark:text-zinc-400">
                                        Inside Dhaka
                                    </p>

                                    <p className="mt-2 text-xl font-extrabold text-green-700 dark:text-green-400">
                                        ৳{delivery.insideDhakaDeliveryCharge ?? 60}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-orange-100 bg-white p-4 dark:border-orange-900/40 dark:bg-zinc-900">
                                    <p className="text-xs font-medium text-gray-500 dark:text-zinc-400">
                                        Outside Dhaka
                                    </p>

                                    <p className="mt-2 text-xl font-extrabold text-orange-700 dark:text-orange-400">
                                        ৳{delivery.outsideDhakaDeliveryCharge ?? 120}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-blue-100 bg-white p-4 dark:border-blue-900/40 dark:bg-zinc-900">
                                    <p className="text-xs font-medium text-gray-500 dark:text-zinc-400">
                                        Free Delivery Above
                                    </p>

                                    <p className="mt-2 text-xl font-extrabold text-blue-700 dark:text-blue-400">
                                        ৳{delivery.freeDeliveryMinimum ?? 1000}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Bottom Actions */}
                <div className="flex flex-col-reverse justify-end gap-3 pb-8 sm:flex-row">
                    <button
                        type="button"
                        onClick={handleReset}
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                        <RefreshCw size={16} />
                        Reload Settings
                    </button>

                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving ? (
                            <Loader2
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <Save size={17} />
                        )}
                        {saving ? "Saving..." : "Save All Settings"}
                    </button>
                </div>
            </div>
        </div>
    );
}

