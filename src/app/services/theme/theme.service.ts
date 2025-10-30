import { Injectable } from '@angular/core';
import { isValidColor } from '../../utils/forms';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  readonly defaultColor: string = '#FF9A00';

  constructor() {
    // noop
  }

  setTheme(color?: string): void {
    if (!color || color == 'default' || !isValidColor(color)) {
      color = this.defaultColor;
    }
    document.documentElement.style.setProperty('--primary', color);
    document.documentElement.style.setProperty('--ion-color-primary', color);
    document.documentElement.style.setProperty('--ion-color-success', color);
  }

}
