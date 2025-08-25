import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { DeviceService } from '../services/device/device.service';
import { PageView } from '../services/menu/menu.pages';
import { MenuService } from '../services/menu/menu.service';
import { StorageService } from '../services/storage/storage.service';

@Injectable()
export class AuthRedirectionGuard implements CanActivate {

    constructor(
        private router: Router,
        private device: DeviceService,
        private storage: StorageService
    ) {
        // noop
    }

    canActivate(_next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
        return new Promise(async (resolve, _reject) => {
            const isMobileDevice = this.device.isMobile();
            if (isMobileDevice) {
                resolve(true);
                return;
            }
            const user = await this.storage.getUser();
            if (user) {
                const route = isMobileDevice ? '/tabs/home' : '/home';
                this.router.navigate([route], { replaceUrl: true });
                resolve(false);
                return;
            }
            const url = state.url;
            if (url == '/auth' || url == '/') {
                this.router.navigate(['/organization'], { replaceUrl: true });
                resolve(false);
            } else {
                resolve(true);
            }
        });
    }

}

@Injectable()
export class AuthGuard implements CanActivate {

    private readonly commonPages: string[] = [
        'editor',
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

    constructor(
        private router: Router,
        private menu: MenuService,
        private storage: StorageService
    ) {
        // this.menu.updateMenu(false, false);
    }

    canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
        return new Promise(async (resolve, _reject) => {

            const route = window.location.href;
            if (route.includes('wayfinder-route')) {
                resolve(true);
            } else {
                const user = await this.storage.getUser();

                this.storage.emitUser(user);

                if (user) {

                    if (next.data && next.data['noAuth']) {
                        resolve(false);
                        return;
                    }

                    const nextUrl = next.url.toString();

                    if (this.menu.authPages.length == 0 || nextUrl == 'home') {
                        this.menu.updateMenu();
                    }

                    if (this.commonPages.find(path => nextUrl.includes(path))) {
                        resolve(true);
                    } else {
                        const checkValidPages = () => {
                            let canAccess = false;
                            const authPages = this.menu.authPages;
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
                                    this.router.navigate(['/home']);
                                }
                                resolve(canAccess);
                            }
                        };

                        const checkInterval = setInterval(checkValidPages, 500);
                    }

                } else {
                    this.router.navigate(['/organization'], {
                        queryParams: {
                            redirect: state.url
                        },
                        replaceUrl: true
                    });
                    resolve(false);
                }
            }
        });
    }

}
