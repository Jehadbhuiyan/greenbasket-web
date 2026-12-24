
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Bell,
    ChevronRight,
    LogOut,
    UserRound,
} from "lucide-react";
import { toast } from "sonner";

import {
    getCurrentSession,
    logoutUser,
    type CurrentSession,
} from "@/lib/api/auth.api";

export default function DashboardHeader() {
    const pathname = usePathname();
    const router = useRouter();

    const [session, setSession] = useState<CurrentSession | null>(null);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const isAdmin = pathname.startsWith("/admin");
    const isManager = pathname.startsWith("/manager");

    const profileHref = isAdmin
        ? "/admin/profile"
        : isManager
            ? "/manager/profile"
            : "/dashboard/profile";

    const pageTitle =
        pathname.split("/").filter(Boolean).pop() || "Dashboard";

    const formattedTitle = pageTitle
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    useEffect(() => {
        let isMounted = true;

        const loadSession = async () => {
            try {
                const currentSession = await getCurrentSession();

                if (isMounted) {
                    setSession(currentSession);
                }
            } catch (error) {
                console.error("Dashboard session error:", error);
            }
        };

        loadSession();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);

            await logoutUser();

            setSession(null);

            toast.success("Logged out successfully!");

            window.dispatchEvent(new Event("auth-changed"));

            router.replace("/login");
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Logout failed. Please try again.",
            );
        } finally {
            setIsLoggingOut(false);
        }
    };

    const userName = session?.user.name || "My Account";

    const initials = userName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");

    return (
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white/95 px-4 text-gray-900 backdrop-blur-md transition-colors dark:border-border dark:bg-background/95 dark:text-foreground sm:px-6 lg:px-8">

            {/* Left Section */}
            <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-400 dark:text-muted-foreground">
                    <span>Dashboard</span>

                    {pathname !== "/dashboard" &&
                        pathname !== "/manager/dashboard" &&
                        pathname !== "/admin/dashboard" && (
                            <>
                                <ChevronRight size={13} />
                                <span className="truncate">
                                    {formattedTitle}
                                </span>
                            </>
                        )}
                </div>

                <h1 className="mt-1 truncate text-lg font-bold text-gray-900 dark:text-foreground sm:text-xl">
                    {formattedTitle}
                </h1>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2 sm:gap-4">

                {/* Notifications */}
                <button
                    type="button"
                    aria-label="Notifications"
                    className="relative flex size-10 items-center justify-center rounded-xl text-gray-500 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-muted-foreground dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                >
                    <Bell size={20} />
                </button>

                <div className="hidden h-9 w-px bg-gray-200 dark:bg-border sm:block" />

                {/* Profile */}
                <Link
                    href={profileHref}
                    className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-gray-50 dark:hover:bg-muted sm:gap-3"
                >
                    {session?.user.image ? (
                        <img
                            src={session.user.image}
                            alt={userName}
                            className="size-10 shrink-0 rounded-full object-cover"
                        />
                    ) : (
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                            {initials || <UserRound size={19} />}
                        </div>
                    )}

                    <div className="hidden min-w-0 text-left sm:block">
                        <p className="max-w-[130px] truncate text-sm font-bold text-gray-800 dark:text-foreground">
                            {userName}
                        </p>

                        <p className="text-xs text-gray-400 dark:text-muted-foreground">
                            {session?.user.role === "STORE_MANAGER"
                                ? "Store Manager"
                                : session?.user.role === "ADMIN"
                                    ? "Administrator"
                                    : "Customer"}
                        </p>
                    </div>
                </Link>

                {/* Logout */}
                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    title="Logout"
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-muted-foreground dark:hover:bg-red-500/10 dark:hover:text-red-400"
                >
                    <LogOut size={19} />
                </button>
            </div>
        </header>
    );
}
