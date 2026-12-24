import Link from "next/link";
import {
    Search,
    ShoppingBasket,
    ClipboardCheck,
    Truck,
    ArrowRight,
    Check,
} from "lucide-react";

const steps = [
    {
        id: "01",
        title: "Explore Products",
        description:
            "Browse our wide collection of fresh groceries and find everything you need.",
        icon: Search,
    },
    {
        id: "02",
        title: "Add to Cart",
        description:
            "Choose your favorite products, select quantities, and add them to your cart.",
        icon: ShoppingBasket,
    },
    {
        id: "03",
        title: "Place Your Order",
        description:
            "Enter your delivery details and complete your order with a secure checkout.",
        icon: ClipboardCheck,
    },
    {
        id: "04",
        title: "Fast Delivery",
        description:
            "Sit back and relax while your groceries are delivered to your doorstep.",
        icon: Truck,
    },
];

export default function HowItWorks() {
    return (
        <section className="overflow-hidden bg-background px-3 py-14 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
            <div className="mx-auto max-w-7xl">
                {/* Heading */}
                <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
                    <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                        <ShoppingBasket size={14} />
                        SIMPLE & CONVENIENT
                    </span>

                    <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                        How It{" "}
                        <span className="text-green-600 dark:text-green-400">
                            Works
                        </span>
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                        Getting your daily groceries has never been easier.
                        Just follow these simple steps and enjoy hassle-free
                        shopping.
                    </p>
                </div>

                {/* Steps */}
                <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                    {/* Connecting Line - Desktop */}
                    <div className="absolute left-[12%] right-[12%] top-11 hidden border-t-2 border-dashed border-green-200 dark:border-green-500/20 lg:block" />

                    {steps.map((step) => {
                        const Icon = step.icon;

                        return (
                            <div
                                key={step.id}
                                className="group relative rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-lg dark:hover:border-green-500/30 sm:p-6"
                            >
                                {/* Icon and Number */}
                                <div className="relative mb-5 flex items-center justify-between">
                                    <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-700 transition duration-300 group-hover:bg-green-600 group-hover:text-white dark:bg-green-500/10 dark:text-green-400 dark:group-hover:bg-green-600 dark:group-hover:text-white">
                                        <Icon size={28} strokeWidth={1.7} />
                                    </div>

                                    <span className="text-4xl font-black text-gray-100 transition group-hover:text-green-100 dark:text-white/10 dark:group-hover:text-green-400/20">
                                        {step.id}
                                    </span>
                                </div>

                                {/* Content */}
                                <h3 className="text-lg font-bold text-foreground transition group-hover:text-green-700 dark:group-hover:text-green-400">
                                    {step.title}
                                </h3>

                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    {step.description}
                                </p>

                                {/* Completed Indicator */}
                                <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-green-600 dark:text-green-400">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-50 dark:bg-green-500/15">
                                        <Check size={12} />
                                    </span>
                                    Easy & Simple
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Bottom CTA */}
                <div className="mt-9 flex flex-col items-center justify-between gap-4 rounded-2xl bg-green-700 px-5 py-7 text-center text-white sm:flex-row sm:px-9 sm:text-left">
                    <div>
                        <h3 className="text-xl font-bold sm:text-2xl">
                            Your Fresh Groceries Are Just a Few Clicks Away!
                        </h3>

                        <p className="mt-2 text-sm text-green-100">
                            Start exploring and make your grocery shopping easier.
                        </p>
                    </div>

                    <Link
                        href="/shop"
                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-green-800 shadow-sm transition hover:bg-green-50 active:scale-95"
                    >
                        Start Shopping
                        <ArrowRight size={16} />
                    </Link>
                </div>
            </div>
        </section>
    );
}