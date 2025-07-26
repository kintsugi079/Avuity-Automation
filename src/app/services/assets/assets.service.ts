import { Injectable } from '@angular/core';
import { StorageService } from '../storage/storage.service';

@Injectable({
  providedIn: 'root'
})
export class AssetsService {

  constructor(private storage: StorageService) {
    // noop
  }

  hasFloorPermission(allowedFloors: any, floorId: string): boolean {
    if (allowedFloors == null) {
      return true;
    }
    return allowedFloors.findIndex(item => item == floorId) > -1
  }

  public getLocations(data: any, params = { checkFloorPermission: false }) {
    let locations = [];
    data.data.forEach((function (asset) {
      if ((params.checkFloorPermission == false || this.hasFloorPermission(data.allowedFloors, asset.floorId)) && locations.findIndex((item) => item.locationId == asset.locationId) == -1) {
        locations.push({
          locationId: asset.locationId,
          LocationId: asset.locationId,
          locationName: asset.locationName,
          floorId: asset.floorId,
          buildingName: asset.buildingName
        });
      }
    }).bind(this));
    return locations;
  }

  public getBuildings(data: any, params = { locId: '0', checkFloorPermission: false }) {
    let buildings = [];
    data.data.forEach((function (asset: any) {
      if ((params.checkFloorPermission == false || this.hasFloorPermission(data.allowedFloors, asset.floorId)) && buildings.findIndex((item) => item.buildingId == asset.buildingId) == -1 && (params?.locId == '0' || asset.locationId == params?.locId)) {
        buildings.push({
          locationId: asset.locationId,
          buildingId: asset.buildingId,
          buildingName: asset.buildingName,
        });
      }
    }).bind(this));
    return buildings;
  }

  public getFloors(data: any, params = { buildingId: '0', checkFloorPermission: false }) {
    let floors = [];
    data.data.forEach((function (asset: any) {
      if ((params.checkFloorPermission == false || this.hasFloorPermission(data.allowedFloors, asset.floorId)) && floors.findIndex((item) => item.floorId == asset.floorId) == -1 && (params?.buildingId == '0' || asset.buildingId == params?.buildingId)) {
        floors.push({
          buildingId: asset.buildingId,
          floorId: asset.floorId,
          floorName: asset.floorName,
          floorCapacity: asset.floorCapacity
        });
      }
    }).bind(this));
    return floors;
  }

  public async getAllowedLocations(response: any) {
    let allowedLocations = await this.storage.getAllowedLocations();
    let locations = response.data;
    if (allowedLocations && allowedLocations.length > 0) {
      locations = response.data.filter(item => allowedLocations.indexOf(item.locationId) > -1);
    }
    return locations.map((obj) => { return { locationId: obj.locationId, locationName: obj.locationName, floorId: obj.floorId, buildingName: obj.buildingName } });
  }

}
