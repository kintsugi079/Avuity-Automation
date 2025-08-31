import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { MenuService } from '../services/menu/menu.service';
import { StorageService } from '../services/storage/storage.service';
import { ToastService } from '../services/toast/toast.service';

export const AdminGuard: CanActivateFn = (
    _route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
) => {
    const router = inject(Router);
    const menu = inject(MenuService);
    const toast = inject(ToastService);
    const storage = inject(StorageService);
    return new Promise(async (resolve, _reject) => {
        const url = state.url;
        const host = location.hostname;
        const hosts = ['localhost', '127.0.0.1', 'sqa.', 'devsqa.', 'eusqa.', 'pdev.', 'pepdev2.', 'ltest.', 'ldev.', 'ltest3.'];
        if (hosts.every(x => !host.startsWith(x))) {
            toast.presentToast('Command center is not available.', 2000, 'warn');
            if (url.startsWith('/admin') && router.url == '/') {
                router.navigate(['/home']);
            }
            resolve(false);
        } else {
            const user = await storage.getUser();
            storage.emitUser(user);
            if (!user) {
                router.navigate(['']);
                resolve(false);
            } else if (user.adminAccess == 1) {
                menu.updateMenu(false, true);
                resolve(true);
            } else {
                toast.presentToast('You don\'t have access to command center.', 2000, 'warn')
                // menu.updateMenu();
                if (url.startsWith('/admin') && router.url == '/') {
                    router.navigate(['home']);
                }
                resolve(false);
            }
        }
    });
}
