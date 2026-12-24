
import { apiClient } from "./api-client";
import type { Product } from "./product.api";

export interface InventoryOverview {
    totalProducts: number;
    totalStock: number;
    lowStock: number;
    outOfStock: number;
}

export interface InventoryOverviewResponse {
    success: boolean;
    message: string;
    data: {
        overview: InventoryOverview;
    };
}

export interface InventoryProductsResponse {
    success: boolean;
    message: string;
    data: {
        products: Product[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    };
}

export interface InventoryQuery {
    search?: string;
    status?: "ALL" | "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
    page?: number;
    limit?: number;
}

export interface UpdateStockResponse {
    success: boolean;
    message: string;
    data: {
        productId: string;
        stock: number;
    };
}

// Get inventory overview
export const getInventoryOverview =
    async (): Promise<InventoryOverviewResponse> =>
        apiClient<InventoryOverviewResponse>(
            "/api/inventory/overview",
        );

// Get inventory products
export const getInventoryProducts = async (
    params: InventoryQuery = {},
): Promise<InventoryProductsResponse> => {
    const query = new URLSearchParams();

    if (params.search) query.set("search", params.search);
    if (params.status) query.set("status", params.status);

    query.set("page", String(params.page ?? 1));
    query.set("limit", String(params.limit ?? 10));

    return apiClient<InventoryProductsResponse>(
        `/api/inventory/products?${query.toString()}`,
    );
};

// Update product stock
export const updateInventoryStock = async (
    id: string,
    stock: number,
): Promise<UpdateStockResponse> =>
    apiClient<UpdateStockResponse>(
        `/api/inventory/${id}/stock`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ stock }),
        },
    );
