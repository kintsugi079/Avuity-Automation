import { jsonIgnore } from 'json-ignore';
import { Initializer } from '../../../../../commons/initializer';
import { guid, isUndefined } from '../../../../../utils/utils';
import { createFilter } from './factory';
import { Filter } from './filter';
import { FilterType } from './filter-type';

export class Filters extends Initializer {

    @jsonIgnore()
    id: string;

    rows: Filter[][];

    @jsonIgnore()
    lockFilters: boolean;

    @jsonIgnore()
    /* readonly */ allowedFilters: FilterType[] = []; // TBD

    @jsonIgnore()
    get fields(): Filter[] {
        return (this.rows || []).reduce((acc, row) => acc.concat(row), []);
    }

    constructor(source?: any) {
        super(source);

        this.id = guid();

        if (isUndefined(this.lockFilters)) {
            this.lockFilters = true;
        }

        this.rows = [];

        this.normalize(source);
    }

    private normalize(source: any): void {
        const rows = source?.rows || [];
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];

            if (!row) {
                continue;
            }

            this.rows[i] = [];

            if (Array.isArray(row)) {
                for (let j = 0; j < row.length; j++) {
                    const filter = createFilter(row[j]);
                    this.rows[i][j] = filter;
                }
            } else {
                const filter = createFilter(row);
                this.rows[i][0] = filter;
            }
        }
    }

}
