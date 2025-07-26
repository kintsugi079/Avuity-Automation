import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  currentTheme: BehaviorSubject<string> = new BehaviorSubject<string>('default');
  readonly currentTheme$: Observable<string> = this.currentTheme.asObservable();

  constructor() {
    this.setTheme();
  }

  setTheme(color?: string): void {
    let theme = localStorage.getItem('theme');
    if (theme && theme !== 'undefined') {
      this.currentTheme.next(theme);
      if (theme === 'default') {
        document.documentElement.style.setProperty('--primary', '#FF9A00');
      } else {
        document.documentElement.style.setProperty('--primary', theme);
      }
    }

    if (color) {
      if (color !== 'undefined') {
        localStorage.setItem('theme', color);
        this.currentTheme.next(color);
        if (theme === 'default') {
          document.documentElement.style.setProperty('--primary', '#FF9A00');
        } else {
          document.documentElement.style.setProperty('--primary', color);
        }
      }
    }
  }

}
