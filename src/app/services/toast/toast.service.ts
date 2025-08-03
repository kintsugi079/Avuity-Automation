import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  MatSnackBar,
  MatSnackBarHorizontalPosition,
  MatSnackBarVerticalPosition
} from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { take } from 'rxjs';

interface MessageOptions {
  message: any;
  duration?: number;
  panelClass?: string;
  verticalPosition?: MatSnackBarVerticalPosition;
  horizontalPosition?: MatSnackBarHorizontalPosition;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  constructor(
    private snackbar: MatSnackBar,
    private translate: TranslateService
  ) {
    // Do nothing
  }

  // Ex. set fullscreen container based snackbar
  setSnackbar(snackbar: MatSnackBar): void {
    this.snackbar = snackbar;
  }

  presentToast(message: any, duration: number = 4000, panelClass?: string): void {
    this.showSnackbar({ message, duration, panelClass });
  }

  showSnackbar(opts: string | HttpErrorResponse | MessageOptions): void {
    if (!opts) {
      return;
    }
    if (typeof opts == 'string' || opts instanceof HttpErrorResponse) {
      opts = { message: opts };
    }
    const message: string = this.parse(opts.message);
    if (!message) {
      return;
    }
    const panelClass = `${opts.panelClass || 'error'}-snackbar`;
    const ref = this.snackbar.open(message, '✕', {
      duration: opts.duration || 4000,
      panelClass: panelClass,
      verticalPosition: opts.verticalPosition || 'bottom',
      horizontalPosition: opts.horizontalPosition || 'center',
    });
    ref.onAction().pipe(take(1)).subscribe(() => ref.dismiss());
  }

  // any => string | string[] | object | HttpErrorResponse
  private parse(message: any): string {
    if (!message) {
      console.warn('Message required.');
      return '';
    }
    let msg: string = '';
    try {
      if (typeof message == 'string') {
        msg = this.translate.instant(message);
      } else if (message instanceof HttpErrorResponse) {
        msg = this.parse(message.error?.message) || message.statusText;
      } else if (typeof message == 'object') {
        msg = Object.keys(message).reduce((acc, key) => acc.concat(message[key]), []).join('\n');
      } else if (message.length) {
        msg = message.join('\n');
      } else {
        console.error(`Unable to parse message structure ${message}`);
      }
    } catch (e: any) {
      console.error(`Unable to parse message structure ${message}`);
    }
    return msg;
  }

}
