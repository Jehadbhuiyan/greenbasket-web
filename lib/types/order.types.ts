
export interface OrderItem {
    productId: string;
    name: string;
    image: string;
    unit: string;
    price: number;
    quantity: number;
    subtotal: number;
    storeId: string;
}

// Individual Store Order
export interface StoreOrder {
    _id: string;
    storeId: string;
    storeName: string;
    managerId: string;

    // Parent Order Information
    parentOrderId: string;
    orderNumber: string;
    orderCreatedAt: string;

    payment: {
        method: string;
        status: string;
        stripeSessionId?: string;
        paidAt?: string;
        paymentIntentId?: string;
        transactionId?: string;
    };

    deliveryAddress: {
        fullName: string;
        phone: string;
        city: string;
        area: string;
        address: string;
        note?: string;
    };

    items: OrderItem[];

    subtotal: number;
    discount: number;
    deliveryCharge: number;
    total: number;

    status: string;
    createdAt: string;
    updatedAt: string;
}

// Parent Order Details
export interface OrderDetails {
    _id: string;
    orderNumber: string;
    userId?: string;
    items?: OrderItem[];
    storeOrders?: StoreOrder[];

    subtotal: number;
    discount: number;
    deliveryCharge: number;
    total: number;
    status: string;

    payment: StoreOrder["payment"];
    deliveryAddress: StoreOrder["deliveryAddress"];

    createdAt: string;
    updatedAt?: string;
}

// Order Statistics
export interface OrderStats {
    total: number;
    pending: number;
    cancelled: number;
    delivered: number;
}

// Pagination
export interface OrderPagination {
    currentPage: number;
    limit: number;
    totalStoreOrders: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

// Single Order Response
export interface GetOrderResponse {
    success: boolean;
    message: string;
    data: {
        order: OrderDetails;
    };
}

// Store-wise Order History Response
export interface OrderHistoryResponse {
    success: boolean;
    message: string;
    data: {
        storeOrders: StoreOrder[];
        stats: OrderStats;
        pagination: OrderPagination;
    };
}
