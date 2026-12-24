
export interface ManagerSalesSummary {
    totalSales: number;
    totalOrders: number;
    totalProductsSold: number;
    averageOrderValue: number;
    totalDiscount: number;
}

export interface ManagerMonthlySales {
    year: number;
    month: number;
    sales: number;
    orders: number;
}

export interface ManagerOrderStatistics {
    PENDING: number;
    CONFIRMED: number;
    PROCESSING: number;
    SHIPPED: number;
    DELIVERED: number;
    CANCELLED: number;
}

export interface ManagerTopProduct {
    _id: string;
    name: string;
    image: string;
    unit: string;
    sold: number;
    revenue: number;
}

export interface ManagerSalesAnalytics {
    summary: ManagerSalesSummary;
    monthlySales: ManagerMonthlySales[];
    orderStatistics: ManagerOrderStatistics;
    topProducts: ManagerTopProduct[];
}

export interface ManagerSalesAnalyticsResponse {
    success: boolean;
    message: string;
    data: ManagerSalesAnalytics;
}
