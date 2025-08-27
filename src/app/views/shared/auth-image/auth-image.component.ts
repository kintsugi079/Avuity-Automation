import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpStatusCode } from '@angular/common/http';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { finalize, take } from 'rxjs';
import { Base } from '../../../commons/base';
import { fallbackImage } from '../../../utils/utils';

interface Image {
  url: string;
  data?: string; // blob data
}

@Component({
  standalone: true,
  selector: 'auth-img',
  templateUrl: './auth-image.component.html',
  styleUrls: ['./auth-image.component.scss'],
  imports: [CommonModule]
})
export class AuthImageComponent extends Base implements OnChanges {

  @Output('loading') loading$ = new EventEmitter<boolean>();

  @Output('loaded') loaded$ = new EventEmitter<void>();

  @Output('error') error$ = new EventEmitter<void>();

  @Input() url: string;

  @Input() classes?: string;

  @Input('hideError') set _hideError(value: any) {
    this.hideError = coerceBooleanProperty(value);
  }

  hideError: boolean;

  errorMsg: string;

  private img: Image = { url: fallbackImage };

  get image(): string {
    return this.img.data || this.img.url;
  }

  get showError(): boolean {
    return !this.hideError && !!this.errorMsg;
  }

  constructor(
    private sanitizer: DomSanitizer,
    private http: HttpClient
  ) {
    super();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.url?.currentValue && changes.url?.currentValue != changes.url?.previousValue) {
      this.loadImage();
    }
  }

  private loadImage(): void {
    const url = this.url;
    if (!url) {
      console.warn('Empty URL');
      return;
    }
    delete this.errorMsg;
    this.loading$.emit(true);
    const img: Image = { url };
    this.addSubscription(
      this.http.get(img.url, { responseType: 'blob' })
        .pipe(take(1), finalize(() => this.loading$.emit(false)))
        .subscribe({
          next: async (res: any) => {
            if (this.isDestroyed || !res) {
              return;
            }
            if (res instanceof Blob) {
              img.url = await this.convertBlobToImage(res);
            } else {
              const data = URL.createObjectURL(res);
              img.data = <string>this.sanitizer.bypassSecurityTrustResourceUrl(data);
            }
            this.img = img;
            this.loaded$.emit();
          },
          error: async (error: any) => {
            this.error$.emit();
            const code = error.status;
            switch (code) {
              case HttpStatusCode.BadRequest:
              case HttpStatusCode.Unauthorized:
              case HttpStatusCode.Forbidden:
              case HttpStatusCode.NotFound:
                this.errorMsg = (await this.parseError(error)) || 'Image not found';
                break;
              default:
                this.errorMsg = 'There was an issue connecting to server. Please try again.';
                break;
            }
          }
        }), 'imageSub');
  }

  private async parseError(error: any): Promise<string> {
    let message: string;
    const er = error.error;
    if (er instanceof Blob) {
      try {
        message = JSON.parse(await er.text()).message;
      } catch (e) {
        console.error('Unable to parse error response.', e.message);
      }
    } else if (er?.message) {
      message = er.message;
    } else if (typeof er == 'string') {
      try {
        message = JSON.parse(er).message;
      } catch (e) {
        console.error('Unable to parse error response.', e.message);
      }
    }
    return message;
  }

  private convertBlobToImage(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

}
