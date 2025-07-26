import { BehaviorSubject } from 'rxjs';

export interface RecentBooking {
    areaId: number | string;
    date: string; // YYYY-MM-DD
}

export const recentBookings$ = new BehaviorSubject<RecentBooking[]>([]);
