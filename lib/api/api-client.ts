

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
}

interface ApiErrorResponse {
    success?: boolean;
    message?: string;
}

export const apiClient = async <T>(
    endpoint: string,
    options: RequestInit = {},
): Promise<T> => {
    const response = await fetch(
        `${API_URL.replace(/\/$/, "")}${endpoint}`,
        {
            ...options,
            credentials: "include",
        },
    );

    const result = await response.json() as T;

    if (!response.ok) {
        const errorResult = result as ApiErrorResponse;

        throw new Error(
            errorResult?.message || "Something went wrong.",
        );
    }

    if (
        result !== null &&
        typeof result === "object" &&
        "success" in result &&
        (result as ApiErrorResponse).success === false
    ) {
        throw new Error(
            (result as ApiErrorResponse).message || "Something went wrong.",
        );
    }

    return result;
};




export interface ValidateCouponPayload {
    code: string;
    items: {
        productId: string;
        quantity: number;
    }[];
}

export interface ValidatedCoupon {
    code: string;
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: number;
    scope: "ALL_PRODUCTS" | "SELECTED_PRODUCTS";
    storeId: string;
    storeSubtotal: number;
    eligibleSubtotal: number;
    discountAmount: number;
    finalSubtotal: number;
    message: string;
}

export interface ValidateCouponResponse {
    success: boolean;
    message: string;
    data: ValidatedCoupon;
}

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
