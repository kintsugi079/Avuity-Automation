import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { fromEvent } from 'rxjs';
import { HeatMapService } from '../../../services/heat-map/heatmap.service';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { BaseReport } from '../base.report';
import { BookingHeatMapBll, DAYS_BOOKED, HOURS_BOOKED } from './booking-heatmap.bll';

@Component({
  standalone: true,
  selector: 'app-booking-heatmap',
  templateUrl: './booking-heatmap.page.html',
  styleUrls: ['./booking-heatmap.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatSelectModule,
    MatTableModule,
    SingleSelectComponent,
    MultiSelectComponent,
    MatDateRangeModule
  ],
  providers: [HeatMapService, BookingHeatMapBll]
})
export class BookingHeatMapPage extends BaseReport implements OnInit {

  private fullScreenStatus: boolean;

  private isDownloadingPdf: boolean;

  isResponseLoading: boolean;

  isLoading: boolean;

  tooltip_heatmap: number; // 0/1

  selectedLabel: string = DAYS_BOOKED;

  selectedHighlight: string = DAYS_BOOKED;

  readonly labelByList: any[] = [
    {
      icon: './../../../../assets/icon/svg/calendar-clear-outline.svg',
      value: DAYS_BOOKED
    },
    {
      icon: './../../../../assets/icon/svg/time-outline.svg',
      value: HOURS_BOOKED
    }
  ];

  readonly highlightByList: any[] = [
    {
      icon: './../../../../assets/icon/svg/calendar-clear-outline.svg',
      value: DAYS_BOOKED,
      unit: '%',
      range: ['0%', '1-25%', '26-50%', '51-75%', '>= 76%']
    },
    {
      icon: './../../../../assets/icon/svg/time-outline.svg',
      value: HOURS_BOOKED,
      unit: '%',
      range: ['0%', '1-25%', '26-50%', '51-75%', '>= 76%']
    }
  ];

  get isOperationRunning(): boolean {
    return this.isLoading || this.isResponseLoading || this.isDownloadingPdf;
  }

  get canSearch(): boolean {
    return !this.isOperationRunning && this.bll.canSearch;
  }

  constructor(public bll: BookingHeatMapBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      if (Object.keys(params).length > 0) {
        this.bll.dateSelection = {
          startDate: this.dayjs(params.startDate),
          endDate: this.dayjs(params.endDate)
        };
      }
      this.bll.loadAssets(params);
    }));
    this.addFullScreenEventListeners();
  }

  private addFullScreenEventListeners(): void {
    this.addSubscription(fromEvent(document, 'fullscreenchange', { capture: false })
      .subscribe((_event: any) => {
        if (this.isDestroyed) {
          return;
        }
        const docWithBrowsersExitFunctions = document as Document & {
          webkitIsFullScreen;
          mozFullScreen;
          msFullscreenElement;
        };
        if (!document.fullscreenElement && !docWithBrowsersExitFunctions.webkitIsFullScreen && !docWithBrowsersExitFunctions.mozFullScreen && !docWithBrowsersExitFunctions.msFullscreenElement) {
          this.bll.setFullScreenStatus(false);
          this.fullScreenStatus = false;
        }
      }));
  }

  toggleMap(i: number, floorId: string): void {
    if (this.isDestroyed) {
      return;
    }
    const container = document.getElementById('container' + i);
    this.bll.deleteFloorData(i, floorId);
    container.remove();
  }

  toggleFullScreen(i: number): void {
    if (this.isDestroyed) {
      return;
    }
    const fullScreenDiv = document.getElementById('container' + i);
    if (!this.fullScreenStatus) {
      this.fullScreenStatus = true;
      this.bll.setFullScreenStatus(true);
      if (fullScreenDiv.requestFullscreen) {
        fullScreenDiv.requestFullscreen();
      }
      fullScreenDiv.style.display = 'block';
    } else if (this.fullScreenStatus) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      this.bll.setFullScreenStatus(false);
      this.fullScreenStatus = false;
    }
  }

  mouseleave(): void {
    this.tooltip_heatmap = 0;
  }

  mouseover(): void {
    this.tooltip_heatmap = 1;
  }

  labelChange(l: any): void {
    this.selectedLabel = l.value;
    this.bll.onLabelChange(this.selectedLabel)
  }

  highlightChange(h: any): void {
    this.selectedHighlight = h.value;
    this.bll.onHighlightChange(this.selectedHighlight);
  }

  exportToPdf(): void {
    if (this.isDownloadingPdf) {
      return;
    }
    this.isDownloadingPdf = true;
    // Inside timeout to release the button click event
    const to = setTimeout(async () => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const filters = document.getElementById('filters');
        const mapHeader = document.getElementById('heatMap');

        const image = 'PNG';
        const alias = undefined;
        const compression = 'MEDIUM';

        const pdf = new jsPDF('p', 'cm', 'a4', true);
        const pageWidth = pdf.internal.pageSize.width;
        const dataUrl1 = await htmlToImage.toPng(filters, { quality: 1, height: filters.offsetWidth, width: filters.offsetWidth });
        const dataUrl2 = await htmlToImage.toPng(mapHeader, { quality: 1, height: mapHeader.offsetWidth, width: mapHeader.offsetWidth });
        pdf.text('Booking Heat Map', (pageWidth / 2) - 1.5, 1, null, { fontSize: 16, bold: true });
        pdf.addImage(dataUrl1, image, 0, 2, pageWidth, pageWidth, alias, compression);
        pdf.addImage(dataUrl2, image, 0, 8, pageWidth, pageWidth, alias, compression);

        pdf.save('Booking Heat Map.pdf', { returnPromise: true })
          .catch((err: any) => {
            console.error(err.message);
          })
          .finally(() => this.isDownloadingPdf = false);
      } catch (err: any) {
        console.error(err.message);
      } finally {
        this.isDownloadingPdf = false;
        clearTimeout(to);
      }
    });
  }

  // datepicker
  choosedDate(event: any): void {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD');
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD');
    }
  }

  onSearch(): void {
    if (this.isResponseLoading) {
      return;
    }
    this.bll.onSearch();
  }

}
