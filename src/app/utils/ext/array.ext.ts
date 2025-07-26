
export { };

export interface FilteredArray<T> {
    data: Array<T>;
    pageIndex: number;
    pageSize: number;
    total: number;
}

declare global {

    interface Array<T> {

        clone(): Array<T>;

        clear(): void;

        add(element: any): void;

        remove(element: any): void;

        removeAt(index: number): void;

        intersect(second: Array<T>): Array<T>;

        equals(second: Array<T>): boolean;

        distinct(): Array<T>;

        groupBy(key: string): any;

        insert(index: number, item: T): void;

        search(callbackfn: (value: T, index: number, array: T[]) => any, pageIndex: number, pageSize: number): FilteredArray<T>;

        paginate(pageIndex: number, pageSize: number): FilteredArray<T>;

        getLastItem(): T;

    }
}

Array.prototype.clone = function (): any[] {
    const items: any[] = this;
    return Object.assign([], items);
};

Array.prototype.clear = function (): void {
    const items: any[] = this;
    items.length = 0;
};

Array.prototype.add = function (element: any): void {
    if (!element) {
        return;
    }
    const array: any[] = this;
    array.push(element);
};

Array.prototype.remove = function (element: any): void {
    if (!element) {
        return;
    }
    const array: any[] = this;
    const index = array.indexOf(element);
    array.removeAt(index);
};

Array.prototype.removeAt = function (index: number): void {
    const array: any[] = this;
    if (index < 0) {
        return;
    }
    array.splice(index, 1);
};

/**
 * Get intersected array.
 */
Array.prototype.intersect = function (second: any[]): any[] {
    const source: any[] = this;
    const destination = source.filter((value: any) => -1 !== second.indexOf(value));
    return destination;
};

/**
 * True if both arrays are equals.
 */
Array.prototype.equals = function (second: any[]): boolean {
    const source: any[] = this;
    if (!second) {
        return false;
    }
    if (source.length !== second.length) {
        return false;
    }
    const common = source.intersect(second);
    return source.length === common.length;
};

Array.prototype.distinct = function (): any[] {
    const source: any[] = this;
    function unique(value: any, index: number, self: any) {
        return self.indexOf(value) === index;
    };
    const destination = source.filter(unique);
    return destination;
}

Array.prototype.groupBy = function (key: string): any {
    const xs: any[] = this;
    return xs.reduce(function (rv, x) {
        (rv[x[key]] = rv[x[key]] || []).push(x);
        return rv;
    }, {});
};

Array.prototype.insert = function (index: number, item: any): void {
    const array: any[] = this;
    array.splice(index, 0, item);
};

Array.prototype.search = function (
    callbackfn: (value: any, index: number, array: any[]) => any,
    pageIndex: number, pageSize: number
): FilteredArray<any> {
    const source: any[] = this;
    const items = source.filter(callbackfn);
    const result = items.paginate(pageIndex, pageSize)
    return result;
};

Array.prototype.paginate = function (pageIndex: number, pageSize: number): FilteredArray<any> {
    const items: any[] = this
    const data = items.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
    const total = items.length;
    const result = { data, pageIndex, pageSize, total };
    return result;
};

Array.prototype.getLastItem = function (): any {
    const items: any[] = this;
    const length = items.length;
    if (length === 0) {
        return undefined;
    }
    return items[length - 1];
}
