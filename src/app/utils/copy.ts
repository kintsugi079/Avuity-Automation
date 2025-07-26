import { cloneDeep } from 'lodash';

// deep copy
export function copy(obj: any): any {
    return cloneDeep(obj);
}
