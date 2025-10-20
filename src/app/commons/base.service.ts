import { HttpStatusCode } from '@angular/common/http';
import { Injector } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../services/api/api.service';
import { StorageService } from '../services/storage/storage.service';
import { ToastService } from '../services/toast/toast.service';
import { BaseMoment } from './base.moment';

export abstract class BaseService extends BaseMoment {

    private _api: ApiService;
    get api(): ApiService {
        if (!this._api) {
            this._api = this.injector.get(ApiService);
        }
        return this._api;
    }

    private _storage: StorageService;
    get storage(): StorageService {
        if (!this._storage) {
            this._storage = this.injector.get(StorageService);
        }
        return this._storage;
    }

    private _toast: ToastService;
    get toast(): ToastService {
        if (!this._toast) {
            this._toast = this.injector.get(ToastService);
        }
        return this._toast;
    }

    private _route: ActivatedRoute;
    get route(): ActivatedRoute {
        if (!this._route) {
            this._route = this.injector.get(ActivatedRoute);
        }
        return this._route;
    }

    private _router: Router;
    get router(): Router {
        if (!this._router) {
            this._router = this.injector.get(Router);
        }
        return this._router;
    }

    readonly errorFn = (error: any) => {
        if (error['ignore']) {
            return;
        }
        const code = error.status;
        switch (code) {
            case HttpStatusCode.BadRequest:
            case HttpStatusCode.Unauthorized:
            case HttpStatusCode.NotFound:
            case HttpStatusCode.UnprocessableEntity:
                this.toast.showSnackbar(error);
                break;
            case HttpStatusCode.MethodNotAllowed:
                this.toast.presentToast(error.error?.message);
                break;
            default:
                const message: string = 'There was an issue connecting to server. Please try again.';
                this.toast.showSnackbar({ message });
                break;
        }
    };

    // Yii app or API base URL
    get baseUrl(): string {
        return this.storage.baseUrl;
    }

    // Site organization name
    get organization(): string {
        return this.storage.organization;
    }

    /**
     * Signal of the current Navigation object when the router is navigating, and null when idle.
     * Note: The current navigation becomes to null after the NavigationEnd event is emitted.
     */
    get state(): any {
        return this.router.currentNavigation()?.extras?.state || history.state;
    }

    constructor(protected injector: Injector) {
        super();
    }

    showMessage(message: string, panelClass: string = 'success'): void {
        this.toast.showSnackbar({ message, panelClass });
    }

}
