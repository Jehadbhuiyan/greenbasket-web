
import { apiClient } from "./api-client";

// ============================================
// Coupon Types
// ============================================

export type CouponDiscountType = "PERCENTAGE" | "FIXED";
export type CouponStatus = "ACTIVE" | "INACTIVE";
export type CouponScope = "ALL_PRODUCTS" | "SELECTED_PRODUCTS";


export interface CouponProduct {
    _id: string;
    name: string;
    image: string;
}


export interface Coupon {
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
    scope: CouponScope;
    productIds?: string[];
    storeId: string;
    managerId: string;
    status: CouponStatus;
    createdAt: string;
    updatedAt: string;
    products?: CouponProduct[];
}

// ============================================
// Create Coupon Payload
// ============================================

export interface CreateCouponPayload {
    code: string;
    discountType: CouponDiscountType;
    discountValue: number;
    minOrderAmount: number;
    maxDiscount?: number | null;
    startDate: string;
    expiryDate: string;
    usageLimit: number;
    scope: CouponScope;
    productIds?: string[];
    status?: CouponStatus;
}

// ============================================
// Update Coupon Payload
// ============================================

export type UpdateCouponPayload = Partial<CreateCouponPayload>;

// ============================================
// Response Types
// ============================================

export interface CouponResponse {
    success: boolean;
    message: string;
    data: Coupon;
}

export interface CouponListResponse {
    success: boolean;
    message: string;
    data: Coupon[];
    pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

// ============================================
// Create Coupon
// ============================================

export const createCoupon = async (
    payload: CreateCouponPayload,
) => {
    return apiClient<CouponResponse>("/api/coupons", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// ============================================
// Get Manager's Coupons
// ============================================

export const getMyCoupons = async (
    page = 1,
    limit = 10,
) => {
    return apiClient<CouponListResponse>(
        `/api/coupons/my-coupons?page=${page}&limit=${limit}`,
    );
};

// ============================================
// Get Coupon By ID
// ============================================

export const getCouponById = async (
    couponId: string,
) => {
    return apiClient<CouponResponse>(
        `/api/coupons/${couponId}`,
    );
};

// ============================================
// Update Coupon
// ============================================

export const updateCoupon = async (
    couponId: string,
    payload: UpdateCouponPayload,
) => {
    return apiClient<CouponResponse>(
        `/api/coupons/${couponId}`,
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
// Delete Coupon
// ============================================

export const deleteCoupon = async (
    couponId: string,
) => {
    return apiClient<{
        success: boolean;
        message: string;
    }>(`/api/coupons/${couponId}`, {
        method: "DELETE",
    });
};

// ============================================
// Available Coupons
// ============================================

export interface AvailableCoupon {
    _id: string;
    code: string;
    discountType: CouponDiscountType;
    discountValue: number;
    minOrderAmount: number;
    maxDiscount?: number | null;
    startDate?: string;
    expiryDate: string;
    scope: CouponScope;
    productIds?: string[];
    storeId?: string;
}

export interface AvailableCouponsResponse {
    success: boolean;
    message: string;
    data: AvailableCoupon[];
}

// ============================================
// Get Available Coupons
// ============================================

export const getAvailableCoupons = async (): Promise<AvailableCouponsResponse> => {
    return apiClient<AvailableCouponsResponse>(
        "/api/coupons/available",
    );
};

// ============================================
// Validate Coupon Payload
// ============================================

export interface ValidateCouponPayload {
    code: string;
    storeId: string;
    items: {
        productId: string;
        quantity: number;
    }[];
}

// ============================================
// Validated Coupon
// ============================================

export interface ValidatedCoupon {
    code: string;
    discountType: CouponDiscountType;
    discountValue: number;
    scope: CouponScope;
    storeId: string;
    storeSubtotal: number;
    eligibleSubtotal: number;
    discountAmount: number;
    finalSubtotal: number;
    message: string;
}

// ============================================
// Validate Coupon Response
// ============================================

export interface ValidateCouponResponse {
    success: boolean;
    message: string;
    data: ValidatedCoupon;
}

// ============================================
// Validate Coupon
// ============================================

export const validateCoupon = async (
    payload: ValidateCouponPayload,
): Promise<ValidateCouponResponse> => {
    return apiClient<ValidateCouponResponse>(
        "/api/coupons/validate",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        },
    );
};
