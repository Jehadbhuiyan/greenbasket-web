
import { apiClient } from "./api-client";

// Product Type
export interface CartProduct {
    _id: string;
    name: string;
    description: string;
    price: number;
    discountPrice?: number | null;
    image: string;
    stock: number;
    unit: "KG" | "GRAM" | "LITER" | "ML" | "PIECE" | "PACK" | "DOZEN";
    status: "ACTIVE" | "INACTIVE";
    category?: string;
    store?: string;
    storeId?: string;

}

// Cart Item Type
export interface CartItem {
    productId: string;
    quantity: number;
    addedAt: string;
    product?: CartProduct | null;
}

// Cart Type
export interface Cart {
    _id?: string;
    userId: string;
    items: CartItem[];
    createdAt?: string;
    updatedAt?: string;
}

// Cart Response
export interface CartResponse {
    success: boolean;
    message: string;
    data: {
        cart: Cart;
    };
}

// Add Cart Payload
export interface AddToCartPayload {
    productId: string;
    quantity: number;
}

// Update Cart Item Quantity
export interface UpdateCartItemPayload {
    quantity: number;
}

// JSON Headers
const jsonHeaders = {
    "Content-Type": "application/json",
};

// Notify Navbar about cart changes
const notifyCartUpdated = () => {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("cart-updated"));
    }
};

// Get My Cart
export const getMyCart = async () => {
    return apiClient<CartResponse>("/api/cart");
};

// Add Product To Cart
export const addToCart = async (payload: AddToCartPayload) => {
    const response = await apiClient<CartResponse>("/api/cart/items", {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify(payload),
    });

    notifyCartUpdated();

    return response;
};

// Update Cart Item Quantity
export const updateCartItem = async (
    productId: string,
    payload: UpdateCartItemPayload,
) => {
    const response = await apiClient<CartResponse>(
        `/api/cart/items/${productId}`,
        {
            method: "PATCH",
            headers: jsonHeaders,
            body: JSON.stringify(payload),
        },
    );

    notifyCartUpdated();

    return response;
};

// Remove Cart Item
export const removeCartItem = async (productId: string) => {
    const response = await apiClient<CartResponse>(
        `/api/cart/items/${productId}`,
        {
            method: "DELETE",
        },
    );

    notifyCartUpdated();

    return response;
};
