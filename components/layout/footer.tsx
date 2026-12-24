
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ShoppingBasket,
    Mail,
    Phone,
    MapPin,
    ArrowRight,
} from "lucide-react";
import { getGlobalSettings } from "@/lib/api/settings.api";

const quickLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "About Us", href: "/about" },
    { name: "Contact Us", href: "/contact" },
];

const categories = [
    { name: "Fresh Fruits", href: "/shop?category=fruits" },
    { name: "Vegetables", href: "/shop?category=vegetables" },
    { name: "Dairy Products", href: "/shop?category=dairy" },
    { name: "Meat & Fish", href: "/shop?category=meat-fish" },
    { name: "Bakery", href: "/shop?category=bakery" },
];

const supportLinks = [
    { name: "Help Center", href: "/help" },
    { name: "FAQs", href: "/faq" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms & Conditions", href: "/terms" },
];

export default function Footer() {
    const [websiteName, setWebsiteName] = useState("GreenBasket");
    const [websiteTagline, setWebsiteTagline] = useState(
        "FRESHNESS EVERY DAY",
    );
    const [websiteLogo, setWebsiteLogo] = useState("");
    const [contactEmail, setContactEmail] = useState(
        "support@greenbasket.com",
    );
    const [contactPhone, setContactPhone] = useState("+880 1700-000000");
    const [contactAddress, setContactAddress] = useState("Bangladesh");

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const response = await getGlobalSettings();
                const settings = response.data.settings;

                setWebsiteName(
                    settings.general.websiteName || "GreenBasket",
                );
                setWebsiteTagline(
                    settings.general.tagline || "FRESHNESS EVERY DAY",
                );
                setWebsiteLogo(settings.general.logoUrl || "");

                setContactEmail(
                    settings.contact.email || "support@greenbasket.com",
                );
                setContactPhone(
                    settings.contact.phone || "+880 1700-000000",
                );
                setContactAddress(
                    settings.contact.address || "Bangladesh",
                );
            } catch (error) {
                console.error("Failed to load footer settings:", error);
            }
        };

        loadSettings();
    }, []);

    const websiteNameParts = websiteName
        .trim()
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .split(/\s+/)
        .filter(Boolean);

    return (
        <footer className="bg-[#10291c] text-white">
            <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-10 lg:pt-16">

                {/* Main Footer */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-5 lg:gap-8">

                    {/* Brand */}
                    <div className="col-span-2 md:col-span-3 lg:col-span-2">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2.5"
                        >
                            {websiteLogo ? (
                                <img
                                    src={websiteLogo}
                                    alt={websiteName}
                                    className="h-11 w-11 rounded-xl object-cover"
                                />
                            ) : (
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500 text-white shadow-lg shadow-green-900/30">
                                    <ShoppingBasket size={25} />
                                </div>
                            )}

                            <div className="flex flex-col">
                                <span className="max-w-[200px] truncate text-2xl font-extrabold tracking-[-0.8px]">
                                    {websiteNameParts.map((word, index) => (
                                        <span
                                            key={`${word}-${index}`}
                                            className={
                                                index === 0
                                                    ? "text-[#e5f5e9] drop-shadow-[0_1px_2px_rgba(255,255,255,0.12)]"
                                                    : "bg-gradient-to-r from-[#4ade80] via-[#34d399] to-[#2dd4bf] bg-clip-text text-transparent drop-shadow-[0_1px_2px_rgba(74,222,128,0.15)]"
                                            }
                                        >
                                            {index > 0 && " "}
                                            {word}
                                        </span>
                                    ))}
                                </span>

                                <span className="mt-1 max-w-[200px] truncate text-[9px] font-medium tracking-[1.8px] text-[#a5b8aa] drop-shadow-[0_1px_1px_rgba(20,83,45,0.10)]">
                                    {websiteTagline}
                                </span>
                            </div>
                        </Link>

                        <p className="mt-5 max-w-sm text-sm leading-7 text-gray-400">
                            Your trusted grocery shopping partner. Discover
                            fresh products, enjoy amazing deals, and get
                            everyday essentials delivered right to your door.
                        </p>

                        {/* Social Links */}
                        <div className="mt-6 flex items-center gap-3">
                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Facebook"
                                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sm font-bold text-gray-300 transition hover:bg-green-600 hover:text-white"
                            >
                                f
                            </a>

                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sm font-bold text-gray-300 transition hover:bg-green-600 hover:text-white"
                            >
                                IG
                            </a>

                            <a
                                href="https://x.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="X"
                                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sm font-bold text-gray-300 transition hover:bg-green-600 hover:text-white"
                            >
                                𝕏
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="mb-5 text-base font-bold">
                            Quick Links
                        </h3>

                        <ul className="space-y-3">
                            {quickLinks.map((link) => (
                                <li key={link.name}>
                                    <span className="text-sm text-gray-400">
                                        {link.name}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Categories */}
                    <div>
                        <h3 className="mb-5 text-base font-bold">
                            Categories
                        </h3>

                        <ul className="space-y-3">
                            {categories.map((category) => (
                                <li key={category.name}>
                                    <span className="text-sm text-gray-400">
                                        {category.name}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="mb-5 text-base font-bold">
                            Customer Support
                        </h3>

                        <ul className="space-y-3">
                            {supportLinks.map((link) => (
                                <li key={link.name}>
                                    <span className="text-sm text-gray-400">
                                        {link.name}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Contact Information */}
                <div className="mt-12 grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 sm:grid-cols-3 sm:p-6">

                    {/* Email */}
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-500/15 text-green-400">
                            <Mail size={18} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs text-gray-400">
                                Email Us
                            </p>
                            <a
                                href={`mailto:${contactEmail}`}
                                className="mt-1 block truncate text-sm font-medium transition hover:text-green-400"
                            >
                                {contactEmail}
                            </a>
                        </div>
                    </div>

                    {/* Phone */}
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-500/15 text-green-400">
                            <Phone size={18} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs text-gray-400">
                                Call Us
                            </p>
                            <a
                                href={`tel:${contactPhone}`}
                                className="mt-1 block truncate text-sm font-medium transition hover:text-green-400"
                            >
                                {contactPhone}
                            </a>
                        </div>
                    </div>

                    {/* Address */}
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-500/15 text-green-400">
                            <MapPin size={18} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs text-gray-400">
                                Our Location
                            </p>
                            <p className="mt-1 text-sm font-medium">
                                {contactAddress}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-center sm:flex-row sm:text-left">
                    <p className="text-xs text-gray-400 sm:text-sm">
                        © {new Date().getFullYear()} {websiteName}. All rights
                        reserved.
                    </p>

                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-green-400 transition hover:text-green-300"
                    >
                        Start Shopping
                        <ArrowRight size={15} />
                    </Link>
                </div>
            </div>
        </footer>
    );
}
