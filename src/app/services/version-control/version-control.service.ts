import { Injectable } from '@angular/core';
import { App } from '@capacitor/app';
import { NavController } from '@ionic/angular';
import { initializeApp } from 'firebase/app';
import { fetchAndActivate, getRemoteConfig, getString, RemoteConfig } from 'firebase/remote-config';
import { environment as env } from '../../../environments/environment';
import { DeviceService } from './../../services/device/device.service';

// Initialize Firebase
const app = initializeApp(env.firebaseConfig);

@Injectable({
  providedIn: 'root'
})
export class RemoteConfigProvider {

  private deviceInfo: any;

  private remoteConfig: RemoteConfig;

  constructor(private device: DeviceService, private nav: NavController) {
    // noop
  }

  async init(): Promise<void> {
    if (this.device.isRealMobile) {
      // Initialize Remote Config and get a reference to the service
      this.remoteConfig = getRemoteConfig(app);
      this.remoteConfig.settings.minimumFetchIntervalMillis = 3600000;
      await fetchAndActivate(this.remoteConfig);
      this.deviceInfo = await App.getInfo();
      await this.checkForVersionOfApp();
    }
  }

  private async checkForVersionOfApp(): Promise<void> {
    const hasNewVersion = await this.isNewVersionAvailable();
    if (hasNewVersion) {
      this.nav.navigateRoot('update-app');
    }
  }

  private async isNewVersionAvailable(): Promise<boolean> {
    if (this.remoteConfig) {
      const currentVersion = this.deviceInfo?.version || '0.0.0';
      const remoteVersion = await this.fetchRemoteVersion() || '0.0.0';
      if (this.isVersionNewer(remoteVersion, currentVersion)) {
        return true;
      }
      return false;
    }
    return false;
  }

  private async fetchRemoteVersion(): Promise<string> {
    const version = getString(this.remoteConfig, env.remoteConfigKey);
    return version;
  }

  /**
   * Returns true if remote version is newer than current version
   *
   * @param remoteVersion Version from remote config
   * @param currentVersion Current version
   */
  private isVersionNewer(remoteVersion: string, currentVersion: string): boolean {
    const remoteVersionArr = remoteVersion.split('.');
    const currentVersionArr = currentVersion.split('.');
    for (let i = 0; i < remoteVersionArr.length; i++) {
      const r = Number(remoteVersionArr[i]) || 0;
      const c = Number(currentVersionArr[i]) || 0;
      return r > c;
    }
    return false;
  }

}
