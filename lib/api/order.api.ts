
import { apiClient } from "./api-client";

import type {
    GetOrderResponse,
    OrderHistoryResponse,
    OrderPagination,
    StoreOrder,
} from "../types/order.types";

// ============================================
// Delivery Address Payload
// ============================================

export interface DeliveryAddressPayload {
    fullName: string;
    phone: string;
    city: string;
    area: string;
    address: string;
    note?: string;
}

// ============================================
// Coupon Payload
// ============================================

export interface OrderCouponPayload {
    storeId: string;
    code: string;
}

// ============================================
// Create Order Payload
// ============================================

export interface CreateOrderPayload {
    deliveryAddress: DeliveryAddressPayload;
    paymentMethod: "STRIPE";
    coupons?: OrderCouponPayload[];
}

// ============================================
// Create Order Response
// ============================================

export interface CreateOrderResponse {
    success: boolean;
    message: string;
    data: {
        order: {
            _id: string;
            orderNumber: string;
            total: number;
            status: string;
        };
        checkoutUrl: string;
        sessionId: string;
    };
}

// ============================================
// Create Order API
// ============================================

export const createOrder = async (
    payload: CreateOrderPayload,
): Promise<CreateOrderResponse> => {
    return apiClient<CreateOrderResponse>("/api/orders", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// ============================================
// Get Order By Stripe Session ID
// ============================================

export const getOrderByStripeSessionId = async (
    sessionId: string,
): Promise<GetOrderResponse> => {
    return apiClient<GetOrderResponse>(
        `/api/orders/session/${encodeURIComponent(sessionId)}`,
    );
};

// ============================================
// Get Customer Store-wise Order History
// ============================================

export const getMyOrders = async (
    page = 1,
    limit = 10,
): Promise<OrderHistoryResponse> => {
    return apiClient<OrderHistoryResponse>(
        `/api/orders/my-orders?page=${page}&limit=${limit}`,
    );
};


export interface ManagerOrderStats {
    total: number;
    pending: number;
    processing: number;
    shipped: number;
    delivered: number;
}

export interface ManagerOrdersResponse {
    success: boolean;
    message: string;
    data: {
        storeOrders: StoreOrder[];
        stats: ManagerOrderStats;
        pagination: OrderPagination;
    };
}

export const getManagerOrders = async (
    page = 1,
    limit = 10,
): Promise<ManagerOrdersResponse> => {
    return apiClient<ManagerOrdersResponse>(
        `/api/orders/manager/orders?page=${page}&limit=${limit}`,
    );
};

export const updateStoreOrderStatus = async (
    storeOrderId: string,
    status: "PROCESSING" | "SHIPPED" | "DELIVERED",
) => {
    return apiClient<{ success: boolean; message: string }>(
        `/api/orders/store-orders/${encodeURIComponent(storeOrderId)}/status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ status }),
        },
    );
};