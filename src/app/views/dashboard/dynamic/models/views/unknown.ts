import { jsonIgnore } from 'json-ignore';
import { ViewType } from '../view-type';
import { View } from './view';

export class Unknown extends View {

    readonly type: ViewType = ViewType.Unknown;

    @jsonIgnore()
    source?: any;

    constructor(source?: any) {
        super(source);
        this.source = source;
        this.type = source?.type || ViewType.Unknown;
    }

}
