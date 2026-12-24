
import { apiClient } from "./api-client";

// ============================================
// Types
// ============================================

export type CouponDiscountType = "PERCENTAGE" | "FIXED";
export type CouponStatus = "ACTIVE" | "INACTIVE";

export interface AdminCoupon {
    _id: string;
    code: string;
    discountType: CouponDiscountType;
    discountValue: number;
    minOrderAmount: number;
    maxDiscount?: number | null;
    startDate: string;
    expiryDate: string;
    usageLimit: number;
    usedCount: number;
    scope: "ALL_PRODUCTS";
    status: CouponStatus;
    createdAt: string;
    updatedAt: string;
}

export interface AdminCouponPayload {
    code: string;
    discountType: CouponDiscountType;
    discountValue: number;
    minOrderAmount: number;
    maxDiscount?: number | null;
    startDate?: string;
    expiryDate: string;
    usageLimit: number;
    scope?: "ALL_PRODUCTS";
    productIds?: string[];
    status?: CouponStatus;
}

export interface AdminCouponResponse {
    success: boolean;
    message: string;
    data: AdminCoupon;
}

export interface AdminCouponsResponse {
    success: boolean;
    message: string;
    data: {
        coupons: AdminCoupon[];
        pagination?: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    };
}

// ============================================
// Create Admin Coupon
// ============================================

export const createAdminCoupon = async (
    payload: AdminCouponPayload,
): Promise<AdminCouponResponse> => {
    return apiClient<AdminCouponResponse>(
        "/api/admin/coupons",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        },
    );
};

// ============================================
// Get All Admin Coupons
// ============================================

export const getAdminCoupons = async (
    page = 1,
    limit = 100,
): Promise<AdminCouponsResponse> => {
    return apiClient<AdminCouponsResponse>(
        `/api/admin/coupons?page=${page}&limit=${limit}`,
        {
            method: "GET",
        },
    );
};

// ============================================
// Get Single Admin Coupon
// ============================================

export const getAdminCouponById = async (
    id: string,
): Promise<AdminCouponResponse> => {
    return apiClient<AdminCouponResponse>(
        `/api/admin/coupons/${id}`,
        {
            method: "GET",
        },
    );
};

// ============================================
// Update Admin Coupon
// ============================================

export const updateAdminCoupon = async (
    id: string,
    payload: Partial<AdminCouponPayload>,
): Promise<AdminCouponResponse> => {
    return apiClient<AdminCouponResponse>(
        `/api/admin/coupons/${id}`,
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
// Delete Admin Coupon
// ============================================

export const deleteAdminCoupon = async (
    id: string,
): Promise<{ success: boolean; message: string }> => {
    return apiClient<{ success: boolean; message: string }>(
        `/api/admin/coupons/${id}`,
        {
            method: "DELETE",
        },
    );
};
