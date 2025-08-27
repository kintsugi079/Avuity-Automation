import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { DeviceService } from '../services/device/device.service';
import { StorageService } from '../services/storage/storage.service';

export const RouteGuard: CanActivateFn = (
    _route: ActivatedRouteSnapshot,
    _state: RouterStateSnapshot
) => {
    const router = inject(Router);
    const device = inject(DeviceService);
    const storage = inject(StorageService);
    return new Promise(async (resolve, _reject) => {
        if (device.isMobile()) {
            router.navigate(['/tabs/home'], { replaceUrl: true });
            resolve(false);
            return;
        }
        const user = await storage.getUser();
        if (user?.useCustomDash == 1) {
            router.navigate(['/dashboard'], { replaceUrl: true });
            resolve(false);
        } else {
            resolve(true);
        }
    });
}
