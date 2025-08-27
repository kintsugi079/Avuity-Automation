import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Base } from '../../../../commons/base';
import { ChartService } from '../../../../services/chart/chart.service';

@Component({
  standalone: true,
  selector: 'calendar-heatmap',
  templateUrl: './calendar-heatmap.component.html',
  styleUrls: ['./calendar-heatmap.component.scss'],
  imports: [CommonModule],
  providers: [ChartService]
})
export class CalendarHeatmapComponent extends Base implements OnChanges {

  @Input() data!: any;

  canvas: string = 'calendar-heatmap';

  get values(): any[] {
    return this.data.values;
  }

  constructor(private chart: ChartService) {
    super();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes.data?.currentValue) {
      return;
    }
    this.drawChart();
  }

  private drawChart(): void {
    if (!this.canvas || !this.data) {
      return;
    }
    const values = this.values;
    if (!values) {
      return;
    }
    const startDate = this.data.startDate;
    const endDate = this.data.endDate;
    const pieces = this.data.pieces;
    const max = this.data.max;

    const option = {
      grid: {
        top: 10,
        left: 0,
        right: 0,
        bottom: 0,
        containLabel: true
      },
      tooltip: {
        show: false,
        formatter: (params: any) => {
          const value = params.value[1] || '';
          return `Area Count: ${value}`;
        }
      },
      calendar: [
        {
          left: 'center',
          top: 60,
          orient: 'vertical',
          cellSize: [35, 35],
          yearLabel: {
            show: false,
            color: 'black',
            padding: 5,
            formatter: (param: any) => {
              return param.nameMap;
            }
          },
          dayLabel: {
            fontSize: 14,
            margin: 10,
            firstDay: 0,
            nameMap: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
          },
          monthLabel: {
            nameMap: 'cn',
            margin: 10,
            fontSize: 13,
            fontWeight: 'bolder',
            color: 'black',
            formatter: (param: any) => {
              return param.nameMap + '\n' + param.yyyy;
            }
          },
          range: [startDate, endDate],
        },
      ],
      visualMap: {
        min: 0,
        max: max,
        type: 'piecewise',
        bottom: 0,
        left: 'center',
        showLabel: false,
        text: [max, '0'],
        inRange: {
          color: ['#E0F5FE', '#004872']
        },
        pieces: pieces,
        seriesIndex: [1],
        orient: 'horizontal'
      },
      series: [
        {
          type: 'graph',
          symbolSize: 15,
          calendarIndex: 0,
          itemStyle: {
            color: 'yellow',
            shadowBlur: 9,
            shadowOffsetX: 1.5,
            shadowOffsetY: 3,
            shadowColor: '#555'
          },
          lineStyle: {
            color: '#D10E00',
            width: 1,
            opacity: 1
          },
          data: values,
          z: 20
        },
        {
          type: 'heatmap',
          coordinateSystem: 'calendar',
          data: values
        }
      ]
    };
    this.chart.asyncInitChart(this.canvas, option);
  }
}
