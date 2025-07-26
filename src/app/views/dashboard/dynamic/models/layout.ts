import { Initializer } from '../../../../commons/initializer';
import { createView } from './factory';
import { View } from './views/view';

export interface ILayout {

    id?: string;

    name?: string;

    data?: View;

    isDefault?: boolean;

}

export class Layout extends Initializer implements ILayout {

    id?: string;

    data?: View;

    constructor(source?: any) {
        super(source);

        const data = source?.data || {};
        const layout = Object.keys(data).length ? data : {
            type: 'linear-layout',
            overflow: 'auto',
            padding: '16px',
            gap: '16px',
            grow: true
        };
        this.data = createView(layout);
    }
}
