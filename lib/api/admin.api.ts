
import { apiClient } from "./api-client";

import type {
    AdminAnalytics,
    AdminCommissionQuery,
    AdminCommissionResponse,
    AdminUsersQuery,
    AdminUsersResponse,
    UpdateAdminUserStatusPayload,
    UpdateAdminUserStatusResponse,
} from "../types/admin.types";

// Get all users with search, filters and pagination
export const getAdminUsers = async (
    params: AdminUsersQuery = {},
): Promise<AdminUsersResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) {
        searchParams.set("search", params.search);
    }

    if (params.role) {
        searchParams.set("role", params.role);
    }

    if (params.status) {
        searchParams.set("status", params.status);
    }

    if (params.page) {
        searchParams.set("page", String(params.page));
    }

    if (params.limit) {
        searchParams.set("limit", String(params.limit));
    }

    const query = searchParams.toString();

    return apiClient<AdminUsersResponse>(
        `/api/admin/users${query ? `?${query}` : ""}`,
        {
            method: "GET",
            cache: "no-store",
        },
    );
};

// Block or unblock a user
export const updateAdminUserStatus = async (
    userId: string,
    payload: UpdateAdminUserStatusPayload,
): Promise<UpdateAdminUserStatusResponse> => {
    return apiClient<UpdateAdminUserStatusResponse>(
        `/api/admin/users/${userId}/status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        },
    );
};


// ============================================
// Admin Store Management APIs
// ============================================

import type {
    AdminStoresQuery,
    AdminStoresResponse,
    AdminStoreDetailsResponse,
} from "../types/admin.types";

// Get all stores with search and pagination
export const getAdminStores = async (
    params: AdminStoresQuery = {},
): Promise<AdminStoresResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) {
        searchParams.set("search", params.search);
    }

    if (params.page) {
        searchParams.set("page", String(params.page));
    }

    if (params.limit) {
        searchParams.set("limit", String(params.limit));
    }

    const query = searchParams.toString();

    return apiClient<AdminStoresResponse>(
        `/api/admin/stores${query ? `?${query}` : ""}`,
        {
            method: "GET",
            cache: "no-store",
        },
    );
};

// Get single store details
export const getAdminStoreById = async (
    storeId: string,
): Promise<AdminStoreDetailsResponse> => {
    return apiClient<AdminStoreDetailsResponse>(
        `/api/admin/stores/${storeId}`,
        {
            method: "GET",
            cache: "no-store",
        },
    );
};


// ============================================
// Admin Order Management APIs
// ============================================

import type {
    AdminOrdersQuery,
    AdminOrdersResponse,
    AdminOrderDetailsResponse,
} from "../types/admin.types";

// Get all orders with search, status filter and pagination

// Get all orders with search, status filter and pagination
export const getAdminOrders = async (
    params: AdminOrdersQuery & {
        includeAllStatuses?: boolean;
    } = {},
): Promise<AdminOrdersResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) {
        searchParams.set("search", params.search);
    }

    if (params.status) {
        searchParams.set("status", params.status);
    }

    if (params.page) {
        searchParams.set("page", String(params.page));
    }

    if (params.limit) {
        searchParams.set("limit", String(params.limit));
    }

    if (params.includeAllStatuses) {
        searchParams.set("includeAllStatuses", "true");
    }

    const query = searchParams.toString();

    return apiClient<AdminOrdersResponse>(
        `/api/admin/orders${query ? `?${query}` : ""}`,
        {
            method: "GET",
            cache: "no-store",
        },
    );
};


// Get single order details
export const getAdminOrderById = async (
    orderId: string,
): Promise<AdminOrderDetailsResponse> => {
    return apiClient<AdminOrderDetailsResponse>(
        `/api/admin/orders/${orderId}`,
        {
            method: "GET",
            cache: "no-store",
        },
    );
};



export const getAdminAnalytics = async (): Promise<{
    success: boolean;
    message: string;
    data: AdminAnalytics;
}> => {
    return apiClient(
        "/api/admin/analytics",
        {
            method: "GET",
            cache: "no-store",
        },
    );
};



/**
 * Get admin commission and revenue data
 * Supports search, store filter, date filter and pagination
 */
export const getAdminCommission = async (
    params: AdminCommissionQuery = {},
): Promise<AdminCommissionResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) {
        searchParams.set("search", params.search);
    }

    if (params.storeId) {
        searchParams.set("storeId", params.storeId);
    }

    if (params.startDate) {
        searchParams.set("startDate", params.startDate);
    }

    if (params.endDate) {
        searchParams.set("endDate", params.endDate);
    }

    if (params.page) {
        searchParams.set("page", String(params.page));
    }

    if (params.limit) {
        searchParams.set("limit", String(params.limit));
    }

    const query = searchParams.toString();

    return apiClient<AdminCommissionResponse>(
        `/api/admin/commission${query ? `?${query}` : ""}`,
        {
            method: "GET",
            cache: "no-store",
        },
    );
};


export interface AdminDashboardStats {
    totalCustomers: number;
    totalManagers: number;
    totalStores: number;
    totalProducts: number;
    totalOrders: number;
    totalSales: number;
    adminCommission: number;
    managerEarnings: number;
}

export interface AdminDashboardStatsResponse {
    success: boolean;
    message: string;
    data: AdminDashboardStats;
}

export const getAdminDashboardStats =
    async (): Promise<AdminDashboardStatsResponse> => {
        return apiClient<AdminDashboardStatsResponse>(
            "/api/admin/dashboard/stats",
            {
                method: "GET",
                cache: "no-store",
            },
        );
    };