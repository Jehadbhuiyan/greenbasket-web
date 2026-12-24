
import { apiClient } from "./api-client";

import type {
    ManagerSalesAnalyticsResponse,
} from "../types/manager.types";

// ============================================
// Get Manager Sales Analytics
// ============================================

export const getManagerSalesAnalytics =
    async (): Promise<ManagerSalesAnalyticsResponse> => {
        return apiClient<ManagerSalesAnalyticsResponse>(
            "/api/manager/sales-analytics",
        );
    };
