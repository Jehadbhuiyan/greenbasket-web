
export interface Store {
    _id: string;
    managerId: string;
    storeName: string;
    phone: string;
    location: string;
    status: string;
    createdAt: string;
    updatedAt: string;
}

export interface GetMyStoreResponse {
    success: boolean;
    message: string;
    data: {
        store: Store;
    };
}
