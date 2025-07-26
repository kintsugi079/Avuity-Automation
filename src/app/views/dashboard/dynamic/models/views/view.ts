import { jsonIgnore } from 'json-ignore';
import { Initializer } from '../../../../../commons/initializer';
import { guid } from '../../../../../utils/utils';
import { Orientation } from '../orientation';
import { ViewType } from '../view-type';

export abstract class View extends Initializer {

    abstract readonly type: ViewType | string;

    orientation?: Orientation;

    grow?: boolean;

    width?: string;

    height?: string;

    maxWidth?: string;

    maxHeight?: string;

    minWidth?: string;

    minHeight?: string;

    margin?: string;

    marginLeft?: string;

    marginRight?: string;

    marginTop?: string;

    marginBottom?: string;

    padding?: string;

    paddingLeft?: string;

    paddingRight?: string;

    paddingTop?: string;

    paddingBottom?: string;

    gap?: string;

    opacity?: number;

    color?: string;

    backgroundColor?: string;

    background?: string;

    border?: string;

    borderLeft?: string;

    borderRight?: string;

    borderTop?: string;

    borderBottom?: string;

    borderRadius?: string;

    overflow?: string;

    fontFamily?: string;

    fontSize?: string;

    fontWeight?: string;

    hidden?: boolean;

    @jsonIgnore()
    id: string;

    @jsonIgnore()
    highlight?: boolean;

    constructor(source?: any) {
        super(source);

        this.id = guid();
    }

}

export abstract class ViewParent extends View {

    children: View[];

    constructor(source?: any) {
        super(source);

        if (source?.children?.length) {
            this.children = (source.children as View[]).map(x => this.create(x));
        } else {
            this.children = [];
        }
    }

}
