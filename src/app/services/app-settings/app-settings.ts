import { HttpClient, HttpHeaders, HttpStatusCode } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom, take } from 'rxjs';
import { getBaseURL } from '../../utils/utils';

export const NO_CACHE_HEADERS = new HttpHeaders({
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache',
    'Expires': 'Sat, 01 Jan 2000 00:00:00 GMT'
});

const DEFAULT_FILE: string = 'app.settings.json';

@Injectable({
    providedIn: 'root'
})
export class AppSettings {

    sessionAutoExpire: boolean = true; // default true

    maxIdleTime: number; // in second

    dashboard: any;

    constructor(private http: HttpClient) { }

    async load(env: any): Promise<any> {
        const file = await this.getFileName(env);
        const settings = await this.loadSettings(file);
        const keys = Object.keys(settings);
        const length = keys.length;
        for (let i = 0; i < length; i++) {
            const key = keys[i];
            const value = settings[key];
            this[key] = value;
        }
        return this;
    }

    private async getFileName(env: any): Promise<string> {
        const suffix: string = env.production ? '.prod' : '.dev';
        return `app.settings${suffix}.json`;
    }

    private getUrl(file: string): string {
        return `${getBaseURL(false, false)}/settings/${file}`;
    }

    private async loadSettings(file: string): Promise<any> {
        const url = this.getUrl(file);
        const settings$ = this.http.get(url, { headers: NO_CACHE_HEADERS });
        let settings: any = {};
        try {
            settings = await lastValueFrom(settings$.pipe(take(1)));
        } catch (error: any) {
            // Most likely for dev environment
            if (file != DEFAULT_FILE && error?.status === HttpStatusCode.NotFound) {
                settings = await this.loadSettings(DEFAULT_FILE); // Fallback
            }
        }
        return settings;
    }

}