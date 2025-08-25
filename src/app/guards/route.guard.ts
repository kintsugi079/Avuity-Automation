import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { DeviceService } from '../services/device/device.service';
import { StorageService } from '../services/storage/storage.service';

@Injectable()
export class RouteGuard implements CanActivate {

    constructor(
        private router: Router,
        private device: DeviceService,
        private storage: StorageService
    ) {
        // noop
    }

    canActivate(_next: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Promise<boolean> | Observable<boolean> | boolean {
        return new Promise(async (resolve, _reject) => {
            if (this.device.isMobile()) {
                this.router.navigate(['/tabs/home'], { replaceUrl: true });
                resolve(false);
                return;
            }
            const user = await this.storage.getUser();
            if (user?.useCustomDash == 1) {
                this.router.navigate(['/dashboard'], { replaceUrl: true });
                resolve(false);
            } else {
                resolve(true);
            }
        });
    }

}
