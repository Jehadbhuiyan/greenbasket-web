
"use client";

import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    Eye,
    EyeOff,
    Leaf,
    LockKeyhole,
    Mail,
    ShieldCheck,
    ShoppingBasket,
    Sparkles,
    Truck,
    Loader2,
} from "lucide-react";
import { toast } from "sonner";

import {
    getCurrentSession,
    loginUser,
} from "@/lib/api/auth.api";

import { authClient } from "@/lib/auth-client";
import { getSafeRedirectPath } from "@/lib/utils/auth-redirect";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const googleCallbackHandled = useRef(false);

    // -----------------------------------------
    // Redirect Helper
    // -----------------------------------------

    const getRedirectUrl = () => {
        if (typeof window === "undefined") return null;

        const params = new URLSearchParams(window.location.search);

        return getSafeRedirectPath(params.get("redirect"));
    };

    // -----------------------------------------
    // Role Based Redirect
    // -----------------------------------------

    const redirectByRole = (role: string) => {
        const redirectUrl = getRedirectUrl();

        let destination = "/";

        switch (role) {
            case "ADMIN":
                destination = "/admin/dashboard";
                break;

            case "STORE_MANAGER":
                destination = "/manager/dashboard";
                break;

            case "CUSTOMER":
                destination = redirectUrl || "/";
                break;

            default:
                destination = "/";
        }

        window.dispatchEvent(new Event("auth-changed"));

        router.replace(destination);
        router.refresh();
    };

    // -----------------------------------------
    // Google Login Callback
    // -----------------------------------------

    useEffect(() => {
        const handleGoogleCallback = async () => {
            if (googleCallbackHandled.current) return;

            const params = new URLSearchParams(window.location.search);

            if (params.get("google") !== "success") return;

            googleCallbackHandled.current = true;
            setGoogleLoading(true);

            try {
                const session = await getCurrentSession();

                if (!session?.user) {
                    toast.error("Google login failed. Please try again.");
                    setGoogleLoading(false);
                    googleCallbackHandled.current = false;
                    return;
                }

                toast.success("Login successful!");

                redirectByRole(session.user.role);
            } catch (error) {
                console.error("Google callback error:", error);
                toast.error("Unable to verify your Google session.");

                setGoogleLoading(false);
                googleCallbackHandled.current = false;
            }
        };

        handleGoogleCallback();
    }, []);

    // -----------------------------------------
    // Email & Password Login
    // -----------------------------------------

    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setErrorMessage("");

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail || !password) {
            setErrorMessage("Please enter your email and password.");
            return;
        }

        setLoading(true);

        try {
            const loginResponse = await loginUser({
                email: normalizedEmail,
                password,
            });

            // Verify Better Auth session
            const session = await getCurrentSession();

            if (!session?.user) {
                throw new Error("Unable to verify your login session.");
            }

            // Use role from successful login response
            const role = loginResponse.data.user.role;

            if (!role) {
                throw new Error("User role not found.");
            }

            toast.success("Welcome back!");

            redirectByRole(role);

        } catch (error: unknown) {
            console.error("Login error:", error);

            const message =
                error instanceof Error
                    ? error.message
                    : "Invalid email or password.";

            setErrorMessage(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    // -----------------------------------------
    // Google Login
    // -----------------------------------------


    const handleGoogleLogin = async () => {
        setErrorMessage("");
        setGoogleLoading(true);

        try {
            const redirectUrl = getRedirectUrl();

            const callbackParams = new URLSearchParams({
                google: "success",
            });

            if (redirectUrl) {
                callbackParams.set("redirect", redirectUrl);
            }

            const callbackURL =
                `${window.location.origin}/login?${callbackParams.toString()}`;

            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL,
                errorCallbackURL: `${window.location.origin}/login`,
            });

            if (error) {
                throw new Error(error.message);
            }
        } catch (error) {
            console.error("Google login error:", error);

            const message =
                error instanceof Error
                    ? error.message
                    : "Unable to continue with Google.";

            setErrorMessage(message);
            toast.error(message);
            setGoogleLoading(false);
        }
    };


    const isSubmitting = loading || googleLoading;

    return (
        <main className="min-h-screen bg-[#f7faf7] dark:bg-[#090f0b]">
            <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-2">

                {/* =====================================
                    LEFT BRANDING SECTION
                ===================================== */}

                <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#123d28] via-[#17633b] to-[#0d432b] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16 xl:py-14">

                    <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-green-400/10 blur-3xl" />
                    <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />

                    <div className="relative z-10">
                        <Link href="/" className="inline-flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                                <ShoppingBasket className="h-7 w-7 text-lime-300" />
                            </div>

                            <span className="text-2xl font-black tracking-tight">
                                Green<span className="text-lime-300">Basket</span>
                            </span>
                        </Link>
                    </div>

                    <div className="relative z-10 my-12 max-w-xl">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-green-100 backdrop-blur">
                            <Sparkles className="h-4 w-4 text-lime-300" />
                            Fresh groceries, delivered smarter
                        </div>

                        <h1 className="text-4xl font-black leading-[1.2] tracking-tight xl:text-5xl">
                            Freshness at your
                            <span className="block text-lime-300">
                                fingertips.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-md text-base leading-8 text-green-100/80">
                            Discover fresh groceries, shop from trusted
                            stores, and enjoy a smarter shopping experience
                            with GreenBasket.
                        </p>

                        <div className="mt-10 space-y-5">
                            <div className="flex items-center gap-4">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                                    <Leaf className="h-5 w-5 text-lime-300" />
                                </div>

                                <div>
                                    <h3 className="font-semibold">
                                        Fresh & Quality Products
                                    </h3>
                                    <p className="mt-1 text-sm text-green-100/65">
                                        Carefully selected everyday essentials.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                                    <Truck className="h-5 w-5 text-lime-300" />
                                </div>

                                <div>
                                    <h3 className="font-semibold">
                                        Convenient Delivery
                                    </h3>
                                    <p className="mt-1 text-sm text-green-100/65">
                                        Get your groceries delivered to your door.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                                    <ShieldCheck className="h-5 w-5 text-lime-300" />
                                </div>

                                <div>
                                    <h3 className="font-semibold">
                                        Secure Shopping
                                    </h3>
                                    <p className="mt-1 text-sm text-green-100/65">
                                        A simple and secure shopping experience.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-6 text-sm text-green-100/60">
                        <p>© {new Date().getFullYear()} GreenBasket</p>
                        <p>Grow fresh. Live better.</p>
                    </div>
                </section>

                {/* =====================================
                    RIGHT LOGIN SECTION
                ===================================== */}

                <section className="flex min-h-screen flex-col justify-center px-4 py-8 sm:px-8 lg:px-10 xl:px-16">

                    {/* Mobile Brand */}

                    <div className="mb-8 flex items-center justify-center lg:hidden">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                                <ShoppingBasket className="h-6 w-6" />
                            </div>

                            <span className="text-2xl font-black tracking-tight text-gray-900 dark:text-white">
                                Green<span className="text-green-600 dark:text-green-400">Basket</span>
                            </span>
                        </Link>
                    </div>

                    <div className="mx-auto w-full max-w-md">

                        {/* Heading */}

                        <div className="mb-8">
                            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                                <LockKeyhole className="h-6 w-6" />
                            </div>

                            <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                                Welcome back!
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                Sign in to your GreenBasket account and
                                continue shopping fresh.
                            </p>
                        </div>

                        {/* Login Card */}

                        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-[0_15px_60px_rgba(20,70,40,0.07)] dark:border-gray-800 dark:bg-[#111a14] sm:p-8">

                            <form onSubmit={handleLogin} className="space-y-5">

                                {/* Email */}

                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
                                    >
                                        Email Address
                                    </label>

                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

                                        <input
                                            id="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="you@example.com"
                                            disabled={isSubmitting}
                                            className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-500/10 disabled:opacity-60 dark:border-gray-700 dark:bg-[#18221b] dark:text-white dark:focus:bg-[#18221b]"
                                        />
                                    </div>
                                </div>

                                {/* Password */}

                                <div>
                                    <div className="mb-2 flex items-center justify-between">
                                        <label
                                            htmlFor="password"
                                            className="text-sm font-semibold text-gray-700 dark:text-gray-200"
                                        >
                                            Password
                                        </label>
                                    </div>

                                    <div className="relative">
                                        <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

                                        <input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            autoComplete="current-password"
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Enter your password"
                                            disabled={isSubmitting}
                                            className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-12 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-500/10 disabled:opacity-60 dark:border-gray-700 dark:bg-[#18221b] dark:text-white dark:focus:bg-[#18221b]"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            disabled={isSubmitting}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-green-600 dark:hover:text-green-400"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-5 w-5" />
                                            ) : (
                                                <Eye className="h-5 w-5" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Remember Me */}

                                <div className="flex items-center justify-between gap-3">
                                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600 dark:text-gray-400">
                                        <input
                                            type="checkbox"
                                            checked={rememberMe}
                                            onChange={(e) => setRememberMe(e.target.checked)}
                                            className="h-4 w-4 rounded border-gray-300 accent-green-600"
                                        />
                                        Remember me
                                    </label>

                                    <Link
                                        href="/forgot-password"
                                        className="text-sm font-semibold text-green-700 transition hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>

                                {/* Error */}

                                {errorMessage && (
                                    <div
                                        role="alert"
                                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
                                    >
                                        {errorMessage}
                                    </div>
                                )}

                                {/* Submit */}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 text-sm font-bold text-white shadow-lg shadow-green-700/15 transition hover:bg-green-800 hover:shadow-green-700/25 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-green-600 dark:hover:bg-green-500"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            Signing in...
                                        </>
                                    ) : (
                                        <>
                                            Sign In
                                            <ArrowRight className="h-5 w-5" />
                                        </>
                                    )}
                                </button>
                            </form>

                            {/* Divider */}

                            <div className="my-6 flex items-center gap-4">
                                <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                                <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
                                    Or continue with
                                </span>
                                <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                            </div>

                            {/* Google Login */}

                            <button
                                type="button"
                                onClick={handleGoogleLogin}
                                disabled={isSubmitting}
                                className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-[#18221b] dark:text-gray-200 dark:hover:bg-[#202d23]"
                            >
                                {googleLoading ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <svg
                                        viewBox="0 0 48 48"
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fill="#EA4335"
                                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.04 13.22l7.98 6.19C11.9 13.72 17.4 9.5 24 9.5Z"
                                            transform="translate(0 4)"
                                        />
                                        <path
                                            fill="#4285F4"
                                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.28 5.65c4.25-3.92 7.48-9.72 7.48-17.3Z"
                                            transform="translate(0 -1)"
                                        />
                                        <path
                                            fill="#FBBC05"
                                            d="M10.02 28.59A14.4 14.4 0 0 1 9.25 24c0-1.59.27-3.13.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.04 10.78l7.98-6.19Z"
                                            transform="translate(0 4)"
                                        />
                                        <path
                                            fill="#34A853"
                                            d="M24 48c6.47 0 11.91-2.13 15.87-5.78l-7.28-5.65c-2.02 1.36-4.6 2.18-8.59 2.18-6.6 0-12.1-4.22-13.98-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                                            transform="translate(0 -4)"
                                        />
                                    </svg>
                                )}

                                {googleLoading ? "Connecting..." : "Continue with Google"}
                            </button>
                        </div>

                        {/* Register Link */}

                        <p className="mt-7 text-center text-sm text-gray-500 dark:text-gray-400">
                            Don&apos;t have an account?{" "}
                            <Link
                                href={`/register${typeof window !== "undefined" ? window.location.search : ""}`}
                                className="font-bold text-green-700 transition hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                            >
                                Create an account
                            </Link>
                        </p>

                        {/* Security Note */}

                        <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-400">
                            <ShieldCheck className="h-4 w-4 text-green-600 dark:text-green-500" />
                            Your account and information are secure.
                        </div>

                    </div>

                    {/* Mobile Footer */}

                    <p className="mt-10 text-center text-xs text-gray-400 lg:hidden">
                        © {new Date().getFullYear()} GreenBasket. All rights reserved.
                    </p>
                </section>
            </div>
        </main>
    );
}
