import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  organization: string;

  baseUrl: string; // resolved URL // Yii app or API base URL

  selectedTabIndex: number = 0;

  Url: string; // Wayfinder URL used mainly in login.bll.ts

  private userSubject = new Subject<any>();
  public user$ = this.userSubject.asObservable();

  private orgSubject = new Subject<string>();
  public org$ = this.orgSubject.asObservable();

  private logoSubject = new Subject<string>();
  public logo$ = this.logoSubject.asObservable();

  constructor(private storage: Storage) {
    storage.create();
  }

  async clearTokenAndUser(): Promise<void> {
    await this.storage.remove('buildingFloor');
    await this.storage.remove('LocationBuilding');
    await this.storage.remove('CalendarbuildingFloor');
    await this.storage.remove('user');
    await this.storage.remove('wkstnNames');
  }

  async setAllLanguages(languages: any[]) {
    return await this.storage.set('allLanguages', languages).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getAllLanguages() {
    return await this.storage.get('allLanguages').then((res) => {
      if (res)
        return res;
      return false;
    });
  }

  async setLanguage(language: any) {
    return await this.storage.set('language', language).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getLanguage() {
    return await this.storage.get('language').then((res) => {
      if (res)
        return res;
      return false;
    });
  }

  emitUserData(): void {
    this.storage.get('user').then((res: any) => {
      res && this.emitUser(res);
    });
  }

  emitUser(user: any): void {
    this.userSubject.next(user);
  }

  clearUser(): void {
    this.setUser(null);
    this.emitUser(null);
  }

  async setFirstLogin() {
    return await this.storage.set('firstLogin', false).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getFirstLogin() {
    return await this.storage.get('firstLogin').then((res) => {
      return res;
    })
  }

  async setUser(user: any): Promise<boolean> {
    return await this.storage.set('user', user).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  getUser(): Promise<any> {
    return this.storage.get('user');
  }

  async setAccessRole(accessRoles) {
    return await this.storage.set('accessRole', accessRoles).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getAccessRole() {
    const role = await this.storage.get('accessRole').then((res: any) => {
      return res || false;
    });
    return role;
  }

  async setUserHierarchy(hierarchy: any) {
    return await this.storage.set('hierarchy', hierarchy).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  getUserHierarchy(): Promise<any> {
    return this.storage.get('hierarchy');
  }

  async setAllowedLocations(allowedLocations) {
    return await this.storage.set('allowedLocations', allowedLocations).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getAllowedLocations() {
    let allowedLocations = await this.storage.get('allowedLocations').then((res) => {
      return res || [];
    });
    return allowedLocations;
  }

  async setTheme(colorhex: string) {
    return await this.storage.set('theme', colorhex).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getTheme(): Promise<string> {
    return await this.storage.get('theme').then((res) => {
      return res || false;
    });
  }

  async setLogo(logo: string) {
    return await this.storage.set('logo', logo).then(_res => {
      this.logoSubject.next(logo);
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getLogo() {
    return await this.storage.get('logo').then((res) => {
      return res || false;
    });
  }

  async setOrganization(orgz: string): Promise<boolean> {
    return await this.storage.set('organization', orgz).then((_res: string) => {
      this.orgSubject.next(orgz);
      return true;
    }).catch((_) => {
      return false;
    });
  }

  getOrganization(): Promise<string> {
    return this.storage.get('organization');
  }

  async saveBuildingFloor(buildingFloor) {
    const stringify = JSON.stringify(buildingFloor);
    return await this.storage.set('buildingFloor', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async setMsalStatus(status: string): Promise<boolean> {
    return await this.storage.set('status', status).then((_res: string) => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  getMsalStatus(): Promise<string> {
    return this.storage.get('status');
  }

  async setMapFound(Map) {
    const stringify = JSON.stringify(Map);
    return await this.storage.set('Map', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getMapFound() {
    return await this.storage.get('Map').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    });
  }

  async saveCalendarBuildingFloor(buildingFloor) {
    const stringify = JSON.stringify(buildingFloor);
    return await this.storage.set('CalendarbuildingFloor', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async saveReportsData(reportData) {
    const stringify = JSON.stringify(reportData);
    return await this.storage.set('LocationBuilding', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getReportsData() {
    return await this.storage.get('LocationBuilding').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    });
  }

  async saveReportsWeekdays(weekdays: string[]) {
    const stringify = JSON.stringify(weekdays);
    return await this.storage.set('Weekdays', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getReportsWeekdays() {
    return await this.storage.get('Weekdays').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    });
  }

  async getBuildingFloor() {
    return await this.storage.get('buildingFloor').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    });
  }

  async getCalendarBuildingFloor() {
    return await this.storage.get('CalendarbuildingFloor').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    });
  }

  async saveLocation(Location) {
    const stringify = JSON.stringify(Location);
    return await this.storage.set('Location', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getLocation() {
    return await this.storage.get('Location').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    });
  }

  async saveLocationBuildingCommunity(locationBuilding) {
    const stringify = JSON.stringify(locationBuilding);
    return await this.storage.set('locationBuilding', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getLocationBuildingCommunity() {
    return await this.storage.get('locationBuilding').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    });
  }

  async saveSearchSpaceSegment(segment) {
    const stringify = JSON.stringify(segment);
    return await this.storage.set('SearchMapSegment', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    })
  }

  async getSearchSpaceSegment() {
    return await this.storage.get('SearchMapSegment').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    })
  }

  async saveHighlightBy(highlightBy) {
    return await this.storage.set('HighlightBy', highlightBy).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    })
  }

  async getHighlightBy() {
    return await this.storage.get('HighlightBy').then(res => {
      return res;
    }).catch((_) => {
      return false;
    })
  }

  async addSpaceToFavorites(space) {
    return await this.storage.get('user').then((data) => {
      let user = data;
      user.favorites.push(space);
      this.setUser(user).then((_res) => {
        return true;
      }).catch((_) => {
        return false;
      });
    }).catch((_) => {
      return false;
    });
  }

  async removeSpaceFromFavorites(space) {
    return await this.storage.get('user').then((data) => {
      let user = data
      for (let [index, val] of user.favorites.entries()) {
        if (val.AreaId === space)
          user.favorites.splice(index, 1);
      }
      this.setUser(user).then((_res) => {
        return true;
      }).catch((_) => {
        return false;
      });
    }).catch((_) => {
      return false;
    });
  }

  async checkIfSpaceIsFavorite(areaId) {
    return await this.storage.get('user').then((data) => {
      let areamatched = 0;
      data.favorites.forEach(area => {
        if (area.AreaId === areaId) {
          areamatched++;
        }
      });
      return areamatched > 0;
    }).catch((_) => {
      return false;
    });
  }

  async getListOfFavorites() {
    return await this.storage.get('user').then((data) => {
      return data?.favorites || [];
    }).catch((_) => {
      return [];
    });
  }

  async getSelectedLanguage() {
    return await this.storage.get('language').then((lang) => {
      return lang;
    });
  }

  async setSelectedLanguage(lang) {
    return await this.storage.set('language', lang).then((_res) => {
      return true;
    }).catch((_) => {
      return false;
    })
  }

  async saveWkstnNames(weekdays) {
    const stringify = JSON.stringify(weekdays);
    return await this.storage.set('wkstnNames', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getWkstnNames() {
    return await this.storage.get('wkstnNames').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    });
  }

  async setAppLogin(appLogin) {
    const stringify = JSON.stringify(appLogin);
    return await this.storage.set('appLogin', stringify).then(_res => {
      return true;
    }).catch((_) => {
      return false;
    });
  }

  async getAppLogin() {
    return await this.storage.get('appLogin').then(res => {
      return JSON.parse(res);
    }).catch((_) => {
      return false;
    });
  }

  setTabCount(tabCount) {
    localStorage.setItem('openedTabCount', tabCount.toString());
  }

  getTabCount() {
    return localStorage.getItem('openedTabCount');
  }

  setDockSide(value: string): void {
    this.storage.set('dockSide', value);
  }

  getDockSide(): Promise<string> {
    return this.storage.get('dockSide');
  }

  setSupportLink(value: string): void {
    this.storage.set('supportLink', value);
  }

  getSupportLink(): Promise<string> {
    return this.storage.get('supportLink');
  }

  setSupportEmail(value: string): void {
    this.storage.set('supportEmail', value);
  }

  getSupportEmail(): Promise<string> {
    return this.storage.get('supportEmail');
  }

}
