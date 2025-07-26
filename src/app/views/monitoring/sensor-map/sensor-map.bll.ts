import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';

interface Building {
  BuildingId: string;
  buildingName: string;
}

interface Floor {
  BuildingId: string;
  FloorId: string;
  floorName: string;
}

interface Floors {
  [key: string]: Floor[];
}

interface ChannelColorArr {
  [key: string]: string;
}

interface ApiResponse {
  statusCode: number;
  message: string;
  items: {
    buildings: Building[];
    floors: Floors;
    channelColorArr: ChannelColorArr;
  };
}

@Injectable()
export class SensorMapBll extends BaseBll {

  errorMessage: string;

  sensorMapData: any = {};

  private sensorMap = new Subject<any>();
  public sensorMap$ = this.sensorMap.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private loadingAssets = new Subject<boolean>();
  public isLoadingAssets$ = this.loadingAssets.asObservable();

  // Variables to store the data from the API response
  buildings: Building[] = [];
  floors: Floors = {};
  channelColorArr: ChannelColorArr = {};

  layers: any = {};
  private layersSubject = new Subject<any>();
  public layers$ = this.layersSubject.asObservable();

  filteredFloors: any = [];

  getSensorMap(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `sensor-map?FloorId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.sensorMapData = res.items;
          this.sensorMap.next(this.sensorMapData);

          this.loadLayers(this.sensorMapData.map.MapId);
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.errorMessage = error.error.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'dataSub');
  }

  loadAssets(): void {
    this.loadingSubject.next(true);
    this.loadingAssets.next(true);
    const url: string = 'sensor-map/assets';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
        this.loadingAssets.next(false);
      }))
      .subscribe({
        next: (res: ApiResponse) => {  // Expecting the response to match the ApiResponse structure
          if (this.isDestroyed) {
            return;
          }

          // Check if response status is successful
          if (res.statusCode == 200) {
            // Assign the values to the respective variables
            this.buildings = res.items.buildings;
            this.floors = res.items.floors;
            this.channelColorArr = res.items.channelColorArr;
          } else {
            // Handle non-successful responses
            console.error('Failed to load assets: ', res.message);
          }
        },
        error: this.errorFn
      }));
  }

  loadLayers(mapId: string): void {
    this.loadingSubject.next(true);
    const url: string = `layer?MapId=${mapId}`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {  // Expecting the response to match the ApiResponse structure
          if (this.isDestroyed) {
            return;
          }

          // Check if response status is successful
          if (res.statusCode == 200) {
            this.layers = res;
            this.layersSubject.next(this.layers);

          } else {
            // Handle non-successful responses
            console.error('Failed to load assets: ', res.message);
          }
        },
        error: this.errorFn
      }));
  }

  getFloorsByBuildingId(buildingId: string): void {
    // Accessing floors for a specific building
    if (buildingId && this.floors) {
      this.filteredFloors = this.floors[buildingId];
    }
  }
}
