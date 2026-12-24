
import { apiClient } from "./api-client";

export interface GeneralSettings {
    websiteName: string;
    tagline: string;
    currency: string;
    logoUrl: string;
}

export interface ContactSettings {
    email: string;
    phone: string;
    address: string;
}

export interface DeliverySettings {
    insideDhakaDeliveryCharge: number;
    outsideDhakaDeliveryCharge: number;
    freeDeliveryMinimum: number;
}

export interface GlobalSettings {
    _id: string;
    general: GeneralSettings;
    contact: ContactSettings;
    delivery: DeliverySettings;
    createdAt: string;
    updatedAt: string;
}

export interface SettingsResponse {
    success: boolean;
    message: string;
    data: {
        settings: GlobalSettings;
    };
}

export interface UpdateSettingsPayload {
    general?: GeneralSettings;
    contact?: ContactSettings;
    delivery?: DeliverySettings;
}

export const getGlobalSettings = async (): Promise<SettingsResponse> => {
    return apiClient<SettingsResponse>("/api/settings", {
        method: "GET",
    });
};

export const updateGlobalSettings = async (
    payload: UpdateSettingsPayload,
): Promise<SettingsResponse> => {
    return apiClient<SettingsResponse>("/api/settings", {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};
