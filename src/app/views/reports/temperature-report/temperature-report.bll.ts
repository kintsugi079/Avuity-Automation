import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, Subject, finalize, take } from 'rxjs';
import { baseUrl, celsiusToFahrenheit, fahrenheitToCelsius, guid } from '../../../utils/utils';
import { BaseReportBll } from '../base.report.bll';

@Injectable()
export class TemperatureReportBll extends BaseReportBll {

  coldTemp = 70
  hotTemp = 75

  PastWeekAlertCount = 0;

  allLocations = [];
  allBuildings = [];
  allFloors = [];
  selectedLocation: string;
  selectedBuilding = [];

  location;
  locationName;
  buildingName;
  selectedFloors = [];

  // temperature calendar
  calendarChartData: {
    startDate: string,
    endDate: string,
    monthName: string,
    selectedDate: string,
    data: any
  } = {
      startDate: '',
      endDate: '',
      monthName: '',
      selectedDate: '',
      data: []
    }

  selectedLocationObj;
  selectedBuildingObj;

  allAssets: any;
  assets;
  noDataDaytimeTemperature = false;
  noDataNighttimeTemperature = false;
  //scatter plot
  reportMaxTemp = 0;
  reportMinTemp = 0;

  nightTimeTemp = [];
  dayTimeTemp = [];
  areaByFloor = [];
  tableData = []

  //temperature alert - stacked bar data
  stackedBarData = {
    categories: [],
    dataSeriesOne: [],
    dataSeriesTwo: [],
    legend: {
      orient: 'horizontal',
      top: 0,
      show: true,
      selectedMode: false,
      data: ['Ideal Temp.', 'Current Avg. Temp.']
    },
    legendData: ['Ideal Temp.', 'Current Avg. Temp'],
    color: ['#0067a5', '#d4501a'],
    grid: { top: 20, left: 10, right: 120, bottom: 10, containLabel: true },
  };

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isDaytimeTempLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isNighttimeTempLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isTableLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false)
  private isResponseLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isScatterPlotChartsFetched: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  private tempAlertOptions = new Subject<any>();
  private calendarTempOptions = new Subject<any>();
  private dtTempOptions = new Subject<any>();
  private ntTempOptions = new Subject<any>();
  private tempTblData = new Subject<any>();

  areaCounts: any;
  totalAreaCount: number;
  tempInF: boolean = true;

  constructor(injector: Injector) {
    super(injector);
  }

  //#region : functions

  private setTempCalendarOption(calendarData, date?) {
    let dateArray = [];
    calendarData.map((element) => {
      dateArray.push(element[0]);
    })

    let selectedDate = [];
    if (selectedDate) {
      selectedDate = [[this.calendarChartData.selectedDate, 300]]
    }

    let month = this.calendarChartData.monthName;

    let option = ({
      tooltip: {
        show: false,
        formatter: (params) => {
          return "Area Count: " + params.value[1] || '';
        },
      },
      calendar: [
        {
          left: "center",
          top: "middle",
          cellSize: [80, 80],
          yearLabel: {
            show: true,
            color: 'black',
            //padding: 5,
            margin: 25,
            formatter: (param) => {
              return month;
            }
          },
          orient: "vertical",
          dayLabel: {
            margin: 10,
            firstDay: 0,
            nameMap: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
          },
          monthLabel: {
            show: false,
          },
          range: [this.calendarChartData.startDate, this.calendarChartData.endDate],
        },
      ],
      visualMap: {
        show: false,
        min: 0,
        max: 300,
        calculable: true,
        seriesIndex: [2],
        orient: 'horizontal',
        left: 'center',
        bottom: 20,
        inRange: {
          color: ['#e0ffff', '#006edd'],
          opacity: 0.3
        },
        controller: {
          inRange: {
            opacity: 0.5
          }
        }
      },
      series: [
        {
          type: "scatter",
          coordinateSystem: "calendar",
          symbolSize: (_value) => {
            return 0;
          },
          triggerEvent: true,
          label: {
            show: true,
            color: "black",
            formatter: (params: any) => {
              const date = new Date(params.value);
              const d = this.moment(date);
              if (d.format('MM') != this.moment(this.calendarChartData.startDate).format('MM') && d.format('D') == '1') {
                return this.moment(d).format('MMM D');
              }
              return this.moment(params.value).format('D');
            },
            position: [-30, -30],
          },
          data: dateArray
        },
        {
          type: "scatter",
          coordinateSystem: "calendar",
          symbolSize: function (value) {
            return value[1] ? 30 : 0;
          },
          triggerEvent: true,
          label: {
            show: true,
            color: "white",
            fontSize: 14,
            fontWeight: 700,
            formatter: (params) => {
              return `${params.value[1]}`;
            }
          },
          itemStyle: {
            color: 'red'
          },
          data: calendarData,
        },
        {
          name: 'SelectedDate',
          type: 'heatmap',
          coordinateSystem: 'calendar',
          data: selectedDate
        }
      ],
    });
    this.calendarTempOptions.next(option);
  }

  async onSearch() {
    this.isResponseLoading.next(true);

    this.selectedLocationObj = {
      locationId: this.location, locationName: this.locationName
    }
    this.storage.saveReportsWeekdays(this.weekdays)

    this.storage.saveReportsData(
      {
        location: this.selectedLocationObj,
        building: null
      });

    let tempMin = this.tempInF ? this.coldTemp : celsiusToFahrenheit(this.coldTemp, false);
    let tempMax = this.tempInF ? this.hotTemp : celsiusToFahrenheit(this.hotTemp, false);

    let url = `report-scatter-plot?pageSize=0&startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')}&ranges[]=62&ranges[]=67&ranges[]=76&ranges[]=81&ranges[]=86&interval=15m&startTime=07:00 AM&endTime=07:00 PM`
    if (this.selectedFloors) {
      url += '&fls='
      for (let index = 0; index < this.selectedFloors.length; index++) {
        if (index == this.selectedFloors.length - 1) {
          url += this.selectedFloors[index]
        }
        else {
          url += this.selectedFloors[index] + ','
        }
      }
    }
    url += '&tempMin=' + tempMin + '&tempMax=' + tempMax + `&reportType=tempAlert`
    url += '&areaCountByDate=1'

    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => {
        this.isLoading.next(false);
        this.isResponseLoading.next(false);
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          // calaendar data
          let d = res.data

          //If same month
          if (this.moment(this.dateRange.from).format('MM') == this.moment(this.dateRange.to).format('MM')) {
            this.calendarChartData.startDate = this.moment(this.dateRange.from).startOf('month').format('YYYY-MM-DD');
            this.calendarChartData.endDate = this.moment(this.dateRange.from).endOf('month').format('YYYY-MM-DD');
            this.calendarChartData.monthName = this.moment(this.dateRange.from).format('MMMM');
          } else {
            var duration = this.momentDuration(this.moment(this.dateRange.to).diff(this.moment(this.dateRange.from)));
            if (duration.asDays() < 30) {
              this.calendarChartData.startDate = this.moment(this.dateRange.from).format('YYYY-MM-DD');
              this.calendarChartData.endDate = this.moment(this.dateRange.to).add(30 - duration.asDays(), 'days').format('YYYY-MM-DD');
            } else {
              this.calendarChartData.startDate = this.moment(this.dateRange.from).format('YYYY-MM-DD');
              this.calendarChartData.endDate = this.moment(this.dateRange.to).format('YYYY-MM-DD');
            }
            this.calendarChartData.monthName = this.moment(this.dateRange.from).format('MMMM') + ' - ' + this.moment(this.dateRange.to).format('MMMM')
          }
          this.calendarChartData.startDate = this.moment(this.calendarChartData.startDate).startOf('week').format('YYYY-MM-DD');
          this.calendarChartData.endDate = this.moment(this.calendarChartData.endDate).endOf('week').format('YYYY-MM-DD');

          var currDate = this.moment(this.calendarChartData.startDate);
          var lastDate = this.moment(this.calendarChartData.endDate);

          var calData = [];

          do {
            const date = currDate.clone().format('YYYY-MM-DD');
            const dayName = currDate.format('ddd');
            const weekday = this.weekdayList.find(day => day.label == dayName);
            calData.push([date, (this.weekdays.find(item => item == weekday.value) && d[date]) || '']);

          } while (currDate.add(1, 'days').diff(lastDate) <= 0);

          this.calendarChartData.data = calData;

          this.setTempCalendarOption(this.calendarChartData.data);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }
      }));
  }

  getWeatherData(): void {

    this.isScatterPlotChartsFetched.next(true);
    let date = this.calendarChartData.selectedDate;
    let latlng = this.allAssets.data.find(i => i.locationId == this.location)?.buildingLatLng

    let url = 'temperature-alert-report/get-weather-data?';

    url += 'query=' + latlng;
    url += '&historical_date_start=' + date + '&historical_date_end=' + date;

    url += '&hourly=0&access_key=c75972392a633f4073afdcf916f5cfc4&_csrf=TK7ATLntgj4P2k-6498rYK-wJqjPBDFBHJ9-7J9NC-U2zJEblL6wcHqOIsOMlBw6mfJ30K1wWhRTxTquqxwy0A==';

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.data) {
            let d = res
            this.reportMaxTemp = 0
            this.reportMinTemp = 0
            for (const date in d.data.historical) {
              this.reportMaxTemp += d.data.historical[date].maxtemp;
              this.reportMinTemp += d.data.historical[date].mintemp;
            }

            this.reportMaxTemp = this.reportMaxTemp / Object.keys(d.data.historical).length;
            this.reportMinTemp = this.reportMinTemp / Object.keys(d.data.historical).length;
          }
        },
        error: (error) => {
          this.isLoading.next(false);
          this.isResponseLoading.next(false);
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }
      }));

    this.isLoading.next(false);
    this.isResponseLoading.next(false);
    this.getAreaCounts().then(() => {
      this.getDayTimeTemperatureData();
      this.getNightTimeTemperatureDataAndTempTable();
    })
  }

  getTempColor(val) {
    let colors = ['#0086F9', '#00C763', '#FFD160', '#FF3E44'];

    if (val < 63) {
      return { color: '#1ed1d1', min: 0, max: 62 };
    }
    if (val > 62 && val < 68) {
      return { color: colors[0], min: 62, max: 67 };
    }
    if (val > 67 && val < 77) {
      return { color: colors[1], min: 67, max: 76 };
    }
    if (val > 76 && val < 82) {
      return { color: colors[2], min: 76, max: 81 };
    }
    if (val > 81 && val < 87) {
      return { color: '#e68b02', min: 81, max: 86 };
    }
    if (val > 86) {
      return { color: colors[3], min: 86, max: 200 };
    }
  };

  getFloors(data, buildingId) {
    let floors = [];
    data?.data?.forEach((asset) => {
      if (asset.buildingId == buildingId) {
        floors.push({
          id: asset.floorId,
          name: asset.floorName,
          capacity: asset.floorCapacity
        });
      }
    });
    return floors;
  }

  getAvgTemp(time, group?, groupVal?) {
    let count = 0, avgTemp = 0;
    this[time].forEach(((temp) => {
      let temperature = this.tempInF ? temp.avgTemperature : fahrenheitToCelsius(temp.avgTemperature);
      if (group && temp[group].includes(parseInt(groupVal))) {
        count += temp.areaCount;
        avgTemp += (temp.areaCount * temperature);
      } else if (!group) {
        count += temp.areaCount;
        avgTemp += (temp.areaCount * temperature);
      }
    }));
    return avgTemp && count ? (avgTemp / count).toFixed(2) : 'NA';
  }

  getAreas(group, groupVal, temp) {
    let areas = [], floorIds = [];
    if (group == 'FloorIds') {
      floorIds = [groupVal];
    } else if (group == 'BuildingIds') {
      floorIds = this.getFloors(this.allAssets, groupVal).map(a => a.id);
    }

    floorIds.forEach(floorId => {
      if (this.areaByFloor[floorId]) {
        areas = areas.concat(this.areaByFloor[floorId].areaIds.filter(element => temp.AreaIds.includes(element)));
      }
    });
    return areas;
  }

  getAvgHumidity(group, groupVal?) {
    let count = 0, avgHumidity = 0, hotAreas = [], coldAreas = [], timeInMinHot = 0, timeInMinCold = 0;
    this.dayTimeTemp.forEach(((temp) => {
      let avgTemp = this.tempInF ? temp.avgTemperatureF : fahrenheitToCelsius(temp.avgTemperatureF, false);
      if (group && temp[group].includes(parseInt(groupVal))) {
        let areas = this.getAreas(group, groupVal, temp);
        if (areas.length > 0) {
          count += areas.length;
          avgHumidity += (areas.length * temp.avgHumidity);
        }
        if (avgTemp < this.coldTemp) {
          coldAreas = coldAreas.concat(areas);
          timeInMinCold += temp.totalTime;
        } else if (avgTemp > this.hotTemp) {
          hotAreas = hotAreas.concat(areas);
          timeInMinHot += temp.totalTime;
        }
      } else if (!group) {
        count += temp.areaCount;
        avgHumidity += (temp.areaCount * temp.avgHumidity);
        if (avgTemp < this.coldTemp) {
          coldAreas = coldAreas.concat(temp.AreaIds);
          timeInMinCold += temp.totalTime;

        } else if (avgTemp > this.hotTemp) {
          hotAreas = hotAreas.concat(temp.AreaIds);
          timeInMinHot += temp.totalTime;
        }
      }
    }));

    this.nightTimeTemp.forEach(((temp) => {
      let avgTemp = this.tempInF ? temp.avgTemperatureF : fahrenheitToCelsius(temp.avgTemperatureF, false);
      if (group && temp[group].includes(parseInt(groupVal)) && (group !== 'FloorIds' || this.areaByFloor[groupVal]?.areaIds.filter(element => temp.AreaIds.includes(element)))) {
        let areas = this.getAreas(group, groupVal, temp);
        if (areas.length > 0) {
          count += areas.length;
          avgHumidity += (areas.length * temp.avgHumidity);
        }
        if (avgTemp < this.coldTemp) {
          coldAreas = coldAreas.concat(areas);
          timeInMinCold += temp.totalTime;
        } else if (avgTemp > this.hotTemp) {
          hotAreas = hotAreas.concat(areas);
          timeInMinHot += temp.totalTime;
        }
      } else if (!group) {
        count += temp.areaCount;
        avgHumidity += (temp.areaCount * temp.avgHumidity);
        if (avgTemp < this.coldTemp) {
          coldAreas = coldAreas.concat(temp.AreaIds);
          timeInMinCold += temp.totalTime;
        } else if (avgTemp > this.hotTemp) {
          hotAreas = hotAreas.concat(temp.AreaIds);
          timeInMinHot += temp.totalTime;
        }
      }
    }));
    return { avgHumidity: (avgHumidity && count ? (avgHumidity / count).toFixed(2) : 'NA'), hotAreas: ([...new Set(hotAreas)].length).toString() + ' (' + ((timeInMinHot / 60).toFixed(2)).toString() + ')', coldAreas: ([...new Set(coldAreas)].length).toString() + ' (' + ((timeInMinCold / 60).toFixed(2)).toString() + ')', timeInHrHot: (timeInMinHot / 60).toFixed(2), timeInHrCold: (timeInMinCold / 60).toFixed(2) };
  }

  async getAreaCounts() {
    return new Promise(async (resolve, reject) => {
      let url = 'temperature-alert-report/get-area-count?';
      if (this.selectedFloors) {
        url += 'floorIds='
        for (let index = 0; index < this.selectedFloors.length; index++) {
          if (index == this.selectedFloors.length - 1) {
            url += this.selectedFloors[index]
          }
          else {
            url += this.selectedFloors[index] + ','
          }
        }
      }
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe(
          (data: any) => {
            if (this.isDestroyed) {
              return;
            }
            this.totalAreaCount = 0
            data.items.forEach((item) => {
              this.totalAreaCount += parseInt(item.area_count);
            })
            this.areaCounts = data.items;
            if (this.areaCounts && this.totalAreaCount) {
              resolve(true)
            }
          }));
    })
  };

  async getDayTimeTemperatureData() {
    this.isDaytimeTempLoading.next(true)
    let selectedDate = this.calendarChartData.selectedDate;
    let tempMin = this.tempInF ? this.coldTemp : celsiusToFahrenheit(this.coldTemp, false);
    let tempMax = this.tempInF ? this.hotTemp : celsiusToFahrenheit(this.hotTemp, false);
    let url = 'report-scatter-plot?pageSize=0&startDate=' + selectedDate + '&endDate=' + selectedDate +
      '&ranges[]=62&ranges[]=67&ranges[]=76&ranges[]=81&ranges[]=86&interval=15m&startTime=07:00 AM&endTime=07:00 PM' + '&fls=' + this.selectedFloors.toString() +
      '&tempMin=' + tempMin + '&tempMax=' + tempMax + '&reportType=tempAlert';

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let d = res
          this.dayTimeTemp = d.data.temperature;
          this.areaByFloor = d.data.areaByFloor;
          d.data.temperature && d.data.temperature.sort((a, b) => { return this.moment(a.date, 'hh:mmA').toDate() > this.moment(b.date, 'hh:mmA').toDate() ? 1 : -1; });
          let tempValue = [], tempByHour = {}, areaCount = 0;
          d.data.temperature && d.data.temperature.forEach((item) => {
            let values = this.getTempColor(Math.round(item.avgTemperature));
            item.color = values.color
            item.avgTemperatureF = item.avgTemperature;
            item.avgTemperatureC = fahrenheitToCelsius(item.avgTemperature);
            item.avgTemperature = item.avgTemperature;
            tempValue.push({
              value: [item.date, this.tempInF ? item.avgTemperature : item.avgTemperatureC],
              avgTemperatureF: item.avgTemperatureF,
              avgTemperatureC: item.avgTemperatureC,
              name: item.color,
              areaCount: parseInt(item.areaCount),
              color: item.color,
              min: values.min,
              max: values.max,
              AreaIds: item.AreaIds,
              BuildingIds: item.BuildingIds,
              FloorIds: item.FloorIds,
              AreaTypeIds: item.AreaTypeIds,
              itemStyle: { color: item.color }
            });

            if (tempByHour[item.date]) {
              tempByHour[item.date].push(this.tempInF ? item.avgTemperatureF : item.avgTemperatureC);
            } else {
              tempByHour[item.date] = [this.tempInF ? item.avgTemperatureF : item.avgTemperatureC];
            }
            areaCount += item.areaCount;
          })

          if (!this.tempInF) {
            Object.keys(d.data.avgTemp).forEach((k) => {
              d.data.avgTemp[k] = fahrenheitToCelsius(d.data.avgTemp[k]);
            });
          }

          let dayTimeTempChartData = {
            values: tempValue,
            tempByHour: tempByHour,
            legendData: ['Average', 'Avg. Outside Max. Temp.', 'Avg. Outside Min. Temp.'],
            xAxisLabel: 'Date',
            yAxisLabel: this.tempInF ? 'Temperature (°F)' : 'Temperature (°C)',
            tempMax: this.hotTemp,
            tempMin: this.coldTemp,
            maxTemp: this.tempInF ? this.reportMaxTemp : fahrenheitToCelsius(this.reportMaxTemp),
            minTemp: this.tempInF ? this.reportMinTemp : fahrenheitToCelsius(this.reportMinTemp),
            totalAreaCount: d.data.areaCount,
            outsideAreaCount: d.data.areaCount,
            avgTempByHr: d.data.avgTemp,
            interval: '15m'
          }
          this.setDayTimeTempOptions(dayTimeTempChartData);
        },
        error: (error) => {
          this.isLoading.next(false);
          this.isResponseLoading.next(false);
          this.isDaytimeTempLoading.next(false);
          this.noDataDaytimeTemperature = true;
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }
      }));
  }

  setDayTimeTempOptions(data) {
    let v = data.values

    // let arr = v.map((o) => {
    //   return o.areaCount;
    // })
    let max = Math.max.apply(
      Math,
      v.map((o) => {
        return o.areaCount;
      })
    );
    let min = Math.min.apply(
      Math,
      v.map((o) => {
        return o.areaCount;
      })
    );
    let fact = max != min ? 20 / (max - min) : 0;
    // let max = Math.max.apply(Math, arr);
    // let min = Math.min.apply(Math, arr);
    // let fact = max != min ? 20 / (max - min) : 0;
    let series = [
      {
        type: "scatter",
        data: v,
        zlevel: 1,
        symbolSize: (val, obj) => {
          return 10 + (obj.data.areaCount - min) * fact;
        },
        markArea: {
          silent: false,
          data: [
            [
              {
                yAxis: data.tempMax,
                itemStyle: {
                  color: "#9BE29A",
                },
              },
              {
                yAxis: data.tempMin,
                itemStyle: {
                  color: "#9BE29A",
                },
              },
            ],
          ],
        },
      },
      {
        name: data.legendData[0],
        type: "line",
        zlevel: 2,
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: '#000000'
        },
        lineStyle: {
          width: 2
        },

        data: Object.keys(data.tempByHour).map((time) => [
          time,
          data.avgTempByHr[time],
        ]),
      },
    ];
    if (data.maxTemp != 1000) {
      series.push({
        name: data.legendData[1],
        type: "line",
        zlevel: 2,
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: '#FF0505'
        },
        lineStyle: {
          width: 2
        },
        data: Object.keys(data.tempByHour).map((time) => [time, data.maxTemp])
      });
      series.push({
        name: data.legendData[2],
        type: "line",
        zlevel: 10,
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: '#1ED1D1'
        },
        lineStyle: {
          width: 2
        },
        data: Object.keys(data.tempByHour).map((time) => [time, data.minTemp])
      });
    }

    let options = {
      grid: {
        left: 60,
        bottom: 30,
        right: 30,
        top: 10,
        containLabel: true,
      },
      tooltip: {
        trigger: "item",
        confine: true,
        enterable: true,
        hideDelay: 500,
        showDelay: 100,
        containLabel: true,
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
        position: (point, params, dom, rect, size) => {
          return [point[0], point[1]];
        },
        formatter: (params) => {
          if (!params.data.areaCount) {
            return;
          }
          let locName = this.assets.locations.find(item => item.locationId == this.location)?.locationName
          let areaCount =
            params.value[1] > data.tempMax || params.value[1] < data.tempMin
              ? data.outsideAreaCount
              : data.totalAreaCount;
          let unit = this.tempInF ? '°F' : '°C';
          return (
            '<span style="margin-right:5px;font-size:25px;color:' +
            params.color +
            '">\u25CF</span><strong>Avg. Temp: </strong>' +
            params.value[1] + " " + unit +
            "<br/>" +
            '<span style="margin-right:5px;font-size:25px;color:' +
            params.color +
            '">\u25CF</span><strong>Area Count: </strong>' +
            params.data.areaCount +
            " of " +
            areaCount +
            " areas<br/>" +
            '<span style="margin-right:5px;font-size:25px;color:' +
            params.color +
            '">\u25CF</span><strong>Area Detail: ' +
            `<a href="${baseUrl}/area-details?reportType=${'tempAlert'}&AvgTemp=${params.value[1]}&buildingIds=${params.data.BuildingIds}&floorIds=${params.data.FloorIds}&areaTypesIds=${params.data.AreaTypeIds}&areaIds=${params.data.AreaIds}&startDate=${this.calendarChartData.selectedDate}&startTime=${params.value[0]}&endTime=${this.moment(params.value[0], 'hh:mmA').add(15, 'minutes').format('hh:mmA')}&min=${params.data.min}&max=${params.data.max}&locationName=${locName}"
            style="text-decoration:underline;color:#0086F9;font-size:13px;font-weight:400;" target="_blank">Click for detail...</a>`
          );
        },
      },
      legend: {
        orient: "horizontal",
        bottom: 0,
        show: true,
        selectedMode: false,
        data: data.legendData,
      },
      xAxis: {
        type: data.xAxisLabel == "Date" ? "category" : "value",
        boundaryGap: false,
        splitLine: {
          show: true,
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#0e86c2',
          }
        },
        name: "",
        color: '#0e86c2',
        nameLocation: "middle",
        nameTextStyle: {
          color: '#0e86c2',
          padding: data.xAxisLabel == "Date" ? [25, 0, 0, 0] : [10, 0, 0, 0],
        },
        axisLabel: {
          color: '#0e86c2',
          interval: 0,
          rotate: 60,
          formatter: (val, index) => {
            if (data.interval == "1h") {
              return (
                val +
                "-" +
                this.moment(val, "hh:mmA").add(1, "hours").format("hh:00A")
              );
            } else {
              return val;
            }
          },
        },
      },
      yAxis: {
        type: "value",
        color: '#0e86c2',
        axisLine: {
          show: true,
          onZero: false,
          lineStyle: {
            color: '#0e86c2',
          },
        },
        axisLabel: {
          show: true,
          color: '#0e86c2',
        },

        name: data.yAxisLabel,
        nameLocation: "middle",
        nameTextStyle: {
          padding: [0, 0, 20, 0],
        },
        min: (value) => {
          return data.xAxisLabel == "Date" ? Math.round(value.min) - 5 : 0;
        },
        max:
          data.xAxisLabel == "Date"
            ? (value) => {
              if (data.yAxisLabel == 'Temperature (°C)') {
                return value.max < 27 ? 27 : (value.max / 10 + 1) * 10;
              } else {
                return value.max < 80 ? 80 : (value.max / 10 + 1) * 10;
              }
            }
            : undefined,
      },
      series: series,
    };

    this.dtTempOptions.next(options);
    this.isLoading.next(false);
    this.isResponseLoading.next(false);
    this.isDaytimeTempLoading.next(false)
  }

  async getNightTimeTemperatureDataAndTempTable() {
    this.isNighttimeTempLoading.next(true)
    let selectedDate = this.calendarChartData.selectedDate;
    let totalAreaCount = 0
    let tempMin = this.tempInF ? this.coldTemp : celsiusToFahrenheit(this.coldTemp, false);
    let tempMax = this.tempInF ? this.hotTemp : celsiusToFahrenheit(this.hotTemp, false);

    let url = 'report-scatter-plot?pageSize=0&startDate=' + selectedDate + '&endDate=' + selectedDate +
      '&ranges[]=62&ranges[]=67&ranges[]=76&ranges[]=81&ranges[]=86&interval=15m&startTime=07:00 PM&endTime=11:59 PM' + '&fls=' + this.selectedFloors.toString() +
      '&tempMin=' + tempMin + '&tempMax=' + tempMax + '&reportType=tempAlert';

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data1 = res.data

          let url = 'report-scatter-plot?pageSize=0&startDate=' + selectedDate + '&endDate=' + selectedDate +
            '&ranges[]=62&ranges[]=67&ranges[]=76&ranges[]=81&ranges[]=86&interval=15m&startTime=12:00 AM&endTime=06:59 AM' + '&fls=' + this.selectedFloors.toString() +
            '&tempMin=' + tempMin + '&tempMax=' + tempMax + '&reportType=tempAlert';

          this.addSubscription(this.api.get(url)
            .pipe(take(1))
            .subscribe({
              next: (response: any) => {
                if (this.isDestroyed) {
                  return;
                }
                let data2 = response.data

                data1.temperature && data1.temperature.sort((a, b) => { return this.moment(a.date, 'hh:mmA').toDate() > this.moment(b.date, 'hh:mmA').toDate() ? 1 : -1; });
                data2.temperature && data2.temperature.sort((a, b) => { return this.moment(a.date, 'hh:mmA').toDate() > this.moment(b.date, 'hh:mmA').toDate() ? 1 : -1; });

                let items = data1.temperature.concat(data2.temperature)
                this.nightTimeTemp = items;

                let tempValue = [], tempByHour = {}, areaCount = 0;
                items && items.forEach((item) => {
                  let values = this.getTempColor(Math.round(item.avgTemperature));
                  item.color = values.color

                  item.avgTemperatureF = item.avgTemperature;
                  item.avgTemperatureC = fahrenheitToCelsius(item.avgTemperature);
                  item.avgTemperature = item.avgTemperature;

                  tempValue.push({
                    value: [item.date, this.tempInF ? item.avgTemperature : item.avgTemperatureC],
                    name: item.color,
                    areaCount: parseInt(item.areaCount),
                    totalArea: parseInt(item.areaCount),
                    color: item.color,
                    min: values.min,
                    max: values.max,
                    AreaIds: item.AreaIds,
                    BuildingIds: item.BuildingIds,
                    FloorIds: item.FloorIds,
                    AreaTypeIds: item.AreaTypeIds,
                    itemStyle: { color: item.color }
                  });

                  if (tempByHour[item.date]) {
                    tempByHour[item.date].push(this.tempInF ? item.avgTemperatureF : item.avgTemperatureC);
                  } else {
                    tempByHour[item.date] = [this.tempInF ? item.avgTemperatureF : item.avgTemperatureC];
                  }

                  areaCount += item.areaCount;
                });

                if (!this.tempInF) {
                  Object.keys(data1.avgTemp).forEach((k) => {
                    data1.avgTemp[k] = fahrenheitToCelsius(data1.avgTemp[k]);
                  });

                  Object.keys(data2.avgTemp).forEach((k) => {
                    data2.avgTemp[k] = fahrenheitToCelsius(data2.avgTemp[k]);
                  });
                }

                let nightTimeTempChartData = {
                  values: tempValue,
                  tempByHour: tempByHour,
                  legendData: ['Average'],
                  xAxisLabel: 'Date',
                  yAxisLabel: this.tempInF ? 'Temperature (°F)' : 'Temperature (°C)',
                  tempMax: this.hotTemp,
                  tempMin: this.coldTemp,
                  maxTemp: 1000,
                  minTemp: 0,
                  totalAreaCount: Math.max(data1.areaCount, data2.areaCount),
                  outsideAreaCount: Math.max(data1.areaCount, data2.areaCount),
                  avgTempByHr: { ...data1.avgTemp, ...data2.avgTemp },
                  interval: '15m'
                }

                this.setNightTimeTempOptions(nightTimeTempChartData);
                this.isTableLoading.next(true)
                this.tableData = []
                this.tableData = [{
                  ...{
                    uid: guid(),
                    id: this.location,
                    name: this.assets?.locations?.find(item => item.locationId == this.location)?.locationName,
                    level: 1,
                    hasChildren: true,
                    areaCount: this.totalAreaCount,
                    avgDayTime: this.getAvgTemp('dayTimeTemp', ''),
                    avgNightTime: this.getAvgTemp('nightTimeTemp', ''),
                    children: this.countDataByType('', 1),
                    'empty': '',
                  }, ...this.getAvgHumidity('')
                }];

                this.tempTblData.next(this.tableData);
                this.isTableLoading.next(false)
              }
            }));
          this.isScatterPlotChartsFetched.next(false)
        },
        error: (error) => {
          this.isLoading.next(false);
          this.isResponseLoading.next(false);
          this.isNighttimeTempLoading.next(false);
          this.noDataNighttimeTemperature = true;
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }
      }));
  }

  setNightTimeTempOptions(data) {
    let v = data.values

    let arr = v.map((o) => {
      return o.areaCount;
    })
    let max = Math.max.apply(Math, arr);
    let min = Math.min.apply(Math, arr);
    let fact = max != min ? 20 / (max - min) : 0;
    let series = [
      {
        type: "scatter",
        data: v,
        zlevel: 1,
        symbolSize: function (val, obj) {
          return 10 + (obj.data.areaCount - min) * fact;
        },
        markArea: {
          silent: false,
          data: [
            [
              {
                yAxis: data.tempMax,
                itemStyle: {
                  color: "#9BE29A",
                },
              },
              {
                yAxis: data.tempMin,
                itemStyle: {
                  color: "#9BE29A",
                },
              },
            ],
          ],
        },
      },
      {
        name: data.legendData[0],
        type: "line",
        zlevel: 2,
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: '#000000'
        },
        lineStyle: {
          width: 2
        },
        data: Object.keys(data.tempByHour).map((time) => [
          time,
          data.avgTempByHr[time],
        ])
      },
    ];
    if (data.maxTemp != 1000) {
      series.push({
        name: data.legendData[1],
        type: "line",
        zlevel: 2,
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: '#FF0505'
        },
        lineStyle: {
          width: 2
        },
        data: Object.keys(data.tempByHour).map((time) => [time, data.maxTemp])
      });
      series.push({
        name: data.legendData[2],
        type: "line",
        zlevel: 10,
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: '#1ED1D1'
        },
        lineStyle: {
          width: 2
        },
        data: Object.keys(data.tempByHour).map((time) => [time, data.minTemp])
      });
    }

    let options = {
      grid: {
        left: 60,
        bottom: 30,
        right: 30,
        top: 10,
        containLabel: true,
      },
      tooltip: {
        trigger: "item",
        confine: true,
        enterable: true,
        hideDelay: 500,
        showDelay: 100,
        containLabel: true,
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
        position: (point, params, dom, rect, size) => {
          return [point[0], point[1]];
        },
        formatter: (params) => {
          if (!params.data.areaCount) {
            return;
          }
          let locName = this.assets.locations.find(item => item.locationId == this.location)?.locationName

          let areaCount =
            params.value[1] > data.tempMax || params.value[1] < data.tempMin
              ? data.outsideAreaCount
              : data.totalAreaCount;
          let unit = this.tempInF ? '°F' : '°C';
          return (
            '<span style="margin-right:5px;font-size:25px;color:' +
            params.color +
            '">\u25CF</span><strong>Avg. Temp: </strong>' +
            params.value[1] + unit + "<br/>" +
            '<span style="margin-right:5px;font-size:25px;color:' +
            params.color +
            '">\u25CF</span><strong>Area Count: </strong>' +
            params.data.areaCount +
            " of " +
            areaCount +
            " areas<br/>" +
            '<span style="margin-right:5px;font-size:25px;color:' +
            params.color +
            '">\u25CF</span><strong>Area Detail: ' +
            `<a href="${baseUrl}/area-details?reportType=${'tempAlert'}&AvgTemp=${params.value[1]}&buildingIds=${params.data.BuildingIds}&floorIds=${params.data.FloorIds}&areaTypesIds=${params.data.AreaTypeIds}&areaIds=${params.data.AreaIds}&startDate=${this.calendarChartData.selectedDate}&startTime=${params.value[0]}&endTime=${this.moment(params.value[0], 'hh:mmA').add(15, 'minutes').format('hh:mmA')}&min=${params.data.min}&max=${params.data.max}&locationName=${locName}"
            style="text-decoration:underline;color:#0086F9;font-size:13px;font-weight:400;" target="_blank">Click for detail...</a>`
          );
        },
      },
      legend: {
        orient: "horizontal",
        bottom: 0,
        show: true,
        selectedMode: false,
        data: data.legendData,
      },
      xAxis: {
        type: data.xAxisLabel == "Date" ? "category" : "value",
        boundaryGap: false,
        splitLine: {
          show: true,
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#0e86c2',
          }
        },
        name: "",
        color: '#0e86c2',
        nameLocation: "middle",
        nameTextStyle: {
          color: '#0e86c2',
          padding: data.xAxisLabel == "Date" ? [25, 0, 0, 0] : [10, 0, 0, 0],
        },
        axisLabel: {
          color: '#0e86c2',
          interval: 0,
          rotate: 60,
          formatter: (val: any) => {
            if (data.interval == "1h") {
              return (
                val +
                "-" +
                this.moment(val, "hh:mmA").add(1, "hours").format("hh:00A")
              );
            } else {
              return val;
            }
          },
        },
      },
      yAxis: {
        type: "value",
        color: '#0e86c2',
        axisLine: {
          show: true,
          onZero: false,
          lineStyle: {
            color: '#0e86c2',
          },
        },
        axisLabel: {
          show: true,
          color: '#0e86c2',
        },

        name: data.yAxisLabel,
        nameLocation: "middle",
        nameTextStyle: {
          padding: [0, 0, 20, 0],
        },
        min: function (value) {
          return data.xAxisLabel == "Date" ? Math.round(value.min) - 5 : 0;
        },
        max:
          data.xAxisLabel == "Date"
            ? function (value) {
              if (data.yAxisLabel == 'Temperature (°C)') {
                return value.max < 27 ? 27 : (value.max / 10 + 1) * 10;
              } else {
                return value.max < 80 ? 80 : (value.max / 10 + 1) * 10;
              }
            }
            : undefined,
      },
      series: series,
    };

    this.ntTempOptions.next(options);
    this.isLoading.next(false);
    this.isResponseLoading.next(false);
    this.isNighttimeTempLoading.next(false)

  }

  async getSensorAssets() {
    this.isLoading.next(true);
    return new Promise(async (resolve, reject) => {
      let url: string = `assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0&only_xovis_sensor=0`;
      this.addSubscription(this.api
        .get(url)
        .pipe(take(1))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            let assets = { locations: [], buildings: [], floors: [] };
            this.allAssets = res;
            assets.locations = res.data.map((obj) => {
              return {
                locationId: obj.locationId,
                locationName: obj.locationName,
              };
            });
            assets.buildings = res.data.map((obj) => {
              return {
                locationId: obj.locationId,
                buildingId: obj.buildingId,
                buildingName: obj.buildingName,
              };
            });
            assets.floors = res.data.map((obj) => {
              return {
                buildingId: obj.buildingId,
                floorId: obj.floorId,
                floorName: obj.floorName,
              };
            });

            assets.locations = assets.locations.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.locations.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            });

            assets.buildings = assets.buildings.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.buildings.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            });

            assets.floors = assets.floors.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.floors.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            });

            this.allBuildings = assets.buildings;
            this.allFloors = assets.floors;
            this.allLocations = assets.locations;

            if (this.location) {
              assets.buildings = assets.buildings.filter((building) => {
                return building.locationId === this.location;
              });
            }
            if (this.selectedBuilding) {
              assets.floors = assets.floors.filter((floor) => {
                return floor.buildingId === this.selectedBuilding;
              });
            }
            this.assets = assets;
            if (this.assets.floors)
              resolve(true)
          },
          error: (error) => {
            this.isLoading.next(false);
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                break;
            }
            reject(error)
          }
        }
        ));
      this.isLoading.next(false);
    })
  }

  onLocationChanged() {
    this.isLoading.next(true);
    if (this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter((val) => {
        return val.locationId === this.location;
      });
    }

    this.selectedBuilding = []
    this.selectedFloors = [];
    this.assets.floors = []
    this.calendarChartData.selectedDate = null;
    this.assets.buildings.forEach(b => {
      this.selectedBuilding.push(b.buildingId)
      this.allFloors.forEach(floor => {
        if (floor.buildingId === b.buildingId) {
          this.assets.floors.push(floor)
          this.selectedFloors.push(floor.floorId);
        }
      })
    });
    this.isLoading.next(false);
  }

  onBuildingChanged() {
    this.isLoading.next(true);

    if (this.allFloors) {
      this.selectedFloors = [];
      this.assets.floors = []
      this.selectedBuilding.forEach(b => {
        this.allFloors.forEach(floor => {
          if (floor.buildingId === b) {
            this.assets.floors.push(floor)
            this.selectedFloors.push(floor.floorId);
          }
        })
      });
    }
    this.isLoading.next(false);
  }

  getRecentAlerts(): void {
    this.isLoading.next(true);
    let url = `temperature-alert-report/get-recent-alerts`
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items;
          this.PastWeekAlertCount = res.alertCount;

          this.stackedBarData.categories = [];
          this.stackedBarData.dataSeriesOne = [];
          this.stackedBarData.dataSeriesTwo = [];

          data.forEach((item) => {
            item.idealValue = this.tempInF ? item.idealValue : fahrenheitToCelsius(item.idealValue);
            item.startTemp = this.tempInF ? item.startTemp : fahrenheitToCelsius(item.startTemp)
            item.avgtemperature = this.tempInF ? item.avgtemperature : fahrenheitToCelsius(item.avgtemperature)
            this.stackedBarData.categories.push(item);
            this.stackedBarData.dataSeriesOne.push({
              value: item.idealValue,
              item: item,
              itemStyle: {
                color: '#0067A5',
                borderColor: '#0067A5',
              },
            });
            this.stackedBarData.dataSeriesTwo.push({
              value: item.avgtemperature,
              item: item,
              itemStyle: {
                color: '#D4501A',
                borderColor: '#D4501A'
              },
            });
          })

          this.setTemperatureAlertOption();
        },
        error: (error) => {
          this.isLoading.next(false);
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }
      }));
    this.isLoading.next(false);
  }

  setTemperatureAlertOption(): void {
    let option = {
      responsive: true,
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line',
        },
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff',
        },
        formatter: (series) => {
          let item = series[0].data.item;
          let unit = this.tempInF ? '°F' : '°C';
          return '<strong>Area Name:</strong> ' + item.title + ' <br/>' + item.alertCreated + ' <br/>' +
            '<strong>Ideal Temp.:</strong> ' + item.idealValue + ' ' + unit + '<br/>' +
            '<strong>Avg. Temp at Alert:</strong> ' + item.startTemp + ' ' + unit + '<br/>' +
            '<strong>Current Avg. Temp:</strong> ' + item.avgtemperature + ' ' + unit;

          // return (
          //   '<strong>Avg. People:</strong> ' +
          //   series[0].data.item.avgPeople +
          //   '%' +
          //   ' <br/>' +
          //   '<strong>Avg. Occupancy:</strong> ' +
          //   series[0].data.item.avgOccupancy +
          //   '%' +
          //   ' <br/>'
          // );
        },
        padding: [5, 10],
      },
      legend: {
        orient: 'horizontal',
        top: 0,
        left: '30%',
        show: true,
        selectedMode: false,
        data: this.stackedBarData.legendData,
      },
      color: this.stackedBarData.color,
      grid: {
        top: 30,
        left: 10,
        right: 20,
        bottom: 20,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        nameLocation: 'middle',
        nameTextStyle: {
          padding: [10, 0, 0, 0],
          color: '#0e86c2',
        },
        name: this.tempInF ? 'Temperature (°F)' : 'Temperature (°C)',
        axisLabel: {
          // #74bfe4
          color: '#0e86c2',
        },
      },
      yAxis: [
        {
          type: 'category',
          data: this.stackedBarData.categories,
          axisLabel: {
            show: true,
            interval: 0,
            formatter: (value, index) => {
              let item = this.stackedBarData.dataSeriesOne[index].item;
              return (item.title + '\n' + item.alertCreated);

            },
            // #74bfe4
            color: '#0e86c2',
          },
          axisTick: {
            show: true,
            lineStyle: {
              color: '#0e86c2',
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: '#0e86c2',
            },
          },
          splitLine: {
            show: false,
          },
        },
      ],

      series: [
        {
          type: 'bar',
          name: this.stackedBarData.legendData[0],
          stack: 'total',
          barWidth: '40%',
          barGap: '5%',
          label: {
            show: true,
            position: 'right',
            color: 'black',
          },
          data: this.stackedBarData.dataSeriesOne,
        },
        {
          type: 'bar',
          name: this.stackedBarData.legendData[1],
          stack: 'total1',
          barWidth: '40%',
          label: {
            show: true,
            position: 'right',
            color: 'black'
          },
          data: this.stackedBarData.dataSeriesTwo,
        },
      ],
    };
    this.tempAlertOptions.next(option);
  }

  private countDataByType(filterValue, level): any[] {
    this.isTableLoading.next(true);
    let result = [];
    if (level == 1) {
      this.assets.buildings.forEach(((building) => {
        if (this.selectedBuilding.includes(building.buildingId)) {
          result.push({ uid: guid(), id: building.buildingId, name: building.buildingName, level: 2, hasChildren: true, areaCount: 0, empty: '', })
        }
      }));

      result.forEach(((item) => {

        let floors = this.getFloors(this.allAssets, item.id);
        floors.forEach(((floor) => {
          if (this.selectedFloors.includes(floor.id)) {
            item.areaCount += parseInt(this.areaCounts.find(i => i.FloorId == floor.id)?.area_count);
          }
        }));

        item.avgDayTime = this.getAvgTemp('dayTimeTemp', 'BuildingIds', item.id);
        item.avgNightTime = this.getAvgTemp('nightTimeTemp', 'BuildingIds', item.id);
        let calc = this.getAvgHumidity('BuildingIds', item.id);
        item.avgHumidity = calc.avgHumidity;
        item.hotAreas = calc.hotAreas;
        item.coldAreas = calc.coldAreas;
        item.timeInHrHot = calc.timeInHrHot;
        item.timeInHrCold = calc.timeInHrCold;
        item.children = this.countDataByType(item.id, 2)
      }));
    } else if (level == 2) {

      let floors = this.getFloors(this.allAssets, filterValue);
      floors.forEach(((floor) => {
        if (this.selectedFloors.includes(floor.id)) {
          result.push({
            ...{
              uid: guid(), id: floor.id, name: floor.name, level: 3, hasChildren: false,
              floorId: floor.id,
              areaCount: this.areaCounts.find(i => i.FloorId == floor.id)?.area_count,
              avgDayTime: this.getAvgTemp('dayTimeTemp', 'FloorIds', floor.id),
              avgNightTime: this.getAvgTemp('nightTimeTemp', 'FloorIds', floor.id),
              'Show Floor Map': ''
            }, ...this.getAvgHumidity('FloorIds', floor.id)
          });
        }
      }));
    }
    result.sort((a, b) => { return a.name > b.name ? 1 : -1; });
    this.isTableLoading.next(false)
    return result;
  }

  setUnitOfTemp(tempInF: boolean): void {
    this.tempInF = tempInF;
  }

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isTableLoading$(): Observable<boolean> {
    return this.isTableLoading.asObservable();
  }

  public get isDaytimeTempLoading$(): Observable<boolean> {
    return this.isDaytimeTempLoading.asObservable();
  }

  public get isNighttimeTempLoading$(): Observable<boolean> {
    return this.isNighttimeTempLoading.asObservable();
  }

  public get isResponseLoading$(): Observable<boolean> {
    return this.isResponseLoading.asObservable();
  }

  public get isScatterPlotChartsFetched$(): Observable<boolean> {
    return this.isScatterPlotChartsFetched.asObservable();
  }

  public get tempAlertOptions$(): Observable<any> {
    return this.tempAlertOptions.asObservable();
  }

  public get calendarTempOptions$(): Observable<any> {
    return this.calendarTempOptions.asObservable();
  }

  public get dtTempOptions$(): Observable<any> {
    return this.dtTempOptions.asObservable();
  }

  public get ntTempOptions$(): Observable<any> {
    return this.ntTempOptions.asObservable();
  }

  public get tempTblData$(): Observable<any> {
    return this.tempTblData.asObservable();
  }
  //#region Observable Getters
}
