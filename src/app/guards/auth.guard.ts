import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { DeviceService } from '../services/device/device.service';
import { PageView } from '../services/menu/menu.pages';
import { MenuService } from '../services/menu/menu.service';
import { StorageService } from '../services/storage/storage.service';

const COMMON_PAGES: string[] = [
    'editor',
    'home',
    'calendar',
    'map',
    'profile',
    'dashboard',
    'area-details',
    'wayfinder-route',
    'tablet-settings',
    'maps,',
    'area-category-analysis-legacy'
];

// This have two responsibilities, one is AuthGuard and another MenuGuard
export const AuthGuard: CanActivateFn = (
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
) => {
    const router = inject(Router);
    const menu = inject(MenuService);
    const device = inject(DeviceService);
    const storage = inject(StorageService);
    return new Promise(async (resolve, _reject) => {

        const href = window.location.href;
        if (href.includes('wayfinder-route')) {
            resolve(true);
            return;
        }

        const user: any = await storage.getUser();
        storage.emitUser(user);

        if (user) {

            if (route.data && route.data['noAuth']) {
                resolve(false);
                return;
            }

            // To avoid updateMenu for mobile apps
            if (device.isMobile()) {
                await menu.loadAccessRoles();
                resolve(true);
                return;
            }

            const nextUrl = route.url.toString();

            if (menu.authPages.length == 0 || (nextUrl == 'home' && router.url.startsWith('/admin'))) {
                menu.update();
            }

            if (COMMON_PAGES.find(path => nextUrl.includes(path))) {
                resolve(true);
                return;
            }

            const checkValidPages = () => {
                let canAccess: boolean = false;
                const authPages = menu.authPages;
                if (authPages?.length > 0) {
                    authPages.forEach((p1: PageView) => {
                        if (nextUrl == p1.id) {
                            canAccess = true;
                            return;
                        }
                        p1.pages?.forEach((p2: PageView) => {
                            if (nextUrl == p2.id) {
                                canAccess = true;
                                return;
                            }
                            p2.pages?.forEach((p3: PageView) => {
                                if (nextUrl == p3.id) {
                                    canAccess = true;
                                    return;
                                }
                            });
                        });
                    });
                    clearInterval(checkInterval);
                    if (canAccess == false) {
                        router.navigate(['/home']);
                    }
                    resolve(canAccess);
                }
            };

            const checkInterval = setInterval(checkValidPages, 500);

            return;
        }

        router.navigate(['/organization'], {
            queryParams: { redirect: state.url },
            replaceUrl: true
        });
        resolve(false);
    });
}

export const HomeGuard: CanActivateFn = (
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
        const user: any = await storage.getUser();
        if (user?.useCustomDash == 1) {
            router.navigate(['/dashboard'], { replaceUrl: true });
            resolve(false);
        } else {
            resolve(true);
        }
    });
}

export const AuthRedirectionFn = async () => {
    const device = inject(DeviceService);
    const storage = inject(StorageService);
    const user: any = await storage.getUser();
    const route = user ? (device.isMobile() ? 'tabs/home'
        : ((user.useCustomDash == 1) ? 'dashboard' : 'home'))
        : 'organization';
    return route;
};

export const AuthRedirectionGuard: CanActivateFn = (
    _route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
) => {
    const router = inject(Router);
    const device = inject(DeviceService);
    const storage = inject(StorageService);
    return new Promise(async (resolve, _reject) => {
        const isMobileDevice = device.isMobile();
        if (isMobileDevice) {
            resolve(true);
            return;
        }
        const user: any = await storage.getUser();
        if (user) {
            const route = isMobileDevice ? '/tabs/home' : '/home';
            router.navigate([route], { replaceUrl: true });
            resolve(false);
            return;
        }
        const url = state.url;
        // Legacy support for '/auth' route
        if (url == '/auth' || url == '/') {
            router.navigate(['/organization'], { replaceUrl: true });
            resolve(false);
        } else {
            resolve(true);
        }
    });
}
