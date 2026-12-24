
export type UserRole =
    | "CUSTOMER"
    | "STORE_MANAGER"
    | "ADMIN";

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: Exclude<UserRole, "ADMIN">;
    storeName?: string;
    phone?: string;
    location?: string;
    image?: File;
}

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    phone?: string | null;
    image?: string | null;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    data: {
        user: AuthUser;
    };
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface UpdateProfilePayload {
    name?: string;
    phone?: string;
    image?: File;
}

export interface UpdateProfileResponse {
    success: boolean;
    message: string;
    data: {
        user: AuthUser;
        imageUrl: string | null;
    };
}
