import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { PageView } from '../services/menu/menu.pages';
import { MenuService } from '../services/menu/menu.service';
import { StorageService } from '../services/storage/storage.service';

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
        private storage: StorageService,
        private menu: MenuService,
        private router: Router
    ) {
        this.menu.initPages(false, false);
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

                    const nextUrl = next.url.toString();

                    if (this.menu.authPages.length == 0 || nextUrl == 'home') {
                        this.menu.initPages();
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
                                    this.router.navigate(['home']);
                                }
                                resolve(canAccess);
                            }
                        };

                        const checkInterval = setInterval(checkValidPages, 500);
                    }

                } else {
                    this.router.navigate(['organization'], {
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
