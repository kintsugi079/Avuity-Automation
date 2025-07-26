import { Injectable, Injector } from '@angular/core';
import { BaseReportBll } from '../base.report.bll';

@Injectable()
export class AutomatedBookingBll extends BaseReportBll {

  searchTerm: string = '';

  searchBar: any;

  constructor(injector: Injector) {
    super(injector);
  }

}
