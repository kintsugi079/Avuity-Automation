import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { MenuService } from '../services/menu/menu.service';
import { StorageService } from '../services/storage/storage.service';
import { ToastService } from '../services/toast/toast.service';

@Injectable()
export class AdminGuard implements CanActivate {

    constructor(
        private storage: StorageService,
        private toast: ToastService,
        private menu: MenuService,
        private router: Router
    ) { }

    canActivate(_next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
        return this.check(state);
    }

    private check(state: RouterStateSnapshot): Promise<boolean> {

        return new Promise((resolve, _reject) => {
            const host = location.hostname;
            const hosts = ['localhost', '127.0.0.1', 'sqa.', 'devsqa.', 'eusqa.', 'pdev.', 'pepdev2.', 'ltest.', 'ldev.'];
            if (hosts.every(x => !host.startsWith(x))) {
                this.toast.presentToast('Command center is not available.', 2000, 'warn');
                if (state.url.startsWith('/admin') && this.router.url == '/') {
                    this.router.navigate(['home']);
                }
                resolve(false);
            } else {
                this.storage.getUser().then(user => {
                    this.storage.emitUser(user);
                    if (!user) {
                        this.router.navigate(['']);
                        resolve(false);
                    } else if (user.adminAccess) {
                        this.menu.initPages(false, true);
                        resolve(true);
                    } else {
                        this.toast.presentToast('You don\'t have access to command center.', 2000, 'warn')
                        this.menu.initPages(false, false);
                        resolve(false);
                    }
                });
            }
        });
    }

}
