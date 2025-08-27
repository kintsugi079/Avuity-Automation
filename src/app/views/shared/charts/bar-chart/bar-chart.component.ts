import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Base } from '../../../../commons/base';
import { ChartService } from '../../../../services/chart/chart.service';

@Component({
  standalone: true,
  selector: 'bar-chart',
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.scss'],
  imports: [CommonModule],
  providers: [ChartService]
})
export class BarChartComponent extends Base implements OnInit, OnChanges {

  @Input() canvas!: string;

  @Input() key: string;

  @Input() data!: any;

  @Input() title: string;

  @Input() percent: boolean;

  @Input() style: any = {};

  get values(): any[] {
    return this.data[this.key] || this.data.values;
  }

  constructor(private chart: ChartService) {
    super();
  }

  ngOnInit(): void {

    this.chart.addResizeFn(() => {
      const chart = this.chart.findChart(this.canvas);
      if (!chart) {
        return;
      }
      try {
        const option = chart.getOption();
        const axisLabel = option.xAxis[0].axisLabel;
        const overflow = axisLabel.overflow;
        const width = window.innerWidth;
        // 'truncate' to ellipsize at end or 'break' to continue in a new line
        const overflowNeeded = width < 800 ? 'truncate' : 'break';
        if (overflow != overflowNeeded) {
          axisLabel.overflow = overflowNeeded;
          chart.setOption(option, true);
        }
      } catch (error: any) {
        console.error(error);
      }
    });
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
    const tooltipFormatter = this.data.tooltipFormatter;
    const barWidth = this.data.barWidth || '60%';
    const yAxisLabel = this.data.yAxisLabel;
    const categories = this.data.categories;
    const showTooltip = !!tooltipFormatter;
    const option = {
      title: {
        text: this.title,
        left: 'center',
        top: 0,
        textStyle: {
          color: 'grey',
          fontSize: 16
        }
      },
      tooltip: {
        trigger: 'axis',
        formatter: tooltipFormatter,
        axisPointer: {
          type: 'line'
        },
        padding: [5, 10],
        show: showTooltip
      },
      grid: {
        top: 50,
        left: yAxisLabel ? 30 : 10,
        right: 30,
        bottom: 25,
        containLabel: true
      },
      xAxis: {
        type: 'category',
        name: this.data.xAxisLabel,
        nameLocation: 'middle',
        nameGap: 25,
        axisTick: {
          alignWithLabel: true
        },
        axisLabel: {
          show: true,
          fontSize: 12,
          fontFamily: 'Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif',
          // interval: 0,
          rotate: 60,
          width: 180, // fixed number of pixels
          overflow: 'break', // 'truncate' or 'break'
          color: '#74bfe4',
          margin: 12
        },
        data: categories
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          show: true,
          formatter: (x: any) => x + (this.percent ? '%' : '')
        },
        name: yAxisLabel,
        nameLocation: 'middle',
        nameGap: 30,
        nameTextStyle: {
          fontSize: 14,
          fontWeight: 'normal'
        }
      },
      series: [{
        name: this.title,
        type: 'bar',
        stack: 'vistors',
        barWidth: barWidth,
        data: values,
        label: {
          show: true,
          position: 'top',
          valueAnimation: true,
          formatter: (x: any) => x.value + (this.percent ? '%' : '')
        },
        itemStyle: {
          color: '#2ec7c9'
        },
        animationDuration: 2000
      }]
    };
    this.chart.asyncInitChart(this.canvas, option);
  }
}
