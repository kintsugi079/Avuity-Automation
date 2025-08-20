import { Component, Injector } from '@angular/core';
import { ChartService } from '../../../../../services/chart/chart.service';
import { LocationPerformace } from '../../models/widgets/location-performace';
import { WidgetComponent } from '../widget.component';
import { LocationPerformanceBll } from './location-performance.bll';

@Component({
  standalone: false,
  selector: 'location-performance-widget',
  templateUrl: './location-performance.widget.html',
  providers: [ChartService, LocationPerformanceBll],
  host: {
    '[style.width]': 'width',
    '[style.height]': 'height'
  }
})
export class LocationPerformanceWidget extends WidgetComponent<LocationPerformace> {

  constructor(
    protected injector: Injector,
    public bll: LocationPerformanceBll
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
