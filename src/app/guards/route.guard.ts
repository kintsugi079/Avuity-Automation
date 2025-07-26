import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { StorageService } from '../services/storage/storage.service';

@Injectable()
export class RouteGuard implements CanActivate {

    constructor(private storage: StorageService, private router: Router) {
        // Do nothing
    }

    canActivate(_next: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Promise<boolean> | Observable<boolean> | boolean {
        return new Promise(async (resolve, _reject) => {
            const user = await this.storage.getUser();
            if (user?.useCustomDash == 1) {
                this.router.navigate(['dashboard']);
                resolve(false);
            } else {
                resolve(true);
            }
        });
    }

}
