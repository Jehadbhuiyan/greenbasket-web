
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    Home,
    ShoppingBag,
    LayoutDashboard,
    Leaf,
    Headset,
    Search,
    Sparkles,
} from "lucide-react";

export default function NotFound() {
    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7fbf7] px-4 py-12 transition-colors duration-300 dark:bg-[#090f0b] sm:px-6 lg:px-8">

            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-green-200/40 blur-[100px] dark:bg-green-500/10" />
            <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-emerald-200/40 blur-[120px] dark:bg-emerald-500/10" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-green-200/40 dark:border-green-900/20" />

            <div className="relative z-10 mx-auto w-full max-w-6xl">

                {/* Top Brand */}
                <div className="mb-10 flex items-center justify-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2.5 rounded-full border border-green-200/70 bg-white/80 px-5 py-2.5 shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 dark:border-green-900/50 dark:bg-zinc-900/80"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white">
                            <Leaf size={19} />
                        </div>

                        <span className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
                            Green<span className="text-green-600">Basket</span>
                        </span>
                    </Link>
                </div>

                {/* Main Content */}
                <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

                    {/* Left Content */}
                    <div className="order-2 text-center lg:order-1 lg:text-left">

                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-700 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-400">
                            <Sparkles size={15} />
                            Oops! Something went wrong
                        </div>

                        <h1 className="bg-gradient-to-br from-green-700 via-green-600 to-emerald-400 bg-clip-text text-[120px] font-black leading-[0.9] tracking-[-0.08em] text-transparent sm:text-[170px] dark:from-green-400 dark:via-emerald-400 dark:to-teal-300">
                            404
                        </h1>

                        <h2 className="mt-7 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
                            Page Not Found
                        </h2>

                        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-gray-600 sm:text-base lg:mx-0 dark:text-zinc-400">
                            Looks like this page has gone missing! The link
                            may be broken, the page might have been moved,
                            or you may not have permission to access it.
                        </p>

                        {/* Action Buttons */}
                        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                            <Link
                                href="/"
                                className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-green-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition duration-300 hover:-translate-y-1 hover:bg-green-700 hover:shadow-xl hover:shadow-green-600/25"
                            >
                                <Home size={18} />
                                Back to Home
                                <ArrowRight
                                    size={17}
                                    className="transition-transform group-hover:translate-x-1"
                                />
                            </Link>

                            <Link
                                href="/shop"
                                className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-bold text-gray-700 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-300 hover:bg-green-50 hover:text-green-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-green-800 dark:hover:bg-green-950/40 dark:hover:text-green-400"
                            >
                                <ShoppingBag size={18} />
                                Explore Shop
                            </Link>
                        </div>

                        <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-gray-400 lg:justify-start dark:text-zinc-500">
                            <ArrowLeft size={14} />
                            <span>Don't worry, let's get you back on track.</span>
                        </div>
                    </div>

                    {/* Right Illustration */}
                    <div className="order-1 flex items-center justify-center lg:order-2">

                        <div className="relative flex aspect-square w-full max-w-[420px] items-center justify-center">

                            {/* Decorative Circles */}
                            <div className="absolute inset-5 rounded-full border border-dashed border-green-300/70 dark:border-green-800/50" />
                            <div className="absolute inset-12 rounded-full bg-gradient-to-br from-green-100 via-emerald-50 to-white shadow-inner dark:from-green-950/70 dark:via-zinc-900 dark:to-zinc-950" />

                            {/* Floating Elements */}
                            <div className="absolute left-5 top-16 flex h-14 w-14 rotate-[-12deg] items-center justify-center rounded-2xl border border-green-100 bg-white text-green-600 shadow-lg dark:border-zinc-700 dark:bg-zinc-800 dark:text-green-400">
                                <Leaf size={27} />
                            </div>

                            <div className="absolute right-5 top-20 flex h-12 w-12 rotate-12 items-center justify-center rounded-xl border border-yellow-200 bg-yellow-50 text-yellow-600 shadow-lg dark:border-yellow-900/50 dark:bg-yellow-950/40 dark:text-yellow-400">
                                <Search size={23} />
                            </div>

                            <div className="absolute bottom-20 left-8 flex h-12 w-12 rotate-12 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600 shadow-lg dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-400">
                                <ShoppingBag size={22} />
                            </div>

                            <div className="absolute bottom-16 right-8 flex h-14 w-14 rotate-[-12deg] items-center justify-center rounded-2xl border border-green-100 bg-white text-green-600 shadow-lg dark:border-zinc-700 dark:bg-zinc-800 dark:text-green-400">
                                <Sparkles size={25} />
                            </div>

                            {/* Main Illustration Card */}
                            <div className="relative z-10 flex h-64 w-64 flex-col items-center justify-center rounded-[42px] border border-green-100 bg-white/90 shadow-[0_25px_80px_rgba(22,101,52,0.13)] backdrop-blur-xl sm:h-72 sm:w-72 dark:border-green-900/40 dark:bg-zinc-900/90 dark:shadow-[0_25px_80px_rgba(0,0,0,0.35)]">

                                <div className="relative flex h-36 w-36 items-center justify-center rounded-[32px] bg-gradient-to-br from-green-500 to-green-700 shadow-xl shadow-green-700/25 sm:h-40 sm:w-40">
                                    <ShoppingBag
                                        size={78}
                                        strokeWidth={1.4}
                                        className="text-white sm:h-[88px] sm:w-[88px]"
                                    />

                                    <span className="absolute -right-4 -top-4 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-white bg-yellow-400 text-2xl font-black text-green-950 shadow-lg dark:border-zinc-900">
                                        ?
                                    </span>
                                </div>

                                <div className="mt-7 text-center">
                                    <h3 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                                        Lost in GreenBasket?
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400">
                                        Let's find your way back!
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Helpful Links */}
                <div className="mt-14 rounded-3xl border border-green-100 bg-white/80 p-5 shadow-sm backdrop-blur-xl sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/70">
                    <div className="mb-7 text-center">
                        <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-600 dark:text-green-400">
                            <Sparkles size={14} />
                            Quick Navigation
                        </div>

                        <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">
                            Where would you like to go?
                        </h3>

                        <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400">
                            Explore these helpful sections of GreenBasket.
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">

                        <Link
                            href="/shop"
                            className="group flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4 transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:bg-green-50 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-800/50 dark:hover:border-green-900 dark:hover:bg-green-950/30"
                        >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 transition group-hover:bg-green-600 group-hover:text-white dark:bg-green-950/60 dark:text-green-400 dark:group-hover:bg-green-600 dark:group-hover:text-white">
                                <ShoppingBag size={21} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-gray-800 dark:text-zinc-200">
                                    Browse Shop
                                </p>
                                <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
                                    Find fresh products
                                </p>
                            </div>

                            <ArrowRight
                                size={16}
                                className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-green-600"
                            />
                        </Link>

                        <Link
                            href="/"
                            className="group flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4 transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:bg-green-50 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-800/50 dark:hover:border-green-900 dark:hover:bg-green-950/30"
                        >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950/60 dark:text-blue-400 dark:group-hover:bg-blue-600 dark:group-hover:text-white">
                                <LayoutDashboard size={21} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-gray-800 dark:text-zinc-200">
                                    Homepage
                                </p>
                                <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
                                    Explore GreenBasket
                                </p>
                            </div>

                            <ArrowRight
                                size={16}
                                className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-green-600"
                            />
                        </Link>

                        <Link
                            href="mailto:support@greenbasket.com"
                            className="group flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4 transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:bg-green-50 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-800/50 dark:hover:border-green-900 dark:hover:bg-green-950/30"
                        >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700 transition group-hover:bg-orange-600 group-hover:text-white dark:bg-orange-950/60 dark:text-orange-400 dark:group-hover:bg-orange-600 dark:group-hover:text-white">
                                <Headset size={21} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-gray-800 dark:text-zinc-200">
                                    Contact Support
                                </p>
                                <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
                                    We're here to help
                                </p>
                            </div>

                            <ArrowRight
                                size={16}
                                className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-green-600"
                            />
                        </Link>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 flex flex-col items-center justify-center gap-2 text-center">
                    <div className="flex items-center gap-2 text-sm font-bold text-gray-600 dark:text-zinc-400">
                        <Leaf size={15} className="text-green-600 dark:text-green-400" />
                        GreenBasket
                    </div>

                    <p className="text-xs text-gray-400 dark:text-zinc-600">
                        © {new Date().getFullYear()} GreenBasket. Freshness Every Day.
                    </p>
                </div>
            </div>
        </main>
    );
}

