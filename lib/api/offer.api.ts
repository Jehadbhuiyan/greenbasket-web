
import { apiClient } from "./api-client";

// ============================================
// Types
// ============================================

export interface Offer {
    _id: string;
    imageUrl: string;
    displayUrl: string;
    deleteUrl: string;
    createdAt: string;
}

export interface OfferResponse {
    success: boolean;
    message: string;
    data: Offer | null;
}

// ============================================
// Get Active Offer
// ============================================

export const getActiveOffer = async (): Promise<OfferResponse> => {
    return apiClient<OfferResponse>("/api/offers/active", {
        method: "GET",
    });
};

// ============================================
// Create Offer
// ============================================

export const createOffer = async (
    image: File,
): Promise<OfferResponse> => {
    const formData = new FormData();
    formData.append("image", image);

    return apiClient<OfferResponse>("/api/offers", {
        method: "POST",
        body: formData,
    });
};

// ============================================
// Delete Offer
// ============================================

export const deleteOffer = async (
    id: string,
): Promise<{ success: boolean; message: string }> => {
    return apiClient<{ success: boolean; message: string }>(
        `/api/offers/${id}`,
        {
            method: "DELETE",
        },
    );
};
