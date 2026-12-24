import {
    Leaf,
    Wallet,
    Truck,
    ShieldCheck,
    ArrowRight,
} from "lucide-react";
import Link from "next/link";

const benefits = [
    {
        id: 1,
        icon: Leaf,
        title: "Fresh & Quality",
        highlight: "Products",
        description:
            "Enjoy fresh fruits, vegetables, and quality groceries carefully selected for your everyday needs.",
        iconBg: "bg-green-100 dark:bg-green-500/15",
        iconColor: "text-green-700 dark:text-green-400",
    },
    {
        id: 2,
        icon: Wallet,
        title: "Affordable",
        highlight: "Prices",
        description:
            "Shop your daily essentials at competitive prices and enjoy great deals without stretching your budget.",
        iconBg: "bg-orange-100 dark:bg-orange-500/15",
        iconColor: "text-orange-600 dark:text-orange-400",
    },
    {
        id: 3,
        icon: Truck,
        title: "Fast Home",
        highlight: "Delivery",
        description:
            "Save your valuable time. Get your favorite groceries delivered right to your doorstep.",
        iconBg: "bg-blue-100 dark:bg-blue-500/15",
        iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
        id: 4,
        icon: ShieldCheck,
        title: "Secure",
        highlight: "Payment",
        description:
            "Shop with confidence using our secure payment experience and protected checkout process.",
        iconBg: "bg-purple-100 dark:bg-purple-500/15",
        iconColor: "text-purple-600 dark:text-purple-400",
    },
];

export default function WhyChooseUs() {
    return (
        <section className="bg-background px-3 py-14 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
            <div className="mx-auto max-w-7xl">
                {/* Section Heading */}
                <div className="mx-auto mb-9 max-w-2xl text-center sm:mb-12">
                    <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                        <Leaf size={14} />
                        WHY GREENBASKET
                    </span>

                    <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                        Shopping Made{" "}
                        <span className="text-green-600 dark:text-green-400">
                            Better
                        </span>
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                        Everything you need for a smarter grocery shopping
                        experience. Quality, convenience, and value in one
                        place.
                    </p>
                </div>

                {/* Benefits Grid */}
                <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                    {benefits.map((benefit) => {
                        const Icon = benefit.icon;

                        return (
                            <div
                                key={benefit.id}
                                className="group rounded-2xl border border-border bg-card p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-lg dark:hover:border-green-500/30 sm:p-6"
                            >
                                {/* Icon */}
                                <div
                                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${benefit.iconBg} transition duration-300 group-hover:scale-110 sm:h-14 sm:w-14 sm:rounded-2xl`}
                                >
                                    <Icon
                                        size={23}
                                        strokeWidth={1.8}
                                        className={benefit.iconColor}
                                    />
                                </div>

                                {/* Content */}
                                <h3 className="mt-4 text-base font-bold leading-snug text-foreground sm:mt-5 sm:text-lg">
                                    {benefit.title}
                                    <br />
                                    <span className="text-green-600 dark:text-green-400">
                                        {benefit.highlight}
                                    </span>
                                </h3>

                                <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
                                    {benefit.description}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Bottom CTA */}
                <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-green-200 bg-green-50 px-5 py-6 text-center dark:border-green-500/20 dark:bg-green-500/10 sm:flex-row sm:px-8 sm:text-left">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-foreground sm:text-xl">
                            Ready to shop smarter?
                        </h3>

                        <p className="mt-1 text-sm text-gray-600 dark:text-muted-foreground">
                            Discover fresh groceries and amazing deals today.
                        </p>
                    </div>

                    <Link
                        href="/shop"
                        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-green-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:scale-95"
                    >
                        Start Shopping
                        <ArrowRight size={16} />
                    </Link>
                </div>
            </div>
        </section>
    );
}