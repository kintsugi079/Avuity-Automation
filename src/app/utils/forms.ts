import { AbstractControl, Validators as CoreValidators, ValidatorFn } from '@angular/forms';
import { equals, equalsIgnoreCase } from './utils';

export class Validators extends CoreValidators {

    static duplicate(existsFn: (value: any) => boolean): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const value = control.value;
            const duplicate = control.dirty && existsFn(value);
            return duplicate ? { 'duplicate': { value } } : null;
        };
    }

    static explicit(isExplicit: (value: any) => boolean): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const explicit = isExplicit(control.value);
            return explicit ? { 'explicit': { value: control.value } } : null;
        };
    }

    static forbidden(isForbidden: (value: string) => boolean): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const forbidden = isForbidden(control.value);
            return forbidden ? { 'forbidden': { value: control.value } } : null;
        };
    }

    static invalidUrl(isValidUrl: (value: string) => boolean): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const invalidUrl = !isValidUrl(control.value);
            return invalidUrl ? { 'url': { value: control.value } } : null;
        };
    }

    static invalidJson(isValidJson: (value: string) => boolean): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const invalidUrl = !isValidJson(control.value);
            return invalidUrl ? { 'json': { value: control.value } } : null;
        };
    }

    static invalidStyle(styleName: string, isValidStyle: (key: string, value: string) => boolean): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const invalidStyle = !isValidStyle(styleName, control.value);
            return invalidStyle ? { 'style': { value: control.value } } : null;
        }
    }

}

export function exists(list: any[], value: string, key: string = 'name', ignoreCase: boolean = true, ignoreIndex?: number): boolean {
    if (!list || !value) {
        return false;
    }
    value = value.trim();
    const found = list.find((x, index) => {
        return (index !== ignoreIndex) &&
            (ignoreCase ? equalsIgnoreCase(x[key], value) : equals(x[key], value));
    });
    return !!found;
}

export function isValidStyle(key: string, value: string): boolean {
    return value ? CSS.supports(key, value) : true;
}

export function isValidColor(value: string): boolean {
    return isValidStyle('color', value);
}

export const validateEmail = (email: string) => {
    return String(email)
        .toLowerCase()
        .match(
            /^(([^<>()[\]\\.,;:\s@']+(\.[^<>()[\]\\.,;:\s@']+)*)|.('.+'))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );
};
