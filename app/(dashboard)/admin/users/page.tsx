
"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
    Search,
    Users,
    ShieldCheck,
    UserRound,
    Eye,
    Ban,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    X,
    Mail,
    Phone,
    CalendarDays,
    MapPin,
    Filter,
} from "lucide-react";

import {
    getAdminUsers,
    updateAdminUserStatus,
} from "@/lib/api/admin.api";

import type {
    AdminUser,
    AdminUserRole,
    AdminUserStatus,
} from "@/lib/types/admin.types";

// ============================================
// Types
// ============================================

type UserRole = AdminUserRole;
type UserStatus = AdminUserStatus;

type User = {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    status: UserStatus;
    joinedAt: string;
    location: string;
    avatar: string;
    image: string | null;
};

const PAGE_SIZE = 10;

// ============================================
// Helpers
// ============================================

const mapUser = (user: AdminUser): User => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: "Not available",
    role: user.role,
    status: user.status,
    joinedAt: new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
    }),
    location: "Not available",
    avatar: user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    image: user.image,
});

// ============================================
// Main Admin Users Page
// ============================================

export default function AdminUsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    // Search and filters
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);

    const [pagination, setPagination] = useState({
        currentPage: 1,
        limit: PAGE_SIZE,
        totalUsers: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
    });

    // Statistics
    const [statistics, setStatistics] = useState({
        totalUsers: 0,
        totalCustomers: 0,
        totalManagers: 0,
        blockedUsers: 0,
    });

    // Loading and errors
    const [loading, setLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    // ========================================
    // Fetch Users
    // ========================================

    useEffect(() => {
        let ignore = false;

        const fetchUsers = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getAdminUsers({
                    search: search.trim() || undefined,
                    role:
                        roleFilter === "ALL"
                            ? undefined
                            : (roleFilter as AdminUserRole),
                    status:
                        statusFilter === "ALL"
                            ? undefined
                            : (statusFilter as AdminUserStatus),
                    page: currentPage,
                    limit: PAGE_SIZE,
                });

                if (ignore) return;

                setUsers(response.data.users.map(mapUser));
                setPagination(response.data.pagination);
            } catch (err) {
                if (ignore) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load users.",
                );
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        const timer = setTimeout(fetchUsers, 350);

        return () => {
            ignore = true;
            clearTimeout(timer);
        };
    }, [search, roleFilter, statusFilter, currentPage, refreshKey]);

    // ========================================
    // Fetch Statistics
    // ========================================

    const loadStatistics = useCallback(async () => {
        try {
            setStatsLoading(true);

            const [all, customers, managers, blocked] = await Promise.all([
                getAdminUsers({
                    page: 1,
                    limit: 1,
                }),

                getAdminUsers({
                    role: "CUSTOMER",
                    page: 1,
                    limit: 1,
                }),

                getAdminUsers({
                    role: "STORE_MANAGER",
                    page: 1,
                    limit: 1,
                }),

                getAdminUsers({
                    status: "BLOCKED",
                    page: 1,
                    limit: 1,
                }),
            ]);

            setStatistics({
                totalUsers: all.data.pagination.totalUsers,
                totalCustomers: customers.data.pagination.totalUsers,
                totalManagers: managers.data.pagination.totalUsers,
                blockedUsers: blocked.data.pagination.totalUsers,
            });
        } catch (err) {
            console.error("Failed to load user statistics:", err);
        } finally {
            setStatsLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadStatistics();
    }, [loadStatistics, refreshKey]);

    // ========================================
    // Filter Handlers
    // ========================================

    const handleSearch = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const handleRoleFilter = (value: string) => {
        setRoleFilter(value);
        setCurrentPage(1);
    };

    const handleStatusFilter = (value: string) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setSearch("");
        setRoleFilter("ALL");
        setStatusFilter("ALL");
        setCurrentPage(1);
    };

    // ========================================
    // Block / Unblock User
    // ========================================

    const toggleUserStatus = async (userId: string) => {
        const user = users.find((item) => item.id === userId);

        if (!user || updatingUserId) return;

        const newStatus: UserStatus =
            user.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";

        try {
            setUpdatingUserId(userId);

            const response = await updateAdminUserStatus(userId, {
                status: newStatus,
            });

            const updatedUser = mapUser(response.data);

            setUsers((previousUsers) =>
                previousUsers.map((item) =>
                    item.id === userId ? updatedUser : item,
                ),
            );

            setSelectedUser((previousUser) =>
                previousUser?.id === userId ? updatedUser : previousUser,
            );

            setRefreshKey((previous) => previous + 1);
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Failed to update user status.",
            );
        } finally {
            setUpdatingUserId(null);
        }
    };

    // ========================================
    // Pagination
    // ========================================

    const totalPages = Math.max(1, pagination.totalPages);

    const totalUsers = statistics.totalUsers;
    const totalCustomers = statistics.totalCustomers;
    const totalManagers = statistics.totalManagers;
    const blockedUsers = statistics.blockedUsers;

    // ========================================
    // UI
    // ========================================

    return (
        <div className="space-y-6 pb-10">

            {/* Header */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                        <Users size={16} />
                        Admin / User Management
                    </div>

                    <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                        User Management
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Manage customers and store managers across GreenBasket.
                    </p>
                </div>

                <div className="flex w-fit items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <ShieldCheck size={17} />
                    Admin Control Panel
                </div>
            </div>

            {/* Statistics Cards */}

            <section>
                <div className="mb-4">
                    <h2 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                        User Overview
                    </h2>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                        Overview of registered accounts and user activity.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                    <StatCard
                        title="Total Users"
                        value={totalUsers}
                        description="All registered users"
                        icon={<Users size={20} />}
                        color="green"
                        loading={statsLoading}
                    />

                    <StatCard
                        title="Customers"
                        value={totalCustomers}
                        description="Registered customers"
                        icon={<UserRound size={20} />}
                        color="blue"
                        loading={statsLoading}
                    />

                    <StatCard
                        title="Store Managers"
                        value={totalManagers}
                        description="Marketplace managers"
                        icon={<ShieldCheck size={20} />}
                        color="purple"
                        loading={statsLoading}
                    />

                    <StatCard
                        title="Blocked Users"
                        value={blockedUsers}
                        description="Restricted accounts"
                        icon={<Ban size={20} />}
                        color="orange"
                        loading={statsLoading}
                    />
                </div>
            </section>

            {/* User Management Table */}

            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">

                {/* Table Header */}

                <div className="border-b border-gray-100 p-4 dark:border-gray-800 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                All Users
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Search, filter and manage registered accounts.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:flex">

                            {/* Search */}

                            <div className="relative min-w-0 sm:col-span-2 xl:w-64">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) =>
                                        handleSearch(event.target.value)
                                    }
                                    placeholder="Search name or email..."
                                    className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:bg-gray-800 dark:focus:ring-emerald-500/10"
                                />
                            </div>

                            {/* Role Filter */}

                            <div className="relative">
                                <Filter
                                    size={16}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <select
                                    value={roleFilter}
                                    onChange={(event) =>
                                        handleRoleFilter(event.target.value)
                                    }
                                    className="h-11 w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm font-medium text-gray-600 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 xl:w-40"
                                >
                                    <option value="ALL">All Roles</option>
                                    <option value="CUSTOMER">Customer</option>
                                    <option value="STORE_MANAGER">
                                        Manager
                                    </option>
                                </select>
                            </div>

                            {/* Status Filter */}

                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    handleStatusFilter(event.target.value)
                                }
                                className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm font-medium text-gray-600 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 xl:w-36"
                            >
                                <option value="ALL">All Status</option>
                                <option value="ACTIVE">Active</option>
                                <option value="BLOCKED">Blocked</option>
                            </select>
                        </div>
                    </div>

                    {(search || roleFilter !== "ALL" || statusFilter !== "ALL") && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Active filters applied
                            </p>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                            >
                                Clear all filters
                            </button>
                        </div>
                    )}
                </div>

                {/* Error Message */}

                {error && (
                    <div className="m-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-500/10 dark:text-red-400 sm:m-5">
                        <p className="font-semibold">
                            Unable to load users
                        </p>

                        <p className="mt-1">{error}</p>

                        <button
                            type="button"
                            onClick={() =>
                                setRefreshKey((previous) => previous + 1)
                            }
                            className="mt-3 font-semibold underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Table */}

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead>
                            <tr className="border-y border-gray-100 bg-gray-50/80 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-400">
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Role</th>
                                <th className="px-6 py-4">Joined Date</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {!loading &&
                                users.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="transition hover:bg-gray-50/80 dark:hover:bg-gray-800/40"
                                    >
                                        {/* User */}

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                                    {user.image ? (
                                                        <img
                                                            src={user.image}
                                                            alt={user.name}
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        user.avatar
                                                    )}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="font-semibold text-gray-800 dark:text-gray-200">
                                                        {user.name}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                        {user.email}
                                                    </p>

                                                    <p className="mt-0.5 text-[11px] text-gray-400">
                                                        {user.id}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Role */}

                                        <td className="px-6 py-4">
                                            <RoleBadge role={user.role} />
                                        </td>

                                        {/* Joined Date */}

                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                            {user.joinedAt}
                                        </td>

                                        {/* Status */}

                                        <td className="px-6 py-4">
                                            <StatusBadge status={user.status} />
                                        </td>

                                        {/* Actions */}

                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedUser(user)
                                                    }
                                                    title="View details"
                                                    className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600 dark:border-gray-700 dark:text-gray-400 dark:hover:border-emerald-900 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        toggleUserStatus(user.id)
                                                    }
                                                    disabled={
                                                        updatingUserId === user.id
                                                    }
                                                    title={
                                                        user.status === "ACTIVE"
                                                            ? "Block user"
                                                            : "Unblock user"
                                                    }
                                                    className={`flex size-9 items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-50 ${user.status === "ACTIVE"
                                                            ? "border-red-100 text-red-500 hover:bg-red-50 dark:border-red-900/40 dark:hover:bg-red-500/10"
                                                            : "border-emerald-100 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-900/40 dark:hover:bg-emerald-500/10"
                                                        }`}
                                                >
                                                    {updatingUserId === user.id ? (
                                                        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                                    ) : user.status === "ACTIVE" ? (
                                                        <Ban size={17} />
                                                    ) : (
                                                        <CheckCircle2 size={17} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>

                    {/* Loading */}

                    {loading && (
                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="size-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600 dark:border-emerald-950 dark:border-t-emerald-400" />

                            <p className="mt-4 text-sm font-medium text-gray-600 dark:text-gray-400">
                                Loading users...
                            </p>
                        </div>
                    )}

                    {/* Empty State */}

                    {!loading && !error && users.length === 0 && (
                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800">
                                <Search size={24} />
                            </div>

                            <h3 className="font-semibold text-gray-800 dark:text-gray-200">
                                No users found
                            </h3>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Try changing your search or filter options.
                            </p>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-4 text-sm font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                            >
                                Clear all filters
                            </button>
                        </div>
                    )}
                </div>

                {/* Pagination */}

                <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-4 py-4 dark:border-gray-800 sm:flex-row sm:items-center sm:px-6">
                    <p className="text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                        Showing{" "}
                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                            {pagination.totalUsers === 0
                                ? 0
                                : (currentPage - 1) * PAGE_SIZE + 1}
                            {" - "}
                            {Math.min(
                                currentPage * PAGE_SIZE,
                                pagination.totalUsers,
                            )}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                            {pagination.totalUsers}
                        </span>{" "}
                        users
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() =>
                                setCurrentPage((page) => Math.max(1, page - 1))
                            }
                            disabled={
                                currentPage === 1 ||
                                loading ||
                                !pagination.hasPrevPage
                            }
                            className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        {Array.from(
                            { length: totalPages },
                            (_, index) => index + 1,
                        ).map((page) => (
                            <button
                                key={page}
                                type="button"
                                onClick={() => setCurrentPage(page)}
                                disabled={loading}
                                className={`size-9 rounded-lg text-sm font-semibold transition ${currentPage === page
                                        ? "bg-emerald-600 text-white shadow-sm"
                                        : "border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                                    }`}
                            >
                                {page}
                            </button>
                        ))}

                        <button
                            type="button"
                            onClick={() =>
                                setCurrentPage((page) =>
                                    Math.min(totalPages, page + 1),
                                )
                            }
                            disabled={
                                currentPage === totalPages ||
                                loading ||
                                !pagination.hasNextPage
                            }
                            className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </section>

            {/* User Details Modal */}

            {selectedUser && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-950/60 p-3 backdrop-blur-sm sm:p-4"
                    onClick={() => setSelectedUser(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="user-details-title"
                        className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* Modal Header */}

                        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800 sm:px-6 sm:py-5">
                            <div>
                                <h2
                                    id="user-details-title"
                                    className="text-lg font-bold text-gray-900 dark:text-white"
                                >
                                    User Details
                                </h2>

                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Account information
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedUser(null)}
                                aria-label="Close user details"
                                className="flex size-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Content */}

                        <div className="p-5 sm:p-6">
                            <div className="flex flex-col items-center text-center">
                                <div className="flex size-20 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    {selectedUser.image ? (
                                        <img
                                            src={selectedUser.image}
                                            alt={selectedUser.name}
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        selectedUser.avatar
                                    )}
                                </div>

                                <h3 className="mt-3 text-xl font-bold text-gray-900 dark:text-white">
                                    {selectedUser.name}
                                </h3>

                                <p className="mt-1 break-all text-sm text-gray-500 dark:text-gray-400">
                                    {selectedUser.id}
                                </p>

                                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                                    <RoleBadge role={selectedUser.role} />
                                    <StatusBadge status={selectedUser.status} />
                                </div>
                            </div>

                            <div className="mt-7 space-y-4">
                                <DetailRow
                                    icon={<Mail size={17} />}
                                    label="Email Address"
                                    value={selectedUser.email}
                                />

                                <DetailRow
                                    icon={<Phone size={17} />}
                                    label="Phone Number"
                                    value={selectedUser.phone}
                                />

                                <DetailRow
                                    icon={<MapPin size={17} />}
                                    label="Location"
                                    value={selectedUser.location}
                                />

                                <DetailRow
                                    icon={<CalendarDays size={17} />}
                                    label="Joined Date"
                                    value={selectedUser.joinedAt}
                                />
                            </div>

                            {/* Modal Block / Unblock */}

                            <button
                                type="button"
                                onClick={() =>
                                    toggleUserStatus(selectedUser.id)
                                }
                                disabled={updatingUserId === selectedUser.id}
                                className={`mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${selectedUser.status === "ACTIVE"
                                        ? "bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                                        : "bg-emerald-600 text-white hover:bg-emerald-700"
                                    }`}
                            >
                                {updatingUserId === selectedUser.id ? (
                                    <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                ) : selectedUser.status === "ACTIVE" ? (
                                    <>
                                        <Ban size={17} />
                                        Block This User
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={17} />
                                        Unblock This User
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ============================================
// Statistics Card
// ============================================

function StatCard({
    title,
    value,
    description,
    icon,
    color,
    loading,
}: {
    title: string;
    value: number;
    description: string;
    icon: ReactNode;
    color: "green" | "blue" | "purple" | "orange";
    loading: boolean;
}) {
    const colors = {
        green: {
            bg: "bg-emerald-50 dark:bg-emerald-500/10",
            text: "text-emerald-600 dark:text-emerald-400",
        },
        blue: {
            bg: "bg-blue-50 dark:bg-blue-500/10",
            text: "text-blue-600 dark:text-blue-400",
        },
        purple: {
            bg: "bg-purple-50 dark:bg-purple-500/10",
            text: "text-purple-600 dark:text-purple-400",
        },
        orange: {
            bg: "bg-orange-50 dark:bg-orange-500/10",
            text: "text-orange-600 dark:text-orange-400",
        },
    };

    return (
        <div className="group min-w-0 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 sm:p-5">
            <div className="flex items-start justify-between gap-2">
                <p className="min-h-8 text-[11px] font-semibold leading-4 text-gray-500 dark:text-gray-400 sm:min-h-0 sm:text-sm">
                    {title}
                </p>

                <div
                    className={`flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-11 ${colors[color].bg} ${colors[color].text}`}
                >
                    {icon}
                </div>
            </div>

            <h3 className="mt-2 break-words text-xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:mt-3 sm:text-3xl">
                {loading ? (
                    <span className="inline-block h-7 w-14 animate-pulse rounded bg-gray-100 dark:bg-gray-800 sm:h-9 sm:w-16" />
                ) : (
                    value.toLocaleString("en-BD")
                )}
            </h3>

            <p className="mt-3 hidden text-xs text-gray-400 sm:block">
                {description}
            </p>

            <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 sm:hidden">
                <CheckCircle2 size={12} />
                Live Data
            </div>
        </div>
    );
}

// ============================================
// Role Badge
// ============================================

function RoleBadge({ role }: { role: UserRole }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold ${role === "STORE_MANAGER"
                    ? "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400"
                    : "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                }`}
        >
            {role === "STORE_MANAGER" ? "Store Manager" : "Customer"}
        </span>
    );
}

// ============================================
// Status Badge
// ============================================

function StatusBadge({ status }: { status: UserStatus }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${status === "ACTIVE"
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                    : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                }`}
        >
            <span
                className={`size-1.5 rounded-full ${status === "ACTIVE" ? "bg-emerald-500" : "bg-red-500"
                    }`}
            />

            {status === "ACTIVE" ? "Active" : "Blocked"}
        </span>
    );
}

// ============================================
// User Detail Row
// ============================================

function DetailRow({
    icon,
    label,
    value,
}: {
    icon: ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-gray-400">{label}</p>

                <p className="mt-0.5 break-words text-sm font-medium text-gray-800 dark:text-gray-200">
                    {value}
                </p>
            </div>
        </div>
    );
}
