import { Injectable, Injector } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BehaviorSubject, Observable, Subject, take } from 'rxjs';
import { BaseReportBll } from '../base.report.bll';

@Injectable()
export class BookingDashboardBll extends BaseReportBll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  private utilizationWS = new Subject<any>();
  private utilizationTime = new Subject<any>();
  private mostBooked = new Subject<any>();
  private leastBooked = new Subject<any>();
  private busiestDay = new Subject<any>();
  private daysBooked = new Subject<any>();
  private amenities = new Subject<any>();

  bookingDashboardForm: FormGroup;
  location = 0;
  building = 0;
  showBuildingInfo = false
  totalAreaCount = 0
  buildingDetail
  locations;
  buildings
  allBuildingIds = []
  allFloorIds = [];
  allLocations;
  mapBuildings;
  allMapBuildings;
  centerLat = 40.710610
  centerLong = -73.975242
  zoom = 2;
  allAssets: any;
  assets
  colors = ['#1890FF', '#13CE66', '#FFD75D', '#FF4949'];
  assetData: any[] = [];
  mapData: [];
  gridData: [];

  topAreaFormatter = (params) => {
    let data = params[0].data
    return '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span>Floor : <strong>' + data.areaName.replace('\n', ' > ') + '</strong><br/>' +
      '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span>Booked : <strong>' + data.value + '</strong> hours <br/>';

  }

  amenitiesFormatter = (params) => {
    let data = params[0].data
    return '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span>Amenity : <strong>' + data.areaName + '</strong><br/>' +
      '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span>Booked : <strong>' + data.value + '</strong> hours <br/>';
  }

  most_booked: any;

  least_booked: any;

  constructor(injector: Injector) {
    super(injector);
  }

  //#region Actions/Mutations

  setForm(form: FormGroup): void {
    this.bookingDashboardForm = form
  }

  public getLocations(start, end): void {
    this.isLoading.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=0&with_line_counter_sensor=0&only_xovis_sensor=0';
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          this.assetData = res.data;
          var floors = [];
          res.data.forEach((asset) => {
            if (!floors.find((item) => item == asset.floorId)) {
              floors.push(asset.floorId);
            }
          });
          this.allLocations = res.data.map((obj) => { return { locationId: obj.locationId, locationName: obj.locationName, floorId: obj.floorId, buildingId: obj.buildingId } });
          this.getBuildings(start, end, false)
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              break;
          }
        }
      }));
  }

  public async getBuildings(start, end, filter?) {
    this.isLoading.next(true);
    let url = `reports/buildings?startDate=${start}&endDate=${end}&bookable_wkstn_only=1&booked_today_only=0`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe(async (res) => {
        if (this.isDestroyed) {
          return;
        }
        let allowedLocations = await this.storage.getAllowedLocations()
        if (allowedLocations && allowedLocations.length > 0) {
          res.items = res.items.filter(item => allowedLocations.indexOf(item.LocationId) > -1);
        }

        await this.setBuildings(res, filter).then(async () => {
          await this.getChartsData(start, end)
          await this.getAdvanceBookingData(start, end)
        })
        this.isLoading.next(false);
      }));
  }

  public async setBuildings(res, filter?) {
    const protocol = location.protocol;
    let assets = { locations: [], buildings: [], floors: [] };
    let buildings: [];
    buildings = res.items.map((obj) => {
      return {
        locationId: obj.LocationId, buildingId: obj.BuildingId, buildingName: obj.buildingName,
        address: obj.address, area_count: obj.area_count, avgOccupancy: obj.avgOccupancy, avgWkstnBooked: obj.avgWkstnBooked, bookable_area_count: obj.bookable_area_count,
        bookable_wkstn_count: obj.bookable_wkstn_count, booked_wkstn_count: obj.booked_wkstn_count, latlng: obj.latlng, sensor_area_count: obj.sensor_area_count
      }
    })

    this.allMapBuildings = res.items;
    this.allMapBuildings.forEach((building) => {
      let avgWkstnBooked = parseFloat(building.avgWkstnBooked)
      let icon = { url: '', labelOrigin: { x: 12, y: 40 } }
      if (avgWkstnBooked >= 0 && avgWkstnBooked <= 25) {
        icon.url = `${protocol}//maps.google.com/mapfiles/ms/micons/blue-dot.png`;
      } else if (avgWkstnBooked >= 26 && avgWkstnBooked <= 50) {
        icon.url = `${protocol}//maps.google.com/mapfiles/ms/micons/green-dot.png`;
      }
      else if (avgWkstnBooked >= 51 && avgWkstnBooked <= 75) {
        icon.url = `${protocol}//maps.google.com/mapfiles/ms/micons/yellow-dot.png`;
      }
      else if (avgWkstnBooked >= 76 && avgWkstnBooked <= 100) {
        icon.url = `${protocol}//maps.google.com/mapfiles/ms/micons/red-dot.png`;
      }
      building.icon = icon
      let label: google.maps.MarkerLabel = {
        color: 'blue',
        fontWeight: 'bold',
        fontFamily: '',
        fontSize: '',
        text: building.buildingName
      }
      building.label = label

    })
    this.mapBuildings = this.allMapBuildings

    this.buildings = buildings.filter((thing, index) => {
      const _thing = JSON.stringify(thing);
      return index === buildings.findIndex(obj => {
        return JSON.stringify(obj) === _thing;
      });
    }, (error) => {
      switch (error.error?.statusCode) {
        case 400:
          this.toast.presentToast(error.error?.message, 2000);
          this.isLoading.next(false);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
          this.isLoading.next(false);
          break;
      }
    });

    this.allLocations = this.allLocations.filter((thing, index) => {
      const _thing = JSON.stringify(thing);
      return index === this.allLocations.findIndex(obj => {
        return JSON.stringify(obj) === _thing;
      });
    });

    let filtered_locations = []
    for (let [key1, l] of Object.entries(this.allLocations)) {
      for (let [key2, b] of Object.entries(this.buildings)) {
        this.allBuildingIds.push(b['buildingId'])
        if (b['locationId'] === l['locationId']) {
          this.allFloorIds.push(l['floorId'])
          filtered_locations.push(l)
        }
      }
    }
    filtered_locations = filtered_locations.map((obj) => { return { locationId: obj.locationId, locationName: obj.locationName } });

    this.locations = filtered_locations.filter((thing, index) => {
      const _thing = JSON.stringify(thing);
      return index === filtered_locations.findIndex(obj => {
        return JSON.stringify(obj) === _thing;
      });
    });

    this.allFloorIds = [...new Set(this.allFloorIds)]

    this.allBuildingIds = [...new Set(this.allBuildingIds)]
    assets.locations = this.locations;
    assets.buildings = this.buildings;
    this.assets = assets
    if (filter) {
      if (this.location != 0) {
        this.buildings = this.assets.buildings.filter((val) => val.locationId === this.location);
        this.allFloorIds = []
        this.allBuildingIds = []
        for (let [key1, l] of Object.entries(this.allLocations)) {
          for (let [key2, b] of Object.entries(this.buildings)) {
            this.allBuildingIds.push(b['buildingId'])
            if (b['buildingName'] === l['buildingName']) {
              this.allFloorIds.push(l['floorId'])
            }
          }
        }
        this.allFloorIds = [...new Set(this.allFloorIds)]
        this.allBuildingIds = [...new Set(this.allBuildingIds)]
      }
      if (this.building != 0) {
        this.allFloorIds = []
        this.allBuildingIds = []
        for (let [key1, l] of Object.entries(this.allLocations)) {
          for (let [key2, b] of Object.entries(this.buildings)) {
            if (b['buildingId'] === this.building) {
              this.allBuildingIds.push(b['buildingId'])
              if (b['buildingName'] === l['buildingName']) {
                this.allFloorIds.push(l['floorId'])
              }
            }
          }
        }
        this.allFloorIds = [...new Set(this.allFloorIds)]
        this.allBuildingIds = [...new Set(this.allBuildingIds)]
      }
    }
  }

  public async getChartsData(start, end) {
    let utilizationByWorkStation = {
      seriesOneData: [],
      legend: ['Booked desks / Total Bookable'],
      yAxisFormatter: (value) => {
        return value + '%';
      },
    }
    let utilizationByHour = {
      seriesOneData: [],
      legend: ['Booked Hours / Total Bookable Hours'],
      yAxisFormatter: (value) => {
        return value + '%';
      },
    }
    let url = `reports/booking-utilization?startDate=${start}&endDate=${end}&buildingIds=`;
    if (this.building == 0) {
      for (let index = 0; index < this.buildings.length; index++) {
        if (index == this.buildings.length - 1) {
          url += this.buildings[index].buildingId
        }
        else {
          url += this.buildings[index].buildingId + ','
        }
      }
    }
    else if (this.building) {
      url += this.building
    }
    else {
      for (let index = 0; index < this.allBuildingIds.length; index++) {
        if (index == this.allBuildingIds.length - 1) {
          url += this.allBuildingIds[index]
        }
        else {
          url += this.allBuildingIds[index] + ','
        }
      }
    }
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items
          let bookableAreaCount = 0, dayCount = this.moment(end).startOf('day').diff(this.moment(start).startOf('day'), 'days') + 1;
          this.buildings.forEach((building) => {
            if (building.bookable_area_count && (this.building == 0 || building.buildingId == this.building)) {
              bookableAreaCount += (parseInt(building.bookable_wkstn_count) / dayCount);
            }
          })

          utilizationByWorkStation.seriesOneData = [];
          utilizationByHour.seriesOneData = [];

          let totalBookableTime = 0;
          for (let [buildingId, buildingVal] of Object.entries(data.areaCount)) {//Building Loop
            for (let [floorId, areaCount] of Object.entries(buildingVal)) {// Floor Loop
              totalBookableTime += parseInt(areaCount) * 9 * 60;
            }
          }

          let floorBookingTime = [];
          for (let [date, dateVal] of Object.entries(data.data)) {//Date Loop

            let totalBookedAreaCount = 0, totalBookedTime = 0;

            for (let [buildingId, buildingVal] of Object.entries(dateVal)) {//Building Loop
              for (let [floorId, floorVal] of Object.entries(buildingVal)) {// Floor Loop
                let floorData = floorBookingTime.find(e => e.floorId == floorId);
                if (!floorData) {
                  floorData = {
                    floorId: floorId,
                    areaName: this.assetData.find(e => e.floorId == floorId).buildingName + '\n' + this.assetData.find(e => e.floorId == floorId).floorName,
                    value: 0
                  };
                  floorBookingTime.push(floorData);
                }
                for (let [areaTypeId, areaTypeVal] of Object.entries(floorVal)) {//Area Type Loop
                  totalBookedAreaCount += parseInt(areaTypeVal.area_count);
                  //totalBookableTime+=parseInt(areaTypeVal.area_count)*9*60;  
                  totalBookedTime += parseInt(areaTypeVal.time_count);
                  floorData.value += parseInt(areaTypeVal.time_count) / 60;
                }
              }
            }
            //totalBookableTime = bookableAreaCount*9*60;
            utilizationByWorkStation.seriesOneData.push([date, bookableAreaCount && totalBookedAreaCount ? (totalBookedAreaCount * 100 / bookableAreaCount) : 0, totalBookedAreaCount, bookableAreaCount]);
            utilizationByHour.seriesOneData.push([date, totalBookableTime && totalBookedTime ? totalBookedTime * 100 / totalBookableTime : 0]);
          }
          var mostBooked = floorBookingTime.sort((a, b) => b.value - a.value).slice(0, 5);
          var leastBooked = floorBookingTime.sort((a, b) => a.value - b.value).slice(0, 5);

          let mostUsedAmenitiesData = [];
          for (let [aminity, item] of Object.entries(data.amenity_count)) {
            mostUsedAmenitiesData.push({ areaName: aminity, value: Math.round(item['time_count'] / 60), color: '#13CE66' });
          }
          mostUsedAmenitiesData.sort((a, b) => b.value - a.value)

          let busiestDayData = [];
          for (let [day, item] of Object.entries(data.day_of_week_count)) {
            busiestDayData.push({ name: this.weekdayList.find(e => e.value == day).label, value: Math.round(item['time_count'] / 60) });
          }

          this.createWorkStationChart(utilizationByWorkStation)
          this.createTimeUtilizationChart(utilizationByHour)
          this.createMostBookedChart(mostBooked)
          this.createLeastBookedChart(leastBooked)
          this.createBusiestDayChart(busiestDayData)
          this.createAmenitiesChart(mostUsedAmenitiesData)
          this.isLoading.next(false)

        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              break;
          }
        }
      }));
  }

  public async getAdvanceBookingData(start, end) {
    let url = `reports/people-with-advance-booking?startDate=${start}&endDate=${end}&BuildingIds=`;
    if (this.building == 0) {
      for (let index = 0; index < this.buildings.length; index++) {
        if (index == this.buildings.length - 1) {
          url += this.buildings[index].buildingId
        }
        else {
          url += this.buildings[index].buildingId + ','
        }
      }
    }
    else if (this.building) {
      url += this.building
    }
    else {
      for (let index = 0; index < this.allBuildingIds.length; index++) {
        if (index == this.allBuildingIds.length - 1) {
          url += this.allBuildingIds[index]
        }
        else {
          url += this.allBuildingIds[index] + ','
        }
      }
    }
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.data
          let daysBookedAdvance = [];
          daysBookedAdvance.push({ name: 'Same Day', value: Object.keys(data).reduce((sum, key) => sum + parseInt(Number(key) < 1 && data[key] || 0), 0) });
          daysBookedAdvance.push({ name: '1-2 Days', value: Object.keys(data).reduce((sum, key) => sum + parseInt(Number(key) > 0 && Number(key) < 3 && data[key] || 0), 0) });
          daysBookedAdvance.push({ name: '3-4 Days', value: Object.keys(data).reduce((sum, key) => sum + parseInt(Number(key) > 2 && Number(key) < 5 && data[key] || 0), 0) });
          daysBookedAdvance.push({ name: '5+ Days', value: Object.keys(data).reduce((sum, key) => sum + parseInt(Number(key) >= 5 && data[key] || 0), 0) });
          this.createDaysBookedChart(daysBookedAdvance)
          this.isLoading.next(false)

        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              break;
          }
        }
      }));
  }

  createWorkStationChart(utilizationByWorkStation) {

    let workstationUtilization = {
      title: {
        show: utilizationByWorkStation.seriesOneData.length === 0,
        textStyle: {
          color: '#0165c3',
          fontSize: 20
        },
        text: "No data",
        left: "center",
        top: "center"
      },
      xAxis: {
        //name: 'Date',
        type: utilizationByWorkStation.seriesOneData.length < 8 ? 'category' : 'time',
        nameLocation: "middle",
        nameTextStyle: {
          padding: [10, 0, 0, 0]
        },
        boundaryGap: false,
        splitNumber: 0,
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        axisLabel: {
          color: '#0e86c2',
          interval: 0,
          rotate: 60,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: (value) => {
            let label = this.moment(value).format('MMM,DD');
            return label;
          }
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          interval: 0,
          //rotate: 60,
          color: '#0e86c2',
          showMinLabel: true,
          showMaxLabel: true,
          formatter: utilizationByWorkStation.yAxisFormatter
        }
      },
      grid: {
        left: '3%',
        right: '3%',
        bottom: 20,
        top: '12%',
        containLabel: true
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params) => {
          let time = ''
          let bookedDesk = utilizationByWorkStation.seriesOneData[params[0].dataIndex][2]
          let totalBookable = utilizationByWorkStation.seriesOneData[params[0].dataIndex][3];
          if (params[0].value[2] != null) {
            time = params[0].value[2] > 12 ? ('- at ' + (parseInt(params[0].value[2]) - 12) + ' PM') : ('- at ' + params[0].value[2] + ' AM');
          }
          return 'Date: ' + this.moment(params[0].value[0]).format("MMM. DD, YYYY") + '<br/>' +
            '<span style="margin-right:5px;font-size:25px;color:#00C0C1">\u25CF</span><strong>Booked Desks:</strong> ' + bookedDesk + ' <br/>' +
            '<span style="margin-right:5px;font-size:25px;color:#D76C73">\u25CF</span><strong>Total Bookable:</strong> ' + totalBookable + ' <br/>' +
            '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span><strong>' + params[0].seriesName + ':</strong> ' + parseFloat(params[0].value[1].toFixed(1)) + '%';
        },
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
      },
      legend: {
        data: utilizationByWorkStation.legend
      },
      series: [{
        name: utilizationByWorkStation.legend[0],
        itemStyle: {
          color: '#3888fa'
        },
        lineStyle: {
          width: 2
        },
        axisLabel: {
          //interval: 0,
          rotate: 30
        },
        smooth: true,
        type: 'line',
        data: utilizationByWorkStation.seriesOneData,
        animationDuration: 1000,
        animationEasing: 'cubicInOut',
        label: {
          show: false,
          position: 'top',
          color: '#3888fa',
          fontSize: 12,
          formatter: (d: any) => {
            return d.value[1];
          }
        }
      }]
    }
    this.utilizationWS.next(workstationUtilization)
  }

  createTimeUtilizationChart(utilizationByHour) {
    let timeUtilization = {
      title: {
        show: utilizationByHour.seriesOneData.length === 0,
        textStyle: {
          color: '#0165c3',
          fontSize: 20
        },
        text: "No data",
        left: "center",
        top: "center"
      },
      xAxis: {
        //name: 'Date',
        type: utilizationByHour.seriesOneData.length < 8 ? 'category' : 'time',
        nameLocation: "middle",
        nameTextStyle: {
          padding: [10, 0, 0, 0]
        },
        boundaryGap: false,
        splitNumber: 0,
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        axisLabel: {
          color: '#0e86c2',
          interval: 0,
          rotate: 60,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: ((value: any) => {
            return this.moment(value).format('MMM,DD');
          })
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          interval: 0,
          color: '#0e86c2',
          //rotate: 60,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: utilizationByHour.yAxisFormatter
        }
      },
      grid: {
        left: '3%',
        right: '3%',
        bottom: 20,
        top: '12%',
        containLabel: true
      },
      tooltip: {
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
        trigger: 'axis',
        formatter: (params) => {
          let time = '';
          if (params[0].value[2] != null) {
            time = params[0].value[2] > 12 ? ('- at ' + (parseInt(params[0].value[2]) - 12) + ' PM') : ('- at ' + params[0].value[2] + ' AM');
          }
          return 'Date: ' + this.moment(params[0].value[0]).format("MMM. DD, YYYY") + '<br/>' +
            '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span><strong>' + params[0].seriesName + ':</strong> ' + parseFloat(params[0].value[1].toFixed(1)) + '%';
        },
      },
      legend: {
        data: utilizationByHour.legend
      },
      series: [{
        name: utilizationByHour.legend[0],
        itemStyle: {
          color: '#3888fa'
        },
        lineStyle: {
          width: 2
        },
        axisLabel: {
          //interval: 0,
          rotate: 30
        },
        smooth: true,
        type: 'line',
        data: utilizationByHour.seriesOneData,
        animationDuration: 1000,
        animationEasing: 'cubicInOut',
        label: {
          show: false,
          position: 'top',
          color: '#3888fa',
          fontSize: 12,
          formatter: (d: any) => {
            return d.value[1];
          }
        }
      }]
    }
    this.utilizationTime.next(timeUtilization)
  }

  createMostBookedChart(mostBooked) {
    let mostBookedcategories = [];
    let mostBookedvalues = [];
    mostBooked.forEach(item => {
      mostBookedcategories.push(item.areaName);
      mostBookedvalues.push({ ...item, ...{ value: parseFloat(item.value), itemStyle: { color: item.color ? item.color : this.getColor(parseFloat(item.value)) } } });
    });
    this.most_booked = mostBooked
    let mostBookedChart = {
      title: {
        show: mostBookedcategories.length === 0,
        textStyle: {
          color: '#0165c3',
          fontSize: 20
        },
        text: "No data",
        left: "center",
        top: "center"
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line'
        },
        formatter: this.topAreaFormatter,
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
      },
      grid: {
        top: 10,
        left: '3%',
        right: '8%',
        bottom: 25,
        containLabel: true
      },
      xAxis: [{
        type: 'value',
        name: 'Hours Booked',
        nameLocation: "middle",
        nameGap: 25,
        nameTextStyle: {
          color: "#0e86c2",
        },
        axisLabel: {
          color: '#0e86c2',
        },
        axisTick: {
          alignWithLabel: true
        }
      }],
      yAxis: [{
        type: 'category',
        axisTick: {
          show: false
        },
        triggerEvent: true,
        inverse: true,
        //triggerEvent: axisLabelFormatter ? true : false,
        axisLabel: {
          color: '#0e86c2',
          show: true,
          formatter: (value, index) => {
            return value.split('\n').join('\n');
          },
          clickable: true,
          silent: false,
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        data: mostBookedcategories,
      }],
      series: [{
        name: 'Area',
        type: 'bar',
        stack: 'vistors',
        barWidth: '20%',
        data: mostBookedvalues,
        label: {
          show: true,
          position: 'right',
          valueAnimation: true
        },
        animationDuration: 2000,
      }]
    }
    this.mostBooked.next(mostBookedChart)
  }

  createLeastBookedChart(leastBooked) {
    let leastBookedcategories = [];
    let leastBookedvalues = [];
    leastBooked.forEach(item => {
      leastBookedcategories.push(item.areaName);
      leastBookedvalues.push({ ...item, ...{ value: parseFloat(item.value), itemStyle: { color: item.color ? item.color : this.getColor(parseFloat(item.value)) } } });
    });
    this.least_booked = leastBooked
    let leastBookedChart = {
      title: {
        show: leastBookedcategories.length === 0,
        textStyle: {
          color: '#0165c3',
          fontSize: 20
        },
        text: "No data",
        left: "center",
        top: "center"
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line'
        },
        formatter: this.topAreaFormatter,
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
      },
      grid: {
        top: 10,
        left: '3%',
        right: '8%',
        bottom: 25,
        containLabel: true
      },
      xAxis: [{
        type: 'value',
        name: 'Hours Booked',
        nameLocation: "middle",
        nameGap: 25,
        nameTextStyle: {
          color: "#0e86c2",
        },
        axisLabel: {
          color: '#0e86c2',
        },
        axisTick: {
          alignWithLabel: true
        }
      }],
      yAxis: [{
        type: 'category',
        axisTick: {
          show: false
        },
        inverse: true,
        triggerEvent: true,
        axisLabel: {
          color: '#0e86c2',
          show: true,
          formatter: (value, index) => {
            return value.split('\n').join('\n');
          },
          clickable: true,
          silent: false
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        data: leastBookedcategories,
      }],
      series: [{
        name: 'Area',
        type: 'bar',
        stack: 'vistors',
        barWidth: '20%',
        data: leastBookedvalues,
        label: {
          show: true,
          position: 'right',
          valueAnimation: true
        },
        animationDuration: 2000,
      }]
    }
    this.leastBooked.next(leastBookedChart)
  }

  createBusiestDayChart(busiestDayData) {
    let values = [];
    busiestDayData.forEach((item) => {
      values.push({
        value: parseFloat(item.value),
        name: item.name
        //itemStyle: { color: this.getColor(parseFloat(item.value)) },
      },
      );
    });
    let busiestDayChart = {
      title: {
        show: values.length === 0,
        textStyle: {
          color: "grey",
          fontSize: 20,
        },
        text: "No data",
        left: "center",
        top: "center",
      },
      tooltip: {
        trigger: 'item',
        formatter: (params) => {
          return '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>' + params.name + ': </strong>' + params.percent + '%<br/>' +
            '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Booked: </strong> ' + params.value + ' hours<br/>';
        },
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
      },

      series: [
        {
          name: "Area",
          type: "pie",
          radius: ['40%', '70%'],
          data: values,
          bottom: 0,
          top: 0,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
        },
      ],
    }
    this.busiestDay.next(busiestDayChart)
  }

  createDaysBookedChart(daysBookedData) {
    let values = [];
    daysBookedData.forEach((item) => {
      values.push({
        value: parseFloat(item.value),
        name: item.name
        //itemStyle: { color: this.getColor(parseFloat(item.value)) },
      },
      );
    });
    let daysBookedChart = {
      title: {
        show: values.length === 0,
        textStyle: {
          color: "grey",
          fontSize: 20,
        },
        text: "No data",
        left: "center",
        top: "center",
      },
      tooltip: {
        trigger: 'item',
        formatter: (params) => {
          return '<span style="margin-right:5px;font-size:25px;color:' + params.color +
            '">\u25CF</span><strong>' + params.name + ': </strong>' + params.value + ' people';
        },
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
      },

      series: [
        {
          name: "Area",
          type: "pie",
          radius: ['40%', '70%'],
          data: values,
          bottom: 0,
          top: 0,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
        },
      ],
    }
    this.daysBooked.next(daysBookedChart)
  }

  createAmenitiesChart(mostUsedAmenitiesData) {
    let amenitiescategories = [];
    let amenitiesvalues = [];
    mostUsedAmenitiesData.forEach(item => {
      amenitiescategories.push(item.areaName);
      amenitiesvalues.push({ ...item, ...{ value: parseFloat(item.value), itemStyle: { color: item.color ? item.color : this.getColor(parseFloat(item.value)) } } });
    });
    let amenitiesChart = {
      title: {
        show: amenitiescategories.length === 0,
        textStyle: {
          color: '#0165c3',
          fontSize: 20
        },
        text: "No data",
        left: "center",
        top: "center"
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line'
        },
        formatter: (params) => {

          let data = params[0].data
          return '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span>Amenity : <strong>' + data.areaName + '</strong><br/>' +
            '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span>Booked : <strong>' + data.value + '</strong> hours <br/>';

        },
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
      },
      grid: {
        top: 10,
        left: '3%',
        right: '5%',
        bottom: 25,
        containLabel: true
      },
      xAxis: [{
        type: 'value',
        name: 'Hours Booked',
        nameLocation: "middle",
        nameGap: 25,
        nameTextStyle: {
          color: "#0e86c2",
        },
        axisLabel: {
          color: '#0e86c2',
        },
        axisTick: {
          alignWithLabel: true
        }
      }],
      yAxis: [{
        type: 'category',
        axisTick: {
          show: false
        },
        inverse: true,
        //triggerEvent: axisLabelFormatter ? true : false,
        axisLabel: {
          color: '#0165c3',
          show: true,
          formatter: (value, index) => {
            return value.split('\n').join('\n');
          },
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        data: amenitiescategories,
      }],
      series: [{
        name: 'Area',
        type: 'bar',
        stack: 'vistors',
        barWidth: '20%',
        data: amenitiesvalues,
        label: {
          show: true,
          position: 'right',
          valueAnimation: true
        },
        animationDuration: 2000,
      }]
    }

    this.amenities.next(amenitiesChart)
  }

  getColor(val: number): string {
    if (val < 26) {
      return this.colors[0];
    }
    if (val > 25 && val < 51) {
      return this.colors[1];
    }

    if (val > 50 && val < 76) {
      return this.colors[2];
    }

    if (val > 75) {
      return this.colors[3];
    }
  }

  async onLocationChanged(start, end, location) {
    this.showBuildingInfo = false

    this.location = location
    this.building = 0

    this.allFloorIds = []
    this.allBuildingIds = []
    if (location == 0) {
      this.buildings = this.assets.buildings
      this.assets.buildings.forEach((building) => {
        this.allBuildingIds.push(building.buildingId)
      })
      this.mapBuildings = this.allMapBuildings
      await this.getChartsData(start, end)
      await this.getAdvanceBookingData(start, end)
      const to = setTimeout(() => {
        this.centerLat = 40.710610
        this.centerLong = -73.975242
        this.zoom = 2;
        clearTimeout(to);
      }, 500)

    } else {
      this.buildings = this.assets.buildings.filter((val) => val.locationId === location);
      for (let [key1, l] of Object.entries(this.allLocations)) {
        for (let [key2, b] of Object.entries(this.buildings)) {
          this.allBuildingIds.push(b['buildingId'])
          if (b['locationId'] === l['locationId']) {
            this.allFloorIds.push(l['floorId'])
          }
        }
      }
      this.mapBuildings = []
      this.allMapBuildings.forEach((b: any) => {
        if (b['LocationId'] === this.location) {
          this.mapBuildings.push(b)
        }
        if (Number(b['BuildingId']) == this.buildings[0].buildingId) {
          this.centerLat = +b.latlng.split(',')[0];
          this.centerLong = +b.latlng.split(',')[1];
          this.zoom = 8
        }
      })
      this.allFloorIds = [...new Set(this.allFloorIds)]
      this.allBuildingIds = [...new Set(this.allBuildingIds)]
      await this.getChartsData(start, end)
      await this.getAdvanceBookingData(start, end)
    }
  }

  async onBuildingChanged(start, end, building) {
    this.showBuildingInfo = false

    this.building = building
    this.allFloorIds = []
    this.allBuildingIds = []
    if (this.building != 0 && this.building) {
      this.mapBuildings.forEach((b: any) => {
        if (b['BuildingId'] == this.building) {
          this.zoom = 20;
          this.centerLat = +b.latlng.split(',')[0];
          this.centerLong = +b.latlng.split(',')[1];
        }
      })
      this.getBuildingDetail()
    } else {
      if (this.location == 0) {
        this.centerLat = 40.710610
        this.centerLong = -73.975242
        this.zoom = 2;
      } else {
        this.zoom = 8;
      }
    }
    for (let [key1, l] of Object.entries(this.allLocations)) {
      for (let [key2, b] of Object.entries(this.buildings)) {
        if (b['buildingId'] === building) {
          this.allBuildingIds.push(b['buildingId'])
        }
      }
    }
    let floors = [];
    this.assetData.forEach((asset) => {
      if (this.building == 0 || asset.buildingId == this.building) {
        if (!floors.find((item) => item == asset.floorId)) {
          floors.push(asset.floorId);
        }
      }
    });
    this.allFloorIds = [...new Set(this.allFloorIds)]
    this.allBuildingIds = [...new Set(this.allBuildingIds)]
    await this.getChartsData(start, end)
    await this.getAdvanceBookingData(start, end)
  }

  clickBuilding(e) {
    this.showBuildingInfo = true
    // this.reportTotalAreaCount=0
    this.mapBuildings.forEach((building: any) => {
      if ((+building.latlng.split(',')[0] == e.latitude) && (+building.latlng.split(',')[1] == e.longitude)) {
        this.building = building.BuildingId
        this.bookingDashboardForm.controls['buildingId'].setValue(this.building.toString());
        // this.mapBuilding = building;
        //this.reportTotalAreaCount=parseInt(building.sensor_area_count)
        return;
      }
    })
    let url = `/reports/building-details?buildingId=${this.building}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          this.buildingDetail = res.data
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              break;
          }
        }
      }));
  }

  getBuildingDetail() {
    this.totalAreaCount = 0
    let url = `/reports/building-details?buildingId=${this.building}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          this.buildingDetail = res.data
          this.buildingDetail.areas.forEach(area => {
            this.totalAreaCount += Number(area.total_count)
          });
          this.showBuildingInfo = true

        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              break;
          }
        }
      }));
  }

  closeDetails() {
    this.showBuildingInfo = false
  }
  //#endregion Actions/Mutations

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get utilizationWS$(): Observable<any> {
    return this.utilizationWS.asObservable();
  }

  public get utilizationTime$(): Observable<any> {
    return this.utilizationTime.asObservable();
  }

  public get mostBooked$(): Observable<any> {
    return this.mostBooked.asObservable();
  }

  public get leastBooked$(): Observable<any> {
    return this.leastBooked.asObservable();
  }

  public get busiestDay$(): Observable<any> {
    return this.busiestDay.asObservable();
  }

  public get daysBooked$(): Observable<any> {
    return this.daysBooked.asObservable();
  }

  public get amenities$(): Observable<any> {
    return this.amenities.asObservable();
  }
  //#endregion Observable Getters

}
