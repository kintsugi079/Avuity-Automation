import { isUndefined } from '../../../../../utils/utils';
import { Orientation } from '../orientation';
import { ViewType } from '../view-type';
import { ViewParent } from './view';

export class LinearLayout extends ViewParent {

    readonly type = ViewType.LinearLayout;

    constructor(source?: any) {
        super(source);

        if (!this.orientation) {
            this.orientation = Orientation.Vertical;
        }

        if (isUndefined(this.grow)) {
            this.grow = true;
        }
    }

}
