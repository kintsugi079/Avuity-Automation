export const baseUrl: string = getBaseURL(); // App base URL excluding triling slash

export const baseTitle: string = getTitle(); // App base title

export const fallbackImage = '../assets/images/no-image.jpg';

function getTitle(defaultTitle?: string): string {
    const title: HTMLTitleElement = document.getElementsByTagName('title')[0];
    return title?.text || defaultTitle || 'Avuity';
}

export function getBaseURL(useHash: boolean = true, useSlash?: boolean): string {
    const href = document.getElementsByTagName('base')[0].href; // including triling slash
    return useHash ? `${href}#${useSlash ? '/' : ''}` : (useSlash ? href : href.replace(/\/$/, ''));
}

export function getOrganization(): string {
    const array: string[] = baseUrl.split('.');
    const index = array.findIndex(x => x === 'avuity');
    if (index > 0) {
        return array[index - 1].split('//')[1];
    }
    return 'ltest3'; // Fallback organization name
}

export function getAbsoluteUrl(url: string): string {
    if (url.startsWith('http')) {
        return url;
    }
    return `${baseUrl}${url}`;
}

export function uid(): string {
    const id = Math.floor(Math.random() * Date.now());
    return String(id);
}

export function guid(): string {
    return Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1);
}

/**
 * Checks the specified value is undefined or not.
 * @param val The value need to be checked.
 */
export function isUndefined(val: any): boolean {
    return typeof val == 'undefined' || val == null;
}

/**
 * Checks the specified value is null/undefined/empty or not.
 * @param val The value need to be checked.
 */
export function isNullOrEmpty(val: any): boolean {
    return isUndefined(val) || val === '';
}

/**
 * Checks the specified value is null/undefined/empty/white-space or not.
 * @param val The value need to be checked.
 */
export function isNullOrWhitespace(val: any): boolean {
    return isNullOrEmpty(val) || val.toString().trim() == '';
}

/**
 * Determines whether the specified values are considered equal.
 * @param a The first value to compare.
 * @param b The second value to compare.
 */
export function equals(a: any, b: any): boolean {
    if (isUndefined(a) && isUndefined(b)) {
        return true;
    }
    if (isUndefined(a) || isUndefined(b)) {
        return false;
    }
    return a.toString() == b.toString();
}

/**
 * Determines whether the specified values are considered equal ignoring case.
 * @param a The first value to compare.
 * @param b The second value to compare.
 */
export function equalsIgnoreCase(a: any, b: any): boolean {
    if (isUndefined(a) && isUndefined(b)) {
        return true;
    }
    if (isUndefined(a) || isUndefined(b)) {
        return false;
    }
    return a.toString().toLowerCase() == b.toString().toLowerCase();
}

/**
 * Determines provided value is numeric or not.
 * https://github.com/ReactiveX/rxjs/blob/master/src/internal/util/isNumeric.ts
 * @param val The value 
 */
export function isNumeric(val: any): val is number | string {
    // parseFloat NaNs numeric-cast false positives (null|true|false|'')
    // ...but misinterprets leading-number strings, particularly hex literals ('0x...')
    // subtraction forces infinities to NaN
    // adding 1 corrects loss of precision from parseFloat (#15100)
    return !isUndefined(val) && !Array.isArray(val) && (val - parseFloat(val) + 1) >= 0;
}

export function isFloat(val: any): boolean {
    return Number(val) === val && val % 1 !== 0;
}

export function inRange(val: number, min: number, max: number): boolean {
    return val >= min && val <= max;
}

export function toFixed(value: number): any {
    return value ? parseFloat(`${value}`).toFixed(2) : value;
}

export function safeValue(value: any): any {
    return (value == 'null' || value == 'undefined') ? null : value;
}

export function stopEvent(event: any): void {
    if (!event) {
        return;
    }
    if (event.stopPropagation) {
        event.stopPropagation();
    }
    if (event.preventDefault) {
        event.preventDefault();
    }
}

/**
 * Returns the file name without extension.
 * @param file The file full name.
 */
export function getFileNameWithoutExtension(file: string): string {
    return (file && file.includes('.')) ? file.split('.').slice(0, -1).join('.') : file;
}

/**
 * Returns the file extension.
 * @param file The file full name.
 * @param includeDot The optional argument to return file extension including or excluding dot (.)
 */
export function getFileExtension(file: string, includeDot: boolean = true): string | undefined {
    if (!file || !file.includes('.')) {
        return undefined;
    }
    const suffix = file.split('.').pop();
    return includeDot ? `.${suffix}` : suffix;
}


function roundToQuarter(num: number): number {
    return Math.round(num * 4) / 4;
}

export function fahrenheitToCelsiusAbs(value: number): number {
    if (value) {
        const v = value * 5 / 9;
        return roundToQuarter(v);
    }
    return value;
}

export function celsiusToFahrenheitAbs(value: number): number {
    if (value) {
        const v = value * 9 / 5;
        return roundToQuarter(v);
    }
    return value;
}

export function fahrenheitToCelsius(value: number, rounding: boolean = true): number {
    if (value && value > 0) {
        const v = (value - 32) * 5 / 9;
        return rounding ? roundToQuarter(v) : v;
    }
    return value;
}

export function celsiusToFahrenheit(value: number, rounding: boolean = true): number {
    if (value) {
        const v = value * 9 / 5 + 32;
        return rounding ? roundToQuarter(v) : v;
    }
    return value;
}

export function evaluate(value: any, skip?: boolean): any {
    return skip ? value : (isNullOrEmpty(value) ? '(not set)' : value);
}

export function toBoolean(value: any): boolean {
    return value == 1 || value == 'Yes' || value == 'yes';
}

export function toAnciable(value: any): string | undefined {
    if (isUndefined(value)) {
        return value;
    }
    return value == 1 || value == true ? 'Yes' : 'No';
}

export function boolToNumberStr(value: boolean | number): string {
    return value ? '1' : '0';
}

export function focusElement(el: string | HTMLElement, onFocus?: () => void, delay: number = 0): void {
    const to = setTimeout(() => {
        clearTimeout(to);
        const field: HTMLElement = typeof el == 'string' ? document.getElementById(el) : el;
        if (field) field.focus();
        if (onFocus) onFocus();
    }, delay);
}

export function addZeroBeforeNumber(num: number): string {
    return num < 10 ? `0${num}` : num.toString();
}

export function mailto(email: string): void {
    if (!email) {
        return;
    }
    const a = document.createElement('a');
    a.href = `mailto:${email}`;
    a.click();
    a.remove();
}
