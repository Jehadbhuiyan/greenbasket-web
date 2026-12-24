
import { apiClient } from "@/lib/api/api-client";
import type { GetMyStoreResponse } from "@/lib/types/store.types";

export const getMyStore = async (): Promise<GetMyStoreResponse> => {
    return apiClient<GetMyStoreResponse>("/api/store/my-store", {
        method: "GET",
    });
};
