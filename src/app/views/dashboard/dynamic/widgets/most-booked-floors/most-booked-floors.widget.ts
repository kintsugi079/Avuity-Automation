import { Component, Injector } from '@angular/core';
import { ChartService } from '../../../../../services/chart/chart.service';
import { MostBookedFloors } from '../../models/widgets/most-booked-floors';
import { WidgetComponent } from '../widget.component';
import { MostBookedFloorsBll } from './most-booked-floors.bll';

@Component({
  standalone: false,
  selector: 'most-booked-floors-widget',
  templateUrl: './most-booked-floors.widget.html',
  providers: [ChartService, MostBookedFloorsBll],
  host: {
    '[style.width]': 'width',
    '[style.height]': 'height'
  }
})
export class MostBookedFloorsWidget extends WidgetComponent<MostBookedFloors> {

  constructor(
    protected injector: Injector,
    public bll: MostBookedFloorsBll
  ) {
    super(injector);
  }

  protected onInitialize(): void {
    this.bll.setConfig(this.config);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadAssets();
    this.subscribeData();
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.chart$.subscribe((res: any) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart(res);
    }));
  }

}
