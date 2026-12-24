
export type AdminUserRole = "CUSTOMER" | "STORE_MANAGER";

export type AdminUserStatus = "ACTIVE" | "BLOCKED";

export interface AdminUser {
    _id: string;
    name: string;
    email: string;
    image: string | null;
    role: AdminUserRole;
    status: AdminUserStatus;
    createdAt: string;
}

export interface AdminUsersQuery {
    search?: string;
    role?: AdminUserRole;
    status?: AdminUserStatus;
    page?: number;
    limit?: number;
}

export interface AdminUsersResponse {
    success: boolean;
    message: string;
    data: {
        users: AdminUser[];
        pagination: {
            currentPage: number;
            limit: number;
            totalUsers: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
        };
    };
}

export interface UpdateAdminUserStatusResponse {
    success: boolean;
    message: string;
    data: AdminUser;
}

export interface UpdateAdminUserStatusPayload {
    status: AdminUserStatus;
}



// ============================================
// Admin Store Types
// ============================================

export type AdminStoreStatus = "ACTIVE" | "SUSPENDED";

export interface AdminStore {
    _id: string;
    storeName: string;
    phone: string;
    location: string;
    image: string;
    managerId: string;
    manager: {
        name: string;
        email: string;
        image: string | null;
    } | null;
    products: number;
    orders: number;
    totalSales: number;
    status: AdminStoreStatus;
    createdAt: string;
}

export interface AdminStoresQuery {
    search?: string;
    page?: number;
    limit?: number;
}

export interface AdminStoresResponse {
    success: boolean;
    message: string;
    data: {
        stats: {
            totalStores: number;
            activeStores: number;
            suspendedStores: number;
        };
        stores: AdminStore[];
        pagination: {
            currentPage: number;
            limit: number;
            totalStores: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
        };
    };
}

export interface AdminStoreDetailsResponse {
    success: boolean;
    message: string;
    data: {
        store: AdminStore;
    };
}



// ============================================
// Admin Order Types
// ============================================

export type AdminOrderStatus =
    | "PENDING"
    | "PROCESSING"
    | "SHIPPED"
    | "DELIVERED"
    | "CANCELLED";

export type AdminPaymentMethod = "STRIPE";

export type AdminPaymentStatus =
    | "PENDING"
    | "PAID"
    | "FAILED"
    | "CANCELLED"
    | "REFUNDED";

export interface AdminOrderItem {
    productId: string;
    name: string;
    image: string;
    unit: string;
    price: number;
    quantity: number;
    subtotal: number;
    storeId: string;
}

export interface AdminStoreOrder {
    _id: string;
    storeId: string;
    storeName: string;
    managerId: string;
    items: AdminOrderItem[];
    subtotal: number;
    discount: number;
    deliveryCharge: number;
    total: number;
    status: AdminOrderStatus;
    createdAt: string;
    updatedAt: string;
}

export interface AdminOrder {
    _id: string;
    orderNumber: string;
    userId: string;
    items: AdminOrderItem[];
    storeOrders: AdminStoreOrder[];
    deliveryAddress: {
        fullName: string;
        phone: string;
        city: string;
        area: string;
        address: string;
    };
    payment: {
        method: AdminPaymentMethod;
        status: AdminPaymentStatus;
        stripeSessionId?: string;
        paidAt?: string;
        paymentIntentId?: string;
        transactionId?: string;
    };
    subtotal: number;
    discount: number;
    deliveryCharge: number;
    total: number;
    status: AdminOrderStatus;
    reservationExpiresAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface AdminOrdersQuery {
    search?: string;
    status?: AdminOrderStatus;
    page?: number;
    limit?: number;
}

export interface AdminOrdersResponse {
    success: boolean;
    message: string;
    data: {
        orders: AdminOrder[];
        stats: {
            _id: string | null;
            totalActive: number;
            pending: number;
            processing: number;
            shipped: number;
        };
        pagination: {
            currentPage: number;
            limit: number;
            totalOrders: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    };
}

export interface AdminOrderDetailsResponse {
    success: boolean;
    message: string;
    data: AdminOrder;
}


export interface AdminAnalyticsSummary {
    totalSales: number;
    totalOrders: number;
    adminCommission: number;
    managerEarnings: number;
}

export interface AdminMonthlySales {
    year: number;
    month: number;
    sales: number;
}

export interface AdminOrderStatistics {
    PENDING: number;
    CONFIRMED: number;
    PROCESSING: number;
    SHIPPED: number;
    DELIVERED: number;
    CANCELLED: number;
}

export interface AdminMarketplaceSummary {
    totalCustomers: number;
    totalStores: number;
    totalProducts: number;
    averageOrderValue: number;
}

export interface AdminTopStore {
    _id: string;
    name: string;
    manager: string;
    sales: number;
    orders: number;
    managerEarnings: number;
}

export interface AdminTopProduct {
    _id: string;
    name: string;
    image: string;
    unit: string;
    sold: number;
    revenue: number;
}

export interface AdminAnalytics {
    summary: AdminAnalyticsSummary;
    monthlySales: AdminMonthlySales[];
    orderStatistics: AdminOrderStatistics;
    marketplace: AdminMarketplaceSummary;
    topStores: AdminTopStore[];
    topProducts: AdminTopProduct[];
}



// ============================================
// Admin Commission Types
// ============================================

export interface AdminCommissionSummary {
    totalSales: number;
    totalCommission: number;
    totalManagerEarnings: number;
    paidCommission: number;
    pendingCommission: number;
}

export interface AdminMonthlyCommission {
    year: number;
    month: number;
    sales: number;
    commission: number;
}

export interface AdminStoreCommission {
    _id: string;
    store: string;
    manager: string;
    orders: number;
    sales: number;
    commission: number;
    managerEarning: number;
}

export interface AdminOrderCommission {
    _id: string;
    orderNumber: string;
    storeId: string;
    store: string;
    managerId: string;
    manager: string;
    date: string;
    productAmount: number;
    commission: number;
    managerEarning: number;
    status: "PAID";
}

export interface AdminCommissionPagination {
    currentPage: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
}

export interface AdminCommissionQuery {
    search?: string;
    storeId?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
}

export interface AdminCommissionResponse {
    success: boolean;
    message: string;
    data: {
        summary: AdminCommissionSummary;
        monthlyHistory: AdminMonthlyCommission[];
        storeBreakdown: AdminStoreCommission[];
        orderHistory: {
            records: AdminOrderCommission[];
            pagination: AdminCommissionPagination;
        };
    };
}
