import { Injector } from '@angular/core';
import { BaseBll } from '../../commons/base.bll';

export abstract class BaseReportBll extends BaseBll {

    constructor(protected injector: Injector) {
        super(injector);
    }

}
