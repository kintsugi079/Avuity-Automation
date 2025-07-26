import { isUndefined } from '../utils/utils';

export abstract class Initializer {

    constructor(source?: any) {

        if (!source) {
            return;
        }

        if (typeof source === 'string') {
            source = JSON.parse(source);
        }

        this.copy(source);
    }

    /**
     * Copy (shallow copy) all properties from provided source.
     * @param source The source object
     */
    copy(source: any): void {
        Object.keys(source).forEach(key => {
            try {
                if (isUndefined(this[key])) {
                    this[key] = source[key];
                }
            } catch (ex: any) { }
        });
    }

}
