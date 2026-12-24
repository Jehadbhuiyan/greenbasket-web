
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

    // Optional populated store information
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
// Supports both getProducts(1, 12)
// and getProducts({ page: 1, limit: 100 })
// ================================

export const getProducts = async (
    page: number | { page?: number; limit?: number } = 1,
    limit = 12,
): Promise<PublicProductsResponse> => {
    const currentPage =
        typeof page === "number" ? page : page.page ?? 1;

    const currentLimit =
        typeof page === "number" ? limit : page.limit ?? 12;

    return apiClient<PublicProductsResponse>(
        `/api/products?page=${currentPage}&limit=${currentLimit}`,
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
