import { jsonIgnoreReplacer } from 'json-ignore';

// deep copy using JSON serialization/deserialization
export function jsonParse(obj: any, replace: boolean = true, space?: string | number): any {
    const jsonString = jsonStringify(obj, replace, space);
    return JSON.parse(jsonString);
}

export function jsonStringify(obj: any, replace: boolean = true, space?: string | number): string {
    const replacer = replace ? jsonIgnoreReplacer : null;
    return JSON.stringify(obj, replacer, space);
}

// deep copy using JSON serialization/deserialization
export function copy(obj: any): any {
    return obj && jsonParse(obj);
}
