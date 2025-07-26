export interface NotificationVM {
    id: string;
    name: string;
    description: string;
    interval: string; // min
    numberOfUsers: string;
    emails: string[];
}

export interface Notification {
    NotificationId: string;
    notificationName: string;
    description: string;
    interval: string;
    intervalResetTs: string;
    numberOfUsers: string;
    emails: string[];
}

export interface FilterParams {
    name?: string;
    description?: string;
    interval?: string;
}

export interface UserFilterParams {
    username?: string;
    firstName?: string;
    lastName?: string;
}