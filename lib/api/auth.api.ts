
import { apiClient } from "./api-client";
import type {
    AuthResponse,
    LoginPayload,
    RegisterPayload,
    AuthUser,
    UpdateProfileResponse,
} from "@/lib/types/auth.types";

// ================================
// Session Types
// ================================

export interface CurrentSession {
    user: AuthUser;
    session: {
        id: string;
        userId: string;
        expiresAt: string;
    };
}

// ================================
// Profile Image Upload
// ================================

const uploadProfileImage = async (image: File): Promise<string> => {
    const formData = new FormData();

    formData.append("image", image);

    const response = await apiClient<{
        success: boolean;
        data: {
            url: string;
            displayUrl: string;
        };
    }>("/api/upload/register-image", {
        method: "POST",
        body: formData,
    });

    return response.data.url;
};

// ================================
// Register API
// ================================


export const registerUser = async (
    data: RegisterPayload,
): Promise<AuthResponse> => {
    let imageUrl = "";

    // Upload profile image for both Customer and Store Manager
    if (data.image) {
        imageUrl = await uploadProfileImage(data.image);
    }

    const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        role: data.role,

        ...(imageUrl ? { image: imageUrl } : {}),

        ...(data.role === "STORE_MANAGER"
            ? {
                storeName: data.storeName,
                phone: data.phone,
                location: data.location,
            }
            : {}),
    };

    return apiClient<AuthResponse>("/api/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};


// ================================
// Login API
// ================================

export const loginUser = async (
    data: LoginPayload,
): Promise<AuthResponse> => {
    return apiClient<AuthResponse>("/api/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });
};

// ================================
// Get Current Session API
// ================================

export const getCurrentSession = async (): Promise<CurrentSession | null> => {
    return apiClient<CurrentSession | null>("/api/auth/get-session", {
        method: "GET",
    });
};

// ================================
// Logout API
// ================================

export const logoutUser = async (): Promise<void> => {
    await apiClient("/api/auth/sign-out", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
    });
};



export const updateUserProfile = async (
    data: {
        name?: string;
        phone?: string;
        image?: File;
    },
): Promise<UpdateProfileResponse> => {
    const formData = new FormData();

    if (data.name !== undefined) {
        formData.append("name", data.name);
    }

    if (data.phone !== undefined) {
        formData.append("phone", data.phone);
    }

    if (data.image) {
        formData.append("image", data.image);
    }

    return apiClient<UpdateProfileResponse>("/api/profile", {
        method: "PATCH",
        body: formData,
    });
};
