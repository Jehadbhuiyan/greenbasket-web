
import { apiClient } from "./api-client";

// ================================
// Category Types
// ================================

export interface Category {
    _id: string;
    name: string;
    slug: string;
    description: string;
    image: string;
    status: "ACTIVE" | "INACTIVE";
}

export interface CategoriesResponse {
    success: boolean;
    message: string;
    data: {
        categories: Category[];
        total: number;
    };
}

// ================================
// Product Types
// ================================

export interface CreateProductPayload {
    name: string;
    description: string;
    price: number;
    discountPrice?: number | null;
    image: string;
    categoryId: string;
    stock: number;
    unit:
    | "KG"
    | "GRAM"
    | "LITER"
    | "ML"
    | "PIECE"
    | "PACK"
    | "DOZEN";
}

export interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    discountPrice?: number | null;
    image: string;
    categoryId: string;
    storeId: string;

    store?: {
        storeName?: string;
    };

    managerId: string;
    stock: number;
    unit: CreateProductPayload["unit"];
    status: "ACTIVE" | "INACTIVE";
    createdAt: string;
    updatedAt: string;
}

// ================================
// Product Query Types
// ================================

export interface GetProductsParams {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: "random" | "newest" | "price-low" | "price-high" | "name";
    shuffleSeed?: number;
    discountOnly?: boolean;
}

// ================================
// API Response Types
// ================================

export interface ProductResponse {
    success: boolean;
    message: string;
    data: {
        product: Product;
    };
}

export interface MyProductsResponse {
    success: boolean;
    message: string;
    data: {
        products: Product[];
        total: number;
    };
}

export interface PublicProductsResponse {
    success: boolean;
    message: string;
    data: {
        products: Product[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
        };
    };
}

export interface ProductActionResponse {
    success: boolean;
    message: string;
}

// ================================
// Get Categories
// ================================

export const getCategories = async (): Promise<CategoriesResponse> => {
    return apiClient<CategoriesResponse>("/api/categories");
};

// ================================
// Get Public Products
// Supports:
// getProducts(1, 12)
// getProducts({ page: 1, limit: 60 })
// getProducts({ page: 1, limit: 60, sort: "random" })
// ================================

export const getProducts = async (
    page: number | GetProductsParams = 1,
    limit = 12,
): Promise<PublicProductsResponse> => {
    const params: GetProductsParams =
        typeof page === "number"
            ? { page, limit }
            : page;

    const query = new URLSearchParams();

    query.set("page", String(params.page ?? 1));
    query.set("limit", String(params.limit ?? 12));

    if (params.search?.trim()) {
        query.set("search", params.search.trim());
    }

    if (params.category) {
        query.set("category", params.category);
    }

    if (params.minPrice !== undefined) {
        query.set("minPrice", String(params.minPrice));
    }

    if (params.maxPrice !== undefined) {
        query.set("maxPrice", String(params.maxPrice));
    }

    if (params.sort) {
        query.set("sort", params.sort);
    }

    if (params.shuffleSeed !== undefined) {
        query.set("shuffleSeed", String(params.shuffleSeed));
    }

    if (params.discountOnly) {
        query.set("discountOnly", "true");
    }

    return apiClient<PublicProductsResponse>(
        `/api/products?${query.toString()}`,
    );
};

// ================================
// Upload Product Image
// ================================

export const uploadProductImage = async (
    image: File,
): Promise<string> => {
    const formData = new FormData();
    formData.append("image", image);

    const response = await apiClient<{
        success: boolean;
        data: {
            url: string;
            displayUrl: string;
        };
    }>("/api/upload/image", {
        method: "POST",
        body: formData,
    });

    return response.data.url;
};

// ================================
// Create Product
// ================================

export const createProduct = async (
    payload: CreateProductPayload,
): Promise<ProductResponse> => {
    return apiClient<ProductResponse>("/api/products", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// ================================
// Get Manager's Products
// ================================

export const getMyProducts = async (): Promise<MyProductsResponse> => {
    return apiClient<MyProductsResponse>("/api/products/my-products");
};

// ================================
// Update Product
// ================================

export const updateProduct = async (
    id: string,
    payload: Partial<CreateProductPayload>,
): Promise<ProductResponse> => {
    return apiClient<ProductResponse>(`/api/products/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// ================================
// Activate / Deactivate Product
// ================================

export const updateProductStatus = async (
    id: string,
    status: "ACTIVE" | "INACTIVE",
    details?: {
        price: number;
        stock: number;
    },
): Promise<ProductActionResponse> => {
    return apiClient<ProductActionResponse>(
        `/api/products/${id}/status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                status,
                ...details,
            }),
        },
    );
};

// ================================
// Permanent Delete Product
// ================================

export const deleteProduct = async (
    id: string,
): Promise<ProductActionResponse> => {
    return apiClient<ProductActionResponse>(`/api/products/${id}`, {
        method: "DELETE",
    });
};

// ================================
// Get Product By ID
// ================================

export const getProductById = async (
    id: string,
): Promise<ProductResponse> => {
    return apiClient<ProductResponse>(`/api/products/${id}`);
};
