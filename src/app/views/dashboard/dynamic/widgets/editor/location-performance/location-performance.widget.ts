import { Component, Injector } from '@angular/core';
import { ChartService } from '../../../../../../services/chart/chart.service';
import { LocationPerformanceBll } from '../../location-performance/location-performance.bll';
import { WidgetComponent } from '../widget.component';

@Component({
  standalone: false,
  selector: 'location-performance-widget',
  templateUrl: './location-performance.widget.html',
  providers: [ChartService, LocationPerformanceBll],
  host: {
    '[id]': 'configId',
    '(pointerup)': 'onClick($event)',
    '(dblclick)': 'onDblClick($event)',
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
    '[class.selection]': 'highlight',
    '[style.width]': 'width',
    '[style.height]': 'height'
  }
})
export class LocationPerformanceWidget extends WidgetComponent {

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
