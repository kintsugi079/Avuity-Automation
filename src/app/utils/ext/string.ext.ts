export { };

declare global {

    interface String {

        toArray(): string[];

        titlecase(): string;

        contains(value: string): boolean;

        containsIgnoreCase(value: string): boolean;

        replaceAllIgnoreCase(search: string, replacement: string): string;

        replaceAll(search: string, replacement: string): string;

        insert(index: number, value: string): string;

        insertBetween(start: number, end: number, value: string): string;

        startsWithIgnoreCase(value: string): boolean;

        endsWithIgnoreCase(value: string): boolean;

    }
}

String.prototype.toArray = function (): string[] {
    const source: string = this;
    return source ? source.split(',') : [];
};

String.prototype.titlecase = function (): string {
    const source: string = this;
    return source && (source[0].toUpperCase() + source.slice(1));
};

String.prototype.contains = function (value: string): boolean {
    const source: string = this;
    return source.indexOf(value) >= 0;
};

String.prototype.containsIgnoreCase = function (value: string): boolean {
    const source: string = this;
    return value && source.toUpperCase().includes(value.toUpperCase());
};

String.prototype.replaceAllIgnoreCase = function (search: string, replacement: string): string {
    const target: string = this;
    return target.replace(new RegExp(search, 'ig'), replacement);
};

String.prototype.replaceAll = function (search: string, replacement: string): string {
    const target: string = this;
    return target.replace(new RegExp(search, 'g'), replacement);
};

String.prototype.insert = function (index: number, value: string): string {
    const source: string = this;
    const result = `${source.slice(0, index)}${value}${source.slice(index)}`;
    return result;
};

String.prototype.insertBetween = function (start: number, end: number, value: string): string {
    const source: string = this;
    const result = `${source.slice(0, start)}${value}${source.slice(end)}`;
    return result;
};

String.prototype.startsWithIgnoreCase = function (value: string): boolean {
    const source: string = this;
    return value && source.toUpperCase().startsWith(value.toUpperCase());
};

String.prototype.endsWithIgnoreCase = function (value: string): boolean {
    const source: string = this;
    return value && source.toUpperCase().endsWith(value.toUpperCase());
};
