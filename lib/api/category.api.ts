
import { apiClient } from "./api-client";

// ============================================
// Types
// ============================================

export type CategoryStatus = "ACTIVE" | "INACTIVE";

export interface Category {
    _id: string;
    name: string;
    slug: string;
    description: string;
    image: string;
    status: CategoryStatus;
    createdAt: string;
    updatedAt: string;
}

export interface CategoryPayload {
    name: string;
    description?: string;
    image?: string;
}

export interface UpdateCategoryPayload {
    name?: string;
    description?: string;
    image?: string;
    status?: CategoryStatus;
}

export interface CategoriesResponse {
    success: boolean;
    message: string;
    data: {
        categories: Category[];
        total: number;
    };
}

export interface AdminCategoriesResponse {
    success: boolean;
    message: string;
    data: {
        categories: Category[];
        total: number;
        activeCount: number;
        inactiveCount: number;
    };
}

export interface CategoryResponse {
    success: boolean;
    message: string;
    data: {
        category: Category;
    };
}

export interface DeleteCategoryResponse {
    success: boolean;
    message: string;
}

// ============================================
// Get Active Categories (Public)
// ============================================

export const getCategories = async (): Promise<CategoriesResponse> => {
    return apiClient<CategoriesResponse>(
        "/api/categories",
        {
            method: "GET",
        },
    );
};

// ============================================
// Get All Categories (Admin)
// ============================================

export const getAdminCategories =
    async (): Promise<AdminCategoriesResponse> => {
        return apiClient<AdminCategoriesResponse>(
            "/api/categories/manage",
            {
                method: "GET",
            },
        );
    };

// ============================================
// Create Category (Admin)
// ============================================

export const createCategory = async (
    payload: CategoryPayload,
): Promise<CategoryResponse> => {
    return apiClient<CategoryResponse>(
        "/api/categories",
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
// Update Category (Admin)
// ============================================

export const updateCategory = async (
    id: string,
    payload: UpdateCategoryPayload,
): Promise<CategoryResponse> => {
    return apiClient<CategoryResponse>(
        `/api/categories/${id}`,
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
// Delete Category (Admin)
// ============================================

export const deleteCategory = async (
    id: string,
): Promise<DeleteCategoryResponse> => {
    return apiClient<DeleteCategoryResponse>(
        `/api/categories/${id}`,
        {
            method: "DELETE",
        },
    );
};
